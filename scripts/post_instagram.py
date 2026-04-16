"""
ONE ELEVEN — Postagem automática no Instagram via instagrapi
Uso: python scripts/post_instagram.py --video="path/ou/url" --caption="texto"

Lê usuário/senha do Supabase (context_memory).
"""

import sys
import os
import json
import argparse
import tempfile
import urllib.request
from pathlib import Path

# ── Instala dependências se necessário ──────────────────────────
def instalar_deps():
    import subprocess
    pkgs = ["instagrapi", "requests", "supabase"]
    for pkg in pkgs:
        try:
            __import__(pkg.replace("-", "_"))
        except ImportError:
            print(f"📦 Instalando {pkg}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", pkg, "-q"])

instalar_deps()

from instagrapi import Client
from instagrapi.exceptions import LoginRequired, TwoFactorRequired
from supabase import create_client

# ── Config ───────────────────────────────────────────────────────
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://cpuaflrmrxfovhqvljrw.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwdWFmbHJtcnhmb3ZocXZsanJ3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDkzNDY2OSwiZXhwIjoyMDkwNTEwNjY5fQ.ZjwMcf7hRZIYD4lNkFc8UxA2zuVzloZfE0-5KAGzqKM")
SESSION_FILE = Path("/tmp/instagrapi_session.json")

# ── Args ─────────────────────────────────────────────────────────
parser = argparse.ArgumentParser()
parser.add_argument("--video", required=True, help="Caminho local ou URL do vídeo")
parser.add_argument("--caption", default="", help="Legenda do post")
args = parser.parse_args()

# ── Busca credenciais do Supabase ────────────────────────────────
def get_credenciais():
    sb = create_client(SUPABASE_URL, SUPABASE_KEY)
    res = sb.table("context_memory").select("chave,valor").in_(
        "chave", ["instagram_usuario", "instagram_senha"]
    ).execute()

    creds = {row["chave"]: row["valor"] for row in res.data}

    if "instagram_usuario" not in creds or "instagram_senha" not in creds:
        print("❌ instagram_usuario e instagram_senha não encontrados no Supabase (context_memory)")
        sys.exit(1)

    return creds["instagram_usuario"], creds["instagram_senha"]

# ── Download de URL para arquivo local ──────────────────────────
def baixar_video(url_ou_path):
    if url_ou_path.startswith("http"):
        print(f"⬇️  Baixando vídeo de {url_ou_path[:60]}...")
        tmp = tempfile.mktemp(suffix=".mp4")
        urllib.request.urlretrieve(url_ou_path, tmp)
        return tmp
    return url_ou_path

# ── Login com sessão salva ───────────────────────────────────────
def fazer_login(usuario, senha):
    cl = Client()
    cl.delay_range = [1, 3]  # delay humano entre requests

    # Tenta reusar sessão salva
    if SESSION_FILE.exists():
        try:
            cl.load_settings(SESSION_FILE)
            cl.login(usuario, senha)
            cl.get_timeline_feed()  # valida sessão
            print("✅ Sessão reutilizada com sucesso")
            return cl
        except LoginRequired:
            print("⚠️ Sessão expirada, refazendo login...")
            SESSION_FILE.unlink(missing_ok=True)

    # Login fresco
    try:
        cl.login(usuario, senha)
        cl.dump_settings(SESSION_FILE)
        print("✅ Login realizado com sucesso")
        return cl
    except TwoFactorRequired:
        print("❌ Instagram pede verificação em 2 fatores — desative temporariamente ou use código de backup")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Falha no login: {e}")
        sys.exit(1)

# ── Postar Reel ──────────────────────────────────────────────────
def postar_reel(cl, video_path, caption):
    print(f"🎬 Postando Reel no Instagram...")
    try:
        media = cl.clip_upload(
            Path(video_path),
            caption=caption,
            extra_data={
                "custom_accessibility_caption": "ONE ELEVEN — IA para corretores de imóveis",
                "like_and_view_counts_disabled": 0,
                "disable_comments": 0,
            }
        )
        url = f"https://www.instagram.com/reel/{media.code}/"
        print(f"✅ Reel publicado!")
        print(f"🔗 URL: {url}")
        print(f"INSTAGRAM_POST_ID:{media.pk}")
        return str(media.pk)
    except Exception as e:
        print(f"❌ Erro ao postar: {e}")
        return None

# ── Atualiza Supabase ────────────────────────────────────────────
def atualizar_status(post_id):
    if not post_id:
        return
    sb = create_client(SUPABASE_URL, SUPABASE_KEY)
    sb.table("context_memory").upsert({
        "chave": "ultimo_post_instagram",
        "valor": json.dumps({
            "post_id": post_id,
            "publicado_em": __import__("datetime").datetime.utcnow().isoformat()
        }),
        "categoria": "marketing"
    }).execute()

# ── Main ─────────────────────────────────────────────────────────
def main():
    print("\n🚀 ONE ELEVEN — Instagram Auto Post (instagrapi)")

    usuario, senha = get_credenciais()
    video_path = baixar_video(args.video)
    cl = fazer_login(usuario, senha)
    post_id = postar_reel(cl, video_path, args.caption)
    atualizar_status(post_id)

    if not post_id:
        print("\n⚠️ Postagem falhou — verifique credenciais e formato do vídeo")
        sys.exit(1)

if __name__ == "__main__":
    main()
