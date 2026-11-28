import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
import { Subscriber } from '../entities/subscriber.entity';

interface SubscriberStore {
  insert(subscriber: Subscriber): Promise<void>;
  list(): Promise<Subscriber[]>;
  close(): Promise<void>;
}

export function createSubscriberStore(readOnly = false): SubscriberStore {
  const connectionString = process.env['DATABASE_URL'];
  if (connectionString) {
    const caPath = process.env['DATABASE_CA_PATH'];
    const tlsDisabled = process.env['NODE_ENV'] !== 'production' && process.env['DATABASE_SSL'] === 'disable';
    const uri = new URL(connectionString);
    for (const option of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert']) {
      if (uri.searchParams.has(option)) throw new Error('Configure TLS outside DATABASE_URL.');
    }
    const pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5000,
      ssl: tlsDisabled ? false : { rejectUnauthorized: true, ca: caPath ? readFileSync(caPath, 'utf8') : undefined },
    });
    pool.on('error', (error: NodeJS.ErrnoException) => {
      console.error('PostgreSQL idle connection error:', error.code);
    });
    return {
      async insert({ email, consentVersion, subscribedAt }) {
        await pool.query(
          'INSERT INTO newsletter.subscribers (email, consent_version, subscribed_at) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
          [email, consentVersion, subscribedAt],
        );
      },
      async list() {
        const result = await pool.query<{ email: string; consent_version: string; subscribed_at: Date }>(
          'SELECT email, consent_version, subscribed_at FROM newsletter.subscribers ORDER BY subscribed_at, email',
        );
        return result.rows.map((row) => ({
          email: row.email, consentVersion: row.consent_version, subscribedAt: row.subscribed_at.toISOString(),
        }));
      },
      close: () => pool.end(),
    };
  }

  if (process.env['NODE_ENV'] === 'production') {
    throw new Error('DATABASE_URL is required in production.');
  }

  const directory = resolve(process.env['DATA_DIRECTORY'] || 'data');
  if (!readOnly) mkdirSync(directory, { recursive: true });
  const database = new DatabaseSync(resolve(directory, 'newsletter.sqlite'), { readOnly });
  if (!readOnly) {
    database.exec(`
      CREATE TABLE IF NOT EXISTS subscribers (
        email TEXT PRIMARY KEY,
        consent_version TEXT NOT NULL,
        subscribed_at TEXT NOT NULL
      ) STRICT
    `);
  }
  return {
    async insert({ email, consentVersion, subscribedAt }) {
      database.prepare(
        'INSERT INTO subscribers (email, consent_version, subscribed_at) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING',
      ).run(email, consentVersion, subscribedAt);
    },
    async list() {
      return database.prepare(
        'SELECT email, consent_version AS consentVersion, subscribed_at AS subscribedAt FROM subscribers ORDER BY subscribed_at, email',
      ).all() as unknown as Subscriber[];
    },
    async close() {
      database.close();
    },
  };
}
