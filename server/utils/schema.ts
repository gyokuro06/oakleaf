/** 版ごとの変更。公開後の版は書き換えず、末尾に足す */
export const MIGRATIONS = [
  // 1: 最初の版。版番号を付ける前に作ったデータベースにもそのまま通る
  `
CREATE TABLE IF NOT EXISTS purposes (
  id INTEGER PRIMARY KEY,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY,
  purpose_id INTEGER NOT NULL REFERENCES purposes(id),
  text TEXT NOT NULL,
  answerable INTEGER NOT NULL DEFAULT 0 CHECK (answerable IN (0, 1)),
  created_at TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('物理本', 'Kindle', 'PDF', '記事')),
  title TEXT NOT NULL,
  url TEXT
) STRICT;

CREATE TABLE IF NOT EXISTS sections (
  id INTEGER PRIMARY KEY,
  source_id INTEGER NOT NULL REFERENCES sources(id),
  position INTEGER NOT NULL,
  heading TEXT NOT NULL,
  UNIQUE (source_id, position)
) STRICT;

-- 読書順。同じ本を別の目的でも使えるよう、本とは分けて持つ
CREATE TABLE IF NOT EXISTS purpose_sources (
  purpose_id INTEGER NOT NULL REFERENCES purposes(id),
  source_id INTEGER NOT NULL REFERENCES sources(id),
  position INTEGER NOT NULL,
  PRIMARY KEY (purpose_id, source_id)
) STRICT;

-- 濃淡は章ではなく「目的 × 章」に付く。行がない章は未定
CREATE TABLE IF NOT EXISTS readings (
  purpose_id INTEGER NOT NULL REFERENCES purposes(id),
  section_id INTEGER NOT NULL REFERENCES sections(id),
  level TEXT CHECK (level IN ('focus', 'skim', 'skip')),
  role TEXT CHECK (role IN ('base', 'question')),
  question_id INTEGER REFERENCES questions(id),
  read_at TEXT,
  PRIMARY KEY (purpose_id, section_id),
  CHECK ((role IS 'question') = (question_id IS NOT NULL))
) STRICT;

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY,
  question_id INTEGER NOT NULL REFERENCES questions(id),
  section_id INTEGER NOT NULL REFERENCES sections(id),
  text TEXT NOT NULL,
  locator TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
) STRICT;
`,
  // 2: 「後で判断」、表紙、取り消せる削除
  `
ALTER TABLE sources ADD COLUMN thumbnail TEXT;
ALTER TABLE purpose_sources ADD COLUMN removed_at TEXT;

CREATE TABLE readings_new (
  purpose_id INTEGER NOT NULL REFERENCES purposes(id),
  section_id INTEGER NOT NULL REFERENCES sections(id),
  level TEXT CHECK (level IN ('focus', 'skim', 'skip', 'later')),
  role TEXT CHECK (role IN ('base', 'question')),
  question_id INTEGER REFERENCES questions(id),
  read_at TEXT,
  PRIMARY KEY (purpose_id, section_id),
  CHECK ((role IS 'question') = (question_id IS NOT NULL))
) STRICT;
INSERT INTO readings_new SELECT purpose_id, section_id, level, role, question_id, read_at FROM readings;
DROP TABLE readings;
ALTER TABLE readings_new RENAME TO readings;
`,
  // 3: 章ごとのメモ、ToDo、後で読むもの
  `
CREATE TABLE entries (
  id INTEGER PRIMARY KEY,
  purpose_id INTEGER NOT NULL REFERENCES purposes(id),
  section_id INTEGER NOT NULL REFERENCES sections(id),
  kind TEXT NOT NULL CHECK (kind IN ('memo', 'todo', 'material')),
  text TEXT NOT NULL,
  created_at TEXT NOT NULL,
  done_at TEXT,
  removed_at TEXT
) STRICT;
`,
]
