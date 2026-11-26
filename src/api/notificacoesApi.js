import {
  getAuditoria,
  getNotificacoes,
  saveNotificacoes,
} from '../repositories/demoStore.js';
import { criarErroApi } from './httpClient.js';

export async function contarNaoLidas() {
  const naoLidas = getNotificacoes().filter((n) => !n.lida).length;
  return { naoLidas };
}

export async function listarNotificacoes({ lida, page = 0, size = 10 } = {}) {
  const filtradas = getNotificacoes().filter(
    (n) => lida == null || lida === '' || String(n.lida) === String(lida),
  );
  return {
    content: filtradas.slice(page * size, page * size + size),
    page,
    size,
    totalElements: filtradas.length,
    totalPages: Math.max(1, Math.ceil(filtradas.length / size)),
  };
}

export async function marcarLida(id) {
  const lista = getNotificacoes();
  const idx = lista.findIndex((n) => String(n.id) === String(id));
  if (idx < 0) throw criarErroApi(404, 'Não encontrada', 'Notificação inexistente.');
  if (!lista[idx].lida) {
    lista[idx] = {
      ...lista[idx],
      lida: true,
      lidaEm: new Date().toISOString().slice(0, 19),
    };
    saveNotificacoes(lista);
  }
  return lista[idx];
}

export async function consultarAuditoria({
  de,
  ate,
  usuarioId,
  acao,
  entidade,
  page = 0,
  size = 20,
} = {}) {
  const igual = (a, b) => !b || String(a).toLowerCase() === String(b).toLowerCase();
  const todos = getAuditoria().filter(
    (r) =>
      (!de || r.data.slice(0, 10) >= de) &&
      (!ate || r.data.slice(0, 10) <= ate) &&
      (!usuarioId || String(r.usuarioId) === String(usuarioId)) &&
      igual(r.acao, acao) &&
      igual(r.entidade, entidade),
  );
  return {
    content: todos.slice(page * size, page * size + size),
    page,
    size,
    totalElements: todos.length,
    totalPages: Math.max(1, Math.ceil(todos.length / size)),
  };
}
