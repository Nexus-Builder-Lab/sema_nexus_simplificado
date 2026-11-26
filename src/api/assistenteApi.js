import { getDocumentos } from '../repositories/demoStore.js';

export async function perguntar(pergunta, { demandaId } = {}) {
  const termo = String(pergunta ?? '').trim().toLowerCase();
  const docs = getDocumentos();
  const relacionados = docs
    .filter(
      (d) =>
        termo.length >= 3 &&
        `${d.titulo} ${d.descricao ?? ''} ${d.textoExtraido ?? ''}`
          .toLowerCase()
          .includes(termo.split(/\s+/)[0]),
    )
    .slice(0, 3)
    .map((d) => ({
      documentoId: d.id,
      titulo: d.titulo,
      trecho: (d.textoExtraido ?? d.descricao ?? '').slice(0, 140),
      similaridadeSemantica: null,
    }));

  return {
    resposta: demandaId
      ? 'O Assistente DocIA com Inteligência Artificial (Ollama / Claude) pertence à versão completa do SEMA Nexus e está desativado nesta versão demonstrativa na Vercel. Você ainda pode consultar os documentos vinculados diretamente nesta demanda ou abrir a Análise Documental por Regras.'
      : 'O Assistente DocIA com Inteligência Artificial (Ollama / Provedores Externos) pertence à versão completa do SEMA Nexus e está desativado nesta versão demonstrativa hospedada na Vercel. Utilize a Gestão Documental (pesquisa textual), a Análise Documental por Regras ou a Comparação Documental para explorar os documentos com processamento local.',
    modo: 'IA desativada na demonstração',
    agente: 'DEMONSTRATIVO',
    modelo: null,
    recuperacao: 'LEXICAL',
    referencias: relacionados,
    passos: [],
    execucaoId: null,
  };
}

export function perguntarStream(pergunta, { demandaId, historico, signal, onEvento } = {}) {
  onEvento?.('inicio', { agente: 'docia' });
  return perguntar(pergunta, { demandaId, historico, signal });
}

export async function avaliarResposta() {
  return null;
}
