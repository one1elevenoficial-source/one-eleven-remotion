/**
 * ONE ELEVEN — Render automático via Remotion
 * Uso: node scripts/render.mjs carousel|reel --props='{"slides":[...]}'
 *
 * Renderiza o vídeo/carousel e faz upload para Supabase Storage.
 * Retorna a URL pública do arquivo.
 */

import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Credenciais ──────────────────────────────────────────────────
const SUPABASE_URL = process.env.SUPABASE_URL || "https://cpuaflrmrxfovhqvljrw.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_KEY) {
  console.error("❌ SUPABASE_KEY não definida. Exporte a variável de ambiente.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── Args ─────────────────────────────────────────────────────────
const tipo = process.argv[2]; // "carousel" ou "reel"
const propsArg = process.argv.find(a => a.startsWith("--props="));
const props = propsArg ? JSON.parse(propsArg.replace("--props=", "")) : {};

if (!tipo || !["carousel", "reel"].includes(tipo)) {
  console.error("Uso: node scripts/render.mjs carousel|reel --props='{...}'");
  process.exit(1);
}

const compositionId = tipo === "carousel" ? "CarouselComp" : "ReelComp";
const outputExt = "mp4";
const outputFile = path.join(__dirname, `../output_${tipo}_${Date.now()}.${outputExt}`);

console.log(`🎬 Renderizando ${compositionId}...`);

async function main() {
  // 1. Bundle do projeto Remotion
  const bundled = await bundle({
    entryPoint: path.join(__dirname, "../src/index.ts"),
    onProgress: (p) => process.stdout.write(`\r📦 Bundle: ${p}%`),
  });
  console.log("\n✅ Bundle completo");

  // 2. Seleciona a composição
  const composition = await selectComposition({
    serveUrl: bundled,
    id: compositionId,
    inputProps: props,
  });

  // 3. Renderiza
  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: outputFile,
    inputProps: props,
    onProgress: ({ progress }) => process.stdout.write(`\r🎥 Renderizando: ${Math.round(progress * 100)}%`),
  });
  console.log(`\n✅ Renderizado: ${outputFile}`);

  // 4. Upload para Supabase Storage
  const bucket = "marketing-content";
  const fileName = `${tipo}/${Date.now()}.mp4`;
  const fileBuffer = readFileSync(outputFile);

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, fileBuffer, {
      contentType: "video/mp4",
      upsert: false,
    });

  if (error) {
    // Tenta criar o bucket se não existir
    if (error.message.includes("Bucket not found")) {
      await supabase.storage.createBucket(bucket, { public: true });
      await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
        contentType: "video/mp4",
        upsert: false,
      });
    } else {
      throw error;
    }
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
  const publicUrl = urlData.publicUrl;

  // 5. Registra no Supabase (tabela marketing_posts)
  await supabase.from("marketing_posts").upsert({
    tipo,
    composition_id: compositionId,
    url_arquivo: publicUrl,
    props_usadas: props,
    status: "pronto_para_postar",
    criado_em: new Date().toISOString(),
  });

  console.log(`\n🚀 Upload completo!`);
  console.log(`🔗 URL: ${publicUrl}`);
  console.log(`\nPRINT_URL:${publicUrl}`);

  return publicUrl;
}

main().catch(e => {
  console.error("❌ Erro:", e.message);
  process.exit(1);
});
