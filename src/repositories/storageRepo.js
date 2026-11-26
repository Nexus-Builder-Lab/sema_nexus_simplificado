// Camada centralizada de persistência em localStorage com fallback em memória.
// Todos os dados de negócio da versão demonstrativa ficam isolados no namespace `sema_nexus_demo_v1:`.

export const STORAGE_PREFIX = 'sema_nexus_demo_v1:';
export const SCHEMA_VERSION = 1;
export const DEMO_RESET_EVENT = 'sema-nexus:demo-reset';

const memoryFallback = new Map();

function hasLocalStorage() {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
}

export function storageKey(name) {
  return `${STORAGE_PREFIX}${name}`;
}

export function readRaw(name) {
  const key = storageKey(name);
  if (hasLocalStorage()) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return JSON.parse(val);
    } catch {
      // Fallback para memória se JSON estiver corrompido ou storage bloqueado.
    }
  }
  return memoryFallback.has(key) ? JSON.parse(JSON.stringify(memoryFallback.get(key))) : null;
}

export function writeRaw(name, value) {
  const key = storageKey(name);
  const cloned = value === undefined ? null : JSON.parse(JSON.stringify(value));
  memoryFallback.set(key, cloned);
  if (hasLocalStorage()) {
    try {
      localStorage.setItem(key, JSON.stringify(cloned));
    } catch {
      // Quota cheia ou modo privado restrito: mantém em memória na sessão.
    }
  }
  return cloned;
}

export function removeRaw(name) {
  const key = storageKey(name);
  memoryFallback.delete(key);
  if (hasLocalStorage()) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignora erro de remoção.
    }
  }
}

function ensureInitialized() {
  const meta = readRaw('meta');
  if (!meta || meta.version !== SCHEMA_VERSION) {
    writeRaw('meta', {
      version: SCHEMA_VERSION,
      initializedAt: new Date().toISOString(),
    });
  }
}

/**
 * Lê uma coleção persistida. Se ainda não existir no localStorage, gera com `seedFactory()`,
 * persiste imediatamente e retorna os dados.
 */
export function readCollection(name, seedFactory) {
  ensureInitialized();
  const existing = readRaw(name);
  if (existing !== null) return existing;
  const seeded = typeof seedFactory === 'function' ? seedFactory() : seedFactory;
  return writeRaw(name, seeded);
}

export function writeCollection(name, data) {
  ensureInitialized();
  return writeRaw(name, data);
}

/** Remove todas as chaves de negócio da demonstração (preserva opcionalmente a sessão se `keepAuth`). */
export function clearDemoCollections({ keepAuth = true } = {}) {
  const authKey = storageKey('auth');
  if (hasLocalStorage()) {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX) && (!keepAuth || k !== authKey)) {
          keys.push(k);
        }
      }
      keys.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignora erro de limpeza.
    }
  }
  for (const k of [...memoryFallback.keys()]) {
    if (k.startsWith(STORAGE_PREFIX) && (!keepAuth || k !== authKey)) {
      memoryFallback.delete(k);
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(DEMO_RESET_EVENT));
  }
}

export function subscribeDemoReset(listener) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(DEMO_RESET_EVENT, listener);
  return () => window.removeEventListener(DEMO_RESET_EVENT, listener);
}
