import path from "node:path";
import sqlite3 from "sqlite3";

const dbFile = process.env.SQLITE_FILE
  ? path.resolve(process.env.SQLITE_FILE)
  : path.resolve(process.cwd(), "data.sqlite");

sqlite3.verbose();

export const db = new sqlite3.Database(dbFile);

export function run(sql: string, params: unknown[] = []) {
  return new Promise<{ lastID: number; changes: number }>((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      const self = this as unknown as { lastID: number; changes: number };
      resolve({ lastID: self.lastID, changes: self.changes });
    });
  });
}

export function get<T = unknown>(sql: string, params: unknown[] = []) {
  return new Promise<T | undefined>((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row as T | undefined);
    });
  });
}

export function all<T = unknown>(sql: string, params: unknown[] = []) {
  return new Promise<T[]>((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve((rows ?? []) as T[]);
    });
  });
}

export async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant TEXT NOT NULL,
      date TEXT NOT NULL,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

