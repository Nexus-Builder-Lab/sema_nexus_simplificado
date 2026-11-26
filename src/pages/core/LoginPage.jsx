import {
  ArrowRight,
  Briefcase,
  ClipboardCheck,
  Eye,
  FileSearch,
  LineChart,
  LogIn,
  Radar,
  ShieldCheck,
  TriangleAlert,
  Workflow,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import * as authApi from '../../api/authApi.js';
import { mensagemDeErro } from '../../api/httpClient.js';
import { useAuth } from '../../auth/useAuth.js';
import Logo from '../../components/Logo.jsx';
import DiferencasVersaoModal from '../../components/DiferencasVersaoModal.jsx';
import DemoBanner from '../../layout/DemoBanner.jsx';
import ContornoMT from './ContornoMT.jsx';
import { validarLogin } from './validarLogin.js';

const ICONES_PERFIL = {
  ADMIN: ShieldCheck,
  GESTOR: Briefcase,
  FISCAL: ClipboardCheck,
  ANALISTA: LineChart,
  CONSULTA: Eye,
};

const MODULOS = [
  {
    icone: Radar,
    nome: 'SEMA Intelligence',
    texto: 'Indicadores, mapa de ocorrências dos 142 municípios e relatórios gerenciais.',
  },
  {
    icone: Workflow,
    nome: 'SEMA Flux',
    texto: 'Demandas, fluxo de trabalho, prazos e produtividade por setor.',
  },
  {
    icone: FileSearch,
    nome: 'SEMA DocIA',
    texto: 'Gestão documental, análise, comparação e assistente demonstrativo.',
  },
];

function mensagemDeLogin(error) {
  const status = error?.response?.status;
  if (status === 401) return 'E-mail ou senha inválidos.';
  if (status === 403) return 'Usuário inativo. Procure o administrador.';
  if (status === 400) return mensagemDeErro(error, 'Dados inválidos. Revise os campos.');
  return mensagemDeErro(error, 'Não foi possível entrar. Tente novamente.');
}

/** Rota para onde voltar após o login (a que o usuário tentou abrir). */
function destinoAposLogin(location) {
  const from = location.state?.from;
  if (!from?.pathname || from.pathname === '/login') return '/';
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
}

export default function LoginPage() {
  const { autenticado, login, loginDemo, sessaoExpirada } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailId = useId();
  const senhaId = useId();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [perfisDemo, setPerfisDemo] = useState([]);
  const [diferencasAberto, setDiferencasAberto] = useState(false);

  // Os cartões de "Modo demonstração" só aparecem quando a API informa `demo: true`.
  useEffect(() => {
    let ativo = true;
    authApi
      .config()
      .then((cfg) => {
        if (!ativo) return;
        setPerfisDemo(cfg?.demo === true && Array.isArray(cfg.perfisDemo) ? cfg.perfisDemo : []);
      })
      .catch(() => ativo && setPerfisDemo([]));
    return () => {
      ativo = false;
    };
  }, []);

  if (autenticado && !enviando) {
    return <Navigate to={destinoAposLogin(location)} replace />;
  }

  async function executar(acao) {
    setErroGeral('');
    setEnviando(true);
    try {
      await acao();
      navigate(destinoAposLogin(location), { replace: true });
    } catch (error) {
      setErroGeral(mensagemDeLogin(error));
      setEnviando(false);
    }
  }

  function aoEnviar(event) {
    event.preventDefault();
    const encontrados = validarLogin({ email, senha });
    setErros(encontrados);
    setErroGeral('');
    if (Object.keys(encontrados).length > 0) return;
    executar(() => login(email.trim(), senha));
  }

  return (
    <div className="nx-login">
      <DemoBanner comAcoes={false} />
      <div className="nx-login-grid">
        <section className="nx-login-hero" aria-label="Apresentação do SEMA ALERTA">
          <ContornoMT />
          <div className="nx-login-hero-body">
            <Logo subtitulo="Versão Simplificada · Mato Grosso" />
            <h1>Plataforma Inteligente de Gestão, Análise e Apoio à Decisão Ambiental</h1>
            <p className="nx-login-lead">
              <strong>Edição demonstrativa simplificada (Vercel):</strong> preserva o visual e os
              fluxos principais do SEMA Nexus rodando 100% no navegador, sem API Java, Oracle 23ai
              ou Agentes de IA ativos.
            </p>
            <ul className="nx-login-pillars list-unstyled">
              {MODULOS.map(({ icone: Icone, nome, texto }) => (
                <li key={nome} className="nx-login-pillar">
                  <span className="nx-login-pillar-ico" aria-hidden="true">
                    <Icone size={20} />
                  </span>
                  <span>
                    <strong>{nome}</strong>
                    <span>{texto}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <footer className="nx-login-hero-foot">
            Protótipo demonstrativo com dados fictícios. Amazônia · Cerrado · Pantanal.
          </footer>
        </section>

        <main className="nx-login-panel">
          <section className="nx-login-card" aria-labelledby="login-titulo">
            <div className="nx-login-simplified-callout" role="note" aria-label="Aviso de versão simplificada">
              <div className="d-flex align-items-start gap-2">
                <TriangleAlert size={18} className="flex-shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <strong className="d-block">
                    ATENÇÃO: ESTA É APENAS UMA VERSÃO SIMPLIFICADA DE DEMONSTRAÇÃO
                  </strong>
                  <p className="small mb-2 mt-1">
                    Esta edição roda 100% no navegador (sem backend Java, sem Oracle 23ai, sem
                    Docker e com Agentes de IA desativados). Todas as ações são fictícias e salvas
                    apenas localmente neste navegador.
                  </p>
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    <span className="nx-diff-pill">Sem API Java / Oracle 23ai</span>
                    <span className="nx-diff-pill">IA Ollama/Claude desativada</span>
                    <span className="nx-diff-pill">Dados salvos no navegador</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-warning fw-semibold"
                    onClick={() => setDiferencasAberto(true)}
                  >
                    Ver todas as diferenças da versão completa
                  </button>
                </div>
              </div>
            </div>

            <h2 id="login-titulo" className="h4 mb-1">
              Acesso ao sistema
            </h2>
            <p className="text-body-secondary mb-4">Entre com seu e-mail e senha.</p>

            {sessaoExpirada && !erroGeral && (
              <div className="alert alert-warning" role="alert">
                Sua sessão expirou. Entre novamente.
              </div>
            )}
            {erroGeral && (
              <div className="alert alert-danger" role="alert">
                {erroGeral}
              </div>
            )}

            <form onSubmit={aoEnviar} noValidate>
              <div className="mb-3">
                <label htmlFor={emailId} className="form-label">
                  E-mail
                </label>
                <input
                  id={emailId}
                  type="email"
                  className={`form-control${erros.email ? ' is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  maxLength={254}
                  aria-invalid={erros.email ? 'true' : undefined}
                  aria-describedby={erros.email ? `${emailId}-erro` : undefined}
                  disabled={enviando}
                />
                {erros.email && (
                  <div id={`${emailId}-erro`} className="invalid-feedback">
                    {erros.email}
                  </div>
                )}
              </div>
              <div className="mb-3">
                <label htmlFor={senhaId} className="form-label">
                  Senha
                </label>
                <input
                  id={senhaId}
                  type="password"
                  className={`form-control${erros.senha ? ' is-invalid' : ''}`}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete="current-password"
                  maxLength={128}
                  aria-invalid={erros.senha ? 'true' : undefined}
                  aria-describedby={erros.senha ? `${senhaId}-erro` : undefined}
                  disabled={enviando}
                />
                {erros.senha && (
                  <div id={`${senhaId}-erro`} className="invalid-feedback">
                    {erros.senha}
                  </div>
                )}
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                {enviando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Entrando...
                  </>
                ) : (
                  <>
                    <LogIn size={16} className="me-2" aria-hidden="true" />
                    Entrar
                  </>
                )}
              </button>
            </form>

            {perfisDemo.length > 0 && (
              <section aria-labelledby="demo-titulo">
                <h3 id="demo-titulo" className="nx-login-divider">
                  Modo demonstração
                </h3>
                <div className="nx-demo-profiles">
                  {perfisDemo.map(({ perfil, nome, descricao }) => {
                    const Icone = ICONES_PERFIL[perfil] ?? Eye;
                    return (
                      <button
                        key={perfil}
                        type="button"
                        className="nx-demo-profile"
                        onClick={() => executar(() => loginDemo(perfil))}
                        disabled={enviando}
                        aria-label={`Entrar como ${nome ?? perfil}`}
                      >
                        <span className="nx-demo-profile-ico" aria-hidden="true">
                          <Icone size={18} />
                        </span>
                        <span className="nx-demo-profile-txt">
                          <strong>{nome ?? perfil}</strong>
                          <span>{descricao}</span>
                        </span>
                        <ArrowRight size={16} className="nx-demo-profile-seta" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <p className="nx-login-note">
              <TriangleAlert size={15} aria-hidden="true" />
              <span>
                <strong>Versão Demonstrativa (Vercel):</strong> dados fictícios persistidos
                localmente no navegador. Para login manual, utilize{' '}
                <code>admin@semanexus.demo</code> (ou qualquer e-mail dos perfis acima) com a senha{' '}
                <code>demo1234</code>.
              </span>
            </p>
          </section>
        </main>
      </div>
      <DiferencasVersaoModal show={diferencasAberto} onClose={() => setDiferencasAberto(false)} />
    </div>
  );
}
