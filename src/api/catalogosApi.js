import {
  BIOMAS_SEED,
  CATEGORIAS_SEED,
  MUNICIPIOS_SEED,
  ORIGENS_SEED,
  PRIORIDADES_SEED,
  STATUS_SEED,
} from '../data/seed/catalogosSeed.js';
import {
  getEquipes,
  getMembrosEquipes,
  getSetores,
  getUsuarios,
} from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

export const listarStatus = async () => STATUS_SEED;
export const listarPrioridades = async () => PRIORIDADES_SEED;
export const listarCategorias = async () => CATEGORIAS_SEED;
export const listarOrigens = async () => ORIGENS_SEED;
export const listarBiomas = async () => BIOMAS_SEED;
export const listarMunicipios = async () => MUNICIPIOS_SEED;

export async function listarEquipes() {
  const setores = getSetores();
  const usuarios = getUsuarios();
  const membros = getMembrosEquipes();
  return getEquipes().map((e) => {
    const setor = setores.find((s) => s.id === e.setorId);
    const resp = usuarios.find((u) => u.id === e.responsavelId);
    return {
      id: e.id,
      nome: e.nome,
      setorId: e.setorId,
      setorSigla: setor?.sigla ?? null,
      ativo: e.ativo,
      ...(resp ? { responsavel: { id: resp.id, nome: resp.nome } } : {}),
      totalMembros: (membros[e.id] ?? []).length,
    };
  });
}

export async function listarMembros(equipeId) {
  const mapa = getMembrosEquipes();
  const ids = mapa[equipeId] ?? mapa[String(equipeId)];
  if (!ids) {
    throw criarErroApi(404, 'Não encontrado', 'Equipe inexistente.');
  }
  const usuarios = getUsuarios();
  return ids
    .map((id) => usuarios.find((u) => u.id === id))
    .filter(Boolean)
    .map((u) => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      perfil: u.perfil,
      ativo: u.ativo,
    }));
}
