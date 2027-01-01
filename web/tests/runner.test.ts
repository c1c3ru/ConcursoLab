import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

function execute(source: string) {
  const directory = mkdtempSync(join(tmpdir(), 'concursolab-test-gate-'));
  try {
    const fixture = join(directory, 'fixture.test.mjs');
    writeFileSync(fixture, source);
    // A fixture exercises a fresh runner, not a recursive node:test worker.
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    return spawnSync(process.execPath, ['scripts/run-tests.mjs', fixture], {
      encoding: 'utf8', timeout: 15000, env,
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('gate aceita um teste real aprovado', () => {
  const result = execute("import {test} from 'node:test'; test('aprovado', () => {});");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Testes efetivamente aprovados: 1/);
});

test('gate rejeita arquivo de teste vazio', () => {
  const result = execute('// nenhum teste');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /não executou nenhum teste real/);
});

test('gate rejeita suíte inteiramente pulada', () => {
  const result = execute("import {test} from 'node:test'; test.skip('pulado', () => {});");
  assert.equal(result.status, 1);
});

test('gate rejeita asserção falha', () => {
  const result = execute("import {test} from 'node:test'; test('falha', () => { throw new Error('controle'); });");
  assert.equal(result.status, 1);
});
