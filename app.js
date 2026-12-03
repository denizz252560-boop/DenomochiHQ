const $ = (id) => document.getElementById(id);
const form = $("searchForm");
const button = $("searchButton");
const statusBox = $("status");
const profile = $("profile");
let currentBrawlers = [];
const fmt = (n) => Number(n || 0).toLocaleString("tr-TR");

function status(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`;
}
function cleanTag(value) {
  return value.trim().replace(/^#/, "").replace(/\s/g, "").toUpperCase();
}
async function getJSON(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Veriler alınamadı.");
  return data;
}
function renderPlayer(p) {
  $("playerName").textContent = p.name || "İsimsiz oyuncu";
  $("playerTag").textContent = `#${p.tag || ""}`;
  $("clubName").textContent = p.club?.name ? `♧ ${p.club.name}` : "Kulüp yok";
  $("trophies").textContent = fmt(p.trophies);
  $("highest").textContent = fmt(p.highestTrophies);
  $("wins3v3").textContent = fmt(p["3vs3Victories"]);
  $("soloWins").textContent = fmt(p.soloVictories);
  $("expLevel").textContent = p.expLevel ?? "—";
  $("firstSeen").textContent = "Bilinmiyor";
  $("gemValue").textContent = "Tahmin gerekli";
  currentBrawlers = [...(p.brawlers || [])];
  $("brawlerTotal").textContent = fmt(currentBrawlers.length);
  $("brawlerCount").textContent = `${currentBrawlers.length} savaşçı`;
  const avg = currentBrawlers.length ? Math.round(currentBrawlers.reduce((s,b)=>s+(b.power||0),0)/currentBrawlers.length) : 0;
  $("avgPower").textContent = `${avg}/11 güç ortalaması`;
  $("powerBar").style.width = `${Math.min(100, avg/11*100)}%`;
  renderBrawlers();
}
function renderBrawlers() {
  const query = ($("brawlerSearch")?.value || "").toLocaleLowerCase("tr-TR");
  const sort = $("brawlerSort")?.value || "trophies";
  const brawlers = currentBrawlers.filter(b => (b.name || "").toLocaleLowerCase("tr-TR").includes(query));
  brawlers.sort((a,b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "power" ? (b.power||0)-(a.power||0) : (b.trophies||0)-(a.trophies||0));
  $("brawlerList").innerHTML = brawlers.length ? brawlers.map((b,i)=>`
    <div class="brawler"><div class="brawler-icon">${i+1}</div><div class="brawler-name">${escapeHTML(b.name)}</div><div class="brawler-meta"><b>🏆 ${fmt(b.trophies)}</b>Güç ${b.power ?? "—"}</div></div>
  `).join("") : '<p class="muted">Eşleşen savaşçı bulunamadı.</p>';
}
$("brawlerSearch").addEventListener("input", renderBrawlers);
$("brawlerSort").addEventListener("change", renderBrawlers);
function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderBattles(items = []) {
  if (!items.length) {
    $("battleList").innerHTML = '<p class="muted">API son savaş verisi döndürmedi.</p>';
    return;
  }
  $("battleList").innerHTML = items.slice(0,12).map(item => {
    const b = item.battle || {};
    const mode = b.mode || item.event?.mode || "Savaş";
    const map = item.event?.map || "Harita bilgisi yok";
    const delta = Number(b.trophyChange || 0);
    const result = b.result || (delta > 0 ? "Zafer" : delta < 0 ? "Mağlubiyet" : "Tamamlandı");
    return `<div class="battle"><div class="battle-icon">⚔</div><div class="battle-info"><b>${escapeHTML(mode)} · ${escapeHTML(map)}</b><small>${escapeHTML(result)}</small></div><div class="change ${delta >= 0 ? "positive" : "negative"}">${delta > 0 ? "+" : ""}${delta}</div></div>`;
  }).join("");
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const tag = cleanTag($("tagInput").value);
  if (!tag) return status("Lütfen oyuncu etiketini gir.", "error");
  button.disabled = true;
  button.textContent = "Yükleniyor…";
  status("Oyuncu profili aranıyor…");
  profile.classList.add("hidden");
  try {
    const player = await getJSON(`/api/player/${encodeURIComponent(tag)}`);
    renderPlayer(player);
    status("Profil başarıyla yüklendi.", "ok");
    profile.classList.remove("hidden");
    $("battles").scrollIntoView({behavior:"smooth", block:"nearest"});
    getJSON(`/api/player/${encodeURIComponent(tag)}/battlelog`)
      .then(data => renderBattles(data.items || []))
      .catch(err => $("battleList").innerHTML = `<p class="muted">${escapeHTML(err.message)}</p>`);
  } catch (err) {
    status(err.message, "error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Profili Bul <b>↗</b>';
  }
});


const compareForm = $("compareForm");
const compareStatus = $("compareStatus");
const compareButton = $("compareButton");
function compareMetric(label, a, b) {
  const av = Number(a || 0), bv = Number(b || 0);
  const aWins = av > bv, bWins = bv > av;
  return `<tr><td>${label}</td><td class="${aWins ? "winner" : ""}">${fmt(av)}</td><td class="${bWins ? "winner" : ""}">${fmt(bv)}</td></tr>`;
}
compareForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const tagA = cleanTag($("compareTagA").value);
  const tagB = cleanTag($("compareTagB").value);
  if (!tagA || !tagB) {
    compareStatus.textContent = "İki oyuncunun da etiketini gir.";
    compareStatus.className = "status error";
    return;
  }
  if (tagA === tagB) {
    compareStatus.textContent = "Karşılaştırmak için iki farklı oyuncu etiketi gir.";
    compareStatus.className = "status error";
    return;
  }
  compareButton.disabled = true;
  compareButton.textContent = "Yükleniyor…";
  compareStatus.textContent = "İki oyuncunun profili alınıyor…";
  compareStatus.className = "status";
  $("compareResults").classList.add("hidden");
  try {
    const [a,b] = await Promise.all([
      getJSON(`/api/player/${encodeURIComponent(tagA)}`),
      getJSON(`/api/player/${encodeURIComponent(tagB)}`)
    ]);
    const aBrawlers = new Map((a.brawlers || []).map(x => [x.name, x]));
    const bBrawlers = new Map((b.brawlers || []).map(x => [x.name, x]));
    const common = [...new Set([...aBrawlers.keys(), ...bBrawlers.keys()])];
    const trophyRows = common.map(name => {
      const av = aBrawlers.get(name)?.trophies || 0;
      const bv = bBrawlers.get(name)?.trophies || 0;
      return {name,av,bv,diff:Math.abs(av-bv)};
    }).sort((x,y)=>y.diff-x.diff).slice(0,10);
    const result = $("compareResults");
    result.innerHTML = `
      <div class="compare-players">
        <div class="compare-player"><h4>${escapeHTML(a.name || "Oyuncu A")}</h4><strong>🏆 ${fmt(a.trophies)}</strong><small>#${escapeHTML(a.tag || tagA)}</small></div>
        <div class="compare-player"><h4>${escapeHTML(b.name || "Oyuncu B")}</h4><strong>🏆 ${fmt(b.trophies)}</strong><small>#${escapeHTML(b.tag || tagB)}</small></div>
      </div>
      <div class="panel" style="padding:8px 12px">
        <table class="compare-table"><thead><tr><th>İSTATİSTİK</th><th>${escapeHTML(a.name || "Oyuncu A")}</th><th>${escapeHTML(b.name || "Oyuncu B")}</th></tr></thead><tbody>
        ${compareMetric("Toplam kupa",a.trophies,b.trophies)}
        ${compareMetric("Rekor kupa",a.highestTrophies,b.highestTrophies)}
        ${compareMetric("3v3 galibiyet",a["3vs3Victories"],b["3vs3Victories"])}
        ${compareMetric("Solo galibiyet",a.soloVictories,b.soloVictories)}
        ${compareMetric("Duo galibiyet",a.duoVictories,b.duoVictories)}
        ${compareMetric("Savaşçı sayısı",(a.brawlers||[]).length,(b.brawlers||[]).length)}
        </tbody></table>
      </div>
      <div class="panel" style="padding:15px">
        <div class="eyebrow">TOP BRAWLER DIFFERENCES</div>
        <h3 style="font-size:14px;margin:7px 0 12px">En belirgin savaşçı kupa farkları</h3>
        ${trophyRows.length ? trophyRows.map(x=>`<div class="battle"><div class="battle-info"><b>${escapeHTML(x.name)}</b><small>${fmt(x.av)} kupa · ${fmt(x.bv)} kupa</small></div><div class="change">${fmt(x.diff)} fark</div></div>`).join("") : '<p class="muted">Karşılaştırılacak savaşçı verisi yok.</p>'}
      </div>`;
    result.classList.remove("hidden");
    compareStatus.textContent = "Karşılaştırma tamamlandı.";
    compareStatus.className = "status ok";
  } catch (err) {
    compareStatus.textContent = err.message;
    compareStatus.className = "status error";
  } finally {
    compareButton.disabled = false;
    compareButton.textContent = "Karşılaştır ↗";
  }
});
