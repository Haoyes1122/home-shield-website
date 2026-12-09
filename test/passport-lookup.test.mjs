import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../worker.js', import.meta.url), 'utf8');
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const { default: worker } = await import(moduleUrl);

async function callPassport(env, payload, ip) {
  const request = new Request('https://home-shield-website.example/api/passport', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'CF-Connecting-IP': ip
    },
    body: JSON.stringify(payload)
  });
  const response = await worker.fetch(request, env);
  return { status: response.status, body: await response.json() };
}

test('returns 503 when KV read fails instead of rejecting', async () => {
  const result = await callPassport(
    {
      HASH_KEY: 'test-key',
      PASSPORTS: {
        get: async () => {
          throw new Error('simulated KV read failure');
        }
      }
    },
    { no: 'HS-2026-ABC123', code: '1234' },
    '198.51.100.10'
  );

  assert.deepEqual(result, {
    status: 503,
    body: { error: 'service_unavailable' }
  });
});

test('returns 503 when KV failure-counter write fails instead of rejecting', async () => {
  let reads = 0;
  const result = await callPassport(
    {
      HASH_KEY: 'test-key',
      PASSPORTS: {
        get: async () => {
          reads += 1;
          return reads === 1 ? { h: 'intentionally-wrong-hash', d: {} } : '0';
        },
        put: async () => {
          throw new Error('simulated KV write failure');
        }
      }
    },
    { no: 'HS-2026-ABC123', code: '1234' },
    '198.51.100.11'
  );

  assert.deepEqual(result, {
    status: 503,
    body: { error: 'service_unavailable' }
  });
});
