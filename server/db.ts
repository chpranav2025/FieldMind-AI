import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || 'data/fieldmind.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

const MIGRATIONS: { id: string; sql: string }[] = [
  {
    id: '001_initial_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'farmer' CHECK(role IN ('farmer', 'admin')),
        phone TEXT,
        location TEXT,
        farm_size_acres REAL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS crops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        scientific_name TEXT NOT NULL,
        category TEXT NOT NULL,
        season TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        water_requirement TEXT NOT NULL,
        growth_duration_days TEXT NOT NULL,
        optimal_n TEXT NOT NULL,
        optimal_p TEXT NOT NULL,
        optimal_k TEXT NOT NULL,
        optimal_temp TEXT NOT NULL,
        optimal_humidity TEXT NOT NULL,
        optimal_ph TEXT NOT NULL,
        optimal_rainfall TEXT NOT NULL,
        expected_yield TEXT NOT NULL,
        description TEXT NOT NULL,
        fertilizer_tips TEXT NOT NULL,
        image_url TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS recommendation_parameters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nitrogen REAL NOT NULL,
        phosphorus REAL NOT NULL,
        potassium REAL NOT NULL,
        temperature REAL NOT NULL,
        humidity REAL NOT NULL,
        ph REAL NOT NULL,
        rainfall REAL NOT NULL,
        soil_note TEXT
      );

      CREATE TABLE IF NOT EXISTS recommendation_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        parameter_id INTEGER NOT NULL REFERENCES recommendation_parameters(id) ON DELETE CASCADE,
        predicted_crop TEXT NOT NULL,
        confidence REAL NOT NULL,
        top_predictions TEXT NOT NULL,
        model_version TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_rec_user ON recommendation_records(user_id);
      CREATE INDEX IF NOT EXISTS idx_rec_crop ON recommendation_records(predicted_crop);
      CREATE INDEX IF NOT EXISTS idx_rec_created ON recommendation_records(created_at);

      CREATE TABLE IF NOT EXISTS user_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        details TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS farming_guidance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        season TEXT NOT NULL,
        summary TEXT NOT NULL,
        steps TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        description TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `,
  },
];

export function runMigrations(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const checkStmt = db.prepare('SELECT 1 FROM schema_migrations WHERE id = ?');
  const markStmt = db.prepare('INSERT INTO schema_migrations (id) VALUES (?)');

  for (const m of MIGRATIONS) {
    const applied = checkStmt.get(m.id);
    if (!applied) {
      db.exec(m.sql);
      markStmt.run(m.id);
    }
  }
}
