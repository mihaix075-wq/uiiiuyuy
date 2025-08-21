/*
  # Schema pentru Site de Știri

  1. Tabele Noi
    - `articles`
      - `id` (uuid, primary key)
      - `title` (text, titlul articolului)
      - `content` (text, conținutul articolului)
      - `category` (enum, categoria: stiri, sport, tech, lifestyle)
      - `embed_code` (text, cod embed detectat automat)
      - `image_url` (text, URL pentru imagine)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `tv_programs`
      - `id` (uuid, primary key)
      - `title` (text, titlul programului)
      - `description` (text, descrierea programului)
      - `embed_code` (text, cod embed opțional)
      - `schedule_time` (timestamp, ora programului)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `tv_shows`
      - `id` (uuid, primary key)
      - `title` (text, titlul emisiunii)
      - `description` (text, descrierea emisiunii)
      - `embed_code` (text, cod embed opțional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Securitate
    - Enable RLS pe toate tabelele
    - Politici pentru citire publică
    - Politici pentru editare cu autentificare (viitoare implementare)
*/

-- Enum pentru categoriile de articole
CREATE TYPE article_category AS ENUM ('stiri', 'sport', 'tech', 'lifestyle');

-- Tabelul pentru articole
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category article_category NOT NULL DEFAULT 'stiri',
  embed_code text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabelul pentru programe TV
CREATE TABLE IF NOT EXISTS tv_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  embed_code text,
  schedule_time timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabelul pentru emisiuni TV
CREATE TABLE IF NOT EXISTS tv_shows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  embed_code text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tv_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tv_shows ENABLE ROW LEVEL SECURITY;

-- Politici pentru citire publică
CREATE POLICY "Articles are publicly readable"
  ON articles
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "TV Programs are publicly readable"
  ON tv_programs
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "TV Shows are publicly readable"
  ON tv_shows
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Politici pentru editare (temporar permisive pentru dezvoltare)
CREATE POLICY "Articles are editable"
  ON articles
  FOR ALL
  TO anon, authenticated
  USING (true);

CREATE POLICY "TV Programs are editable"
  ON tv_programs
  FOR ALL
  TO anon, authenticated
  USING (true);

CREATE POLICY "TV Shows are editable"
  ON tv_shows
  FOR ALL
  TO anon, authenticated
  USING (true);

-- Trigger pentru updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_articles_updated_at 
  BEFORE UPDATE ON articles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tv_programs_updated_at 
  BEFORE UPDATE ON tv_programs 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tv_shows_updated_at 
  BEFORE UPDATE ON tv_shows 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Indexuri pentru performanță
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tv_programs_created_at ON tv_programs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tv_programs_schedule_time ON tv_programs(schedule_time);
CREATE INDEX IF NOT EXISTS idx_tv_shows_created_at ON tv_shows(created_at DESC);