import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'bias_reports.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    url TEXT UNIQUE NOT NULL,
    article_content TEXT,
    article_title TEXT,
    article_author TEXT,
    claude_response TEXT,
    xai_response TEXT,
    access_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add columns if they don't exist (for existing databases)
try {
  db.exec(`ALTER TABLE reports ADD COLUMN article_title TEXT`);
} catch { /* column already exists */ }
try {
  db.exec(`ALTER TABLE reports ADD COLUMN article_author TEXT`);
} catch { /* column already exists */ }
try {
  db.exec(`ALTER TABLE reports ADD COLUMN access_count INTEGER DEFAULT 0`);
} catch { /* column already exists */ }

export interface Report {
  id: string;
  url: string;
  article_content: string | null;
  article_title: string | null;
  article_author: string | null;
  claude_response: string | null;
  xai_response: string | null;
  access_count: number;
  created_at: string;
}

export function getReportByUrl(url: string): Report | undefined {
  const stmt = db.prepare('SELECT * FROM reports WHERE url = ?');
  return stmt.get(url) as Report | undefined;
}

export function getReportById(id: string): Report | undefined {
  const stmt = db.prepare('SELECT * FROM reports WHERE id = ?');
  return stmt.get(id) as Report | undefined;
}

export function saveReport(report: Omit<Report, 'created_at' | 'access_count'>): Report {
  const stmt = db.prepare(`
    INSERT INTO reports (id, url, article_content, article_title, article_author, claude_response, xai_response)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    report.id,
    report.url,
    report.article_content,
    report.article_title,
    report.article_author,
    report.claude_response,
    report.xai_response
  );
  return getReportById(report.id) as Report;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function getRecentReports(limit: number): Report[] {
  const stmt = db.prepare('SELECT * FROM reports ORDER BY created_at DESC LIMIT ?');
  return stmt.all(limit) as Report[];
}

export function getMostAccessedReports(limit: number): Report[] {
  const stmt = db.prepare('SELECT * FROM reports ORDER BY access_count DESC LIMIT ?');
  return stmt.all(limit) as Report[];
}

export function incrementAccessCount(id: string): void {
  const stmt = db.prepare('UPDATE reports SET access_count = access_count + 1 WHERE id = ?');
  stmt.run(id);
}
