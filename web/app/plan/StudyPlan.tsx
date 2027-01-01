import type { Profile } from "../onboarding/model";
import { generatePlan } from "./model";
const phaseNames = {
	practice: "Prática",
	explanation: "Explicação",
	review: "Revisão",
} as const;

export default function StudyPlan({ profile }: { profile: Profile }) {
	const plan = generatePlan(profile);
	return (
		<section className="study-plan" aria-labelledby="study-plan-title">
			<h2 id="study-plan-title">Seu plano de estudos</h2>
			<p className="feedback">{plan.notice}</p>
			{plan.status === "ready" && (
				<>
					<p>
						<strong>{plan.totalMinutes} minutos no ciclo</strong> ·{" "}
						{plan.days.length} dias sugeridos. Faça um bloco por dia, no seu
						ritmo.
					</p>
					<p className="note">
						Distribuição proposta: 50% prática, 30% explicação e 20% revisão.
						Não representa peso ou frequência das provas.
					</p>
					<p className="note">
						Questões estimadas: não calculadas. Questões respondidas: ainda sem
						dados.
					</p>
					<ol className="plan-days">
						{plan.days.map((day, index) => (
							<li key={day.topic.id}>
								<h3>
									Dia {index + 1} · {day.topic.label}
								</h3>
								<p className="note">{day.reason}</p>
								<ul className="plan-phases">
									{day.sessions.map((session) => (
										<li key={session.kind}>
											{phaseNames[session.kind]}: {session.minutes} min
										</li>
									))}
								</ul>
							</li>
						))}
					</ol>
					<p className="note">
						Sugestão de atividades; o banco de questões e o registro de
						progresso ainda não estão disponíveis. Política {plan.policy}.
						Fonte: {plan.source}
						{plan.revision ? ` · Revisão ${plan.revision}` : ""}.
					</p>
				</>
			)}
		</section>
	);
}
