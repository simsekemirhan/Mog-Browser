import path from 'path';
import Database from 'better-sqlite3';

export interface MogDatabaseRecord {
  key: string;
  value: string;
  updated_at: number;
}

export class MogDatabase {
  private db: Database.Database;

  constructor(userDataPath: string) {
    const dbPath = path.join(userDataPath, 'mog-browser.sqlite');
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('synchronous = NORMAL');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS history (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        favicon TEXT,
        workspace_id TEXT,
        visited_at INTEGER NOT NULL,
        visit_count INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        folder TEXT DEFAULT 'Genel',
        favicon TEXT,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS downloads (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        url TEXT NOT NULL,
        save_path TEXT,
        total_bytes INTEGER DEFAULT 0,
        received_bytes INTEGER DEFAULT 0,
        state TEXT NOT NULL,
        mime_type TEXT,
        started_at INTEGER NOT NULL,
        completed_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS sessions (
        profile_id TEXT PRIMARY KEY,
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_history_visited ON history(visited_at DESC);
      CREATE INDEX IF NOT EXISTS idx_downloads_started ON downloads(started_at DESC);
    `);
  }

  public getKV(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM kv_store WHERE key = ?').get(key) as
      | { value: string }
      | undefined;
    return row ? row.value : null;
  }

  public setKV(key: string, value: string): void {
    this.db
      .prepare(
        `INSERT INTO kv_store (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .run(key, value, Date.now());
  }

  public deleteKV(key: string): void {
    this.db.prepare('DELETE FROM kv_store WHERE key = ?').run(key);
  }

  public getAllKV(): Record<string, string> {
    const rows = this.db.prepare('SELECT key, value FROM kv_store').all() as Array<{
      key: string;
      value: string;
    }>;
    const result: Record<string, string> = {};
    for (const row of rows) {
      result[row.key] = row.value;
    }
    return result;
  }

  public addHistory(entry: {
    id: string;
    title: string;
    url: string;
    favicon?: string;
    workspaceId?: string;
    visitedAt: number;
  }): void {
    this.db
      .prepare(
        `INSERT INTO history (id, title, url, favicon, workspace_id, visited_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        entry.id,
        entry.title,
        entry.url,
        entry.favicon ?? null,
        entry.workspaceId ?? 'default',
        entry.visitedAt
      );
  }

  public clearHistory(): void {
    this.db.prepare('DELETE FROM history').run();
  }

  public upsertDownload(dl: {
    id: string;
    filename: string;
    url: string;
    savePath?: string;
    totalBytes: number;
    receivedBytes: number;
    state: string;
    mimeType?: string;
    startedAt: number;
    completedAt?: number;
  }): void {
    this.db
      .prepare(
        `INSERT INTO downloads (id, filename, url, save_path, total_bytes, received_bytes, state, mime_type, started_at, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           received_bytes = excluded.received_bytes,
           total_bytes = excluded.total_bytes,
           state = excluded.state,
           save_path = COALESCE(excluded.save_path, downloads.save_path),
           completed_at = excluded.completed_at`
      )
      .run(
        dl.id,
        dl.filename,
        dl.url,
        dl.savePath ?? null,
        dl.totalBytes,
        dl.receivedBytes,
        dl.state,
        dl.mimeType ?? null,
        dl.startedAt,
        dl.completedAt ?? null
      );
  }

  public close(): void {
    this.db.close();
  }
}
