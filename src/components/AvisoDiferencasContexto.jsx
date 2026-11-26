import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import DiferencasVersaoModal from './DiferencasVersaoModal.jsx';

const CONTEXTOS = [
  {
    match: (p) => p === '/',
    modulo: 'Visão Geral · Versão Simplificada',
    simplificada:
      'Indicadores, prazos, atividades e anomalias da Sentinela são calculados em tempo real sobre o armazenamento local (localStorage) deste navegador.',
    completa:
      'Na versão completa, os dados vêm do Oracle 23ai via API Java/Spring Boot, com rotina agendada e síntese narrativa por IA (Ollama/Claude).',
  },
  {
    match: (p) => p.startsWith('/intelligence'),
    modulo: 'SEMA Intelligence · Diferenças desta área',
    simplificada:
      'Mapa de MT offline (142 municípios IBGE) + amostra estática local do INPE + OpenStreetMap online. Visão de satélite Esri desativada.',
    completa:
      'Na versão completa, a API sincroniza focos e DETER automaticamente com o INPE e o Nginx fornece satélite Esri autenticado (ESRI_API_KEY).',
  },
  {
    match: (p) => p.startsWith('/flux'),
    modulo: 'SEMA Flux · Diferenças desta área',
    simplificada:
      'Cadastro, polígonos GeoJSON, Kanban, prazos, checklists e fotos (IndexedDB) funcionam localmente. Agentes de Triagem, Distribuição e Minuta por IA estão desativados.',
    completa:
      'Na versão completa, os fluxos gravam no Oracle 23ai e os agentes de IA sugerem classificação, equipe/fiscal e minutas com Ollama ou Claude.',
  },
  {
    match: (p) => p.startsWith('/docia'),
    modulo: 'SEMA DocIA · Diferenças desta área',
    simplificada:
      'Upload/download (IndexedDB), busca lexical, Análise Documental por regras e Comparação A×B rodam no navegador. Assistente DocIA e explicação por LLM estão desativados.',
    completa:
      'Na versão completa, o servidor extrai PDFs via Apache PDFBox, usa busca semântica vetorial e responde perguntas com citações via Ollama/Claude.',
  },
  {
    match: (p) => p.startsWith('/admin'),
    modulo: 'Administração · Diferenças desta área',
    simplificada:
      'Alterações em usuários, setores, equipes e auditoria valem apenas neste navegador. O controle de acesso é demonstrativo no cliente.',
    completa:
      'Na versão completa, a autenticação usa JWT stateless, senhas BCrypt e autorização imposta pelo Spring Security no backend.',
  },
  {
    match: (p) => p.startsWith('/sistema/painel'),
    modulo: 'Painel do Sistema · Arquitetura Comparada',
    simplificada:
      'Exibe o mapa arquitetural completo do SEMA Nexus indicando o que está simulado localmente na Vercel e o que pertence à infraestrutura completa.',
    completa:
      'Na versão completa, o painel executa health checks ao vivo no Oracle 23ai, Ollama, Claude, sincronizador INPE e volumes Docker.',
  },
];

/** Faixa contextual que destaca as diferenças da versão simplificada na tela atual. */
export default function AvisoDiferencasContexto() {
  const { pathname } = useLocation();
  const [recolhido, setRecolhido] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);

  const ctx = CONTEXTOS.find((c) => c.match(pathname)) ?? CONTEXTOS[0];

  return (
    <>
      <aside className="nx-diff-context mb-3" aria-label="Diferenças da versão simplificada">
        <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <span className="nx-diff-pill">Versão Simplificada</span>
            <strong className="small">{ctx.modulo}</strong>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary py-0 px-2"
              onClick={() => setModalAberto(true)}
            >
              <Info size={13} className="me-1" aria-hidden="true" />
              Comparativo completo
            </button>
            <button
              type="button"
              className="btn btn-sm btn-link text-body-secondary p-0 text-decoration-none"
              aria-expanded={!recolhido}
              onClick={() => setRecolhido((v) => !v)}
            >
              {recolhido ? (
                <>
                  Detalhes <ChevronDown size={14} aria-hidden="true" />
                </>
              ) : (
                <>
                  Recolher <ChevronUp size={14} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
        {!recolhido && (
          <div className="row g-2 mt-1 small">
            <div className="col-lg-6">
              <span className="fw-semibold">Nesta edição (Vercel):</span> {ctx.simplificada}
            </div>
            <div className="col-lg-6 text-body-secondary">
              <span className="fw-semibold text-body">Na versão completa:</span> {ctx.completa}
            </div>
          </div>
        )}
      </aside>
      <DiferencasVersaoModal show={modalAberto} onClose={() => setModalAberto(false)} />
    </>
  );
}
