import Link from 'next/link';

export default function Home() {
  return (
    <main className="shell">
      <p className="brand">ConcursoLab</p>
      <section aria-labelledby="intro">
        <p className="status">Em desenvolvimento · base inicial</p>
        <h1 id="intro">Seu próximo concurso.<br />Sua área: TI.</h1>
        <p className="lead">
          Um espaço para organizar os estudos, praticar questões e acompanhar o progresso
          em concursos públicos de Tecnologia da Informação.
        </p>
      <Link className="primary cta" href="/onboarding">Montar meu perfil</Link>
      <Link className="secondary cta" href="/practice">Praticar questões</Link>
      </section>
      <section aria-labelledby="tracks">
        <h2 id="tracks">Trilhas previstas</h2>
        <ul className="tracks">
          <li>TI geral</li>
          <li>Técnico e suporte de TI</li>
          <li>Analista generalista</li>
          <li>Desenvolvimento de software</li>
          <li>Infraestrutura, redes e cloud</li>
          <li>Segurança da informação</li>
          <li>Banco de dados</li>
          <li>Dados e inteligência artificial</li>
          <li>Governança e auditoria de TI</li>
        </ul>
        <p className="note">As trilhas são propostas. O conteúdo e a elegibilidade dependerão do edital.</p>
      </section>
      <footer>Monte um perfil e veja um plano provisório de estudos. As questões revisadas e as métricas reais ainda não estão disponíveis.</footer>
    </main>
  );
}
