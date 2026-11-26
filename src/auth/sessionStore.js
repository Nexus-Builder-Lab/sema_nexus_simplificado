import { readRaw, removeRaw, writeRaw } from '../repositories/storageRepo.js';

// Sessão demonstrativa persistida em localStorage para sobreviver a reload (F5)
// e ao fechamento/reabertura do navegador. Não utiliza segredos ou tokens reais.
export const SESSION_KEY = 'auth';

let memory = null;

export function getSession() {
  if (!memory) {
    const data = readRaw(SESSION_KEY);
    memory = data && typeof data.token === 'string' && data.usuario ? data : null;
  }
  return memory;
}

export function getToken() {
  return getSession()?.token ?? null;
}

export function saveSession({ token, usuario }) {
  memory = { token, usuario };
  writeRaw(SESSION_KEY, memory);
}

export function clearSession() {
  memory = null;
  removeRaw(SESSION_KEY);
}
