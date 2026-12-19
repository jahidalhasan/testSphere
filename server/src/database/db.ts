import fs from 'fs';
import path from 'path';

const initSqlJs = require('sql.js');

const DB_PATH = process.env.DB_PATH || path.resolve('./database/testSphere.db');

const WASM_PATH = require.resolve('sql.js/dist/sql-wasm.wasm');

let SQL: any = null;
let dbInstance: any = null;
let readyPromise: Promise<void> | null = null;

function loadBuffer(): Buffer | null {
  try {
    if (fs.existsSync(DB_PATH)) {
      return fs.readFileSync(DB_PATH);
    }
  } catch {}
  return null;
}

function persist(): void {
  try {
    if (!dbInstance) return;
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const data = dbInstance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data as Uint8Array));
  } catch (err) {
    console.error('Failed to persist database:', err);
  }
}

async function ensureReady(): Promise<void> {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    SQL = await initSqlJs({ locateFile: () => WASM_PATH });
    dbInstance = new SQL.Database(loadBuffer() || undefined);
    dbInstance.exec('PRAGMA foreign_keys = ON');
  })();
  return readyPromise;
}

export function getDb(): any {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call ensureReady() before accessing the database.');
  }
  return dbInstance;
}

export function saveDb(): void {
  persist();
}

export { ensureReady, DB_PATH };
