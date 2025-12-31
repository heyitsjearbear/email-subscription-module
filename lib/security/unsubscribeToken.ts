import crypto from 'crypto';

const DEFAULT_TOKEN_TTL_HOURS = 24;

function getSecret(): string {
  const secret = process.env.UNSUBSCRIBE_SECRET;
  if (!secret) {
    throw new Error('UNSUBSCRIBE_SECRET is not set in environment variables');
  }
  return secret;
}

export function getTokenTtlMs(): number {
  const configured = Number.parseInt(process.env.UNSUBSCRIBE_TOKEN_TTL_HOURS || '', 10);
  const ttlHours = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_TOKEN_TTL_HOURS;
  return ttlHours * 60 * 60 * 1000;
}

export function createUnsubscribeToken(email: string, timestamp: number): string {
  const secret = getSecret();
  const payload = `${email}.${timestamp}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

export function verifyUnsubscribeToken(email: string, timestamp: number, token: string): boolean {
  const secret = getSecret();
  const payload = `${email}.${timestamp}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');

  if (expected.length !== token.length) {
    return false;
  }

  const expectedBuffer = Buffer.from(expected);
  const tokenBuffer = Buffer.from(token);

  return crypto.timingSafeEqual(expectedBuffer, tokenBuffer);
}
