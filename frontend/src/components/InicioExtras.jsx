import logoPowerFit from "../assets/logo.png";

/* Ícones em SVG (herdam a cor do texto) */
const propsIcone = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

function IconeAnamnese() {
  return (
    <svg {...propsIcone}>
      <rect x="5" y="4" width="14" height="17" rx="2.5" />
      <path d="M9 4V3h6v1M9 11h6M9 15h4" />
    </svg>
  );
}

function IconeAvaliacao() {
  return (
    <svg {...propsIcone}>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    </svg>
  );
}

function IconeSeta() {
  return (
    <svg {...propsIcone}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}

const redesSociais = [
  {
    nome: "YouTube",
    icone: (
      <svg {...propsIcone}>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10 9.5v5l4.5-2.5z" />
      </svg>
    ),
  },
  {
    nome: "Instagram",
    icone: (
      <svg {...propsIcone}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    nome: "X",
    icone: (
      <svg {...propsIcone}>
        <path d="M5 4l14 16M19 4L5 20" />
      </svg>
    ),
  },
  {
    nome: "Facebook",
    icone: (
      <svg {...propsIcone}>
        <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5l.5-3.5H14V8.8c0-.2.1-.3.3-.3z" />
      </svg>
    ),
  },
  {
    nome: "LinkedIn",
    icone: (
      <svg {...propsIcone}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path d="M8 10.5V16M8 7.8v.1M11.5 16v-3.2a2 2 0 0 1 4 0V16M11.5 10.5V16" />
      </svg>
    ),
  },
];

export default function InicioExtras() {
  return (
    <>
      {/* ===== Portal: funcionalidades ===== */}
      <section className="portal">
        <div className="portal-topo">
          <h2 className="portal-titulo">
            <strong>O portal que</strong> melhora seu desenvolvimento
          </h2>

          <div className="portal-chamada">
            <span className="portal-chamada-icone">
              <IconeSeta />
            </span>

            <p>
              Conheça as <strong>funcionalidades</strong> que você terá com a
              Power Fit
            </p>
          </div>
        </div>

        <div className="portal-grid">
          <article className="portal-card">
            <span className="portal-icone">
              <IconeAnamnese />
            </span>

            <h3>Anamnese</h3>
            <p>Faça uma anamnese online com precisão e facilidade.</p>
          </article>

          <article className="portal-card portal-card-destaque">
            <img
              className="portal-destaque-logo"
              src={logoPowerFit}
              alt=""
              aria-hidden="true"
            />

            <p className="portal-destaque-texto">
              Você mais próximo
              <br />
              de seus alunos e instrutores
            </p>
          </article>

          <article className="portal-card">
            <span className="portal-icone">
              <IconeAvaliacao />
            </span>

            <h3>Avaliação Física</h3>
            <p>Prepare uma avaliação física completa e totalmente online.</p>
          </article>
        </div>
      </section>

      {/* ===== Rodapé ===== */}
      <footer className="rodape">
        <div className="rodape-topo">
          <p className="rodape-chamada">
            Acompanhe a Power Fit
            <strong>nas redes sociais</strong>
          </p>

          <div className="rodape-redes">
            <div className="rodape-icones">
              {redesSociais.map((rede) => (
                <a
                  key={rede.nome}
                  href="#"
                  className="rodape-rede"
                  aria-label={rede.nome}
                  title={rede.nome}
                  onClick={(event) => event.preventDefault()}
                >
                  {rede.icone}
                </a>
              ))}
            </div>

            <p className="rodape-playlist">
              Confira nossa <strong>playlist especial para treinos</strong>{" "}
              aqui
            </p>
          </div>

          <p className="rodape-destaque">
            Gestão de alunos e prescrição de treinos em um só lugar.
          </p>
        </div>

        <div className="rodape-meio">
          <div className="rodape-bloco">
            <h4>Onde estamos</h4>
            <p>
              Rua dos Treinos, 123
              <br />
              Sala 45 - Centro
              <br />
              CEP 00000-000
              <br />
              São Paulo - SP
            </p>
          </div>

          <div className="rodape-bloco">
            <h4>Horário de atendimento</h4>
            <p>
              Segunda à sexta
              <br />
              Das 8h às 18h
            </p>

            <p className="rodape-mapa">
              Visualize a{" "}
              <a href="#" onClick={(event) => event.preventDefault()}>
                localização no mapa
              </a>
            </p>
          </div>

          <div className="rodape-contato">
            <a
              className="rodape-botao rodape-botao-cheio"
              href="mailto:contato@powerfit.example"
            >
              Fale com a gente
            </a>

            <a
              className="rodape-botao rodape-botao-contorno"
              href="mailto:trabalhe@powerfit.example"
            >
              Trabalhe na Power Fit
            </a>
          </div>
        </div>

        <p className="rodape-copy">©2026 Power Fit</p>
      </footer>
    </>
  );
}