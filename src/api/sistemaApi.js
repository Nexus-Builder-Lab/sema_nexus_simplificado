import {
  getAuditoria,
  getDemandas,
  getDocumentos,
  getEquipes,
  getNotificacoes,
  getSetores,
  getUsuarios,
} from '../repositories/demoStore.js';
import { PONTOS_INPE_SEED } from '../data/seed/inpeNotificacoesSeed.js';

export async function obterPainel() {
  const demandas = getDemandas();
  const docs = getDocumentos();
  const usuarios = getUsuarios();
  const equipes = getEquipes();
  const setores = getSetores();
  const notificacoes = getNotificacoes();
  const auditoria = getAuditoria();

  return {
    geradoEm: new Date().toISOString().slice(0, 19),
    edicaoDemonstrativa: true,
    sistema: {
      nome: 'SEMA Nexus — Versão Demonstrativa (SEMA ALERTA)',
      versao: '1.0.0-vercel-demo',
      ambiente: 'Vercel (Frontend Standalone)',
      perfilSpring: 'sem-backend-local',
      autenticacao: 'Demonstrativa local (sem JWT real)',
      modoDemonstrativo: true,
      tempoAtivoSegundos: Math.floor(performance.now() / 1000),
      java: 'Java 21 + Spring Boot 3.5 (Versão completa)',
      banco: 'localStorage + IndexedDB (substitui Oracle 23ai nesta demo)',
      migrations: 'V1–V16 (Versão completa)',
    },
    modulos: [
      {
        id: 'core',
        nome: 'Núcleo, Autenticação e Administração',
        rotulo: 'Core',
        situacao: 'SIMULADO_LOCAL',
        descricao:
          'Autenticação demonstrativa nos 5 perfis, gestão de usuários, setores, equipes e trilha de auditoria persistidos em localStorage.',
        rotas: ['/login', '/', '/admin', '/admin/estrutura', '/admin/perfis', '/admin/auditoria', '/sistema/painel'],
        entidades: `${usuarios.length} usuário(s), ${setores.length} setor(es), ${equipes.length} equipe(s), ${auditoria.length} registro(s) de auditoria`,
      },
      {
        id: 'intelligence',
        nome: 'SEMA Intelligence (Indicadores e Mapa MT)',
        rotulo: 'Intelligence',
        situacao: 'OK',
        descricao:
          'Dashboards executivos, gráficos Chart.js, mapa interativo de Mato Grosso (142 municípios IBGE locais), amostra INPE e exportação CSV.',
        rotas: ['/intelligence', '/intelligence/inteligencia-ambiental', '/intelligence/indicadores', '/intelligence/relatorios'],
        entidades: `${demandas.length} demanda(s) georreferenciadas/mapeadas, ${PONTOS_INPE_SEED.length} registros INPE na amostra local`,
      },
      {
        id: 'flux',
        nome: 'SEMA Flux (Ciclo Completo de Demandas)',
        rotulo: 'Flux',
        situacao: 'SIMULADO_LOCAL',
        descricao:
          'Cadastro com polígono GeoJSON, triagem, distribuição, Kanban, prazos, produtividade, checklist por categoria e fotos em IndexedDB.',
        rotas: ['/flux/demandas', '/flux/kanban', '/flux/prazos', '/flux/produtividade', '/flux/painel'],
        entidades: `${demandas.length} demanda(s) ativas com persistência local`,
      },
      {
        id: 'docia',
        nome: 'SEMA DocIA (Gestão, Análise e Comparação Documental)',
        rotulo: 'DocIA',
        situacao: 'SIMULADO_LOCAL',
        descricao:
          'Biblioteca documental, upload com IndexedDB, análise determinística por regras e comparação A×B. Recursos de IA generativa desativados com aviso.',
        rotas: ['/docia/documentos', '/docia/analise', '/docia/comparacao', '/docia/assistente'],
        entidades: `${docs.length} documento(s) cadastrados na biblioteca local`,
      },
    ],
    ia: {
      modo: 'DESATIVADO_DEMO',
      ativo: false,
      provedor: 'Desativado na edição demonstrativa',
      modelo: 'Ollama / Claude (exclusivos da versão completa)',
      ollama: {
        situacao: 'DESATIVADO_DEMO',
        url: 'Rede interna Docker (versão completa)',
        detalhe: 'Modelos locais via Ollama pertencem à versão completa e estão desativados na demonstração pública.',
      },
      claude: {
        situacao: 'DESATIVADO_DEMO',
        detalhe: 'Provedor externo de IA desativado na demonstração para não exigir backend nem expor chaves de API.',
      },
      embeddings: {
        situacao: 'DESATIVADO_DEMO',
        detalhe: 'Busca híbrida vetorial desativada; pesquisa textual lexical ativa localmente.',
      },
      agentes: [
        {
          id: 'triagem',
          nome: 'Agente de Triagem',
          situacao: 'DESATIVADO_DEMO',
          descricao: 'Sugestão de categoria, prioridade e duplicatas espaciais (versão completa).',
        },
        {
          id: 'distribuicao',
          nome: 'Agente de Distribuição',
          situacao: 'DESATIVADO_DEMO',
          descricao: 'Sugestão de equipe, fiscal e prazo por carga de trabalho (versão completa).',
        },
        {
          id: 'minuta',
          nome: 'Agente de Minuta de Vistoria',
          situacao: 'DESATIVADO_DEMO',
          descricao: 'Rascunho de relatório técnico Markdown (versão completa).',
        },
        {
          id: 'sentinela',
          nome: 'Sentinela Territorial',
          situacao: 'SIMULADO_LOCAL',
          descricao: 'Anomalias calculadas por regras locais; narrativa LLM desativada na demonstração.',
        },
        {
          id: 'docia',
          nome: 'Assistente DocIA',
          situacao: 'DESATIVADO_DEMO',
          descricao: 'Perguntas e respostas sobre documentos com citações (versão completa).',
        },
        {
          id: 'global',
          nome: 'Assistente Global (Ctrl+K)',
          situacao: 'DESATIVADO_DEMO',
          descricao: 'Consultas em linguagem natural sobre a base (versão completa).',
        },
      ],
    },
    integracoes: {
      banco: {
        nome: 'Oracle Database 23ai Free',
        situacao: 'VERSAO_COMPLETA',
        detalhe: 'Banco oficial com migrations Flyway V1–V16 na versão completa; substituído por localStorage/IndexedDB nesta edição.',
      },
      apiJava: {
        nome: 'API Backend (Java 21 + Spring Boot 3.5)',
        situacao: 'VERSAO_COMPLETA',
        detalhe: 'Serviços REST, segurança JWT, auditoria e orquestração da versão completa; simulados no navegador na demo Vercel.',
      },
      docker: {
        nome: 'Docker Compose & Armazenamento Interno',
        situacao: 'VERSAO_COMPLETA',
        detalhe: 'Containers de aplicação, banco e volumes de anexos da versão completa; na demo o app roda estático na Vercel.',
      },
      inpe: {
        nome: 'INPE — Queimadas e TerraBrasilis (DETER)',
        situacao: 'SIMULADO_LOCAL',
        detalhe: `Amostra estática local com ${PONTOS_INPE_SEED.length} registros representativos de MT. Sincronização automática disponível na versão completa.`,
      },
      armazenamento: {
        nome: 'Persistência Local (localStorage + IndexedDB)',
        situacao: 'SIMULADO_LOCAL',
        detalhe: 'Armazena usuários, demandas, documentos e fotos localmente no navegador, sobrevivendo a recarregamentos.',
      },
      sateliteEsri: {
        nome: 'Esri World Imagery (Satélite)',
        situacao: 'DESATIVADO_DEMO',
        detalhe: 'Exige proxy Nginx autenticado (ESRI_API_KEY) da versão completa; desativado na edição pública.',
      },
      osm: {
        nome: 'OpenStreetMap (Mapa de fundo online)',
        situacao: 'OK',
        detalhe: 'Carregado diretamente pelo navegador quando ativado no controle do mapa.',
      },
    },
    resumoDados: {
      demandas: demandas.length,
      documentos: docs.length,
      usuarios: usuarios.length,
      equipes: equipes.length,
      notificacoesNaoLidas: notificacoes.filter((n) => !n.lida).length,
    },
  };
}

export async function avaliarAgentes() {
  return {
    executadoEm: new Date().toISOString().slice(0, 19),
    modo: 'DEMONSTRATIVO',
    observacao:
      'Autoverificação de LLM desativada na edição demonstrativa da Vercel (sem servidor Ollama/Claude conectado).',
    total: 0,
    aprovados: 0,
    casos: [],
  };
}
