// Repositório IndexedDB para armazenar arquivos binários (documentos enviados e fotos de vistoria)
// com fallback automático em memória quando IndexedDB não estiver disponível (ex.: testes jsdom).

const DB_NAME = 'sema_nexus_demo_blobs';
const DB_VERSION = 1;
const STORE_NAME = 'blobs';

const memoryBlobs = new Map();

function hasIndexedDb() {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function salvarBlob(chave, blobOuBytes, mime = 'application/octet-stream') {
  let payload = blobOuBytes;
  if (!(blobOuBytes instanceof Blob)) {
    payload = new Blob([blobOuBytes], { type: mime });
  }
  memoryBlobs.set(chave, payload);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(payload, chave);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Mantém em memória se IndexedDB falhar.
  }
}

export async function obterBlob(chave) {
  if (hasIndexedDb()) {
    try {
      const db = await openDb();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(chave);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (result) return result;
    } catch {
      // Continua para fallback em memória.
    }
  }
  return memoryBlobs.get(chave) ?? null;
}

export async function removerBlob(chave) {
  memoryBlobs.delete(chave);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(chave);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignora.
  }
}

export async function limparBlobs() {
  memoryBlobs.clear();
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignora.
  }
}
