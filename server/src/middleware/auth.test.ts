import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateToken, validateJwtSecret } from './auth';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('JWT secret configuration', () => {
  it('rejects a missing secret', () => {
    vi.stubEnv('JWT_SECRET', '');

    expect(() => validateJwtSecret()).toThrow('JWT_SECRET must be set');
  });

  it('rejects a secret shorter than 32 characters', () => {
    vi.stubEnv('JWT_SECRET', 'too-short');

    expect(() => validateJwtSecret()).toThrow('JWT_SECRET must be set');
  });

  it('uses the configured secret to sign tokens', () => {
    const secret = 'a'.repeat(32);
    vi.stubEnv('JWT_SECRET', secret);

    const token = generateToken({ id: 'user-1', email: 'user@example.com', role: 'customer' });

    expect(jwt.verify(token, secret)).toMatchObject({
      id: 'user-1',
      email: 'user@example.com',
      role: 'customer',
    });
  });
});
