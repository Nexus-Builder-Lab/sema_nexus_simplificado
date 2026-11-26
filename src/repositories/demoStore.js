import { getSession } from '../auth/sessionStore.js';
import {
  EQUIPES_SEED,
  MEMBROS_EQUIPES_SEED,
  SETORES_SEED,
  USUARIOS_SEED,
} from '../data/seed/catalogosSeed.js';
import { criarDemandasSeed } from '../data/seed/demandasSeed.js';
import { criarDocumentosSeed } from '../data/seed/documentosSeed.js';
import {
  criarAuditoriaSeed,
  criarNotificacoesSeed,
} from '../data/seed/inpeNotificacoesSeed.js';
import { limparBlobs } from './blobRepo.js';
import {
  clearDemoCollections,
  readCollection,
  writeCollection,
} from './storageRepo.js';

export const getUsuarios = () => readCollection('usuarios', () => USUARIOS_SEED);
export const saveUsuarios = (lista) => writeCollection('usuarios', lista);

export const getSetores = () => readCollection('setores', () => SETORES_SEED);
export const saveSetores = (lista) => writeCollection('setores', lista);

export const getEquipes = () => readCollection('equipes', () => EQUIPES_SEED);
export const saveEquipes = (lista) => writeCollection('equipes', lista);

export const getMembrosEquipes = () =>
  readCollection('membros_equipes', () => MEMBROS_EQUIPES_SEED);
export const saveMembrosEquipes = (mapa) => writeCollection('membros_equipes', mapa);

export const getDemandas = () => readCollection('demandas', criarDemandasSeed);
export const saveDemandas = (lista) => writeCollection('demandas', lista);

export const getDocumentos = () => readCollection('documentos', criarDocumentosSeed);
export const saveDocumentos = (lista) => writeCollection('documentos', lista);

export const getNotificacoes = () => readCollection('notificacoes', criarNotificacoesSeed);
export const saveNotificacoes = (lista) => writeCollection('notificacoes', lista);

export const getAuditoria = () => readCollection('auditoria', criarAuditoriaSeed);
export const saveAuditoria = (lista) => writeCollection('auditoria', lista);

export function usuarioAtual() {
  return getSession()?.usuario ?? null;
}

export function proximoIdDe(lista, minimo = 1) {
  return lista.reduce((max, item) => Math.max(max, Number(item.id) || 0), minimo - 1) + 1;
}

export function registrarAuditoria({ acao, entidade, entidadeId, detalhe, usuario }) {
  const atual = usuario ?? usuarioAtual() ?? { id: 1, nome: 'Sistema Demonstrativo' };
  const lista = getAuditoria();
  const registro = {
    id: proximoIdDe(lista, 1),
    data: new Date().toISOString().slice(0, 19),
    usuarioId: atual.id,
    usuarioNome: atual.nome,
    acao,
    entidade,
    entidadeId: String(entidadeId ?? ''),
    detalhe: detalhe ?? 'Operação registrada na versão demonstrativa.',
  };
  saveAuditoria([registro, ...lista].slice(0, 200));
  return registro;
}

export function adicionarNotificacao({ tipo, titulo, mensagem, demandaId = null }) {
  const lista = getNotificacoes();
  const nova = {
    id: proximoIdDe(lista, 1),
    tipo,
    titulo,
    mensagem,
    demandaId,
    lida: false,
    criadaEm: new Date().toISOString().slice(0, 19),
    lidaEm: null,
  };
  saveNotificacoes([nova, ...lista].slice(0, 50));
  return nova;
}

export async function restaurarDadosDemonstracao() {
  clearDemoCollections({ keepAuth: true });
  await limparBlobs();
}
