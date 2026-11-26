export async function statusAgentes() {
  return {
    modo: 'DEMONSTRATIVO',
    iaDesativada: true,
    descricao:
      'Versão demonstrativa na Vercel: os agentes de IA (Ollama local e provedores externos) pertencem à versão completa e estão desativados aqui.',
    agentes: [],
  };
}

export async function assistenteGlobal(pergunta) {
  const texto = String(pergunta ?? '').trim();
  const lower = texto.toLowerCase();
  const links = [];

  if (lower.includes('prazo') || lower.includes('atras')) {
    links.push({ tipo: 'ROTA', rotulo: 'Abrir Controle de Prazos', url: '/flux/prazos' });
  }
  if (lower.includes('demand') || lower.includes('vistoria') || lower.includes('kanban')) {
    links.push({ tipo: 'ROTA', rotulo: 'Listar Demandas', url: '/flux/demandas' });
    links.push({ tipo: 'ROTA', rotulo: 'Abrir Fluxo Kanban', url: '/flux/kanban' });
  }
  if (lower.includes('doc') || lower.includes('laudo') || lower.includes('parecer')) {
    links.push({ tipo: 'ROTA', rotulo: 'Gestão Documental', url: '/docia/documentos' });
    links.push({ tipo: 'ROTA', rotulo: 'Análise Documental por Regras', url: '/docia/analise' });
  }
  if (lower.includes('mapa') || lower.includes('inpe') || lower.includes('queimada') || lower.includes('desmat')) {
    links.push({
      tipo: 'ROTA',
      rotulo: 'Mapa de Inteligência Ambiental',
      url: '/intelligence/inteligencia-ambiental',
    });
  }
  if (links.length === 0) {
    links.push(
      { tipo: 'ROTA', rotulo: 'Demandas (SEMA Flux)', url: '/flux/demandas' },
      { tipo: 'ROTA', rotulo: 'Gestão Documental (DocIA)', url: '/docia/documentos' },
      { tipo: 'ROTA', rotulo: 'Painel do Sistema', url: '/sistema/painel' },
    );
  }

  return {
    modo: 'DEMONSTRATIVO',
    modelo: 'IA desativada nesta edição',
    resposta:
      'O Assistente Global com Inteligência Artificial (Ollama local / Claude) faz parte da versão completa do SEMA Nexus com backend Java e está desativado nesta versão demonstrativa hospedada na Vercel. Utilize a Pesquisa Global (Ctrl+/) ou os atalhos abaixo para consultar demandas, prazos e documentos.',
    avisos: [
      'Recurso de IA generativa desativado no ambiente demonstrativo público (sem backend e sem custo de inferência).',
    ],
    links,
    aviso: 'SEMA NEXUS — Versão Demonstrativa.',
  };
}
