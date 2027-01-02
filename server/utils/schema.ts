export const SCHEMA = `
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
`
