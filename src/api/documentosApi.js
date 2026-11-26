import { MUNICIPIOS_SEED } from '../data/seed/catalogosSeed.js';
import { obterBlob, salvarBlob } from '../repositories/blobRepo.js';
import {
  getDemandas,
  getDocumentos,
  proximoIdDe,
  registrarAuditoria,
  saveDemandas,
  saveDocumentos,
  usuarioAtual,
} from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

const semAcento = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function resumoDoc(d) {
  return {
    id: d.id,
    titulo: d.titulo,
    descricao: d.descricao,
    categoria: d.categoria,
    tipo: d.tipo,
    dataDocumento: d.dataDocumento,
    municipio: d.municipio,
    responsavel: d.responsavel,
    nomeArquivo: d.nomeArquivo,
    mime: d.mime,
    tamanho: d.tamanho,
    palavrasChave: d.palavrasChave ?? [],
    criadoEm: d.criadoEm,
  };
}

function demandasVinculadas(docId) {
  return getDemandas()
    .filter((dem) => (dem.documentoIds ?? []).includes(Number(docId)))
    .map((dem) => ({ id: dem.id, numero: dem.numero, titulo: dem.titulo }));
}

export async function listarDocumentos(params = {}) {
  const docs = getDocumentos();
  const q = semAcento(params.q ?? '').trim();
  let lista = docs.filter((d) => {
    if (q) {
      const alvo = semAcento(
        `${d.titulo} ${d.descricao ?? ''} ${(d.palavrasChave ?? []).join(' ')} ${d.textoExtraido ?? ''}`,
      );
      if (!alvo.includes(q)) return false;
    }
    if (params.categoria && d.categoria !== params.categoria) return false;
    if (params.tipo && d.tipo !== params.tipo) return false;
    if (params.municipioId && String(d.municipio?.id ?? '') !== String(params.municipioId)) {
      return false;
    }
    if (params.de && (d.dataDocumento ?? '') < params.de) return false;
    if (params.ate && (d.dataDocumento ?? '') > params.ate) return false;
    return true;
  });

  const [campo, dir] = String(params.sort || 'criadoEm,desc').split(',');
  const fator = dir === 'asc' ? 1 : -1;
  lista = [...lista].sort((a, b) =>
    fator * String(a[campo] ?? '').localeCompare(String(b[campo] ?? ''), 'pt-BR', { numeric: true }),
  );

  const page = Math.max(0, Number(params.page ?? 0));
  const size = Math.max(1, Number(params.size ?? 20));
  return {
    content: lista.slice(page * size, page * size + size).map(resumoDoc),
    page,
    size,
    totalElements: lista.length,
    totalPages: Math.max(1, Math.ceil(lista.length / size)),
  };
}

export async function detalharDocumento(id) {
  const doc = getDocumentos().find((d) => d.id === Number(id));
  if (!doc) throw criarErroApi(404, 'Não encontrado', 'Documento inexistente.');
  return {
    ...doc,
    demandas: demandasVinculadas(doc.id),
  };
}

async function extrairTextoLocal(arquivo) {
  if (!arquivo) return '';
  const nome = String(arquivo.name ?? '').toLowerCase();
  if (nome.endsWith('.txt') || nome.endsWith('.md') || nome.endsWith('.csv') || arquivo.type?.startsWith('text/')) {
    try {
      return (await arquivo.text()).slice(0, 50000);
    } catch {
      return '';
    }
  }
  return `Arquivo PDF demonstrativo anexado localmente: ${arquivo.name} (${arquivo.size} bytes). Na versão completa do SEMA Nexus, a API extrai o texto integral via Apache PDFBox no servidor.`;
}

export async function enviarDocumento(valores, arquivo, onProgress) {
  onProgress?.(35);
  const docs = getDocumentos();
  const id = proximoIdDe(docs, 1);
  const municipio = valores.municipioId
    ? MUNICIPIOS_SEED.find((m) => m.id === Number(valores.municipioId))
    : null;
  const atual = usuarioAtual() ?? { id: 1, nome: 'Helena Vasconcelos' };
  const textoExtraido = await extrairTextoLocal(arquivo);
  const mime = arquivo?.type || 'application/octet-stream';

  if (arquivo) {
    await salvarBlob(`doc:${id}`, arquivo, mime);
  }
  onProgress?.(85);

  const novo = {
    id,
    titulo: valores.titulo,
    descricao: valores.descricao || null,
    categoria: valores.categoria,
    tipo: valores.tipo,
    dataDocumento: valores.dataDocumento,
    municipio: municipio ? { id: municipio.id, nome: municipio.nome, bioma: municipio.bioma } : null,
    responsavel: { id: atual.id, nome: atual.nome },
    nomeArquivo: arquivo?.name || `documento-${id}.txt`,
    mime,
    tamanho: arquivo?.size ?? textoExtraido.length,
    sha256: `${String(id).padStart(8, '0')}demo9988aabbccdd`,
    palavrasChave: valores.palavrasChave ?? [],
    criadoEm: new Date().toISOString().slice(0, 19),
    textoExtraido,
  };

  saveDocumentos([novo, ...docs]);

  if (valores.demandaId) {
    await vincularDocumento(valores.demandaId, novo.id);
  }

  registrarAuditoria({
    acao: 'CRIAR',
    entidade: 'DOCUMENTO',
    entidadeId: novo.id,
    detalhe: `Documento "${novo.titulo}" salvo no armazenamento local.`,
  });
  onProgress?.(100);
  return detalharDocumento(novo.id);
}

export async function baixarArquivo(id) {
  const doc = getDocumentos().find((d) => d.id === Number(id));
  if (!doc) throw criarErroApi(404, 'Não encontrado', 'Documento inexistente.');
  const blob = await obterBlob(`doc:${doc.id}`);
  if (blob) return blob;
  return new Blob([doc.textoExtraido || doc.titulo], { type: 'text/plain;charset=utf-8' });
}

export async function listarDocumentosDaDemanda(demandaId) {
  const demandas = getDemandas();
  const dem = demandas.find((d) => d.id === Number(demandaId));
  if (!dem) throw criarErroApi(404, 'Não encontrado', 'Demanda inexistente.');
  const ids = new Set(dem.documentoIds ?? []);
  return getDocumentos()
    .filter((doc) => ids.has(doc.id))
    .map(resumoDoc);
}

export async function vincularDocumento(demandaId, documentoId) {
  const demandas = getDemandas();
  const dem = demandas.find((d) => d.id === Number(demandaId));
  if (!dem) throw criarErroApi(404, 'Não encontrado', 'Demanda inexistente.');
  const doc = getDocumentos().find((x) => x.id === Number(documentoId));
  if (!doc) throw criarErroApi(404, 'Não encontrado', 'Documento inexistente.');

  const atuais = dem.documentoIds ?? [];
  if (atuais.includes(doc.id)) {
    throw criarErroApi(409, 'Conflito', 'Este documento já está vinculado à demanda.');
  }
  dem.documentoIds = [...atuais, doc.id];
  saveDemandas(demandas);
}

export async function desvincularDocumento(demandaId, documentoId) {
  const demandas = getDemandas();
  const dem = demandas.find((d) => d.id === Number(demandaId));
  if (!dem) throw criarErroApi(404, 'Não encontrado', 'Demanda inexistente.');
  dem.documentoIds = (dem.documentoIds ?? []).filter((id) => id !== Number(documentoId));
  saveDemandas(demandas);
}

export async function baixarEGuardar(documento) {
  const blob = await baixarArquivo(documento.id);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = documento.nomeArquivo || `documento-${documento.id}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function preAnalisarDocumento(arquivo) {
  const nome = String(arquivo?.name ?? '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  const texto = await extrairTextoLocal(arquivo);
  const matchMun = MUNICIPIOS_SEED.find((m) => semAcento(texto).includes(semAcento(m.nome)));
  return {
    titulo: nome ? nome.charAt(0).toUpperCase() + nome.slice(1) : '',
    municipioId: matchMun ? String(matchMun.id) : '',
    dataDocumento: '',
    palavrasChave: [],
    vinculosDemanda: [...new Set((texto.match(/DEM-\d{4}\/\d{4}/g) ?? []))],
    avisos: [
      'Pré-análise local simples ativa. O enriquecimento por IA (Ollama/Claude) pertence à versão completa do SEMA Nexus e está desativado nesta edição demonstrativa.',
    ],
  };
}

export async function pesquisarDocumentos(q, { limite = 20 } = {}) {
  const termo = semAcento(q).trim();
  if (termo.length < 2) {
    return { consulta: q, recuperacao: 'LEXICAL', resultados: [] };
  }
  const resultados = [];
  for (const doc of getDocumentos()) {
    const corpo = `${doc.titulo}\n${doc.descricao ?? ''}\n${doc.textoExtraido ?? ''}`;
    const norm = semAcento(corpo);
    const idx = norm.indexOf(termo);
    if (idx >= 0) {
      const inicio = Math.max(0, idx - 50);
      const fim = Math.min(corpo.length, idx + termo.length + 90);
      const trecho = (inicio > 0 ? '…' : '') + corpo.slice(inicio, fim).replace(/\s+/g, ' ').trim() + (fim < corpo.length ? '…' : '');
      resultados.push({
        documento: resumoDoc(doc),
        trecho,
        aderenciaTextual: semAcento(doc.titulo).includes(termo) ? 'ALTA' : 'MEDIA',
        similaridadeSemantica: null,
      });
    }
  }
  return {
    consulta: q,
    recuperacao: 'LEXICAL',
    resultados: resultados.slice(0, limite),
  };
}
