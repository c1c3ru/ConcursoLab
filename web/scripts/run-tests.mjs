import { run } from 'node:test';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Nenhum arquivo de teste informado.');
  process.exit(1);
}

let executed = 0;
let summary;
for await (const { type, data } of run({ files })) {
  if (type === 'test:pass' && data.entryFile && data.details.type === 'test' && !data.skip && !data.todo) {
    executed += 1;
    console.log(`PASS ${data.name}`);
  }
  if (type === 'test:fail') {
    console.error(`FAIL ${data.name}`, data.details.error);
  }
  if (type === 'test:summary' && !data.file) summary = data;
}

console.log(`Testes efetivamente aprovados: ${executed}`);
if (!summary?.success || executed === 0) {
  console.error('Suíte falhou ou não executou nenhum teste real.');
  process.exitCode = 1;
}
