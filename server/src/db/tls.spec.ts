import { describe, expect, it } from 'vitest';
import { assertDatabaseTls } from './tls';

describe('assertDatabaseTls', () => {
  it.each([
    'postgres://u:p@localhost:54329/postgres',
    'postgres://u:p@127.0.0.1:5432/postgres',
    'postgres://u:p@[::1]:5432/postgres',
    'postgres://u:p@host.docker.internal:54329/postgres',
    'postgres://u:p@host.k3d.internal:54329/postgres'
  ])('allows plaintext to a local database: %s', (url) => {
    expect(() => assertDatabaseTls(url, 'DATABASE_URL')).not.toThrow();
  });

  it('allows a remote database with sslmode=verify-full', () => {
    const url =
      'postgres://u.ref:p@aws-0-eu-west-2.pooler.supabase.com:5432/postgres?sslmode=verify-full&sslrootcert=/etc/mushpoint/supabase-ca.crt';
    expect(() => assertDatabaseTls(url, 'DATABASE_URL')).not.toThrow();
  });

  it.each([
    'postgres://u:p@db.ref.supabase.co:5432/postgres',
    'postgres://u:p@db.ref.supabase.co:5432/postgres?sslmode=require',
    'postgres://u:p@db.ref.supabase.co:5432/postgres?sslmode=disable',
    'postgres://u:p@db.ref.supabase.co:5432/postgres?sslmode=no-verify'
  ])('rejects a remote database without verified TLS: %s', (url) => {
    expect(() => assertDatabaseTls(url, 'MIGRATE_DATABASE_URL')).toThrow(
      /MIGRATE_DATABASE_URL.*sslmode=verify-full/
    );
  });

  it('names the variable, not the URL, when it cannot be parsed', () => {
    let message = '';
    try {
      assertDatabaseTls('not a url with secret-password', 'DATABASE_URL');
    } catch (err) {
      message = (err as Error).message;
    }
    expect(message).toMatch(/DATABASE_URL/);
    expect(message).not.toMatch(/secret-password/);
  });
});
