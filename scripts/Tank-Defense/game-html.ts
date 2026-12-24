import { GAME_CONFIG } from "./game-config"

function safeInlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/<\//g, "<\\/")
}

export function buildGameHtml(initialSaveJson: string): string {
  let parsedSave: unknown = GAME_CONFIG.defaultSave
  try {
    parsedSave = JSON.parse(initialSaveJson)
  } catch {
    parsedSave = GAME_CONFIG.defaultSave
  }

  const configJson = safeInlineJson(GAME_CONFIG)
  const saveJson = safeInlineJson(parsedSave)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<title>坦克塔防</title>
<style>
  :root {
    --safe-top: env(safe-area-inset-top, 0px);
    --safe-bottom: env(safe-area-inset-bottom, 0px);
    --panel-bg: rgba(15, 23, 42, 0.88);
    --panel-border: rgba(148, 163, 184, 0.35);
    --btn-blue: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
    --btn-gold: linear-gradient(180deg, #facc15 0%, #ca8a04 100%);
    --btn-green: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
    --btn-red: linear-gradient(180deg, #f43f5e 0%, #be123c 100%);
  }
  * {
    box-sizing: border-box;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #0f172a;
    color: #f8fafc;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
    touch-action: none;
  }
  #app {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #111827;
  }
  #top-hud {
    position: relative;
    z-index: 10;
    padding: calc(var(--safe-top) + 6px) 10px 6px;
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.82));
    border-bottom: 1px solid rgba(148, 163, 184, 0.25);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .circle-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 2px solid #93c5fd;
    background: var(--btn-blue);
    color: #fff;
    font-weight: 800;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.4);
    cursor: pointer;
    flex-shrink: 0;
    position: relative;
  }
  .circle-btn:active { transform: scale(0.93); }
  .circle-btn.active {
    border-color: #fde047;
    box-shadow: 0 0 0 2px #fde047, 0 0 12px rgba(250, 204, 21, 0.7);
  }
  .bars-col {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .bar-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .bar-shell {
    flex: 1;
    height: 14px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.9);
    border: 1.5px solid rgba(203, 213, 225, 0.45);
    position: relative;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.12s linear;
  }
  #hp-fill { background: linear-gradient(90deg, #16a34a, #4ade80); }
  #wave-fill { background: linear-gradient(90deg, #dc2626, #f97316); }
  #energy-fill { background: linear-gradient(90deg, #0284c7, #38bdf8); }
  .bar-label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 800;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
    letter-spacing: 0.3px;
  }
  .level-pill {
    font-size: 11px;
    font-weight: 800;
    color: #fde047;
    background: rgba(30, 41, 59, 0.95);
    border: 1px solid rgba(250, 204, 21, 0.5);
    border-radius: 8px;
    padding: 2px 6px;
    white-space: nowrap;
  }
  .weapons-row {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
  .weapon-btn {
    width: 40px;
    height: 40px;
    flex-direction: column;
    line-height: 1;
    gap: 1px;
  }
  .weapon-btn small {
    font-size: 9px;
    opacity: 0.9;
  }
  #stage-wrap {
    position: relative;
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
  }
  #game-canvas {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
  #banner-toast {
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%) scale(0.92);
    background: rgba(15, 23, 42, 0.88);
    border: 1.5px solid #fde047;
    color: #fef08a;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s, transform 0.2s;
    white-space: nowrap;
    z-index: 12;
  }
  #banner-toast.show {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
  #bottom-hud {
    position: relative;
    z-index: 10;
    padding: 8px 10px calc(var(--safe-bottom) + 8px);
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.86), rgba(15, 23, 42, 0.98));
    border-top: 1px solid rgba(148, 163, 184, 0.25);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
  }
  .left-status {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 112px;
  }
  .currency-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(30, 41, 59, 0.92);
    border: 1px solid rgba(148, 163, 184, 0.35);
    border-radius: 10px;
    padding: 4px 8px;
    font-size: 12px;
    font-weight: 800;
  }
  .gold-txt { color: #facc15; }
  .silver-txt { color: #cbd5e1; }
  .mini-actions {
    display: flex;
    gap: 6px;
  }
  .mini-btn {
    flex: 1;
    height: 30px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.45);
    background: rgba(30, 41, 59, 0.95);
    color: #f8fafc;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    padding: 0 6px;
  }
  .mini-btn.accent {
    background: var(--btn-green);
    border-color: #86efac;
  }
  .mini-btn:active { transform: scale(0.95); }
  .skills-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 246px;
  }
  .skills-row {
    display: flex;
    justify-content: flex-end;
    gap: 7px;
  }
  .skill-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 2px solid #cbd5e1;
    background: radial-gradient(circle at 30% 30%, #1e40af, #0f172a);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;
    overflow: hidden;
    font-weight: 800;
    font-size: 11px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
  }
  .skill-btn.ready {
    border-color: #fde047;
    box-shadow: 0 0 10px rgba(250, 204, 21, 0.45);
  }
  .skill-btn.locked {
    background: linear-gradient(180deg, #475569, #1e293b);
    border-color: #94a3b8;
    opacity: 0.78;
  }
  .skill-btn.disabled {
    opacity: 0.5;
  }
  .skill-cost {
    position: absolute;
    bottom: 2px;
    right: 4px;
    font-size: 9px;
    color: #fef08a;
    text-shadow: 0 1px 2px #000;
  }
  .skill-cd {
    position: absolute;
    inset: 0;
    background: rgba(2, 6, 23, 0.72);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 800;
    color: #f8fafc;
  }
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 30;
    background: rgba(2, 6, 23, 0.76);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .overlay.open { display: flex; }
  .modal {
    width: 100%;
    max-width: 390px;
    max-height: 84vh;
    background: #0f172a;
    border: 1.5px solid rgba(148, 163, 184, 0.4);
    border-radius: 18px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
  }
  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .modal-title {
    font-size: 18px;
    font-weight: 800;
    color: #fef08a;
  }
  .tabs {
    display: flex;
    gap: 6px;
  }
  .tab-btn {
    flex: 1;
    padding: 7px 4px;
    border-radius: 10px;
    border: 1px solid rgba(148, 163, 184, 0.3);
    background: #1e293b;
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .tab-btn.active {
    background: #2563eb;
    border-color: #93c5fd;
    color: #fff;
  }
  .modal-body {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-right: 2px;
  }
  .card {
    background: #1e293b;
    border: 1px solid rgba(148, 163, 184, 0.25);
    border-radius: 12px;
    padding: 10px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .card-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .card-title {
    font-size: 13px;
    font-weight: 800;
    color: #f8fafc;
  }
  .card-sub {
    font-size: 11px;
    color: #94a3b8;
    line-height: 1.35;
  }
  .buy-btn {
    min-width: 78px;
    padding: 7px 10px;
    border-radius: 10px;
    border: none;
    font-size: 12px;
    font-weight: 800;
    color: #fff;
    background: var(--btn-green);
    cursor: pointer;
    flex-shrink: 0;
  }
  .buy-btn.gold { background: var(--btn-gold); color: #1e293b; }
  .buy-btn:disabled {
    background: #334155;
    color: #94a3b8;
    cursor: not-allowed;
  }
  .primary-row {
    display: flex;
    gap: 8px;
  }
  .action-btn {
    flex: 1;
    padding: 11px 12px;
    border-radius: 12px;
    border: none;
    font-size: 14px;
    font-weight: 800;
    color: #fff;
    background: var(--btn-blue);
    cursor: pointer;
  }
  .action-btn.green { background: var(--btn-green); }
  .action-btn.red { background: var(--btn-red); }
  .action-btn.slate { background: #334155; }
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  .stat-box {
    background: #1e293b;
    border-radius: 10px;
    padding: 8px 10px;
    text-align: center;
  }
  .stat-box small {
    display: block;
    font-size: 11px;
    color: #94a3b8;
  }
  .stat-box strong {
    font-size: 16px;
    color: #f8fafc;
  }
</style>
</head>
<body>
<div id="app">
  <div id="top-hud">
    <button id="pause-btn" class="circle-btn" aria-label="暂停">||</button>
    <div class="bars-col">
      <div class="bar-row">
        <div class="bar-shell">
          <div id="hp-fill" class="bar-fill" style="width:100%"></div>
          <div id="hp-text" class="bar-label">70/70</div>
        </div>
        <div id="level-pill" class="level-pill">第 1 关</div>
      </div>
      <div class="bar-row">
        <div class="bar-shell">
          <div id="wave-fill" class="bar-fill" style="width:0%"></div>
          <div id="wave-text" class="bar-label">波次进度 0%</div>
        </div>
      </div>
    </div>
    <div class="weapons-row">
      <button id="wpn-ap" class="circle-btn weapon-btn active"><span>AP</span><small>穿甲</small></button>
      <button id="wpn-he" class="circle-btn weapon-btn"><span>HE</span><small>高爆</small></button>
    </div>
  </div>

  <div id="stage-wrap">
    <canvas id="game-canvas"></canvas>
    <div id="banner-toast">第 1 关 · 丛林防线</div>
  </div>

  <div id="bottom-hud">
    <div class="left-status">
      <div class="currency-box">
        <span class="gold-txt">★ <span id="gold-val">0</span></span>
        <span class="silver-txt">⚙ <span id="silver-val">120</span></span>
      </div>
      <div class="mini-actions">
        <button id="speed-btn" class="mini-btn">1x 速度</button>
        <button id="armory-btn" class="mini-btn accent">军械库</button>
      </div>
    </div>
    <div class="skills-area">
      <div id="skills-row" class="skills-row"></div>
      <div class="bar-shell">
        <div id="energy-fill" class="bar-fill" style="width:80%"></div>
        <div id="energy-text" class="bar-label">能量 80/100</div>
      </div>
    </div>
  </div>

  <div id="modal-overlay" class="overlay">
    <div class="modal" id="modal-box"></div>
  </div>
</div>

<script>
(() => {
  const CONFIG = ${configJson};
  const INITIAL_SAVE = ${saveJson};
  const LOCAL_KEY = "tank_defense_local_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeSave(base, patch) {
    const out = deepClone(base);
    if (!patch || typeof patch !== "object") return out;
    if (typeof patch.level === "number") out.level = Math.max(1, Math.floor(patch.level));
    if (typeof patch.maxUnlockedLevel === "number") out.maxUnlockedLevel = Math.max(1, Math.floor(patch.maxUnlockedLevel));
    if (typeof patch.silver === "number") out.silver = Math.max(0, Math.floor(patch.silver));
    if (typeof patch.gold === "number") out.gold = Math.max(0, Math.floor(patch.gold));
    if (typeof patch.bestScore === "number") out.bestScore = Math.max(0, Math.floor(patch.bestScore));
    if (typeof patch.soundEnabled === "boolean") out.soundEnabled = patch.soundEnabled;
    if (patch.upgrades && typeof patch.upgrades === "object") {
      Object.keys(out.upgrades).forEach((k) => {
        if (typeof patch.upgrades[k] === "number") out.upgrades[k] = Math.max(1, Math.floor(patch.upgrades[k]));
      });
    }
    if (Array.isArray(patch.auxSlots) && patch.auxSlots.length === 4) {
      out.auxSlots = patch.auxSlots.map((v) => Math.max(0, Math.min(3, Math.floor(Number(v) || 0))));
    }
    if (patch.unlockedSkills && typeof patch.unlockedSkills === "object") {
      Object.keys(out.unlockedSkills).forEach((k) => {
        if (typeof patch.unlockedSkills[k] === "boolean") out.unlockedSkills[k] = patch.unlockedSkills[k];
      });
    }
    return out;
  }

  let save = mergeSave(CONFIG.defaultSave, INITIAL_SAVE);
  try {
    const localRaw = window.localStorage && window.localStorage.getItem(LOCAL_KEY);
    if (localRaw) {
      const localObj = JSON.parse(localRaw);
      if ((localObj.maxUnlockedLevel || 1) > save.maxUnlockedLevel || (localObj.bestScore || 0) > save.bestScore) {
        save = mergeSave(CONFIG.defaultSave, localObj);
      }
    }
  } catch (_) {}

  function persistLocal() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(save));
      }
    } catch (_) {}
  }

  window.__EXPORT_SAVE__ = () => JSON.stringify(save);

  // --- Procedural Web Audio Engine ---
  const SFX = (() => {
    let ctx = null;
    function ensure() {
      if (!save.soundEnabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, endFreq, dur, type, gainVal) {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur);
    }
    function noise(dur, gainVal, filterFreq) {
      const c = ensure();
      if (!c) return;
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = filterFreq || 900;
      const g = c.createGain();
      const now = c.currentTime;
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(c.destination);
      src.start(now);
      src.stop(now + dur);
    }
    return {
      unlock: () => ensure(),
      ap: () => tone(520, 140, 0.06, "triangle", 0.06),
      he: () => { tone(160, 48, 0.16, "sawtooth", 0.09); noise(0.14, 0.08, 600); },
      shield: () => tone(780, 1280, 0.09, "sine", 0.07),
      boom: () => { tone(110, 32, 0.24, "sawtooth", 0.1); noise(0.26, 0.12, 480); },
      nuke: () => { tone(85, 22, 0.75, "sawtooth", 0.18); noise(0.85, 0.2, 320); },
      emp: () => tone(620, 180, 0.3, "sine", 0.11),
      buy: () => { tone(520, 780, 0.1, "sine", 0.08); setTimeout(() => tone(780, 1040, 0.12, "sine", 0.08), 70); },
    };
  })();

  // --- Canvas & Layout ---
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const stageWrap = document.getElementById("stage-wrap");
  let W = 390;
  let H = 620;
  let dpr = 1;
  let terrainCanvas = null;

  const THEMES = [
    { id: "jungle", name: "丛林防线", stoneA: "#a8986c", stoneB: "#8c7c52", grout: "#5c4f32", bush: "#2f6f28", bushHi: "#4d9a39" },
    { id: "desert", name: "沙漠荒原", stoneA: "#d4b078", stoneB: "#bc9358", grout: "#856235", bush: "#787148", bushHi: "#9a925e" },
    { id: "snow", name: "雪地要塞", stoneA: "#cbd5e1", stoneB: "#94a3b8", grout: "#64748b", bush: "#336659", bushHi: "#4f8d7c" },
  ];

  function currentTheme(lvl) {
    return THEMES[(lvl - 1) % THEMES.length];
  }

  function railY() { return H - 92; }
  function wallY() { return H - 114; }
  function auxY() { return H - 40; }

  function buildTerrain(lvl) {
    const t = currentTheme(lvl);
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.floor(W * dpr));
    off.height = Math.max(1, Math.floor(H * dpr));
    const g = off.getContext("2d");
    g.scale(dpr, dpr);

    // Base grout
    g.fillStyle = t.grout;
    g.fillRect(0, 0, W, H);

    // Procedural cobblestone cells
    const cell = 38;
    const cols = Math.ceil(W / cell) + 1;
    const rows = Math.ceil(wallY() / cell) + 1;
    let seed = lvl * 9973 + 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cell + (r % 2 ? cell * 0.45 : 0);
        const cy = r * cell;
        const rx = cell * (0.44 + rand() * 0.1);
        const ry = cell * (0.4 + rand() * 0.1);
        g.fillStyle = rand() > 0.5 ? t.stoneA : t.stoneB;
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + rand() * 0.28;
          const px = cx + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * ry;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.22)";
        g.lineWidth = 1.2;
        g.stroke();
      }
    }

    // Bushes along edges
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? rand() * 44 : W - rand() * 44;
      const by = 24 + rand() * (wallY() - 60);
      const rad = 14 + rand() * 14;
      g.fillStyle = t.bush;
      g.beginPath();
      g.arc(side, by, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.bushHi;
      g.beginPath();
      g.arc(side - 3, by - 3, rad * 0.65, 0, Math.PI * 2);
      g.fill();
    }

    // Bottom fortified steel base wall
    const wy = wallY();
    const grad = g.createLinearGradient(0, wy, 0, H);
    grad.addColorStop(0, "#64748b");
    grad.addColorStop(0.25, "#475569");
    grad.addColorStop(1, "#334155");
    g.fillStyle = grad;
    g.fillRect(0, wy, W, H - wy);

    // Steel panels + rivets
    g.strokeStyle = "rgba(15,23,42,0.6)";
    g.lineWidth = 2;
    for (let x = 0; x < W; x += 64) {
      g.beginPath();
      g.moveTo(x, wy);
      g.lineTo(x, H);
      g.stroke();
    }

    // Barbed wire + hedgehogs along wallY
    g.strokeStyle = "#cbd5e1";
    g.lineWidth = 1.5;
    for (let x = 6; x < W; x += 14) {
      g.beginPath();
      g.moveTo(x, wy - 4);
      g.lineTo(x + 8, wy + 4);
      g.moveTo(x + 8, wy - 4);
      g.lineTo(x, wy + 4);
      g.stroke();
    }
    for (let x = 28; x < W - 20; x += 72) {
      g.strokeStyle = "#1e293b";
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(x - 10, wy - 12);
      g.lineTo(x + 10, wy + 2);
      g.moveTo(x + 10, wy - 12);
      g.lineTo(x - 10, wy + 2);
      g.stroke();
    }

    // Horizontal rail track for main turret
    const ry = railY();
    g.fillStyle = "#1e293b";
    g.fillRect(10, ry - 11, W - 20, 22);
    g.strokeStyle = "#94a3b8";
    g.lineWidth = 2;
    g.strokeRect(10, ry - 11, W - 20, 22);
    g.strokeStyle = "rgba(148,163,184,0.35)";
    for (let x = 18; x < W - 18; x += 12) {
      g.beginPath();
      g.moveTo(x, ry - 9);
      g.lineTo(x, ry + 9);
      g.stroke();
    }

    // Helipad decal at center bottom
    g.strokeStyle = "rgba(226,232,240,0.45)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W / 2, auxY(), 16, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "rgba(226,232,240,0.5)";
    g.font = "bold 14px -apple-system, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("H", W / 2, auxY() + 1);

    terrainCanvas = off;
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    W = Math.max(300, Math.floor(rect.width));
    H = Math.max(360, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildTerrain(state ? state.level : save.level);
    if (state) {
      state.playerX = Math.max(34, Math.min(W - 34, state.playerX));
      state.targetX = state.playerX;
    }
  }

  // --- Game State ---
  let state = null;
  let activeModal = null;
  let armoryTab = "base";
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById("banner-toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function derivedStats() {
    const u = save.upgrades;
    return {
      maxBaseHp: 70 + (u.baseHp - 1) * 25,
      maxShield: 45 + (u.shieldMax - 1) * 20,
      firepowerMult: 1 + (u.firepower - 1) * 0.24,
      fireRateMult: 1 + (u.fireRate - 1) * 0.14,
      energyRegen: 6.5 + (u.energyRegen - 1) * 1.6,
      heMult: 1 + (u.heMastery - 1) * 0.28,
    };
  }

  function buildWaveQueue(level) {
    const total = 14 + level * 5;
    const queue = [];
    for (let i = 0; i < total; i++) {
      const r = Math.random();
      let type = "jeep";
      if (level >= 2 && r > 0.72) type = "heli";
      else if (level >= 3 && r > 0.48) type = "heavy";
      else if (r > 0.34) type = "tank";
      queue.push(type);
    }
    if (level % 3 === 0) queue.push("boss");
    return queue;
  }

  function startLevel(level) {
    const stats = derivedStats();
    const queue = buildWaveQueue(level);
    state = {
      level,
      running: true,
      paused: false,
      ended: false,
      speed: 1,
      weapon: "ap",
      baseHp: stats.maxBaseHp,
      maxBaseHp: stats.maxBaseHp,
      shieldHp: stats.maxShield,
      maxShield: stats.maxShield,
      shieldOverdrive: 0,
      shieldRegenDelay: 0,
      energy: 60,
      maxEnergy: 100,
      playerX: W / 2,
      targetX: W / 2,
      turretAngle: -Math.PI / 2,
      fireCd: 0,
      auxCooldowns: [0, 0, 0, 0],
      auxAngles: [-Math.PI / 2, -Math.PI / 2, -Math.PI / 2, -Math.PI / 2],
      skillCooldowns: { emp: 0, shield: 0, airstrike: 0, nuke: 0 },
      waveQueue: queue,
      totalEnemies: queue.length,
      killedEnemies: 0,
      spawnTimer: 0.7,
      enemies: [],
      bullets: [],
      enemyBullets: [],
      particles: [],
      craters: [],
      treads: [],
      floatTexts: [],
      shockwaves: [],
      nukeFlash: 0,
      shake: 0,
      earnedSilver: 0,
      earnedGold: 0,
      score: 0,
    };
    buildTerrain(level);
    showToast(\`第 \${level} 关 · \${currentTheme(level).name}\`);
    renderSkillButtons();
    syncHud();
  }

  function auxSlotPositions() {
    const y = auxY();
    const xs = [W * 0.14, W * 0.34, W * 0.66, W * 0.86];
    return xs.map((x) => ({ x, y }));
  }

  function spawnEnemy(type) {
    const lvl = state.level;
    const scale = 1 + (lvl - 1) * 0.24;
    const margin = 30;
    const x = margin + Math.random() * (W - margin * 2);
    const defs = {
      jeep:  { hp: 32,  speed: 68, radius: 13, fireRate: 2.3, dmg: 4,  silver: 12, color: "#4d7c0f", isAir: false, stopY: wallY() - 62 },
      tank:  { hp: 68,  speed: 38, radius: 16, fireRate: 2.0, dmg: 7,  silver: 22, color: "#15803d", isAir: false, stopY: wallY() - 84 },
      heavy: { hp: 135, speed: 24, radius: 20, fireRate: 2.5, dmg: 12, silver: 38, color: "#166534", isAir: false, stopY: wallY() - 104 },
      heli:  { hp: 52,  speed: 58, radius: 15, fireRate: 1.8, dmg: 6,  silver: 28, color: "#0f766e", isAir: true,  stopY: wallY() - 150 },
      boss:  { hp: 460, speed: 17, radius: 28, fireRate: 1.5, dmg: 14, silver: 160, color: "#991b1b", isAir: false, stopY: wallY() - 145 },
    };
    const d = defs[type];
    state.enemies.push({
      id: Math.random(),
      type,
      x,
      y: -d.radius - 8,
      vx: type === "heli" ? (Math.random() > 0.5 ? 36 : -36) : 0,
      hp: Math.round(d.hp * scale),
      maxHp: Math.round(d.hp * scale),
      speed: d.speed * (1 + Math.min(0.45, (lvl - 1) * 0.04)),
      radius: d.radius,
      fireCd: 1.0 + Math.random() * d.fireRate,
      fireRate: d.fireRate,
      dmg: Math.round(d.dmg * (1 + (lvl - 1) * 0.1)),
      silver: d.silver,
      color: d.color,
      isAir: d.isAir,
      stopY: d.stopY + (Math.random() * 24 - 12),
      slowTimer: 0,
      hitFlash: 0,
      rotor: 0,
      treadDist: 0,
    });
  }

  function addExplosion(x, y, size, purpleCore) {
    if (size >= 24) {
      state.craters.push({ x, y, r: size * 0.48 });
      if (state.craters.length > 28) state.craters.shift();
    }
    if (purpleCore) {
      state.shockwaves.push({ x, y, r: 8, maxR: size * 1.55, color: "rgba(236, 72, 153, 0.72)", life: 0.36, maxLife: 0.36 });
    }
    const count = Math.min(28, Math.floor(size * 0.7));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * size * 3.8;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2.5 + Math.random() * (size * 0.16),
        color: i % 3 === 0 ? "#fef08a" : (i % 3 === 1 ? "#f97316" : (purpleCore ? "#ec4899" : "#ef4444")),
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
      });
    }
  }

  function addFloatText(x, y, text, color) {
    state.floatTexts.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function damageEnemy(enemy, dmg, isAirBonus) {
    const mult = enemy.isAir && isAirBonus ? isAirBonus : 1;
    const finalDmg = Math.max(1, Math.round(dmg * mult));
    enemy.hp -= finalDmg;
    enemy.hitFlash = 0.12;
    if (enemy.hp <= 0) {
      enemy.dead = true;
      state.killedEnemies += 1;
      save.silver += enemy.silver;
      state.earnedSilver += enemy.silver;
      state.score += enemy.silver * 10;
      state.energy = Math.min(state.maxEnergy, state.energy + (enemy.type === "boss" ? 30 : 5));
      if (enemy.type === "boss") {
        save.gold += 3;
        state.earnedGold += 3;
        addFloatText(enemy.x, enemy.y - 16, "+3 ★  +" + enemy.silver + " ⚙", "#fde047");
        addExplosion(enemy.x, enemy.y, 48, true);
        state.shake = Math.max(state.shake, 10);
      } else {
        addFloatText(enemy.x, enemy.y - 10, "+" + enemy.silver, "#fef08a");
        addExplosion(enemy.x, enemy.y, enemy.type === "heavy" ? 32 : 22, enemy.type === "heavy");
      }
      SFX.boom();
    }
  }

  function triggerSkill(id) {
    if (!state || !state.running || state.paused || state.ended) return;
    const def = CONFIG.skills.find((s) => s.id === id);
    if (!def) return;
    if (!save.unlockedSkills[id]) {
      openArmory("skills");
      return;
    }
    if (state.skillCooldowns[id] > 0 || state.energy < def.energyCost) return;

    state.energy -= def.energyCost;
    state.skillCooldowns[id] = def.cooldown;
    SFX.unlock();

    if (id === "emp") {
      SFX.emp();
      const cy = wallY() * 0.52;
      state.shockwaves.push({ x: W / 2, y: cy, r: 16, maxR: Math.max(W, H) * 0.55, color: "rgba(56, 189, 248, 0.85)", life: 0.55, maxLife: 0.55 });
      state.enemies.forEach((e) => {
        if (!e.dead) {
          e.slowTimer = 3.5;
          damageEnemy(e, 26 * derivedStats().firepowerMult, 1.2);
        }
      });
      showToast("电磁震荡 · 敌军麻痹！");
    } else if (id === "shield") {
      SFX.shield();
      state.shieldHp = state.maxShield;
      state.shieldOverdrive = 4.5;
      showToast("护盾过载 · 强化挡弹 4.5s");
    } else if (id === "airstrike") {
      SFX.boom();
      state.shake = Math.max(state.shake, 9);
      const dmg = 85 * derivedStats().firepowerMult;
      for (let i = 0; i < 6; i++) {
        const bx = 36 + (W - 72) * (i / 5);
        const by = 80 + Math.random() * (wallY() - 170);
        addExplosion(bx, by, 38, true);
        state.enemies.forEach((e) => {
          if (!e.dead && Math.hypot(e.x - bx, e.y - by) <= 78) damageEnemy(e, dmg, 1);
        });
      }
      showToast("地毯空袭覆盖！");
    } else if (id === "nuke") {
      SFX.nuke();
      state.nukeFlash = 0.85;
      state.shake = 16;
      state.shockwaves.push({ x: W / 2, y: wallY() * 0.45, r: 18, maxR: Math.max(W, H) * 0.95, color: "rgba(244, 63, 94, 0.9)", life: 0.8, maxLife: 0.8 });
      state.enemyBullets = [];
      state.enemies.forEach((e) => {
        if (!e.dead) {
          if (e.type === "boss") damageEnemy(e, Math.round(e.maxHp * 0.45), 1);
          else damageEnemy(e, e.hp + 999, 1);
        }
      });
      showToast("战术核弹 · 全屏清场！");
    }
    state.enemies = state.enemies.filter((e) => !e.dead);
    renderSkillButtons();
    syncHud();
  }

  function update(dt) {
    if (!state || !state.running || state.paused || state.ended) return;
    const stats = derivedStats();

    // Smooth turret slide along horizontal rail
    const dx = state.targetX - state.playerX;
    state.playerX += dx * Math.min(1, dt * 16);
    state.playerX = Math.max(30, Math.min(W - 30, state.playerX));

    // Energy & shield regen
    state.energy = Math.min(state.maxEnergy, state.energy + stats.energyRegen * dt);
    if (state.shieldOverdrive > 0) state.shieldOverdrive = Math.max(0, state.shieldOverdrive - dt);
    if (state.shieldRegenDelay > 0) state.shieldRegenDelay = Math.max(0, state.shieldRegenDelay - dt);
    else if (state.shieldHp < state.maxShield) state.shieldHp = Math.min(state.maxShield, state.shieldHp + 6 * dt);

    // Skill cooldowns
    Object.keys(state.skillCooldowns).forEach((k) => {
      if (state.skillCooldowns[k] > 0) state.skillCooldowns[k] = Math.max(0, state.skillCooldowns[k] - dt);
    });

    // Spawn enemies
    if (state.waveQueue.length > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const nextType = state.waveQueue.shift();
        spawnEnemy(nextType);
        const baseInterval = Math.max(0.42, 1.35 - state.level * 0.07);
        state.spawnTimer = nextType === "boss" ? 2.5 : baseInterval * (0.75 + Math.random() * 0.5);
      }
    }

    // Main turret auto-aim & fire
    state.fireCd = Math.max(0, state.fireCd - dt);
    let mainTarget = null;
    let bestScore = -1e9;
    const py = railY();
    for (const e of state.enemies) {
      if (e.dead || e.y < -4) continue;
      // Prefer closest horizontally to turret + deeper down the field
      const score = e.y * 1.4 - Math.abs(e.x - state.playerX) * 0.65;
      if (score > bestScore) { bestScore = score; mainTarget = e; }
    }
    if (mainTarget) {
      state.turretAngle = Math.atan2(mainTarget.y - py, mainTarget.x - state.playerX);
      if (state.fireCd <= 0) {
        const w = CONFIG.weapons[state.weapon];
        state.fireCd = w.cooldown / stats.fireRateMult;
        const dmg = w.damage * stats.firepowerMult * (state.weapon === "he" ? stats.heMult : 1);
        state.bullets.push({
          x: state.playerX + Math.cos(state.turretAngle) * 20,
          y: py + Math.sin(state.turretAngle) * 20,
          vx: Math.cos(state.turretAngle) * w.speed,
          vy: Math.sin(state.turretAngle) * w.speed,
          dmg,
          splash: w.splashRadius,
          color: w.color,
          accent: w.accent,
          antiAirBonus: w.antiAirBonus,
          isHe: state.weapon === "he",
        });
        if (state.weapon === "he") SFX.he(); else SFX.ap();
      }
    } else {
      state.turretAngle = -Math.PI / 2;
    }

    // 4 Auxiliary green tanks auto-fire
    const auxPos = auxSlotPositions();
    for (let i = 0; i < 4; i++) {
      const tier = save.auxSlots[i] || 0;
      if (tier <= 0) continue;
      state.auxCooldowns[i] = Math.max(0, state.auxCooldowns[i] - dt);
      const pos = auxPos[i];
      let target = null;
      let maxY = -999;
      for (const e of state.enemies) {
        if (!e.dead && e.y > 0 && e.y > maxY) { maxY = e.y; target = e; }
      }
      if (target) {
        const ang = Math.atan2(target.y - pos.y, target.x - pos.x);
        state.auxAngles[i] = ang;
        if (state.auxCooldowns[i] <= 0) {
          const cd = tier === 1 ? 0.95 : (tier === 2 ? 0.58 : 0.45);
          state.auxCooldowns[i] = cd;
          const dmg = (tier === 1 ? 11 : (tier === 2 ? 15 : 24)) * stats.firepowerMult;
          const splash = tier === 3 ? 34 : 0;
          state.bullets.push({
            x: pos.x + Math.cos(ang) * 16,
            y: pos.y + Math.sin(ang) * 16,
            vx: Math.cos(ang) * 520,
            vy: Math.sin(ang) * 520,
            dmg,
            splash,
            color: tier === 3 ? "#4ade80" : "#86efac",
            accent: "#dcfce7",
            antiAirBonus: tier === 3 ? 1.5 : 1.0,
            isHe: tier === 3,
          });
        }
      }
    }

    // Update player bullets
    for (const b of state.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) { b.dead = true; continue; }
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + 5) {
          b.dead = true;
          if (b.splash > 0) {
            addExplosion(b.x, b.y, 28, true);
            state.shake = Math.max(state.shake, 4);
            for (const other of state.enemies) {
              if (!other.dead && Math.hypot(other.x - b.x, other.y - b.y) <= b.splash + other.radius) {
                damageEnemy(other, b.dmg, b.antiAirBonus);
              }
            }
          } else {
            damageEnemy(e, b.dmg, b.antiAirBonus);
            addExplosion(b.x, b.y, 9, false);
          }
          break;
        }
      }
    }
    state.bullets = state.bullets.filter((b) => !b.dead);

    // Update enemies
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      const spMult = e.slowTimer > 0 ? 0.32 : 1;
      e.rotor += dt * 22;

      if (e.y < e.stopY) {
        const dy = e.speed * spMult * dt;
        e.y += dy;
        if (!e.isAir) {
          e.treadDist += dy;
          if (e.treadDist >= 11) {
            e.treadDist = 0;
            state.treads.push({ x: e.x, y: e.y - e.radius * 0.6, w: e.radius * 1.1, life: 1 });
            if (state.treads.length > 90) state.treads.shift();
          }
        }
      }
      if (e.isAir) {
        e.x += e.vx * spMult * dt;
        if (e.x < 26 || e.x > W - 26) e.vx *= -1;
      }

      // Enemy firing
      e.fireCd -= dt * spMult;
      if (e.y > 24 && e.fireCd <= 0) {
        e.fireCd = e.fireRate;
        const aimX = state.playerX + (Math.random() * 56 - 28);
        const ang = Math.atan2(wallY() - e.y, aimX - e.x);
        const shots = e.type === "boss" ? 3 : (e.type === "heavy" ? 2 : 1);
        for (let s = 0; s < shots; s++) {
          const spread = shots === 1 ? 0 : (s - (shots - 1) / 2) * 0.2;
          state.enemyBullets.push({
            x: e.x,
            y: e.y + e.radius * 0.6,
            vx: Math.cos(ang + spread) * (e.type === "boss" ? 220 : 195),
            vy: Math.sin(ang + spread) * (e.type === "boss" ? 220 : 195),
            dmg: e.dmg,
            color: e.type === "boss" ? "#f43f5e" : "#fbbf24",
          });
        }
      }
    }
    state.enemies = state.enemies.filter((e) => !e.dead);

    // Update enemy bullets (Shield intercept vs Base HP hit!)
    const shieldW = state.shieldOverdrive > 0 ? 74 : 48;
    const shieldY = railY() - 26;
    for (const eb of state.enemyBullets) {
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      // Check shield arc intercept
      if (state.shieldHp > 0 && Math.abs(eb.y - shieldY) <= 13 && Math.abs(eb.x - state.playerX) <= shieldW) {
        eb.dead = true;
        if (state.shieldOverdrive <= 0) {
          state.shieldHp = Math.max(0, state.shieldHp - eb.dmg);
          state.shieldRegenDelay = 2.6;
        }
        SFX.shield();
        for (let i = 0; i < 6; i++) {
          state.particles.push({
            x: eb.x, y: shieldY,
            vx: (Math.random() - 0.5) * 140,
            vy: -40 - Math.random() * 90,
            r: 2.5,
            color: "#38bdf8",
            life: 0.22,
            maxLife: 0.22,
          });
        }
        continue;
      }
      // Hit base wall
      if (eb.y >= wallY()) {
        eb.dead = true;
        state.baseHp = Math.max(0, state.baseHp - eb.dmg);
        state.shake = Math.max(state.shake, 5);
        addExplosion(eb.x, wallY(), 14, false);
        addFloatText(eb.x, wallY() - 12, "-" + eb.dmg, "#f87171");
      }
    }
    state.enemyBullets = state.enemyBullets.filter((b) => !b.dead);

    // Visual effects decay
    state.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    state.particles = state.particles.filter((p) => p.life > 0);
    state.shockwaves.forEach((s) => { s.life -= dt; s.r = s.maxR * (1 - s.life / s.maxLife); });
    state.shockwaves = state.shockwaves.filter((s) => s.life > 0);
    state.floatTexts.forEach((f) => { f.y -= 26 * dt; f.life -= dt; });
    state.floatTexts = state.floatTexts.filter((f) => f.life > 0);
    if (state.nukeFlash > 0) state.nukeFlash = Math.max(0, state.nukeFlash - dt * 1.4);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

    // Victory / Defeat check
    if (state.baseHp <= 0) {
      state.ended = true;
      save.bestScore = Math.max(save.bestScore, state.score);
      persistLocal();
      openResultModal(false);
    } else if (state.waveQueue.length === 0 && state.enemies.length === 0) {
      state.ended = true;
      const bonusGold = 1 + (state.level % 2 === 0 ? 1 : 0);
      const bonusSilver = 45 + state.level * 15;
      save.gold += bonusGold;
      save.silver += bonusSilver;
      state.earnedGold += bonusGold;
      state.earnedSilver += bonusSilver;
      save.maxUnlockedLevel = Math.max(save.maxUnlockedLevel, state.level + 1);
      save.level = state.level + 1;
      save.bestScore = Math.max(save.bestScore, state.score);
      persistLocal();
      openResultModal(true);
    }
  }

  // --- Rendering ---
  function draw() {
    if (!state) return;
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    if (terrainCanvas) ctx.drawImage(terrainCanvas, 0, 0, W, H);

    // Tread marks
    ctx.fillStyle = "rgba(30, 24, 14, 0.25)";
    for (const tr of state.treads) {
      ctx.fillRect(tr.x - tr.w * 0.5, tr.y, 4, 5);
      ctx.fillRect(tr.x + tr.w * 0.5 - 4, tr.y, 4, 5);
    }

    // Blast craters
    for (const cr of state.craters) {
      const cg = ctx.createRadialGradient(cr.x, cr.y, 2, cr.x, cr.y, cr.r);
      cg.addColorStop(0, "rgba(15, 15, 15, 0.72)");
      cg.addColorStop(0.6, "rgba(45, 38, 30, 0.5)");
      cg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 Auxiliary green tank pads & turrets
    const auxPos = auxSlotPositions();
    for (let i = 0; i < 4; i++) {
      const pos = auxPos[i];
      const tier = save.auxSlots[i] || 0;
      ctx.fillStyle = tier > 0 ? "#1e293b" : "rgba(15, 23, 42, 0.65)";
      ctx.strokeStyle = tier > 0 ? "#4ade80" : "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (tier === 0) {
        ctx.fillStyle = "rgba(148, 163, 184, 0.6)";
        ctx.font = "bold 11px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("空位", pos.x, pos.y);
      } else {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        // Green tank hull
        ctx.fillStyle = tier === 3 ? "#15803d" : "#22c55e";
        ctx.fillRect(-11, -9, 22, 18);
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-11, -9, 22, 18);
        // Turret + barrel(s)
        ctx.rotate(state.auxAngles[i]);
        ctx.fillStyle = "#86efac";
        if (tier >= 2) {
          ctx.fillRect(2, -5, 16, 3.5);
          ctx.fillRect(2, 1.5, 16, 3.5);
        } else {
          ctx.fillRect(2, -2.5, 15, 5);
        }
        ctx.fillStyle = tier === 3 ? "#fde047" : "#16a34a";
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Main sliding turret on rail
    const py = railY();
    ctx.save();
    ctx.translate(state.playerX, py);
    // Base ring
    ctx.fillStyle = "#3f6212";
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rotating barrel
    ctx.rotate(state.turretAngle);
    ctx.fillStyle = state.weapon === "he" ? "#fb923c" : "#eab308";
    ctx.fillRect(0, state.weapon === "he" ? -5.5 : -3.5, 25, state.weapon === "he" ? 11 : 7);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, state.weapon === "he" ? -5.5 : -3.5, 25, state.weapon === "he" ? 11 : 7);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glowing cyan energy shield arc in front of turret
    if (state.shieldHp > 0) {
      const shieldW = state.shieldOverdrive > 0 ? 74 : 48;
      const ratio = state.shieldHp / state.maxShield;
      ctx.save();
      ctx.strokeStyle = state.shieldOverdrive > 0 ? "rgba(103, 232, 249, 0.98)" : \`rgba(56, 189, 248, \${0.45 + ratio * 0.5})\`;
      ctx.lineWidth = state.shieldOverdrive > 0 ? 7 : 5;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(state.playerX, py - 10, shieldW, 20, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.restore();
    }

    // Enemies
    for (const e of state.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.isAir) {
        // Helicopter shadow
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(6, 14, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillStyle = e.hitFlash > 0 ? "#fff" : e.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(0, 6, 5, 0, Math.PI * 2);
        ctx.fill();
        // Spinning rotor
        ctx.rotate(e.rotor);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-18, 0); ctx.lineTo(18, 0);
        ctx.moveTo(0, -18); ctx.lineTo(0, 18);
        ctx.stroke();
      } else {
        const r = e.radius;
        // Treads
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-r, -r * 0.8, 5, r * 1.6);
        ctx.fillRect(r - 5, -r * 0.8, 5, r * 1.6);
        // Hull
        ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : (e.slowTimer > 0 ? "#0284c7" : e.color);
        ctx.fillRect(-r + 4, -r * 0.72, (r - 4) * 2, r * 1.44);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-r + 4, -r * 0.72, (r - 4) * 2, r * 1.44);
        // Turret + gun pointing down
        ctx.fillStyle = e.type === "boss" ? "#facc15" : "#4ade80";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#334155";
        ctx.fillRect(-2.5, 0, 5, r * 0.95);
      }
      ctx.restore();

      // Enemy HP bar
      if (e.hp < e.maxHp || e.type === "boss") {
        const bw = e.radius * 2.1;
        const bx = e.x - bw / 2;
        const by = e.y - e.radius - 9;
        ctx.fillStyle = "rgba(15,23,42,0.8)";
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = e.type === "boss" ? "#f43f5e" : "#22c55e";
        ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }

    // Player bullets
    for (const b of state.bullets) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.isHe ? 10 : 5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.isHe ? 4.8 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.accent;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.isHe ? 2.2 : 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Enemy bullets
    for (const eb of state.enemyBullets) {
      ctx.fillStyle = eb.color;
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shockwaves
    for (const s of state.shockwaves) {
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Explosion particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating texts
    ctx.font = "bold 12px -apple-system, sans-serif";
    ctx.textAlign = "center";
    for (const f of state.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Nuke full-screen flash
    if (state.nukeFlash > 0) {
      ctx.fillStyle = \`rgba(255, 255, 255, \${state.nukeFlash * 0.85})\`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // --- HUD & Modals ---
  function syncHud() {
    if (!state) return;
    const hpPct = Math.max(0, Math.min(100, (state.baseHp / state.maxBaseHp) * 100));
    document.getElementById("hp-fill").style.width = hpPct + "%";
    document.getElementById("hp-text").textContent = \`\${Math.ceil(state.baseHp)}/\${state.maxBaseHp}\`;
    document.getElementById("level-pill").textContent = \`第 \${state.level} 关\`;

    const wavePct = state.totalEnemies ? Math.round((state.killedEnemies / state.totalEnemies) * 100) : 0;
    document.getElementById("wave-fill").style.width = wavePct + "%";
    document.getElementById("wave-text").textContent = \`波次 \${state.killedEnemies}/\${state.totalEnemies}\`;

    const ePct = Math.round((state.energy / state.maxEnergy) * 100);
    document.getElementById("energy-fill").style.width = ePct + "%";
    document.getElementById("energy-text").textContent = \`能量 \${Math.floor(state.energy)}/\${state.maxEnergy}\`;

    document.getElementById("gold-val").textContent = String(save.gold);
    document.getElementById("silver-val").textContent = String(save.silver);

    document.getElementById("wpn-ap").classList.toggle("active", state.weapon === "ap");
    document.getElementById("wpn-he").classList.toggle("active", state.weapon === "he");
    document.getElementById("speed-btn").textContent = state.speed + "x 速度";

    // Update skill buttons
    CONFIG.skills.forEach((s) => {
      const btn = document.getElementById("skill-" + s.id);
      if (!btn) return;
      const unlocked = !!save.unlockedSkills[s.id];
      const cd = state.skillCooldowns[s.id] || 0;
      const enough = state.energy >= s.energyCost;
      btn.className = "skill-btn" + (!unlocked ? " locked" : (cd <= 0 && enough ? " ready" : " disabled"));
      const cdEl = btn.querySelector(".skill-cd");
      if (cdEl) {
        cdEl.style.display = unlocked && cd > 0 ? "flex" : "none";
        cdEl.textContent = Math.ceil(cd) + "s";
      }
    });
  }

  function renderSkillButtons() {
    const row = document.getElementById("skills-row");
    row.innerHTML = "";
    CONFIG.skills.forEach((s) => {
      const unlocked = !!save.unlockedSkills[s.id];
      const btn = document.createElement("button");
      btn.id = "skill-" + s.id;
      btn.className = "skill-btn" + (unlocked ? "" : " locked");
      btn.innerHTML = unlocked
        ? \`<span>\${s.shortLabel}</span><span class="skill-cost">\${s.energyCost}</span><div class="skill-cd" style="display:none"></div>\`
        : \`<span>🔒</span><span class="skill-cost">★\${s.goldUnlockCost}</span>\`;
      btn.onclick = () => triggerSkill(s.id);
      row.appendChild(btn);
    });
  }

  function closeModal() {
    activeModal = null;
    document.getElementById("modal-overlay").classList.remove("open");
    if (state && !state.ended) state.paused = false;
  }

  function openPauseModal() {
    if (!state || state.ended) return;
    state.paused = true;
    activeModal = "pause";
    const box = document.getElementById("modal-box");
    box.innerHTML = \`
      <div class="modal-header">
        <div class="modal-title">游戏暂停 · 第 \${state.level} 关</div>
      </div>
      <div class="summary-grid">
        <div class="stat-box"><small>当前分数</small><strong>\${state.score}</strong></div>
        <div class="stat-box"><small>历史最高</small><strong>\${Math.max(save.bestScore, state.score)}</strong></div>
      </div>
      <div class="primary-row">
        <button class="action-btn green" id="m-resume">继续战斗</button>
        <button class="action-btn" id="m-armory">军械库升级</button>
      </div>
      <div class="primary-row">
        <button class="action-btn slate" id="m-sound">音效：\${save.soundEnabled ? "开" : "关"}</button>
        <button class="action-btn red" id="m-restart">重玩本关</button>
      </div>
    \`;
    document.getElementById("modal-overlay").classList.add("open");
    document.getElementById("m-resume").onclick = closeModal;
    document.getElementById("m-armory").onclick = () => openArmory("base");
    document.getElementById("m-sound").onclick = () => {
      save.soundEnabled = !save.soundEnabled;
      persistLocal();
      openPauseModal();
    };
    document.getElementById("m-restart").onclick = () => { closeModal(); startLevel(state.level); };
  }

  function openResultModal(victory) {
    activeModal = "result";
    const box = document.getElementById("modal-box");
    box.innerHTML = \`
      <div class="modal-header">
        <div class="modal-title">\${victory ? "防线守卫成功！" : "基地失守"}</div>
      </div>
      <div class="summary-grid">
        <div class="stat-box"><small>本关获得银币</small><strong class="silver-txt">+\${state.earnedSilver} ⚙</strong></div>
        <div class="stat-box"><small>本关获得金币</small><strong class="gold-txt">+\${state.earnedGold} ★</strong></div>
      </div>
      <div class="primary-row">
        <button class="action-btn" id="r-armory">军械库升级</button>
        <button class="action-btn green" id="r-next">\${victory ? "进入第 " + (state.level + 1) + " 关" : "重新挑战本关"}</button>
      </div>
    \`;
    document.getElementById("modal-overlay").classList.add("open");
    document.getElementById("r-armory").onclick = () => openArmory("base");
    document.getElementById("r-next").onclick = () => {
      const nextLvl = victory ? state.level + 1 : state.level;
      closeModal();
      startLevel(nextLvl);
    };
  }

  function openArmory(tab) {
    if (state) state.paused = true;
    armoryTab = tab || armoryTab;
    activeModal = "armory";
    const box = document.getElementById("modal-box");
    const u = save.upgrades;
    const baseItems = [
      { key: "firepower", name: "主炮火力", sub: \`当前 Lv.\${u.firepower} · 提升全部炮台伤害\`, cost: 60 + u.firepower * 45, curr: "silver" },
      { key: "fireRate", name: "主炮射速", sub: \`当前 Lv.\${u.fireRate} · 缩短主炮射击间隔\`, cost: 65 + u.fireRate * 50, curr: "silver" },
      { key: "shieldMax", name: "前沿防护罩", sub: \`当前 Lv.\${u.shieldMax} · 提升护盾承伤上限\`, cost: 55 + u.shieldMax * 40, curr: "silver" },
      { key: "baseHp", name: "基地装甲", sub: \`当前 Lv.\${u.baseHp} · 提升基地最大耐久\`, cost: 50 + u.baseHp * 40, curr: "silver" },
      { key: "energyRegen", name: "能量核心", sub: \`当前 Lv.\${u.energyRegen} · 加快技能能量回复\`, cost: 70 + u.energyRegen * 45, curr: "silver" },
      { key: "heMastery", name: "高爆炮专精", sub: \`当前 Lv.\${u.heMastery} · 强化 HE 高爆溅射威力\`, cost: 1 + u.heMastery, curr: "gold" },
    ];

    let bodyHtml = "";
    if (armoryTab === "base") {
      bodyHtml = baseItems.map((it) => {
        const afford = it.curr === "gold" ? save.gold >= it.cost : save.silver >= it.cost;
        const sym = it.curr === "gold" ? "★" : "⚙";
        return \`<div class="card">
          <div class="card-info"><div class="card-title">\${it.name}</div><div class="card-sub">\${it.sub}</div></div>
          <button class="buy-btn \${it.curr === "gold" ? "gold" : ""}" data-upg="\${it.key}" data-cost="\${it.cost}" data-curr="\${it.curr}" \${afford ? "" : "disabled"}>\${sym} \${it.cost}</button>
        </div>\`;
      }).join("");
    } else if (armoryTab === "aux") {
      const tierNames = ["未部署", "Lv.1 轻型绿坦", "Lv.2 双管速射坦", "Lv.3 重装防空坦"];
      bodyHtml = save.auxSlots.map((tier, idx) => {
        const maxed = tier >= 3;
        const cost = tier === 0 ? 110 + idx * 55 : (tier === 1 ? 160 : 280);
        const afford = !maxed && save.silver >= cost;
        return \`<div class="card">
          <div class="card-info">
            <div class="card-title">阵地 #\${idx + 1} · \${tierNames[tier]}</div>
            <div class="card-sub">\${tier === 0 ? "部署自动索敌的绿色辅助坦克" : (maxed ? "已满级 · 具备防空加成与范围溅射" : "升级后获得双管连射 / 防空重炮")}</div>
          </div>
          <button class="buy-btn" data-aux="\${idx}" data-cost="\${cost}" \${afford ? "" : "disabled"}>\${maxed ? "已满级" : "⚙ " + cost}</button>
        </div>\`;
      }).join("");
    } else {
      bodyHtml = CONFIG.skills.map((s) => {
        const unlocked = !!save.unlockedSkills[s.id];
        const afford = !unlocked && save.gold >= s.goldUnlockCost;
        return \`<div class="card">
          <div class="card-info">
            <div class="card-title">\${s.name}（耗能 \${s.energyCost}）</div>
            <div class="card-sub">\${s.description}</div>
          </div>
          <button class="buy-btn gold" data-skill="\${s.id}" data-cost="\${s.goldUnlockCost}" \${unlocked || !afford ? "disabled" : ""}>\${unlocked ? "已解锁" : "★ " + s.goldUnlockCost}</button>
        </div>\`;
      }).join("");
    }

    box.innerHTML = \`
      <div class="modal-header">
        <div class="modal-title">军械库</div>
        <div class="currency-box"><span class="gold-txt">★ \${save.gold}</span><span class="silver-txt">⚙ \${save.silver}</span></div>
      </div>
      <div class="tabs">
        <button class="tab-btn \${armoryTab === "base" ? "active" : ""}" data-tab="base">主炮与基地</button>
        <button class="tab-btn \${armoryTab === "aux" ? "active" : ""}" data-tab="aux">绿色副炮(4)</button>
        <button class="tab-btn \${armoryTab === "skills" ? "active" : ""}" data-tab="skills">技能解锁</button>
      </div>
      <div class="modal-body">\${bodyHtml}</div>
      <div class="primary-row">
        <button class="action-btn green" id="a-close">\${state && state.ended ? "开始第 " + save.level + " 关" : "返回战场"}</button>
      </div>
    \`;
    document.getElementById("modal-overlay").classList.add("open");

    box.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => openArmory(btn.getAttribute("data-tab"));
    });
    box.querySelectorAll("[data-upg]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute("data-upg");
        const cost = Number(btn.getAttribute("data-cost"));
        const curr = btn.getAttribute("data-curr");
        if (curr === "gold" && save.gold >= cost) { save.gold -= cost; save.upgrades[key] += 1; }
        else if (curr === "silver" && save.silver >= cost) { save.silver -= cost; save.upgrades[key] += 1; }
        else return;
        SFX.buy();
        if (state && !state.ended) {
          const st = derivedStats();
          const hpDiff = st.maxBaseHp - state.maxBaseHp;
          state.maxBaseHp = st.maxBaseHp;
          state.baseHp = Math.min(state.maxBaseHp, state.baseHp + Math.max(0, hpDiff));
          state.maxShield = st.maxShield;
          state.shieldHp = Math.min(state.maxShield, state.shieldHp + 15);
        }
        persistLocal();
        syncHud();
        openArmory(armoryTab);
      };
    });
    box.querySelectorAll("[data-aux]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-aux"));
        const cost = Number(btn.getAttribute("data-cost"));
        if (save.silver < cost || save.auxSlots[idx] >= 3) return;
        save.silver -= cost;
        save.auxSlots[idx] += 1;
        SFX.buy();
        persistLocal();
        syncHud();
        openArmory(armoryTab);
      };
    });
    box.querySelectorAll("[data-skill]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-skill");
        const cost = Number(btn.getAttribute("data-cost"));
        if (save.gold < cost || save.unlockedSkills[id]) return;
        save.gold -= cost;
        save.unlockedSkills[id] = true;
        SFX.buy();
        persistLocal();
        renderSkillButtons();
        syncHud();
        openArmory(armoryTab);
      };
    });
    document.getElementById("a-close").onclick = () => {
      const wasEnded = state && state.ended;
      closeModal();
      if (wasEnded) startLevel(save.level);
    };
  }

  // --- Controls ---
  let dragging = false;
  function setPointerTarget(ev) {
    const rect = canvas.getBoundingClientRect();
    state.targetX = Math.max(30, Math.min(W - 30, ev.clientX - rect.left));
  }
  canvas.addEventListener("pointerdown", (ev) => {
    SFX.unlock();
    dragging = true;
    canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
    setPointerTarget(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    setPointerTarget(ev);
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  document.getElementById("pause-btn").onclick = openPauseModal;
  document.getElementById("armory-btn").onclick = () => openArmory("base");
  document.getElementById("wpn-ap").onclick = () => { if (state) { state.weapon = "ap"; syncHud(); } };
  document.getElementById("wpn-he").onclick = () => { if (state) { state.weapon = "he"; syncHud(); } };
  document.getElementById("speed-btn").onclick = () => {
    if (!state) return;
    state.speed = state.speed === 1 ? 2 : 1;
    syncHud();
  };

  // --- Main Loop ---
  let lastTs = performance.now();
  let hudAccum = 0;
  function loop(ts) {
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (state) {
      update(rawDt * state.speed);
      draw();
      hudAccum += rawDt;
      if (hudAccum >= 0.1) {
        hudAccum = 0;
        syncHud();
      }
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  resize();
  startLevel(save.level);
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`
}
