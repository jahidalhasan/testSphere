import { getDb, saveDb } from '../database/db';

/**
 * Escape a single value for safe interpolation into SQL.
 * (Used for reads because sql.js prepared statements cannot return
 * multiple parameterised rows; writes use real `?` parameters via db.run.)
 */
function escapeValue(v: any): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? '1' : '0';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  if (Buffer.isBuffer(v)) return "X'" + v.toString('hex') + "'";
  const s = String(v);
  return "'" + s.replace(/'/g, "''") + "'";
}

/** Replace each `?` placeholder with its safely-escaped parameter value. */
function fillParams(sql: string, params: any[]): string {
  let index = 0;
  return sql.replace(/\?/g, () => {
    if (index >= params.length) return 'NULL';
    return escapeValue(params[index++]);
  });
}

export interface RunResult {
  changes: number;
  lastInsertRowid: number | string;
}

export function dbAll(sql: string, params: any[] = []): any[] {
  const db = getDb();
  const filled = fillParams(sql, params);
  const results = db.exec(filled);
  const rows: any[] = [];
  for (const result of results as { columns: string[]; values: any[][] }[]) {
    const { columns, values } = result;
    for (const val of values) {
      const obj: any = {};
      for (let j = 0; j < columns.length; j++) {
        obj[columns[j]] = val[j];
      }
      rows.push(obj);
    }
  }
  return rows;
}

export function dbGet(sql: string, params: any[] = []): any | undefined {
  return dbAll(sql, params)[0];
}

export function dbRun(sql: string, params: any[] = []): RunResult {
  const db = getDb();
  const bad = params.findIndex((p) => p === undefined);
  if (bad >= 0) {
    throw new Error(`dbRun: undefined parameter at index ${bad} for SQL: ${sql}`);
  }
  const info = db.run(sql, params);
  saveDb();
  const normalized = Array.isArray(info) ? info[0] : info;
  return {
    changes: normalized?.changes ?? 0,
    lastInsertRowid: normalized?.lastInsertRowid ?? null,
  };
}

export function dbExec(sql: string): void {
  getDb().exec(sql);
  saveDb();
}
