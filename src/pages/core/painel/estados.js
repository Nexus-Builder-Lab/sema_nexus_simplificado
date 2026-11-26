// Estados das verificações do Painel do Sistema na versão demonstrativa (Vercel).

export const ESTADOS = {
  OK: { rotulo: 'Ativo na demonstração', classe: 'ok' },
  SIMULADO_LOCAL: { rotulo: 'Simulado localmente', classe: 'atencao' },
  VERSAO_COMPLETA: { rotulo: 'Versão completa', classe: 'neutro' },
  DESATIVADO_DEMO: { rotulo: 'Desativado na demo', classe: 'neutro' },
  ATENCAO: { rotulo: 'Atenção', classe: 'atencao' },
  INDISPONIVEL: { rotulo: 'Indisponível', classe: 'erro' },
  NAO_CONFIGURADO: { rotulo: 'Não configurado', classe: 'neutro' },
  DESLIGADO: { rotulo: 'Desligado', classe: 'neutro' },
  VERIFICANDO: { rotulo: 'Verificando…', classe: 'neutro' },
};

export const estadoInfo = (estado) => ESTADOS[estado] ?? ESTADOS.VERIFICANDO;

/** Constrói o mapa componente -> status adaptado à edição demonstrativa na Vercel. */
export function mapaVerificacoes(painel, navegador) {
  const resumo = painel?.resumoDados ?? {};
  const integracoes = painel?.integracoes ?? {};
  const ia = painel?.ia ?? {};

  return {
    navegador: {
      id: 'navegador',
      nome: 'Navegador',
      estado: 'OK',
      resumo: 'Executando a interface React + Vite diretamente no navegador.',
    },
    web: {
      id: 'web',
      nome: 'Interface Web (Vercel)',
      estado: 'OK',
      resumo: 'Aplicação estática independente hospedada na Vercel (sem servidor Nginx/Docker).',
      detalhes: { ambiente: painel?.sistema?.ambiente ?? 'Vercel' },
    },
    api: {
      id: 'api',
      nome: 'API (Java 21 + Spring Boot)',
      estado: 'VERSAO_COMPLETA',
      resumo:
        integracoes.apiJava?.detalhe ??
        'Disponível na versão completa; nesta demonstração as regras rodam localmente no navegador.',
      detalhes: { stack: 'Java 21 · Spring Boot 3.5', execucao: 'Simulada localmente' },
    },
    banco: {
      id: 'banco',
      nome: 'Banco (Oracle 23ai / Local)',
      estado: 'SIMULADO_LOCAL',
      resumo:
        integracoes.banco?.detalhe ??
        'Oracle Database 23ai Free pertence à versão completa; substituído por localStorage + IndexedDB.',
      detalhes: {
        demandas: resumo.demandas ?? 0,
        documentos: resumo.documentos ?? 0,
        usuariosAtivos: resumo.usuarios ?? 0,
      },
    },
    ia: {
      id: 'ia',
      nome: 'IA Local (Ollama)',
      estado: 'DESATIVADO_DEMO',
      resumo:
        ia.ollama?.detalhe ??
        'Modelos locais via Ollama pertencem à versão completa e estão desativados na demonstração.',
      detalhes: { provedorConfigurado: 'DESATIVADO_DEMO' },
    },
    claude: {
      id: 'claude',
      nome: 'IA Externa (Claude)',
      estado: 'DESATIVADO_DEMO',
      resumo:
        ia.claude?.detalhe ??
        'Integração externa com Claude pertence à versão completa e está desativada nesta demonstração.',
    },
    armazenamento: {
      id: 'armazenamento',
      nome: 'Armazenamento (IndexedDB / Docker)',
      estado: 'SIMULADO_LOCAL',
      resumo:
        integracoes.armazenamento?.detalhe ??
        'Arquivos e fotos persistidos localmente em IndexedDB (volume Docker na versão completa).',
    },
    inpe: {
      id: 'inpe',
      nome: 'INPE (Queimadas / DETER)',
      estado: 'SIMULADO_LOCAL',
      resumo:
        integracoes.inpe?.detalhe ??
        'Utiliza amostra estática local de MT (sincronização automática na versão completa).',
      detalhes: { totalRegistros: 11 },
    },
    esri: {
      id: 'esri',
      nome: 'Esri (satélite)',
      estado: 'DESATIVADO_DEMO',
      resumo:
        integracoes.sateliteEsri?.detalhe ??
        'Proxy de satélite Esri desativado na demonstração pública.',
      ...navegador?.esri,
    },
    osm: {
      id: 'osm',
      nome: 'OpenStreetMap',
      estado: 'VERIFICANDO',
      ...navegador?.osm,
    },
  };
}

export function duracao(segundos) {
  if (segundos == null) return '—';
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min`;
  return `${segundos} s`;
}

export const segundosDe = (ms) =>
  ms == null ? '—' : `${(ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`;
