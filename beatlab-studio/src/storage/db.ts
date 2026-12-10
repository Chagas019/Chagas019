import type { Project } from '../core/types';

/** Armazenamento local em IndexedDB (projetos; gravações de áudio entram no store "audio"). */
const DB_NAME = 'beatlab-studio';
const VERSION = 1;
let dbp: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      if (!('indexedDB' in globalThis)) return reject(new Error('IndexedDB indisponível neste navegador.'));
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Banco de dados bloqueado por outra aba.'));
    });
    dbp.catch(() => (dbp = null));
  }
  return dbp;
}

function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error ?? req.error);
        tx.onabort = () => reject(tx.error ?? new Error('Transação abortada (armazenamento cheio?)'));
      }),
  );
}

export const saveProject = (p: Project) => run('projects', 'readwrite', (s) => s.put(p)).then(() => undefined);
export const loadProject = (id: string) => run<Project | undefined>('projects', 'readonly', (s) => s.get(id));
export const deleteProject = (id: string) => run('projects', 'readwrite', (s) => s.delete(id)).then(() => undefined);
export const listProjects = () =>
  run<Project[]>('projects', 'readonly', (s) => s.getAll()).then((all) => all.sort((a, b) => b.updatedAt - a.updatedAt));

const LAST_KEY = 'beatlab:last-project';
export const setLastProject = (id: string | null) => {
  try { id ? localStorage.setItem(LAST_KEY, id) : localStorage.removeItem(LAST_KEY); } catch { /* modo privado */ }
};
export const getLastProject = () => {
  try { return localStorage.getItem(LAST_KEY); } catch { return null; }
};

/** Pede ao navegador para não apagar os dados em caso de pouco espaço. */
export async function requestPersistence() {
  try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; }
}
