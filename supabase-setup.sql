-- ============================================================================
-- GRÊMIO ESPORTIVO SÃO JOSÉ — SETUP ADITIVO E SEGURO NO SUPABASE
-- Este script NÃO altera, NÃO apaga e NÃO toca em nenhuma tabela existente
-- do seu outro site. Todas as tabelas usam o prefixo exclusivo "gesj_".
-- ============================================================================

-- 1. Tabela de Notícias
CREATE TABLE IF NOT EXISTS public.gesj_news (
  id BIGSERIAL PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  tag TEXT NOT NULL DEFAULT 'INSTITUCIONAL',
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT,
  image TEXT NOT NULL DEFAULT './assets/img/hero-2026.jpg',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabela de Jogadores (Elenco)
CREATE TABLE IF NOT EXISTS public.gesj_players (
  id BIGSERIAL PRIMARY KEY,
  number INTEGER NOT NULL,
  name TEXT NOT NULL,
  pos TEXT NOT NULL CHECK (pos IN ('GOL', 'ZAG', 'MEI', 'ATA')),
  role TEXT NOT NULL DEFAULT 'Jogador',
  age INTEGER,
  foot TEXT DEFAULT 'Direito',
  photo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabela do Museu
CREATE TABLE IF NOT EXISTS public.gesj_museum (
  id BIGSERIAL PRIMARY KEY,
  year TEXT NOT NULL,
  title TEXT NOT NULL,
  desc TEXT NOT NULL,
  image TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Segurança (RLS - Row Level Security)
ALTER TABLE public.gesj_news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gesj_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gesj_museum ENABLE ROW LEVEL SECURITY;

-- Leitura pública apenas do necessário
CREATE POLICY IF NOT EXISTS "gesj_public_read_news"
  ON public.gesj_news FOR SELECT
  USING (status = 'published' OR auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "gesj_public_read_players"
  ON public.gesj_players FOR SELECT
  USING (true);

CREATE POLICY IF NOT EXISTS "gesj_public_read_museum"
  ON public.gesj_museum FOR SELECT
  USING (true);

-- Escrita (Criar, Editar, Arquivar, Excluir) SOMENTE para usuário autenticado (Admin)
CREATE POLICY IF NOT EXISTS "gesj_auth_write_news"
  ON public.gesj_news FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "gesj_auth_write_players"
  ON public.gesj_players FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "gesj_auth_write_museum"
  ON public.gesj_museum FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- 5. Bucket de Mídia exclusivo para fotos de notícias/jogadores
INSERT INTO storage.buckets (id, name, public)
VALUES ('gesj-media', 'gesj-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY IF NOT EXISTS "gesj_media_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gesj-media');

CREATE POLICY IF NOT EXISTS "gesj_media_auth_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'gesj-media' AND auth.role() = 'authenticated');

CREATE POLICY IF NOT EXISTS "gesj_media_auth_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'gesj-media' AND auth.role() = 'authenticated');
