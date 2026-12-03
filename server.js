import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
const API_TOKEN = process.env.BRAWL_STARS_API_TOKEN;

app.use(express.static(path.join(__dirname, "public")));

function cleanTag(input = "") {
  return input.replace(/^#/, "").replace(/[^0289PYLQGRJCUV]/gi, "").toUpperCase();
}

async function brawlRequest(endpoint) {
  if (!API_TOKEN) {
    const error = new Error("Sunucu API anahtarı henüz ayarlanmamış.");
    error.status = 503;
    throw error;
  }
  const response = await fetch(`https://api.brawlstars.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${API_TOKEN}`, Accept: "application/json" }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const messages = {
      400: "Oyuncu etiketi geçersiz.",
      403: "API anahtarı veya IP izin listesi ayarını kontrol edin.",
      404: "Bu oyuncu bulunamadı.",
      429: "Çok fazla istek gönderildi. Biraz sonra tekrar deneyin."
    };
    const error = new Error(messages[response.status] || `Brawl Stars API hatası (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

app.get("/api/player/:tag", async (req, res) => {
  try {
    const tag = cleanTag(req.params.tag);
    if (!tag) return res.status(400).json({ error: "Geçerli bir oyuncu etiketi girin." });
    const player = await brawlRequest(`/players/%23${tag}`);
    res.set("Cache-Control", "public, max-age=30");
    res.json(player);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || "Beklenmeyen bir hata oluştu." });
  }
});

app.get("/api/player/:tag/battlelog", async (req, res) => {
  try {
    const tag = cleanTag(req.params.tag);
    if (!tag) return res.status(400).json({ error: "Geçerli bir oyuncu etiketi girin." });
    const battlelog = await brawlRequest(`/players/%23${tag}/battlelog`);
    res.set("Cache-Control", "public, max-age=30");
    res.json(battlelog);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || "Beklenmeyen bir hata oluştu." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`DenoMochi Stats hazır: http://localhost:${PORT}`));
