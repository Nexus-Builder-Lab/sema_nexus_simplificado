import {
  EQUIPES_SEED,
  MUNICIPIOS_SEED,
} from '../data/seed/catalogosSeed.js';
import { CHECKLISTS_SEED, validarChecklist } from '../data/seed/checklistsSeed.js';
import { obterBlob, removerBlob, salvarBlob } from '../repositories/blobRepo.js';
import {
  adicionarNotificacao,
  getDemandas,
  getEquipes,
  getMembrosEquipes,
  getUsuarios,
  proximoIdDe,
  registrarAuditoria,
  saveDemandas,
  usuarioAtual,
} from '../repositories/demoStore.js';
import { hojeISO } from '../utils/datas.js';
import { analisarGeometria, areaCompativel } from '../utils/geometriaArea.js';
import { criarErroApi } from './httpClient.js';

const LAT = [-18.1, -7.3];
const LON = [-61.7, -50.2];
const MIMES_FOTO = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

const semAcento = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function autorAtual() {
  const u = usuarioAtual();
  return u ? { id: u.id, nome: u.nome } : { id: 1, nome: 'Helena Vasconcelos' };
}

function resumoDemanda(d) {
  return {
    id: d.id,
    numero: d.numero,
    titulo: d.titulo,
    municipio: d.municipio,
    origem: d.origem,
    categoria: d.categoria,
    prioridade: d.prioridade,
    status: d.status,
    dataRecebimento: d.dataRecebimento,
    prazo: d.prazo,
    atrasada: Boolean(d.prazo) && d.prazo < hojeISO() && d.status !== 'FINALIZADA',
    equipe: d.equipe,
    fiscal: d.fiscal,
    concluidaEm: d.concluidaEm,
    atualizadoEm: d.atualizadoEm,
  };
}

function detalharComContagens(d) {
  return {
    ...d,
    atrasada: Boolean(d.prazo) && d.prazo < hojeISO() && d.status !== 'FINALIZADA',
    totalDocumentos: (d.documentoIds ?? []).length,
  };
}

const CAMPOS_ORDENAVEIS = {
  numero: (d) => d.numero,
  titulo: (d) => d.titulo,
  dataRecebimento: (d) => d.dataRecebimento,
  prazo: (d) => d.prazo,
  status: (d) => d.status,
  prioridade: (d) => d.prioridade,
};

function validarCorpoDemanda(corpo) {
  const erros = [];
  const falha = (campo, mensagem) => erros.push({ campo, mensagem });
  const titulo = typeof corpo.titulo === 'string' ? corpo.titulo.trim() : '';
  if (!titulo) falha('titulo', 'não deve estar em branco');
  else if (titulo.length < 5 || titulo.length > 200) falha('titulo', 'tamanho deve ser entre 5 e 200');
  if (!corpo.descricao?.trim()) falha('descricao', 'não deve estar em branco');
  else if (corpo.descricao.length > 4000) falha('descricao', 'tamanho deve ser no máximo 4000');
  if (!corpo.origem) falha('origem', 'não deve ser nulo');
  if (corpo.municipioId == null) falha('municipioId', 'não deve ser nulo');
  else if (!MUNICIPIOS_SEED.some((m) => m.id === Number(corpo.municipioId))) {
    falha('municipioId', 'município não pertence a Mato Grosso');
  }
  if (!corpo.dataRecebimento) falha('dataRecebimento', 'não deve ser nulo');
  else if (corpo.dataRecebimento > hojeISO()) {
    falha('dataRecebimento', 'deve ser uma data no passado ou no presente');
  }
  if (corpo.latitude != null && (corpo.latitude < LAT[0] || corpo.latitude > LAT[1])) {
    falha('latitude', 'deve estar entre -18,1 e -7,3');
  }
  if (corpo.longitude != null && (corpo.longitude < LON[0] || corpo.longitude > LON[1])) {
    falha('longitude', 'deve estar entre -61,7 e -50,2');
  }
  if ((corpo.latitude == null) !== (corpo.longitude == null)) {
    falha(corpo.latitude == null ? 'latitude' : 'longitude', 'Informe latitude e longitude juntas.');
  }
  if (corpo.prazoSugerido != null && corpo.dataRecebimento && corpo.prazoSugerido < corpo.dataRecebimento) {
    falha('prazoSugerido', 'O prazo sugerido não pode ser anterior à data de recebimento.');
  }
  if (corpo.areaHa != null) {
    const ha = Number(corpo.areaHa);
    if (!Number.isFinite(ha) || ha < 0.01 || ha > 9999999999.99) {
      falha('areaHa', 'A área deve ser maior que zero.');
    }
  }
  if (corpo.areaGeometria != null) {
    const analise = analisarGeometria(corpo.areaGeometria);
    if (!analise.ok) falha('areaGeometria', analise.erro);
    else if (
      corpo.areaHa != null &&
      Number.isFinite(Number(corpo.areaHa)) &&
      !areaCompativel(Number(corpo.areaHa), analise.areaHa)
    ) {
      falha(
        'areaHa',
        `A área informada (${corpo.areaHa} ha) diverge mais de 2% da calculada pela geometria (${analise.areaHa} ha).`,
      );
    }
  }
  return erros;
}

function resolverArea(destino, corpo, existente) {
  let latitude = corpo.latitude ?? null;
  let longitude = corpo.longitude ?? null;
  if (existente && corpo.areaHa == null && corpo.areaGeometria == null && !corpo.removerArea) {
    return {
      areaHa: destino.areaHa ?? null,
      areaGeometria: destino.areaGeometria ?? null,
      latitude,
      longitude,
    };
  }
  if (corpo.areaGeometria == null) {
    return { areaHa: corpo.areaHa ?? null, areaGeometria: null, latitude, longitude };
  }
  const analise = analisarGeometria(corpo.areaGeometria);
  if (!analise.ok) {
    return {
      areaHa: corpo.areaHa ?? null,
      areaGeometria: corpo.areaGeometria,
      latitude,
      longitude,
    };
  }
  if (
    latitude == null &&
    longitude == null &&
    analise.centroide &&
    analise.centroide.latitude >= LAT[0] &&
    analise.centroide.latitude <= LAT[1] &&
    analise.centroide.longitude >= LON[0] &&
    analise.centroide.longitude <= LON[1]
  ) {
    latitude = analise.centroide.latitude;
    longitude = analise.centroide.longitude;
  }
  return {
    areaHa: analise.areaHa,
    areaGeometria: analise.geometria,
    latitude,
    longitude,
  };
}

function registrarEvento(demanda, tipo, novoStatus, texto) {
  const agora = new Date().toISOString().slice(0, 19);
  const lista = demanda.historico ?? [];
  const evento = {
    id: proximoIdDe(lista, 2000),
    tipo,
    statusAnterior: demanda.status,
    statusNovo: novoStatus,
    texto: texto ?? null,
    usuario: autorAtual(),
    data: agora,
  };
  demanda.historico = [evento, ...lista];
  demanda.status = novoStatus;
  demanda.atualizadoEm = agora;
  return evento;
}

function buscarOu404(demandas, id) {
  const d = demandas.find((x) => x.id === Number(id));
  if (!d) throw criarErroApi(404, 'Não encontrado', 'Demanda inexistente.');
  return d;
}

export async function listarDemandas(params = {}) {
  const demandas = getDemandas();
  const q = params.q;
  const atrasada = params.atrasada;
  let lista = demandas.filter((d) => {
    if (q && !semAcento(`${d.numero} ${d.titulo}`).includes(semAcento(q))) return false;
    if (params.status && d.status !== params.status) return false;
    if (params.municipioId && d.municipio?.id !== Number(params.municipioId)) return false;
    if (params.categoria && d.categoria !== params.categoria) return false;
    if (params.prioridade && d.prioridade !== params.prioridade) return false;
    if (params.equipeId && d.equipe?.id !== Number(params.equipeId)) return false;
    if (params.fiscalId && d.fiscal?.id !== Number(params.fiscalId)) return false;
    const estaAtrasada = Boolean(d.prazo) && d.prazo < hojeISO() && d.status !== 'FINALIZADA';
    if (atrasada != null && atrasada !== '' && estaAtrasada !== (String(atrasada) === 'true')) {
      return false;
    }
    if (params.de && d.dataRecebimento < params.de) return false;
    if (params.ate && d.dataRecebimento > params.ate) return false;
    return true;
  });

  const [campo, direcao] = (params.sort ?? 'numero,asc').split(',');
  const chave = CAMPOS_ORDENAVEIS[campo] ?? CAMPOS_ORDENAVEIS.numero;
  const fator = direcao === 'desc' ? -1 : 1;
  lista = [...lista].sort((a, b) => {
    const va = chave(a) ?? '';
    const vb = chave(b) ?? '';
    return fator * String(va).localeCompare(String(vb), 'pt-BR', { numeric: true });
  });

  const page = Math.max(0, Number(params.page ?? 0));
  const size = Math.max(1, Number(params.size ?? 20));
  return {
    content: lista.slice(page * size, page * size + size).map(resumoDemanda),
    page,
    size,
    totalElements: lista.length,
    totalPages: Math.max(1, Math.ceil(lista.length / size)),
  };
}

export async function detalharDemanda(id) {
  const d = buscarOu404(getDemandas(), id);
  return detalharComContagens(d);
}

export async function cadastrarDemanda(corpo) {
  const erros = validarCorpoDemanda(corpo);
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const demandas = getDemandas();
  const id = proximoIdDe(demandas, 1);
  const municipio = MUNICIPIOS_SEED.find((m) => m.id === Number(corpo.municipioId));
  const area = resolverArea({}, corpo, false);
  const agora = new Date().toISOString().slice(0, 19);
  const numero = `DEM-2026/${String(id).padStart(4, '0')}`;
  const autor = autorAtual();

  const nova = {
    id,
    numero,
    titulo: corpo.titulo.trim(),
    descricao: corpo.descricao.trim(),
    origem: corpo.origem,
    categoria: corpo.categoria ?? null,
    municipio: { id: municipio.id, nome: municipio.nome, bioma: municipio.bioma },
    localidade: corpo.localidade ?? null,
    latitude: area.latitude ?? municipio.latitude,
    longitude: area.longitude ?? municipio.longitude,
    areaHa: area.areaHa,
    areaGeometria: area.areaGeometria,
    dataRecebimento: corpo.dataRecebimento,
    prioridade: corpo.prioridade ?? null,
    prazoSugerido: corpo.prazoSugerido ?? null,
    prazo: null,
    status: 'PENDENTE',
    atrasada: false,
    equipe: null,
    fiscal: null,
    observacoes: corpo.observacoes ?? null,
    resultadoFinal: null,
    justificativaConclusao: null,
    concluidaEm: null,
    fiscalizacao: null,
    documentoIds: [],
    fotos: [],
    historico: [
      {
        id: 2001,
        tipo: 'CADASTRO',
        statusAnterior: null,
        statusNovo: 'PENDENTE',
        texto: 'Demanda cadastrada na demonstração.',
        usuario: autor,
        data: agora,
      },
    ],
    criadoPor: autor,
    criadoEm: agora,
    atualizadoEm: agora,
  };

  saveDemandas([nova, ...demandas]);
  registrarAuditoria({
    acao: 'CRIAR',
    entidade: 'DEMANDA',
    entidadeId: nova.id,
    detalhe: `Demanda ${nova.numero} cadastrada em ${municipio.nome}.`,
  });
  adicionarNotificacao({
    tipo: 'NOVA_DEMANDA',
    titulo: 'Nova demanda cadastrada',
    mensagem: `${nova.numero} — ${nova.titulo}`,
    demandaId: nova.id,
  });
  return detalharComContagens(nova);
}

export async function editarDemanda(id, corpo) {
  const demandas = getDemandas();
  const demanda = buscarOu404(demandas, id);
  if (!['PENDENTE', 'EM_TRIAGEM'].includes(demanda.status)) {
    throw criarErroApi(409, 'Conflito', 'A demanda só pode ser editada em PENDENTE ou EM_TRIAGEM.');
  }
  const erros = validarCorpoDemanda(corpo);
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const municipio = MUNICIPIOS_SEED.find((m) => m.id === Number(corpo.municipioId));
  const area = resolverArea(demanda, corpo, true);
  Object.assign(demanda, {
    titulo: corpo.titulo.trim(),
    descricao: corpo.descricao.trim(),
    origem: corpo.origem,
    categoria: corpo.categoria ?? null,
    municipio: { id: municipio.id, nome: municipio.nome, bioma: municipio.bioma },
    localidade: corpo.localidade ?? null,
    latitude: area.latitude ?? demanda.latitude,
    longitude: area.longitude ?? demanda.longitude,
    areaHa: area.areaHa,
    areaGeometria: area.areaGeometria,
    dataRecebimento: corpo.dataRecebimento,
    prioridade: corpo.prioridade ?? null,
    prazoSugerido: corpo.prazoSugerido ?? null,
    observacoes: corpo.observacoes ?? null,
    atualizadoEm: new Date().toISOString().slice(0, 19),
  });
  saveDemandas(demandas);
  registrarAuditoria({
    acao: 'ATUALIZAR',
    entidade: 'DEMANDA',
    entidadeId: demanda.id,
    detalhe: `Demanda ${demanda.numero} editada.`,
  });
  return detalharComContagens(demanda);
}

export async function listarHistorico(id) {
  const d = buscarOu404(getDemandas(), id);
  return d.historico ?? [];
}

export async function iniciarTriagem(id) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'PENDENTE') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  registrarEvento(d, 'TRIAGEM', 'EM_TRIAGEM', 'Triagem iniciada.');
  saveDemandas(demandas);
  return detalharComContagens(d);
}

export async function decidirTriagem(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'EM_TRIAGEM') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  const erros = [];
  if (!['CLASSIFICAR', 'SOLICITAR_COMPLEMENTACAO'].includes(corpo.decisao)) {
    erros.push({ campo: 'decisao', mensagem: 'decisão inválida' });
  }
  if (corpo.decisao === 'CLASSIFICAR') {
    if (!corpo.categoria) erros.push({ campo: 'categoria', mensagem: 'não deve ser nulo' });
    if (!corpo.prioridade) erros.push({ campo: 'prioridade', mensagem: 'não deve ser nulo' });
  }
  if (!corpo.justificativa?.trim()) erros.push({ campo: 'justificativa', mensagem: 'não deve estar em branco' });
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  if (corpo.decisao === 'CLASSIFICAR') {
    d.categoria = corpo.categoria;
    d.prioridade = corpo.prioridade;
    registrarEvento(d, 'TRIAGEM', 'AGUARDANDO_DISTRIBUICAO', corpo.justificativa);
  } else {
    registrarEvento(d, 'COMPLEMENTACAO', 'PENDENTE', corpo.justificativa);
  }
  saveDemandas(demandas);
  registrarAuditoria({
    acao: 'TRIAGEM',
    entidade: 'DEMANDA',
    entidadeId: d.id,
    detalhe: `Triagem de ${d.numero}: ${corpo.decisao}.`,
  });
  return detalharComContagens(d);
}

export async function distribuirDemanda(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'AGUARDANDO_DISTRIBUICAO') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  const equipes = getEquipes().length ? getEquipes() : EQUIPES_SEED;
  const equipe = equipes.find((e) => e.id === Number(corpo.equipeId));
  const membros = getMembrosEquipes()[equipe?.id] ?? [];
  const usuarios = getUsuarios();
  const fiscal = equipe && membros.includes(Number(corpo.fiscalId))
    ? usuarios.find((u) => u.id === Number(corpo.fiscalId))
    : null;

  const erros = [];
  if (!equipe) erros.push({ campo: 'equipeId', mensagem: 'equipe inexistente' });
  if (!fiscal) erros.push({ campo: 'fiscalId', mensagem: 'fiscal não pertence à equipe' });
  if (!corpo.prazo) erros.push({ campo: 'prazo', mensagem: 'não deve ser nulo' });
  else if (corpo.prazo < hojeISO()) {
    erros.push({ campo: 'prazo', mensagem: 'deve ser uma data no presente ou no futuro' });
  }
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  d.equipe = { id: equipe.id, nome: equipe.nome };
  d.fiscal = { id: fiscal.id, nome: fiscal.nome };
  d.prazo = corpo.prazo;
  d.observacoes = corpo.observacoes ?? d.observacoes;
  registrarEvento(d, 'DISTRIBUICAO', 'DISTRIBUIDA', corpo.observacoes);
  saveDemandas(demandas);
  adicionarNotificacao({
    tipo: 'DISTRIBUICAO',
    titulo: 'Demanda distribuída',
    mensagem: `${d.numero} atribuída a ${equipe.nome} (${fiscal.nome}).`,
    demandaId: d.id,
  });
  registrarAuditoria({
    acao: 'DISTRIBUIR',
    entidade: 'DEMANDA',
    entidadeId: d.id,
    detalhe: `${d.numero} distribuída para ${equipe.nome}.`,
  });
  return detalharComContagens(d);
}

export async function iniciarExecucao(id) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'DISTRIBUIDA') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  registrarEvento(d, 'INICIO', 'EM_ANDAMENTO', 'Execução iniciada em campo.');
  saveDemandas(demandas);
  return detalharComContagens(d);
}

export async function registrarAtividade(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'EM_ANDAMENTO') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  const erros = [];
  if (!corpo.descricao?.trim()) erros.push({ campo: 'descricao', mensagem: 'não deve estar em branco' });
  if (corpo.data && corpo.data > hojeISO()) {
    erros.push({ campo: 'data', mensagem: 'deve ser uma data no passado ou no presente' });
  }
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  const evento = registrarEvento(d, 'ATIVIDADE', d.status, corpo.descricao.trim());
  saveDemandas(demandas);
  return evento;
}

export async function registrarFiscalizacao(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'EM_ANDAMENTO') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  const erros = [];
  if (!corpo.data) erros.push({ campo: 'data', mensagem: 'não deve ser nulo' });
  else if (corpo.data > hojeISO()) {
    erros.push({ campo: 'data', mensagem: 'deve ser uma data no passado ou no presente' });
  }
  for (const campo of ['atividades', 'resultado', 'evidencias']) {
    if (!corpo[campo]?.trim()) erros.push({ campo, mensagem: 'não deve estar em branco' });
  }
  let checklist = d.fiscalizacao?.checklist ?? null;
  if (corpo.checklist != null) {
    const validado = validarChecklist(d.categoria, corpo.checklist);
    erros.push(...validado.erros);
    checklist = validado.normalizado;
  }
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  d.fiscalizacao = {
    id: d.id,
    data: corpo.data,
    equipe: d.equipe,
    atividades: corpo.atividades.trim(),
    resultado: corpo.resultado.trim(),
    evidencias: corpo.evidencias.trim(),
    recomendacoes: corpo.recomendacoes?.trim() || null,
    registradoPor: autorAtual(),
    registradoEm: new Date().toISOString().slice(0, 19),
    checklist,
  };
  registrarEvento(d, 'FISCALIZACAO', 'AGUARDANDO_CONCLUSAO', corpo.resultado.trim());
  saveDemandas(demandas);
  registrarAuditoria({
    acao: 'FISCALIZACAO',
    entidade: 'DEMANDA',
    entidadeId: d.id,
    detalhe: `Relatório de fiscalização registrado para ${d.numero}.`,
  });
  return detalharComContagens(d);
}

export async function listarChecklists() {
  return CHECKLISTS_SEED;
}

export async function listarFotosFiscalizacao(demandaId) {
  const d = buscarOu404(getDemandas(), demandaId);
  return d.fotos ?? [];
}

export async function enviarFotoFiscalizacao(demandaId, arquivo, onProgress) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, demandaId);
  if (d.status !== 'EM_ANDAMENTO') {
    throw criarErroApi(409, 'Conflito', 'Fotos de evidência só podem ser enviadas com a demanda em andamento.');
  }
  const lista = d.fotos ?? [];
  if (lista.length >= 20) {
    throw criarErroApi(409, 'Conflito', 'A demanda já tem o máximo de 20 fotos.');
  }
  if (!arquivo || typeof arquivo === 'string' || arquivo.size === 0) {
    throw criarErroApi(400, 'Dados inválidos', 'Selecione uma imagem válida.');
  }
  if (arquivo.size > 10 * 1024 * 1024) {
    throw criarErroApi(413, 'Arquivo muito grande', 'A foto excede o limite de 10 MB.');
  }
  const ext = arquivo.name?.includes('.') ? arquivo.name.split('.').pop().toLowerCase() : '';
  const mime =
    MIMES_FOTO[ext] ||
    (['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type) ? arquivo.type : null);
  if (!mime) {
    throw criarErroApi(415, 'Tipo não suportado', 'Formato não aceito. Envie JPEG, PNG ou WebP.');
  }

  onProgress?.(50);
  const todasFotos = demandas.flatMap((x) => x.fotos ?? []);
  const fotoId = proximoIdDe(todasFotos, 1);
  const foto = {
    id: fotoId,
    demandaId: d.id,
    nomeOriginal: arquivo.name || `foto.${ext || 'jpg'}`,
    mime,
    tamanho: arquivo.size,
    sha256: `${String(fotoId).padStart(8, '0')}demo1234abcd`,
    exifDataHora: new Date().toISOString().slice(0, 19),
    exifLatitude: d.latitude ?? -15.601,
    exifLongitude: d.longitude ?? -56.097,
    distanciaKm: 0.35,
    gpsForaMt: false,
    conferencia: mime === 'image/png' ? 'SEM_GPS' : 'CONFERE',
    autor: autorAtual(),
    criadoEm: new Date().toISOString().slice(0, 19),
  };

  await salvarBlob(`foto:${fotoId}`, arquivo, mime);
  d.fotos = [...lista, foto];
  registrarEvento(d, 'ATIVIDADE', d.status, `[Foto] Evidência anexada: ${foto.nomeOriginal}`);
  saveDemandas(demandas);
  onProgress?.(100);
  return foto;
}

export async function baixarFotoFiscalizacao(demandaId, fotoId) {
  const d = buscarOu404(getDemandas(), demandaId);
  const foto = (d.fotos ?? []).find((f) => f.id === Number(fotoId));
  if (!foto) throw criarErroApi(404, 'Não encontrado', 'Foto não encontrada.');
  const blob = await obterBlob(`foto:${foto.id}`);
  if (blob) return blob;
  return new Blob([new Uint8Array()], { type: foto.mime });
}

export async function baixarEGuardarFoto(demandaId, foto) {
  const blob = await baixarFotoFiscalizacao(demandaId, foto.id);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = foto.nomeOriginal || `foto-${foto.id}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function excluirFotoFiscalizacao(demandaId, fotoId) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, demandaId);
  if (d.status === 'FINALIZADA') {
    throw criarErroApi(409, 'Conflito', 'A demanda já foi concluída; a foto não pode mais ser excluída.');
  }
  const lista = d.fotos ?? [];
  const foto = lista.find((f) => f.id === Number(fotoId));
  if (!foto) throw criarErroApi(404, 'Não encontrado', 'Foto não encontrada.');
  d.fotos = lista.filter((f) => f.id !== Number(fotoId));
  await removerBlob(`foto:${foto.id}`);
  registrarEvento(d, 'ATIVIDADE', d.status, `[Foto] Evidência removida: ${foto.nomeOriginal}`);
  saveDemandas(demandas);
}

export async function concluirDemanda(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'AGUARDANDO_CONCLUSAO') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  const erros = [];
  if (!corpo.resultadoFinal?.trim()) erros.push({ campo: 'resultadoFinal', mensagem: 'não deve estar em branco' });
  if (!corpo.justificativa?.trim()) erros.push({ campo: 'justificativa', mensagem: 'não deve estar em branco' });
  if (erros.length) throw criarErroApi(400, 'Dados inválidos', 'Um ou mais campos são inválidos.', erros);

  d.resultadoFinal = corpo.resultadoFinal.trim();
  d.justificativaConclusao = corpo.justificativa.trim();
  d.concluidaEm = new Date().toISOString().slice(0, 19);
  d.atrasada = false;
  registrarEvento(d, 'CONCLUSAO', 'FINALIZADA', corpo.justificativa.trim());
  saveDemandas(demandas);
  registrarAuditoria({
    acao: 'CONCLUIR',
    entidade: 'DEMANDA',
    entidadeId: d.id,
    detalhe: `Demanda ${d.numero} finalizada.`,
  });
  return detalharComContagens(d);
}

export async function devolverDemanda(id, corpo) {
  const demandas = getDemandas();
  const d = buscarOu404(demandas, id);
  if (d.status !== 'AGUARDANDO_CONCLUSAO') {
    throw criarErroApi(409, 'Conflito', `Transição inválida: a demanda está em ${d.status}.`);
  }
  if (!corpo.justificativa?.trim()) {
    throw criarErroApi(400, 'Dados inválidos', 'Informe a justificativa.', [
      { campo: 'justificativa', mensagem: 'não deve estar em branco' },
    ]);
  }
  registrarEvento(d, 'DEVOLUCAO', 'EM_ANDAMENTO', corpo.justificativa.trim());
  saveDemandas(demandas);
  return detalharComContagens(d);
}

// Endpoints de IA: na versão simplificada da Vercel não há servidor Ollama/LLM.
export async function sugerirTriagem() {
  throw criarErroApi(
    503,
    'Recurso de IA desativado na demonstração',
    'O Agente de Triagem com IA pertence à versão completa do SEMA Nexus (API Java + Ollama/Claude) e está desativado nesta edição demonstrativa na Vercel.',
  );
}

export function sugerirTriagemStream() {
  return sugerirTriagem();
}

export async function sugerirDistribuicao() {
  throw criarErroApi(
    503,
    'Recurso de IA desativado na demonstração',
    'O Agente de Distribuição com IA pertence à versão completa do SEMA Nexus (API Java + Ollama/Claude) e está desativado nesta edição demonstrativa na Vercel.',
  );
}

export async function gerarMinutaVistoria() {
  throw criarErroApi(
    503,
    'Recurso de IA desativado na demonstração',
    'A geração automática de minuta por IA pertence à versão completa do SEMA Nexus e está desativada nesta edição demonstrativa na Vercel.',
  );
}
