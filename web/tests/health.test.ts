import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { GET } from '../app/api/health/route.ts';

test('a rota de saúde declara apenas a disponibilidade do scaffold', async () => {
  const response = GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    service: 'concurso-lab',
    status: 'ok',
    phase: 'bootstrap',
  });
});

test('a saúde não é reutilizada por cache', () => {
  const response = GET();
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
