import { createSubscriberStore } from './newsletter/repositories/subscriber.store';

function cell(value: string) {
  const safe = /^[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

async function main() {
  const store = createSubscriberStore(true);
  try {
    const rows = await store.list();
    console.log('email,subscribed_at,consent_version');
    for (const row of rows) {
      console.log([row.email, row.subscribedAt, row.consentVersion].map(cell).join(','));
    }
  } finally {
    await store.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
