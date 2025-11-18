const DATA_PATH = "2025教育科技展-拍影片抽iPhone17!(符合資格者).json";

const state = {
  items: [],
  winners: [],
};
const prizeMeta = [
  { rank: "首獎", prize: "iPhone 17 (256G/6.3吋)" },
  { rank: "貳獎", prize: "一年份乾淨影視+乾淨樂學免費訂閱(價值:$2700)" },
  { rank: "貳獎", prize: "一年份乾淨影視+乾淨樂學免費訂閱(價值:$2700)" },
];
const exportButton = document.getElementById("saveListBtn");

document.addEventListener("DOMContentLoaded", init);

async function init() {
  try {
    const response = await fetch(DATA_PATH);
    if (!response.ok) throw new Error("讀取資料失敗");
    const payload = await response.json();
    state.items = payload.items || payload || [];
    document.getElementById("demoCount").textContent = state.items.length.toLocaleString();
    document.getElementById("drawBtn").addEventListener("click", handleDraw);
    exportButton?.addEventListener("click", exportWinners);
    renderHighlights();
  } catch (error) {
    document.getElementById("drawBtn").disabled = true;
    document.getElementById("winnerGrid").innerHTML = "<p class='winner-card__meta'>資料載入失敗，請稍後再試。</p>";
    console.error(error);
  }
}

function renderHighlights() {
  const heroTag = document.getElementById("heroTag");
  heroTag.textContent = "總資料：" + state.items.length.toLocaleString() + " 本影片";
}

function handleDraw() {
  if (!state.items.length) return;
  const pool = shuffle(state.items).filter((item) => item.post_url);
  const winners = pool.slice(0, 3);
  state.winners = winners;
  renderWinners();
  updateExportButton(true);
}

function renderWinners() {
  const container = document.getElementById("winnerGrid");
  container.innerHTML = "";
  state.winners.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "winner-card";
    const rank = document.createElement("div");
    rank.className = "winner-card__rank";
    rank.textContent = prizeMeta[index].rank;
    const title = document.createElement("h3");
    title.className = "winner-card__title";
    title.textContent = item.title || "無標題";
    const media = document.createElement("div");
    media.className = "winner-card__media";
    const image = document.createElement("img");
    image.src = index === 0 ? "首獎照片.avif" : "貳獎照片.webp";
    image.alt = `${prizeMeta[index].rank}照片`;
    media.append(image);
    const meta = document.createElement("p");
    meta.className = "winner-card__meta";
    meta.innerHTML = `
      <strong>獎品：</strong>${prizeMeta[index].prize}<br>
      <strong>頻道：</strong>${item.channel_name || "匿名"}<br>
      <strong>發布：</strong>${formatDate(item.created_at_iso)}
    `;
    card.append(media);
    card.append(rank, title, meta);
    const cta = document.createElement("a");
    cta.className = "winner-card__cta";
    cta.textContent = "觀看影片";
    if (item.post_url) {
      cta.href = item.post_url;
      cta.target = "_blank";
      cta.rel = "noopener";
    } else {
      cta.href = "#";
      cta.classList.add("winner-card__cta--disabled");
      cta.tabIndex = -1;
    }
    card.append(cta);
    container.append(card);
  });
}

function shuffle(list) {
  const array = [...list];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function formatDate(value) {
  if (!value) return "未知";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未知";
  return date.toLocaleString("zh-TW", { dateStyle: "short", timeStyle: "short" });
}

function exportWinners() {
  if (!state.winners.length) return;
  const payload = {
    event: "2025教育科技展-拍影片抽 iPhone17!",
    generated_at: new Date().toISOString(),
    winners: state.winners.map((item, index) => ({
      rank: prizeMeta[index].rank,
      prize: prizeMeta[index].prize,
      title: item.title || "無標題",
      channel_name: item.channel_name || "匿名",
      created_at_iso: item.created_at_iso,
      post_url: item.post_url,
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `2025教育科技展-抽獎-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function updateExportButton(enabled) {
  if (!exportButton) return;
  exportButton.disabled = !enabled;
}
