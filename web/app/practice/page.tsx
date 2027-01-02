"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { restore } from "../onboarding/model";
import type { Result, SessionView } from "./model";

type View = SessionView & { demo: boolean };
type Failure = { text: string; retry: () => void };

async function request(path: string, body?: unknown) {
	const response = await fetch(`/api/practice/${path}`, {
		...(body !== undefined && {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		}),
		signal: AbortSignal.timeout(15000),
	});
	return { status: response.status, body: await response.json() };
}

function savedTrack(): string | undefined {
	try {
		const raw = localStorage.getItem("concursolab.profile.v1");
		return (raw && restore(raw).profile.track) || undefined;
	} catch {
		return undefined;
	}
}

function Feedback({ result }: { result: Result }) {
	return (
		<>
			<p>
				Sua resposta: {result.chosen}. Gabarito: {result.correctOption}.
			</p>
			<p>{result.explanation}</p>
			<p className="note">
				Fonte:{" "}
				<a href={result.source.url} target="_blank" rel="noreferrer">
					{result.source.locator}
				</a>
			</p>
		</>
	);
}

export default function Practice() {
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [session, setSession] = useState<View | null>(null);
	const [available, setAvailable] = useState(true);
	// Questão exibida: após responder, continua na tela até o candidato avançar.
	const [shown, setShown] = useState<View["current"]>(null);
	const [result, setResult] = useState<Result | null>(null);
	const [chosen, setChosen] = useState("");
	const [message, setMessage] = useState("");
	const [failure, setFailure] = useState<Failure | null>(null);
	const heading = useRef<HTMLHeadingElement>(null);
	const moved = useRef(false);

	const open = useCallback((next: View | null) => {
		setSession(next);
		setShown(next?.current ?? null);
		setResult(null);
		setChosen("");
	}, []);

	const load = useCallback(async () => {
		setLoading(true);
		setFailure(null);
		try {
			const { status, body } = await request("session");
			if (status !== 200) throw new Error();
			setAvailable(body.available);
			open(body.session);
			if (body.session && !body.session.finished && body.session.answered)
				setMessage("Sessão retomada de onde você parou.");
		} catch {
			setFailure({
				text: "Não foi possível carregar a prática.",
				retry: () => void load(),
			});
		}
		setLoading(false);
	}, [open]);

	useEffect(() => {
		void load();
	}, [load]);

	const focusKey = loading
		? ""
		: `${shown?.id ?? "-"}:${result ? "r" : "q"}:${session?.finished}`;
	useEffect(() => {
		if (focusKey && moved.current) heading.current?.focus();
	}, [focusKey]);

	async function start() {
		moved.current = true;
		setBusy(true);
		setFailure(null);
		setMessage("");
		try {
			const { status, body } = await request("session", {
				track: savedTrack(),
			});
			if (status === 404) setAvailable(false);
			else if (status === 201) open(body.session);
			else throw new Error();
		} catch {
			setFailure({
				text: "Não foi possível iniciar a sessão.",
				retry: () => void start(),
			});
		}
		setBusy(false);
	}

	async function submit() {
		if (!shown || !chosen) return;
		moved.current = true;
		setBusy(true);
		setFailure(null);
		setMessage("");
		try {
			const { status, body } = await request("answers", {
				questionId: shown.id,
				option: chosen,
			});
			if (status === 404) {
				open(null);
				setMessage("Sua sessão expirou. Comece uma nova para continuar.");
			} else if (status === 200 || status === 201 || status === 409) {
				setSession(body.session);
				setResult(body.result);
				if (status === 409)
					setMessage(
						"Esta questão já tinha sido respondida. Vale a primeira resposta.",
					);
			} else throw new Error();
		} catch {
			// Reenviar é seguro: o servidor grava uma única tentativa por questão.
			setFailure({
				text: "Não foi possível enviar sua resposta. Sua escolha continua marcada.",
				retry: () => void submit(),
			});
		}
		setBusy(false);
	}

	const title = loading
		? "Prática"
		: result
			? result.isCorrect
				? "Você acertou"
				: "Você errou"
			: shown && session
				? `Questão ${session.answered + 1} de ${session.total}`
				: session?.finished
					? "Sessão concluída"
					: "Praticar questões";

	return (
		<main className="shell onboarding">
			<Link className="brand" href="/">
				ConcursoLab
			</Link>
			<p className="status">Prática · somente TI</p>
			<h1 tabIndex={-1} ref={heading}>
				{title}
			</h1>
			{session?.demo && (
				<p className="feedback">
					Demonstração: questões escritas para testar o aplicativo, sem revisão
					por especialista. Não são de provas reais.
				</p>
			)}
			{message && (
				<p role="status" className="feedback">
					{message}
				</p>
			)}
			{loading && <p role="status">Carregando…</p>}
			{failure && (
				<div role="alert" className="feedback">
					<p>{failure.text}</p>
					<button
						type="button"
						className="retry"
						disabled={busy}
						onClick={failure.retry}
					>
						Tentar novamente
					</button>
				</div>
			)}

			{!loading && shown && session && (
				<>
					<progress
						aria-label="Questões respondidas"
						value={session.answered}
						max={session.total}
					/>
					{shown.context && <p className="statement">{shown.context}</p>}
					{shown.media.map((x) => (
						// biome-ignore lint/performance/noImgElement: URL externa definida pelo catálogo
						<img
							key={x.url}
							src={x.url}
							alt={x.alt}
							className="question-media"
						/>
					))}
					<fieldset className="choices" disabled={busy || !!result}>
						<legend className="statement">{shown.statement}</legend>
						{shown.options.map((x) => (
							<label className="choice" key={x.id}>
								<input
									type="radio"
									name="option"
									checked={chosen === x.id}
									onChange={() => setChosen(x.id)}
								/>
								<span>
									{x.id}) {x.text}
								</span>
							</label>
						))}
					</fieldset>
					{result && (
						<section className="result" aria-label="Correção">
							<Feedback result={result} />
						</section>
					)}
					<div className="onboarding-actions">
						{result ? (
							<button
								type="button"
								className="primary"
								onClick={() => open(session)}
							>
								{session.finished ? "Ver resultado" : "Próxima questão"}
							</button>
						) : (
							<button
								type="button"
								className="primary"
								disabled={!chosen || busy}
								onClick={() => void submit()}
							>
								{busy ? "Enviando…" : "Responder"}
							</button>
						)}
					</div>
				</>
			)}

			{!loading && !shown && session?.finished && (
				<>
					<p className="lead">
						{session.correct} de {session.total} corretas nesta sessão.
					</p>
					<ol className="plan-days">
						{session.results.map((x) => (
							<li key={x.questionId}>
								<h2>{x.isCorrect ? "Acerto" : "Erro"}</h2>
								<p className="statement">{x.statement}</p>
								<Feedback result={x} />
							</li>
						))}
					</ol>
				</>
			)}

			{!loading &&
				!shown &&
				!failure &&
				(available ? (
					<div className="onboarding-actions">
						<button
							type="button"
							className="primary"
							disabled={busy}
							onClick={() => void start()}
						>
							{busy ? "Preparando…" : session ? "Nova sessão" : "Começar"}
						</button>
					</div>
				) : (
					<p role="status" className="feedback">
						Ainda não há questões disponíveis. O catálogo está em preparação.
					</p>
				))}
			<p className="note">
				Cada questão aceita uma resposta. A sessão fica guardada por até 24
				horas, sem conta, e pode ser perdida se o servidor reiniciar.
			</p>
		</main>
	);
}
