-- ONE ELEVEN — Setup tabelas de marketing
-- Execute no Supabase SQL Editor: https://supabase.com/dashboard/project/cpuaflrmrxfovhqvljrw/sql

-- Tabela de credenciais (Instagram, TikTok)
CREATE TABLE IF NOT EXISTS credenciais_marketing (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  chave text UNIQUE NOT NULL,
  valor text NOT NULL,
  descricao text,
  atualizado_em timestamptz DEFAULT now()
);

-- Inserir placeholders das credenciais (editar os valores depois)
INSERT INTO credenciais_marketing (chave, valor, descricao) VALUES
  ('instagram_access_token', 'COLOQUE_SEU_TOKEN_AQUI', 'Instagram Graph API — Page Access Token'),
  ('instagram_ig_user_id',   'COLOQUE_SEU_IG_USER_ID', 'Instagram Business Account ID'),
  ('tiktok_access_token',    'COLOQUE_SEU_TOKEN_AQUI', 'TikTok Content Posting API — Access Token')
ON CONFLICT (chave) DO NOTHING;

-- Tabela de posts gerados pelo agente
CREATE TABLE IF NOT EXISTS marketing_posts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo text,                        -- 'carousel' ou 'reel'
  composition_id text,              -- 'CarouselComp' ou 'ReelComp'
  url_arquivo text,                 -- URL no Supabase Storage
  props_usadas jsonb,               -- Props passadas ao Remotion
  caption text,                     -- Legenda usada na postagem
  status text DEFAULT 'pendente',   -- 'pendente', 'pronto_para_postar', 'publicado', 'erro'
  instagram_post_id text,
  tiktok_post_id text,
  criado_em timestamptz DEFAULT now(),
  publicado_em timestamptz
);

-- Bucket de storage para os vídeos (crie no painel do Supabase Storage também)
-- Nome: marketing-content | Acesso: Public
