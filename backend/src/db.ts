import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = process.env.DATABASE_PATH || './data/leadflow.db';

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

export function initializeDatabase() {
  return new Promise<void>((resolve, reject) => {
    db.serialize(() => {
      // Create leads table
      db.run(
        `CREATE TABLE IF NOT EXISTS leads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          company TEXT,
          phone TEXT,
          status TEXT NOT NULL DEFAULT 'New',
          followUpDate DATETIME,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err && err.message !== 'table leads already exists') {
            reject(err);
          }
        }
      );

      // Create discussions table
      db.run(
        `CREATE TABLE IF NOT EXISTS discussions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          leadId INTEGER NOT NULL,
          note TEXT NOT NULL,
          followUpDate DATETIME,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (leadId) REFERENCES leads(id) ON DELETE CASCADE
        )`,
        (err) => {
          if (err && err.message !== 'table discussions already exists') {
            reject(err);
          }
        }
      );

      // Create index for faster queries
      db.run(
        'CREATE INDEX IF NOT EXISTS idx_discussions_leadId ON discussions(leadId)',
        (err) => {
          if (err && !err.message.includes('already exists')) {
            reject(err);
          } else {
            resolve();
          }
        }
      );
    });
  });
}

export function getDatabase() {
  return db;
}

export function runAsync(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

export function getAsync(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export function allAsync(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}
