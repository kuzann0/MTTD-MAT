<?php
/**
 * Database.php — SQLite PDO singleton
 * Handles schema creation and migrations on first run.
 */

class Database
{
    private static ?PDO $instance = null;

    public static function get(): PDO
    {
        if (self::$instance === null) {
            $dbPath = BASE_PATH . '/db/doctrack.sqlite';
            $dbDir  = dirname($dbPath);

            if (!is_dir($dbDir)) {
                mkdir($dbDir, 0755, true);
            }

            $pdo = new PDO('sqlite:' . $dbPath, options: [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);

            $pdo->exec('PRAGMA journal_mode = WAL');
            $pdo->exec('PRAGMA foreign_keys = ON');

            self::$instance = $pdo;
            self::migrate($pdo);
        }

        return self::$instance;
    }

    private static function migrate(PDO $pdo): void
    {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS users (
                id            TEXT PRIMARY KEY,
                email         TEXT UNIQUE NOT NULL,
                password_hash TEXT,                      -- NULL for pure-OAuth users
                name          TEXT NOT NULL DEFAULT '',
                avatar_url    TEXT,
                role          TEXT NOT NULL DEFAULT 'user'
                                   CHECK(role IN ('admin','user')),
                status        TEXT NOT NULL DEFAULT 'active'
                                   CHECK(status IN ('active','disabled')),
                created_at    TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
            )
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS sessions (
                id         TEXT PRIMARY KEY,
                user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                token_hash TEXT UNIQUE NOT NULL,
                ip_address TEXT,
                user_agent TEXT,
                expires_at TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            )
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS oauth_accounts (
                id               TEXT PRIMARY KEY,
                user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                provider         TEXT NOT NULL CHECK(provider IN ('google','github')),
                provider_user_id TEXT NOT NULL,
                created_at       TEXT NOT NULL DEFAULT (datetime('now')),
                UNIQUE(provider, provider_user_id)
            )
        ");

        // Documents table mirrors the flat-file metadata structure
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS documents (
                id            TEXT PRIMARY KEY,
                filename      TEXT NOT NULL,
                original_name TEXT NOT NULL,
                mime_type     TEXT NOT NULL,
                size          INTEGER NOT NULL DEFAULT 0,
                uploaded_by   TEXT REFERENCES users(id) ON DELETE SET NULL,
                person        TEXT NOT NULL DEFAULT '',
                subject       TEXT NOT NULL DEFAULT '',
                label         TEXT NOT NULL DEFAULT '',
                remarks       TEXT NOT NULL DEFAULT '',
                archived      INTEGER NOT NULL DEFAULT 0,
                update_log    TEXT NOT NULL DEFAULT '[]',  -- JSON array
                uploaded_at   TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
            )
        ");

        // Index for common filter queries
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_docs_archived   ON documents(archived)');
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_docs_uploaded   ON documents(uploaded_at)');
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_sessions_token  ON sessions(token_hash)');
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at)');
    }
}
