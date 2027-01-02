import { tracks } from "../onboarding/model.ts";
import type { PracticeQuestion } from "./model.ts";

type Seed = Pick<
	PracticeQuestion,
	"id" | "subject" | "topic" | "statement" | "answer" | "explanation" | "source"
> & {
	options: [string, string, string, string, string];
};

// Somente servidor. Textos escritos para o projeto, sem revisão humana registrada:
// servem para demonstrar o fluxo e não podem entrar no catálogo publicado.
const seeds: Seed[] = [
	{
		id: "demo-sql-count",
		subject: "databases",
		topic: "sql",
		statement:
			"A coluna x de uma tabela tem três linhas, com os valores 10, NULL e 30. Em SQL, qual é o resultado de SELECT COUNT(x) nessa tabela?",
		options: ["0", "1", "2", "3", "NULL"],
		answer: "C",
		explanation:
			"COUNT(x) conta apenas as linhas em que x não é nulo, ou seja, duas. Para contar todas as linhas, use COUNT(*), que aqui resultaria em 3.",
		source: {
			url: "https://www.postgresql.org/docs/current/functions-aggregate.html",
			locator: "PostgreSQL, funções de agregação: count",
		},
	},
	{
		id: "demo-redes-cidr",
		subject: "networks",
		topic: "ipv4",
		statement:
			"Em uma sub-rede IPv4 convencional com prefixo /26, quantos endereços podem ser atribuídos a hosts?",
		options: ["30", "62", "64", "126", "254"],
		answer: "B",
		explanation:
			"Um prefixo /26 deixa 6 bits para hosts: 2⁶ = 64 endereços. Descontados o endereço de rede e o de broadcast, sobram 62.",
		source: {
			url: "https://www.rfc-editor.org/rfc/rfc4632",
			locator: "RFC 4632, prefixos CIDR",
		},
	},
	{
		id: "demo-seguranca-salt",
		subject: "security",
		topic: "passwords",
		statement:
			"Ao armazenar senhas com hash, qual é a principal função de um salt único por usuário?",
		options: [
			"Permitir recuperar a senha original quando necessário.",
			"Reduzir o espaço ocupado pelo hash no banco de dados.",
			"Substituir o uso de conexões cifradas no login.",
			"Fazer com que senhas iguais produzam hashes diferentes.",
			"Dispensar o uso de um algoritmo de hash lento.",
		],
		answer: "D",
		explanation:
			"O salt torna o hash diferente mesmo para senhas iguais, o que inviabiliza tabelas pré-calculadas. Ele não substitui um algoritmo próprio para senhas nem a proteção do transporte.",
		source: {
			url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
			locator: "OWASP, armazenamento de senhas: salting",
		},
	},
	{
		id: "demo-http-idempotencia",
		subject: "development",
		topic: "http",
		statement:
			"Entre os métodos HTTP a seguir, qual é definido como idempotente, mas não como seguro?",
		options: ["GET", "HEAD", "POST", "OPTIONS", "PUT"],
		answer: "E",
		explanation:
			"Repetir o mesmo PUT tem o mesmo efeito pretendido que enviá-lo uma vez, mas ele altera o recurso, logo não é seguro. GET, HEAD e OPTIONS são seguros, e POST não é idempotente por definição.",
		source: {
			url: "https://www.rfc-editor.org/rfc/rfc9110#section-9.2",
			locator: "RFC 9110, seção 9.2",
		},
	},
	{
		id: "demo-busca-binaria",
		subject: "algorithms",
		topic: "search",
		statement:
			"Em um vetor ordenado com 1.000 elementos, quantos elementos, no máximo, a busca binária precisa examinar para encontrar um valor ou concluir que ele não existe?",
		options: ["10", "32", "100", "500", "1.000"],
		answer: "A",
		explanation:
			"Cada passo examina um elemento e descarta cerca de metade do restante. Como 2⁹ = 512 e 2¹⁰ = 1.024, dez passos bastam para 1.000 elementos.",
		source: {
			url: "https://xlinux.nist.gov/dads/HTML/binarySearch.html",
			locator: "NIST, dicionário de algoritmos: binary search",
		},
	},
];

export const demoQuestions: PracticeQuestion[] = seeds.map(
	({ options, ...seed }) => ({
		...seed,
		version: 1,
		tracks: tracks.map((x) => x.id),
		level: "higher",
		exam: {
			board: "OTHER",
			agency: "ConcursoLab",
			role: "Demonstração",
			year: 2027,
		},
		context: "",
		options: options.map((text, i) => ({ id: "ABCDE"[i], text })),
		rights: {
			basis: "own",
			evidence: "Texto escrito para o ConcursoLab em 02/01/2027",
		},
		media: [],
	}),
);
