import { BadRequestException } from '@nestjs/common';

export class SubscribeDto {
  static parse(body: unknown): { email: string } | null {
    if (!body || typeof body !== 'object') {
      throw new BadRequestException('Revisa los datos de suscripción.');
    }

    const { email, consent, website } = body as Record<string, unknown>;
    if (website !== undefined && website !== '') return null;

    const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (consent !== true || normalized.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(normalized)) {
      throw new BadRequestException('Revisa el correo y el consentimiento.');
    }

    return { email: normalized };
  }
}
