"use client";

import Link from "next/link";
import StudyPlan from "../plan/StudyPlan";
import { useEffect, useRef, useState } from "react";
import {
	canAdvance,
	catalog,
	initial,
	order,
	restore,
	searchChoices,
	transition,
	type Event,
	type Step,
} from "./model";

const titles: Record<Step, string> = {
	education: "Qual sua escolaridade?",
	track: "Qual trilha de TI?",
	goal: "Qual seu objetivo?",
	region: "Em qual região pretende prestar concurso?",
	board: "Qual banca pretende estudar?",
	experience: "Como está sua preparação?",
	minutes: "Quanto tempo você pode estudar?",
	review: "Seu perfil de estudo",
};
const key = "concursolab.profile.v1";

export default function Onboarding() {
	const [state, setState] = useState(initial);
	const [loaded, setLoaded] = useState(false);
	const [storageError, setStorageError] = useState(false);
	const [query, setQuery] = useState("");
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => {
		try {
			const raw = localStorage.getItem(key);
			if (raw) setState(restore(raw));
		} catch {
			setStorageError(true);
		}
		setLoaded(true);
	}, []);
	useEffect(() => {
		if (loaded) {
			try {
				localStorage.setItem(key, JSON.stringify(state));
			} catch {
				setStorageError(true);
			}
		}
	}, [state, loaded]);
	const step = state.step;
	useEffect(() => {
		if (loaded && heading.current?.dataset.step === step)
			heading.current.focus();
	}, [step, loaded]);
	function dispatch(event: Event) {
		setState((current) => transition(current, event));
		if (event.type !== "choose") setQuery("");
	}
	const optional = step === "region" || step === "board";
	const options =
		step === "review"
			? []
			: optional
				? searchChoices(catalog[step], query)
				: catalog[step];
	return (
		<main className="shell onboarding">
			<Link className="brand" href="/">
				ConcursoLab
			</Link>
			<p className="status">Perfil de estudos · somente TI</p>
			{!loaded ? (
				<p role="status">Carregando seu perfil…</p>
			) : (
				<>
					<p className="step-counter">
						Etapa {order.indexOf(step) + 1} de {order.length}
					</p>
					<progress
						aria-label="Progresso do perfil"
						value={order.indexOf(step) + 1}
						max={order.length}
					/>
					<h1 tabIndex={-1} data-step={step} ref={heading}>
						{titles[step]}
					</h1>
					{state.message && (
						<p role="status" className="feedback">
							{state.message}
						</p>
					)}
					{storageError && (
						<p role="alert" className="feedback">
							Não foi possível salvar o perfil neste navegador. Você pode
							continuar, mas suas respostas podem ser perdidas ao sair.
						</p>
					)}
					{step === "review" ? (
						<>
							<dl className="profile-summary">
								{(
									[
										"education",
										"track",
										"goal",
										"region",
										"board",
										"experience",
										"minutes",
									] as const
								).map((field) => (
									<div key={field}>
										<dt>
											{
												{
													education: "Escolaridade",
													track: "Trilha",
													goal: "Objetivo",
													region: "Região",
													board: "Banca",
													experience: "Experiência",
													minutes: "Disponibilidade",
												}[field]
											}
										</dt>
										<dd>
											{catalog[field].find(
												(choice) => choice.id === state.profile[field],
											)?.label ?? "Não informado"}
										</dd>
									</div>
								))}
								{state.profile.notice && (
									<div>
										<dt>Edital informado (a verificar)</dt>
										<dd>{state.profile.notice}</dd>
									</div>
								)}
							</dl>
							<p className="note">Seu perfil não comprova elegibilidade.</p>
							<div className="onboarding-actions">
								<button
									type="button"
									onClick={() =>
										setState((current) => ({
											...current,
											step: "minutes",
											message: "",
										}))
									}
								>
									Editar disponibilidade
								</button>
								<button
									type="button"
									onClick={() =>
										setState((current) => ({
											...current,
											step: "goal",
											message: "",
										}))
									}
								>
									Editar objetivo
								</button>
							</div>
							<StudyPlan profile={state.profile} />
						</>
					) : (
						<>
							<fieldset className="choices">
								<legend>
									{optional
										? "Opcional: escolha uma preferência ou deixe em branco"
										: "Selecione uma opção"}
								</legend>
								{optional && (
									<>
										<label className="search">
											Buscar {step === "region" ? "região" : "banca"}
											<input
												type="search"
												value={query}
												onChange={(e) => setQuery(e.target.value)}
											/>
										</label>
										<label className="choice">
											<input
												type="radio"
												name={step}
												checked={!state.profile[step]}
												onChange={() =>
													dispatch({ type: "choose", field: step, value: "" })
												}
											/>{" "}
											Sem preferência
										</label>
										<p role="status" className="note">
											{options.length
												? `${options.length} opções encontradas.`
												: "Nenhuma opção encontrada."}
										</p>
										{state.profile[step] &&
											!options.some((x) => x.id === state.profile[step]) && (
												<p className="note">
													Sua escolha está preservada:{" "}
													{
														catalog[step].find(
															(x) => x.id === state.profile[step],
														)?.label
													}
													.
												</p>
											)}
									</>
								)}
								{options.map((choice) => (
									<label className="choice" key={choice.id}>
										<input
											type="radio"
											name={step}
											checked={state.profile[step] === choice.id}
											onChange={() =>
												dispatch({
													type: "choose",
													field: step,
													value: choice.id,
												})
											}
										/>
										{choice.label}
									</label>
								))}
							</fieldset>
							{step === "track" && (
								<p className="note">
									Escolha o conteúdo que deseja estudar. A escolaridade exigida
									varia por edital.
								</p>
							)}
							{step === "goal" && state.profile.goal === "known" && (
								<label className="search">
									Referência do edital
									<input
										value={state.profile.notice}
										maxLength={160}
										placeholder="Órgão e número/ano (sem dados pessoais)"
										onChange={(e) =>
											dispatch({
												type: "choose",
												field: "notice",
												value: e.target.value,
											})
										}
									/>
									<span className="note">
										Informação declarada por você, ainda não verificada no
										catálogo.
									</span>
								</label>
							)}
						</>
					)}
					<div className="onboarding-actions">
						{step !== "education" && (
							<button type="button" onClick={() => dispatch({ type: "back" })}>
								Voltar
							</button>
						)}
						{step === "review" ? (
							<button
								type="button"
								onClick={() => {
									setState(initial());
									setQuery("");
								}}
							>
								Recomeçar
							</button>
						) : (
							<button
								className="primary"
								type="button"
								disabled={!canAdvance(state)}
								onClick={() => dispatch({ type: "next" })}
							>
								Continuar
							</button>
						)}
					</div>
					<p className="note">
						Respostas salvas somente neste navegador, sem conta. Recomeçar apaga
						o perfil anterior. Não informe dados pessoais.
					</p>
				</>
			)}
		</main>
	);
}
