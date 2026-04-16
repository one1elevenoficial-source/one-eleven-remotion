/**
 * ONE ELEVEN — Postagem automática no Instagram e TikTok
 * Uso: node scripts/post.mjs --url="https://..." --tipo="reel|carousel" --caption="..."
 *
 * Lê as credenciais do Supabase (tabela: credenciais_marketing)
 * Posta no Instagram Graph API e TikTok Content Posting API
 */

import { createClient } from "@supabase/supabase-js";
import fetch from "node-fetch";

// ── Supabase ────────────────────────────────────────────────────
const SUPABASE_URL = process.env.SUPABASE_URL || "https://cpuaflrmrxfovhqvljrw.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── Args ────────────────────────────────────────────────────────
const urlArg    = process.argv.find(a => a.startsWith("--url="))?.replace("--url=", "");
const tipoArg   = process.argv.find(a => a.startsWith("--tipo="))?.replace("--tipo=", "") || "reel";
const captionArg = process.argv.find(a => a.startsWith("--caption="))?.replace("--caption=", "") || "";

if (!urlArg) {
  console.error("Uso: node scripts/post.mjs --url='...' --tipo='reel|carousel' --caption='...'");
  process.exit(1);
}

// ── Busca credenciais do Supabase ───────────────────────────────
async function getCredenciais() {
  const { data, error } = await supabase
    .from("credenciais_marketing")
    .select("*");

  if (error || !data) throw new Error("Credenciais não encontradas no Supabase");

  const creds = {};
  for (const row of data) {
    creds[row.chave] = row.valor;
  }
  return creds;
}

// ── Instagram Graph API ─────────────────────────────────────────
async function postInstagram(videoUrl, caption, creds) {
  const { instagram_access_token, instagram_ig_user_id } = creds;

  if (!instagram_access_token || !instagram_ig_user_id) {
    console.log("⚠️ Instagram: credenciais não configuradas. Pulando...");
    return null;
  }

  console.log("📸 Postando no Instagram...");

  // Passo 1: Criar container de mídia
  const mediaRes = await fetch(
    `https://graph.facebook.com/v19.0/${instagram_ig_user_id}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_url: videoUrl,
        media_type: "REELS",
        caption: caption,
        access_token: instagram_access_token,
      }),
    }
  );
  const mediaData = await mediaRes.json();

  if (!mediaData.id) {
    console.error("❌ Instagram container falhou:", mediaData);
    return null;
  }

  // Passo 2: Aguarda processamento (30s)
  console.log("⏳ Aguardando processamento do Instagram...");
  await new Promise(r => setTimeout(r, 30000));

  // Passo 3: Publicar
  const publishRes = await fetch(
    `https://graph.facebook.com/v19.0/${instagram_ig_user_id}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: mediaData.id,
        access_token: instagram_access_token,
      }),
    }
  );
  const publishData = await publishRes.json();

  if (publishData.id) {
    console.log(`✅ Instagram publicado! ID: ${publishData.id}`);
    return publishData.id;
  } else {
    console.error("❌ Instagram publish falhou:", publishData);
    return null;
  }
}

// ── TikTok Content Posting API ──────────────────────────────────
async function postTikTok(videoUrl, caption, creds) {
  const { tiktok_access_token } = creds;

  if (!tiktok_access_token) {
    console.log("⚠️ TikTok: token não configurado. Pulando...");
    return null;
  }

  console.log("🎵 Postando no TikTok...");

  // TikTok Content Posting API v2
  const res = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${tiktok_access_token}`,
      "Content-Type": "application/json; charset=UTF-8",
    },
    body: JSON.stringify({
      post_info: {
        title: caption.substring(0, 150),
        privacy_level: "PUBLIC_TO_EVERYONE",
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
      },
      source_info: {
        source: "PULL_FROM_URL",
        video_url: videoUrl,
      },
    }),
  });

  const data = await res.json();

  if (data.data?.publish_id) {
    console.log(`✅ TikTok publicado! ID: ${data.data.publish_id}`);
    return data.data.publish_id;
  } else {
    console.error("❌ TikTok post falhou:", data);
    return null;
  }
}

// ── Atualiza status no Supabase ─────────────────────────────────
async function atualizarStatus(url, instagramId, tiktokId) {
  await supabase
    .from("marketing_posts")
    .update({
      status: "publicado",
      instagram_post_id: instagramId,
      tiktok_post_id: tiktokId,
      publicado_em: new Date().toISOString(),
    })
    .eq("url_arquivo", url);
}

// ── Main ─────────────────────────────────────────────────────────
async function main() {
  console.log(`\n🚀 ONE ELEVEN — Postagem Automática`);
  console.log(`📹 URL: ${urlArg}`);
  console.log(`📝 Caption: ${captionArg.substring(0, 60)}...`);

  const creds = await getCredenciais();

  const [instagramId, tiktokId] = await Promise.all([
    postInstagram(urlArg, captionArg, creds),
    postTikTok(urlArg, captionArg, creds),
  ]);

  await atualizarStatus(urlArg, instagramId, tiktokId);

  const resultados = [];
  if (instagramId) resultados.push(`Instagram: ${instagramId}`);
  if (tiktokId) resultados.push(`TikTok: ${tiktokId}`);

  if (resultados.length > 0) {
    console.log(`\n✅ Postagem completa!`);
    resultados.forEach(r => console.log(`  → ${r}`));
  } else {
    console.log("\n⚠️ Nenhuma rede social postou — verifique as credenciais no Supabase.");
  }
}

main().catch(e => {
  console.error("❌ Erro fatal:", e.message);
  process.exit(1);
});
