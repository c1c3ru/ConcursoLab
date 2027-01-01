import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

test('build servido em HTTP: página inicial e health', { timeout: 45000 }, async () => {
  const port = 39170;
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port),
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  server.stdout.on('data', (chunk) => { output += chunk; });
  server.stderr.on('data', (chunk) => { output += chunk; });
  const stopped = once(server, 'exit');
  try {
    let response;
    for (let tries = 0; tries < 50; tries += 1) {
      if (server.exitCode !== null) throw new Error(`Servidor encerrou: ${output}`);
      try {
        response = await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(1000) });
        break;
      } catch {
        await delay(300);
      }
    }
    assert.ok(response, `Servidor não iniciou: ${output}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), {
      service: 'concurso-lab', status: 'ok', phase: 'bootstrap',
    });
    const page = await fetch(origin, { signal: AbortSignal.timeout(5000) });
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /lang="pt-BR"/);
    assert.match(html, /ConcursoLab/);
    assert.match(html, /Trilhas previstas/);
    assert.match(html, /ainda não estão disponíveis/);
  } finally {
    if (server.exitCode === null) server.kill();
    await stopped;
  }
});
