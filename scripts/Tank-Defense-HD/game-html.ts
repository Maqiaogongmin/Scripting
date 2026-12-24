import { GAME_CONFIG } from "./game-config"
import { SPRITES } from "./sprites"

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
  const spritesJson = safeInlineJson(SPRITES)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<title>坦克塔防 HD</title>
<style>
  :root {
    --safe-top: env(safe-area-inset-top, 0px);
    --safe-bottom: env(safe-area-inset-bottom, 0px);
    --btn-blue: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 55%, #1e3a8a 100%);
    --btn-gold: linear-gradient(180deg, #fde047 0%, #eab308 60%, #a16207 100%);
    --btn-green: linear-gradient(180deg, #4ade80 0%, #16a34a 60%, #14532d 100%);
    --btn-red: linear-gradient(180deg, #fb7185 0%, #e11d48 60%, #881337 100%);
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
    background: #0b1120;
    color: #f8fafc;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
    touch-action: none;
  }
  #app {
    position: relative;
    width: 100%;
    height: 100dvh;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #0b1120;
  }
  #top-hud {
    position: relative;
    z-index: 10;
    flex-shrink: 0;
    padding: calc(var(--safe-top) + 6px) 10px 7px;
    background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
    border-bottom: 2px solid rgba(148, 163, 184, 0.35);
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .circle-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 2px solid #93c5fd;
    background: var(--btn-blue);
    color: #fff;
    font-weight: 800;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.55), inset 0 2px 3px rgba(255, 255, 255, 0.45);
    cursor: pointer;
    flex-shrink: 0;
    position: relative;
    padding: 0;
  }
  .circle-btn:active { transform: scale(0.92); }
  .circle-btn.active {
    border-color: #fde047;
    box-shadow: 0 0 0 2.5px #fde047, 0 0 14px rgba(250, 204, 21, 0.78), inset 0 2px 3px rgba(255, 255, 255, 0.5);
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
    height: 15px;
    border-radius: 999px;
    background: linear-gradient(180deg, #020617, #0f172a);
    border: 1.5px solid rgba(203, 213, 225, 0.55);
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.7);
    position: relative;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.12s linear;
    box-shadow: inset 0 2px 2px rgba(255, 255, 255, 0.35);
  }
  #hp-fill { background: linear-gradient(180deg, #4ade80, #16a34a); }
  #wave-fill { background: linear-gradient(180deg, #fb923c, #dc2626); }
  #energy-fill { background: linear-gradient(180deg, #38bdf8, #0284c7); }
  .bar-label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 800;
    color: #fff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.95);
    letter-spacing: 0.3px;
  }
  .level-pill {
    font-size: 11px;
    font-weight: 800;
    color: #fef08a;
    background: linear-gradient(180deg, #334155, #0f172a);
    border: 1.5px solid rgba(250, 204, 21, 0.65);
    border-radius: 8px;
    padding: 2px 7px;
    white-space: nowrap;
  }
  .weapons-row {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
  .weapon-btn {
    width: 42px;
    height: 42px;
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
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.94));
    border: 1.5px solid #fde047;
    color: #fef08a;
    padding: 6px 16px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s, transform 0.2s;
    white-space: nowrap;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
    z-index: 12;
  }
  #banner-toast.show {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
  #bottom-hud {
    position: relative;
    z-index: 10;
    flex-shrink: 0;
    padding: 8px 10px calc(max(var(--safe-bottom), 22px) + 6px);
    background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
    border-top: 2px solid rgba(148, 163, 184, 0.35);
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
  }
  .left-status {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 118px;
  }
  .currency-box {
    display: flex;
    align-items: center;
    justify-content: space-around;
    gap: 8px;
    background: linear-gradient(180deg, #0f172a, #1e293b);
    border: 1.5px solid rgba(148, 163, 184, 0.45);
    border-radius: 10px;
    padding: 4px 8px;
    font-size: 12px;
    font-weight: 800;
  }
  .gold-txt { color: #facc15; }
  .silver-txt { color: #e2e8f0; }
  .mini-actions {
    display: flex;
    gap: 6px;
  }
  .mini-btn {
    flex: 1;
    height: 32px;
    border-radius: 9px;
    border: 1.5px solid rgba(148, 163, 184, 0.5);
    background: linear-gradient(180deg, #334155, #1e293b);
    color: #f8fafc;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    padding: 0 6px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.4);
  }
  .mini-btn.accent {
    background: var(--btn-green);
    border-color: #86efac;
  }
  .mini-btn:active { transform: scale(0.94); }
  .skills-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 242px;
  }
  .skills-row {
    display: flex;
    justify-content: flex-end;
    gap: 6px;
  }
  .skill-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 2px solid #cbd5e1;
    background: radial-gradient(circle at 30% 25%, #2563eb, #0f172a);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;
    overflow: hidden;
    font-weight: 800;
    font-size: 10px;
    padding: 0;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.6), inset 0 2px 3px rgba(255, 255, 255, 0.35);
  }
  .skill-btn.ready {
    border-color: #fde047;
    box-shadow: 0 0 12px rgba(250, 204, 21, 0.55), inset 0 2px 3px rgba(255, 255, 255, 0.4);
  }
  .skill-btn.locked {
    background: linear-gradient(180deg, #475569, #1e293b);
    border-color: #94a3b8;
    opacity: 0.82;
  }
  .skill-btn.disabled {
    opacity: 0.52;
  }
  .skill-cost {
    position: absolute;
    bottom: 2px;
    right: 5px;
    font-size: 9px;
    font-weight: 900;
    color: #fef08a;
    text-shadow: 0 1px 2px #000;
  }
  .skill-cd {
    position: absolute;
    inset: 0;
    background: rgba(2, 6, 23, 0.76);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 900;
    color: #f8fafc;
  }
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 30;
    background: rgba(2, 6, 23, 0.78);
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
    max-height: 82vh;
    background: linear-gradient(180deg, #1e293b, #0f172a);
    border: 1.5px solid rgba(148, 163, 184, 0.45);
    border-radius: 18px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 22px 50px rgba(0, 0, 0, 0.7);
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
    border: 1px solid rgba(148, 163, 184, 0.35);
    background: #0f172a;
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
    background: rgba(15, 23, 42, 0.86);
    border: 1px solid rgba(148, 163, 184, 0.28);
    border-radius: 12px;
    padding: 10px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .card-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }
  .aux-thumb {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: radial-gradient(circle, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.96));
    border: 1.5px solid rgba(148, 163, 184, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .aux-thumb.lv2 { border-color: rgba(74, 222, 128, 0.7); }
  .aux-thumb.lv3 { border-color: rgba(250, 204, 21, 0.88); box-shadow: 0 0 10px rgba(250, 204, 21, 0.28); }
  .aux-thumb img {
    width: 36px;
    height: 36px;
    object-fit: contain;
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
    padding: 8px 10px;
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
    background: #0f172a;
    border: 1px solid rgba(148, 163, 184, 0.25);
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
    <button id="pause-btn" class="circle-btn" aria-label="暂停">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>
    </button>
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
          <div id="wave-text" class="bar-label">波次 0/19</div>
        </div>
      </div>
    </div>
    <div class="weapons-row">
      <button id="wpn-ap" class="circle-btn weapon-btn active" aria-label="穿甲炮">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L16 9V19H8V9L12 2Z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
          <rect x="9.5" y="13" width="5" height="4" fill="#0284C7"/>
          <path d="M9 21H15" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <button id="wpn-he" class="circle-btn weapon-btn" aria-label="高爆炮">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 2C14.5 5 16 8.5 16 12V17H8V12C8 8.5 9.5 5 12 2Z" fill="#FB923C" stroke="#FEF08A" stroke-width="1.5"/>
          <path d="M8 14L5 18H8M16 14L19 18H16" fill="#EA580C"/>
          <path d="M10 18L12 22L14 18" fill="#FEF08A"/>
        </svg>
      </button>
    </div>
  </div>

  <div id="stage-wrap">
    <canvas id="game-canvas"></canvas>
    <div id="banner-toast">第 1 关 · 丛林防线</div>
  </div>

  <div id="bottom-hud">
    <div class="left-status">
      <div class="currency-box">
        <span class="gold-txt">★ <span id="gold-val">2</span></span>
        <span class="silver-txt">⚙ <span id="silver-val">140</span></span>
      </div>
      <div class="mini-actions">
        <button id="speed-btn" class="mini-btn">1x 速度</button>
        <button id="armory-btn" class="mini-btn accent">军械库</button>
      </div>
    </div>
    <div class="skills-area">
      <div id="skills-row" class="skills-row"></div>
      <div class="bar-shell">
        <div id="energy-fill" class="bar-fill" style="width:60%"></div>
        <div id="energy-text" class="bar-label">能量 60/100</div>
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
  const SPRITE_URIS = ${spritesJson};
  const LOCAL_KEY = "tank_defense_hd_local_v1";

  const SKILL_SVGS = {
    emp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14H11L10 22L20 10H13L13 2Z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.4"/></svg>',
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3L4 6.5V12C4 16.8 7.4 20.6 12 22C16.6 20.6 20 16.8 20 12V6.5L12 3Z" fill="#22D3EE" stroke="#CFFAFE" stroke-width="1.5"/></svg>',
    airstrike: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.5 9L21 11L14.5 13L13.5 19L16 21H8L10.5 19L9.5 13L3 11L9.5 9L12 2Z" fill="#FB923C" stroke="#FEF08A" stroke-width="1.2"/></svg>',
    nuke: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#F43F5E" stroke="#FFE4E6" stroke-width="1.5"/><circle cx="12" cy="12" r="2.6" fill="#FEF08A"/><path d="M12 5L9 10H15L12 5ZM6 16L11 13.5L8.5 18.5L6 16ZM18 16L13 13.5L15.5 18.5L18 16Z" fill="#1E293B"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="10" rx="2" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/><path d="M8 11V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V11" stroke="#E2E8F0" stroke-width="2"/></svg>',
  };

  // --- Sprite Loader ---
  const IMG = {};
  let spritesReady = false;
  function loadSprites(onAllReady) {
    const keys = Object.keys(SPRITE_URIS);
    let left = keys.length;
    keys.forEach((k) => {
      const im = new Image();
      im.onload = () => {
        IMG[k] = im;
        left -= 1;
        if (left <= 0) {
          spritesReady = true;
          onAllReady();
        }
      };
      im.onerror = () => {
        left -= 1;
        if (left <= 0) {
          spritesReady = true;
          onAllReady();
        }
      };
      im.src = SPRITE_URIS[k];
    });
  }

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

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
    try { if (window.localStorage) window.localStorage.setItem(LOCAL_KEY, JSON.stringify(save)); } catch (_) {}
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
      ap: () => tone(540, 150, 0.055, "triangle", 0.055),
      he: () => { tone(150, 44, 0.17, "sawtooth", 0.09); noise(0.15, 0.09, 550); },
      shield: () => tone(820, 1340, 0.085, "sine", 0.07),
      boom: () => { tone(105, 30, 0.25, "sawtooth", 0.11); noise(0.28, 0.13, 460); },
      nuke: () => { tone(80, 20, 0.8, "sawtooth", 0.18); noise(0.9, 0.22, 300); },
      emp: () => tone(640, 170, 0.32, "sine", 0.11),
      buy: () => { tone(520, 780, 0.09, "sine", 0.08); setTimeout(() => tone(780, 1080, 0.11, "sine", 0.08), 65); },
    };
  })();

  // --- Canvas & Terrain ---
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const stageWrap = document.getElementById("stage-wrap");
  let W = 390;
  let H = 600;
  let dpr = 1;
  let terrainCanvas = null;

  const THEMES = [
    { id: "jungle", name: "丛林石板防线", tint: null },
    { id: "desert", name: "沙漠荒原防线", tint: "rgba(217, 119, 6, 0.22)" },
    { id: "snow", name: "雪地要塞防线", tint: "rgba(186, 230, 253, 0.34)" },
  ];

  const DECK_H = 156;
  function currentTheme(lvl) { return THEMES[(lvl - 1) % THEMES.length]; }
  function wallY() { return H - DECK_H; }
  function railY() { return wallY() + Math.round(DECK_H * 0.315); }
  function auxY() { return wallY() + Math.round(DECK_H * 0.56); }
  function bldgY() { return wallY() + Math.round(DECK_H * 0.83); }

  function buildTerrain(lvl) {
    const t = currentTheme(lvl);
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.floor(W * dpr));
    off.height = Math.max(1, Math.floor(H * dpr));
    const g = off.getContext("2d");
    g.scale(dpr, dpr);

    const wy = wallY();
    // 1. Seamless painted cobblestone ground tile
    if (IMG.ground) {
      const tileSize = 180;
      for (let y = 0; y < wy + 8; y += tileSize) {
        for (let x = 0; x < W; x += tileSize) {
          g.drawImage(IMG.ground, x, y, tileSize, tileSize);
        }
      }
      if (t.tint) {
        g.fillStyle = t.tint;
        g.fillRect(0, 0, W, wy + 8);
      }
    } else {
      g.fillStyle = "#6b5e40";
      g.fillRect(0, 0, W, wy + 8);
    }

    // Subtle edge vignette on battlefield for depth
    const vig = g.createLinearGradient(0, 0, W, 0);
    vig.addColorStop(0, "rgba(0,0,0,0.28)");
    vig.addColorStop(0.14, "rgba(0,0,0,0)");
    vig.addColorStop(0.86, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.28)");
    g.fillStyle = vig;
    g.fillRect(0, 0, W, wy);

    // 2. Real painted jungle bush clusters framing left & right edges
    let seed = lvl * 7919 + 41;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    if (IMG.bush) {
      for (let i = 0; i < 14; i++) {
        const isLeft = i % 2 === 0;
        const size = 48 + rand() * 34;
        const bx = isLeft ? (-size * 0.28 + rand() * 24) : (W - size * 0.72 - rand() * 24);
        const by = 14 + rand() * (wy - size - 24);
        g.save();
        g.shadowColor = "rgba(0,0,0,0.55)";
        g.shadowBlur = 10;
        g.shadowOffsetX = 4;
        g.shadowOffsetY = 6;
        g.drawImage(IMG.bush, bx, by, size, size);
        g.restore();
      }
    }

    // 3. Hand-painted fortified steel bunker deck + integrated rail track
    if (IMG.base_wall) {
      const tileW = Math.round(DECK_H * (IMG.base_wall.width / Math.max(1, IMG.base_wall.height)));
      for (let x = 0; x < W; x += tileW) {
        g.drawImage(IMG.base_wall, x, wy, tileW, DECK_H);
      }
    } else {
      const wallGrad = g.createLinearGradient(0, wy, 0, H);
      wallGrad.addColorStop(0, "#94a3b8");
      wallGrad.addColorStop(0.5, "#475569");
      wallGrad.addColorStop(1, "#1e293b");
      g.fillStyle = wallGrad;
      g.fillRect(0, wy, W, DECK_H);
    }

    // Top rim cast shadow onto the cobblestone ground
    const lipShadow = g.createLinearGradient(0, wy - 14, 0, wy);
    lipShadow.addColorStop(0, "rgba(0,0,0,0)");
    lipShadow.addColorStop(1, "rgba(0,0,0,0.42)");
    g.fillStyle = lipShadow;
    g.fillRect(0, wy - 14, W, 14);

    // 4. Hand-painted coiled barbed wire strip along base lip
    if (IMG.barbed_wire) {
      const wireH = 24;
      const wireW = Math.round(wireH * (IMG.barbed_wire.width / Math.max(1, IMG.barbed_wire.height)));
      g.save();
      g.shadowColor = "rgba(0,0,0,0.52)";
      g.shadowBlur = 4;
      g.shadowOffsetY = 2;
      for (let x = -8; x < W + 8; x += wireW - 6) {
        g.drawImage(IMG.barbed_wire, x, wy - 18, wireW, wireH);
      }
      g.restore();
    }

    // 5. Hand-painted steel Czech anti-tank hedgehogs in front of wire
    if (IMG.hedgehog) {
      const count = W >= 380 ? 5 : 4;
      const aspect = IMG.hedgehog.width / Math.max(1, IMG.hedgehog.height);
      const hh = 34;
      const hw = Math.round(hh * aspect);
      g.save();
      g.shadowColor = "rgba(0,0,0,0.6)";
      g.shadowBlur = 6;
      g.shadowOffsetX = 2;
      g.shadowOffsetY = 4;
      for (let i = 0; i < count; i++) {
        const hx = 34 + (W - 68) * (i / Math.max(1, count - 1));
        g.drawImage(IMG.hedgehog, hx - hw / 2, wy - 32, hw, hh);
      }
      g.restore();
    }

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
      state.playerX = Math.max(36, Math.min(W - 36, state.playerX));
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
      maxShield: 48 + (u.shieldMax - 1) * 20,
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

  function createBuildings(maxTotalHp) {
    const defs = [
      { id: 0, sprite: "building_silver", name: "西侧仓库", xFrac: 0.14, w: 26, h: 46 },
      { id: 1, sprite: "building_helipad", name: "指挥停机坪", xFrac: 0.38, w: 46, h: 46 },
      { id: 2, sprite: "building_brown", name: "军需仓库", xFrac: 0.62, w: 30, h: 46 },
      { id: 3, sprite: "building_silver", name: "东侧仓库", xFrac: 0.86, w: 26, h: 46 },
    ];
    const basePer = Math.floor(maxTotalHp / 4);
    const rem = maxTotalHp - basePer * 4;
    return defs.map((d, idx) => {
      const hp = basePer + (idx < rem ? 1 : 0);
      return { ...d, hp, maxHp: hp, destroyed: false, hitFlash: 0 };
    });
  }

  function recalcBaseHp() {
    if (!state || !state.buildings) return;
    let cur = 0;
    let max = 0;
    for (const b of state.buildings) {
      cur += Math.max(0, b.hp);
      max += b.maxHp;
    }
    state.baseHp = cur;
    state.maxBaseHp = max;
  }

  function startLevel(level) {
    const stats = derivedStats();
    const queue = buildWaveQueue(level);
    const buildings = createBuildings(stats.maxBaseHp);
    state = {
      level,
      running: true,
      paused: false,
      ended: false,
      speed: 1,
      weapon: "ap",
      buildings,
      aliveBuildings: buildings.length,
      stars: 3,
      baseHp: stats.maxBaseHp,
      maxBaseHp: stats.maxBaseHp,
      shieldHp: stats.maxShield,
      maxShield: stats.maxShield,
      shieldOverdrive: 0,
      shieldRegenDelay: 0,
      shieldPulse: 0,
      energy: 60,
      maxEnergy: 100,
      playerX: W / 2,
      targetX: W / 2,
      turretAngle: -Math.PI / 2,
      turretRecoil: 0,
      fireCd: 0,
      auxCooldowns: [0, 0, 0, 0],
      auxAngles: [-Math.PI / 2, -Math.PI / 2, -Math.PI / 2, -Math.PI / 2],
      auxRecoils: [0, 0, 0, 0],
      skillCooldowns: { emp: 0, shield: 0, airstrike: 0, nuke: 0 },
      waveQueue: queue,
      totalEnemies: queue.length,
      killedEnemies: 0,
      spawnTimer: 0.65,
      enemies: [],
      bullets: [],
      enemyBullets: [],
      particles: [],
      explosions: [],
      muzzles: [],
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
    const xs = [W * 0.14, W * 0.38, W * 0.62, W * 0.86];
    return xs.map((x) => ({ x, y }));
  }

  function spawnEnemy(type) {
    const lvl = state.level;
    const scale = 1 + (lvl - 1) * 0.24;
    const margin = 36;
    const x = margin + Math.random() * (W - margin * 2);
    const defs = {
      jeep:  { hp: 32,  speed: 68, radius: 17, spriteSize: 42, fireRate: 2.3, dmg: 4,  silver: 12, isAir: false, stopY: wallY() - 62 },
      tank:  { hp: 68,  speed: 38, radius: 21, spriteSize: 50, fireRate: 2.0, dmg: 7,  silver: 22, isAir: false, stopY: wallY() - 86 },
      heavy: { hp: 138, speed: 24, radius: 26, spriteSize: 62, fireRate: 2.5, dmg: 12, silver: 38, isAir: false, stopY: wallY() - 108 },
      heli:  { hp: 54,  speed: 58, radius: 21, spriteSize: 56, fireRate: 1.8, dmg: 6,  silver: 28, isAir: true,  stopY: wallY() - 155 },
      boss:  { hp: 480, speed: 17, radius: 38, spriteSize: 92, fireRate: 1.45, dmg: 14, silver: 165, isAir: false, stopY: wallY() - 148 },
    };
    const d = defs[type];
    state.enemies.push({
      id: Math.random(),
      type,
      x,
      y: -d.spriteSize * 0.6,
      vx: type === "heli" ? (Math.random() > 0.5 ? 38 : -38) : 0,
      hp: Math.round(d.hp * scale),
      maxHp: Math.round(d.hp * scale),
      speed: d.speed * (1 + Math.min(0.45, (lvl - 1) * 0.04)),
      radius: d.radius,
      spriteSize: d.spriteSize,
      fireCd: 1.0 + Math.random() * d.fireRate,
      fireRate: d.fireRate,
      dmg: Math.round(d.dmg * (1 + (lvl - 1) * 0.1)),
      silver: d.silver,
      isAir: d.isAir,
      stopY: d.stopY + (Math.random() * 24 - 12),
      slowTimer: 0,
      hitFlash: 0,
      rotor: 0,
      treadDist: 0,
    });
  }

  function addExplosion(x, y, size, bigFx) {
    if (size >= 24) {
      state.craters.push({ x, y, size: size * 1.45, rot: Math.random() * Math.PI * 2 });
      if (state.craters.length > 26) state.craters.shift();
    }
    state.explosions.push({
      x, y,
      maxSize: size * (bigFx ? 2.6 : 1.7),
      rot: Math.random() * Math.PI * 2,
      life: bigFx ? 0.44 : 0.28,
      maxLife: bigFx ? 0.44 : 0.28,
      bigFx,
    });
    if (bigFx) {
      state.shockwaves.push({ x, y, r: 8, maxR: size * 1.75, color: "rgba(236, 72, 153, 0.78)", life: 0.38, maxLife: 0.38 });
    }
    const count = Math.min(24, Math.floor(size * 0.55));
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * size * 4.2;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * (size * 0.12),
        color: i % 3 === 0 ? "#fef08a" : (i % 3 === 1 ? "#fb923c" : (bigFx ? "#f472b6" : "#ef4444")),
        life: 0.22 + Math.random() * 0.34,
        maxLife: 0.56,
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
    enemy.hitFlash = 0.11;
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
        addFloatText(enemy.x, enemy.y - 20, "+3 ★  +" + enemy.silver + " ⚙", "#fde047");
        addExplosion(enemy.x, enemy.y, 56, true);
        state.shake = Math.max(state.shake, 12);
      } else {
        addFloatText(enemy.x, enemy.y - 12, "+" + enemy.silver, "#fef08a");
        addExplosion(enemy.x, enemy.y, enemy.type === "heavy" ? 36 : 26, enemy.type === "heavy" || enemy.type === "tank");
      }
      SFX.boom();
    }
  }

  function triggerSkill(id) {
    if (!state || !state.running || state.paused || state.ended) return;
    const def = CONFIG.skills.find((s) => s.id === id);
    if (!def) return;
    if (!save.unlockedSkills[id]) { openArmory("skills"); return; }
    if (state.skillCooldowns[id] > 0 || state.energy < def.energyCost) return;

    state.energy -= def.energyCost;
    state.skillCooldowns[id] = def.cooldown;
    SFX.unlock();

    if (id === "emp") {
      SFX.emp();
      const cy = wallY() * 0.52;
      state.shockwaves.push({ x: W / 2, y: cy, r: 16, maxR: Math.max(W, H) * 0.58, color: "rgba(56, 189, 248, 0.9)", life: 0.55, maxLife: 0.55 });
      state.enemies.forEach((e) => {
        if (!e.dead) {
          e.slowTimer = 3.5;
          damageEnemy(e, 28 * derivedStats().firepowerMult, 1.25);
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
      state.shake = Math.max(state.shake, 10);
      const dmg = 88 * derivedStats().firepowerMult;
      for (let i = 0; i < 6; i++) {
        const bx = 40 + (W - 80) * (i / 5);
        const by = 78 + Math.random() * (wallY() - 170);
        addExplosion(bx, by, 42, true);
        state.enemies.forEach((e) => {
          if (!e.dead && Math.hypot(e.x - bx, e.y - by) <= 84) damageEnemy(e, dmg, 1);
        });
      }
      showToast("地毯空袭覆盖！");
    } else if (id === "nuke") {
      SFX.nuke();
      state.nukeFlash = 0.9;
      state.shake = 18;
      state.shockwaves.push({ x: W / 2, y: wallY() * 0.45, r: 18, maxR: Math.max(W, H) * 0.98, color: "rgba(244, 63, 94, 0.92)", life: 0.85, maxLife: 0.85 });
      addExplosion(W / 2, wallY() * 0.45, 78, true);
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

    const dx = state.targetX - state.playerX;
    state.playerX += dx * Math.min(1, dt * 16);
    state.playerX = Math.max(34, Math.min(W - 34, state.playerX));

    state.turretRecoil = Math.max(0, state.turretRecoil - dt * 28);
    state.shieldPulse = Math.max(0, state.shieldPulse - dt * 4);
    for (let i = 0; i < 4; i++) state.auxRecoils[i] = Math.max(0, state.auxRecoils[i] - dt * 24);

    state.energy = Math.min(state.maxEnergy, state.energy + stats.energyRegen * dt);
    if (state.shieldOverdrive > 0) state.shieldOverdrive = Math.max(0, state.shieldOverdrive - dt);
    if (state.shieldRegenDelay > 0) state.shieldRegenDelay = Math.max(0, state.shieldRegenDelay - dt);
    else if (state.shieldHp < state.maxShield) state.shieldHp = Math.min(state.maxShield, state.shieldHp + 6.5 * dt);

    Object.keys(state.skillCooldowns).forEach((k) => {
      if (state.skillCooldowns[k] > 0) state.skillCooldowns[k] = Math.max(0, state.skillCooldowns[k] - dt);
    });

    if (state.waveQueue.length > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const nextType = state.waveQueue.shift();
        spawnEnemy(nextType);
        const baseInterval = Math.max(0.42, 1.32 - state.level * 0.07);
        state.spawnTimer = nextType === "boss" ? 2.6 : baseInterval * (0.75 + Math.random() * 0.5);
      }
    }

    // Main turret auto-aim & fire
    state.fireCd = Math.max(0, state.fireCd - dt);
    let mainTarget = null;
    let bestScore = -1e9;
    const py = railY();
    for (const e of state.enemies) {
      if (e.dead || e.y < -6) continue;
      const score = e.y * 1.45 - Math.abs(e.x - state.playerX) * 0.65;
      if (score > bestScore) { bestScore = score; mainTarget = e; }
    }
    if (mainTarget) {
      state.turretAngle = Math.atan2(mainTarget.y - py, mainTarget.x - state.playerX);
      if (state.fireCd <= 0) {
        const w = CONFIG.weapons[state.weapon];
        state.fireCd = w.cooldown / stats.fireRateMult;
        state.turretRecoil = state.weapon === "he" ? 7 : 4;
        const tipDist = 36;
        const bx = state.playerX + Math.cos(state.turretAngle) * tipDist;
        const by = py + Math.sin(state.turretAngle) * tipDist;
        const dmg = w.damage * stats.firepowerMult * (state.weapon === "he" ? stats.heMult : 1);
        state.bullets.push({
          x: bx, y: by,
          vx: Math.cos(state.turretAngle) * w.speed,
          vy: Math.sin(state.turretAngle) * w.speed,
          angle: state.turretAngle,
          dmg,
          splash: w.splashRadius,
          color: w.color,
          accent: w.accent,
          antiAirBonus: w.antiAirBonus,
          isHe: state.weapon === "he",
        });
        state.muzzles.push({ x: bx, y: by, angle: state.turretAngle, size: state.weapon === "he" ? 18 : 11, color: w.accent, life: 0.07, maxLife: 0.07 });
        if (state.weapon === "he") SFX.he(); else SFX.ap();
      }
    } else {
      state.turretAngle = -Math.PI / 2;
    }

    // 4 Auxiliary green tanks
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
          state.auxCooldowns[i] = tier === 1 ? 0.92 : (tier === 2 ? 0.56 : 0.44);
          state.auxRecoils[i] = 4;
          const bx = pos.x + Math.cos(ang) * 24;
          const by = pos.y + Math.sin(ang) * 24;
          const dmg = (tier === 1 ? 12 : (tier === 2 ? 16 : 26)) * stats.firepowerMult;
          const splash = tier === 3 ? 36 : 0;
          state.bullets.push({
            x: bx, y: by,
            vx: Math.cos(ang) * 560,
            vy: Math.sin(ang) * 560,
            angle: ang,
            dmg,
            splash,
            color: tier === 3 ? "#4ade80" : "#86efac",
            accent: "#dcfce7",
            antiAirBonus: tier === 3 ? 1.5 : 1.0,
            isHe: tier === 3,
          });
          state.muzzles.push({ x: bx, y: by, angle: ang, size: 10, color: "#bbf7d0", life: 0.06, maxLife: 0.06 });
        }
      }
    }

    // Update player bullets
    for (const b of state.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.isHe && Math.random() < 0.65) {
        state.particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 20, vy: 20, r: 3, color: "rgba(251,146,60,0.65)", life: 0.16, maxLife: 0.16 });
      }
      if (b.x < -24 || b.x > W + 24 || b.y < -24 || b.y > H + 24) { b.dead = true; continue; }
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + 6) {
          b.dead = true;
          if (b.splash > 0) {
            addExplosion(b.x, b.y, 32, true);
            state.shake = Math.max(state.shake, 4.5);
            for (const other of state.enemies) {
              if (!other.dead && Math.hypot(other.x - b.x, other.y - b.y) <= b.splash + other.radius) {
                damageEnemy(other, b.dmg, b.antiAirBonus);
              }
            }
          } else {
            damageEnemy(e, b.dmg, b.antiAirBonus);
            addExplosion(b.x, b.y, 11, false);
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
      e.rotor += dt * 28;

      if (e.y < e.stopY) {
        const dy = e.speed * spMult * dt;
        e.y += dy;
        if (!e.isAir) {
          e.treadDist += dy;
          if (e.treadDist >= 9) {
            e.treadDist = 0;
            state.treads.push({ x: e.x, y: e.y - e.radius * 0.55, w: e.radius * 1.15 });
            if (state.treads.length > 120) state.treads.shift();
          }
        }
      }
      if (e.isAir) {
        e.x += e.vx * spMult * dt;
        if (e.x < 30 || e.x > W - 30) e.vx *= -1;
      }

      e.fireCd -= dt * spMult;
      if (e.y > 26 && e.fireCd <= 0) {
        e.fireCd = e.fireRate;
        const aliveBldgs = state.buildings.filter((b) => b.hp > 0);
        const targetBldg = aliveBldgs.length > 0 ? aliveBldgs[Math.floor(Math.random() * aliveBldgs.length)] : null;
        const aimX = (targetBldg ? targetBldg.xFrac * W : state.playerX) + (Math.random() * 48 - 24);
        const aimY = bldgY();
        const ang = Math.atan2(aimY - e.y, aimX - e.x);
        const shots = e.type === "boss" ? 3 : (e.type === "heavy" ? 2 : 1);
        for (let s = 0; s < shots; s++) {
          const spread = shots === 1 ? 0 : (s - (shots - 1) / 2) * 0.18;
          state.enemyBullets.push({
            x: e.x,
            y: e.y + e.radius * 0.7,
            vx: Math.cos(ang + spread) * (e.type === "boss" ? 225 : 198),
            vy: Math.sin(ang + spread) * (e.type === "boss" ? 225 : 198),
            angle: ang + spread,
            dmg: e.dmg,
            isBoss: e.type === "boss",
            color: e.type === "boss" ? "#f43f5e" : "#ef4444",
          });
        }
      }
    }
    state.enemies = state.enemies.filter((e) => !e.dead);

    // Update building hit flashes & rising smoke on craters
    const byPos = bldgY();
    for (const b of state.buildings) {
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.destroyed && Math.random() < dt * 4.5) {
        state.particles.push({
          x: b.xFrac * W + (Math.random() - 0.5) * 18,
          y: byPos + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 12,
          vy: -18 - Math.random() * 18,
          r: 3 + Math.random() * 4,
          color: "rgba(71, 85, 105, 0.55)",
          life: 0.65,
          maxLife: 0.65,
        });
      }
    }

    // Enemy missiles vs Shield & Destructible Base Buildings
    const shieldW = state.shieldOverdrive > 0 ? 78 : 52;
    const shieldY = railY() - 34;
    for (const eb of state.enemyBullets) {
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (state.shieldHp > 0 && Math.abs(eb.y - shieldY) <= 14 && Math.abs(eb.x - state.playerX) <= shieldW) {
        eb.dead = true;
        state.shieldPulse = 1;
        if (state.shieldOverdrive <= 0) {
          state.shieldHp = Math.max(0, state.shieldHp - eb.dmg);
          state.shieldRegenDelay = 2.5;
        }
        SFX.shield();
        for (let i = 0; i < 8; i++) {
          state.particles.push({
            x: eb.x, y: shieldY,
            vx: (Math.random() - 0.5) * 160,
            vy: -45 - Math.random() * 100,
            r: 2.5,
            color: "#67e8f9",
            life: 0.22,
            maxLife: 0.22,
          });
        }
        continue;
      }
      if (eb.y >= byPos - 30) {
        let hitBldg = null;
        for (const b of state.buildings) {
          if (b.hp <= 0) continue;
          const bx = b.xFrac * W;
          if (Math.abs(eb.x - bx) <= b.w * 0.54 + 4 && Math.abs(eb.y - byPos) <= b.h * 0.52 + 4) {
            hitBldg = b;
            break;
          }
        }
        if (hitBldg) {
          eb.dead = true;
          const bx = hitBldg.xFrac * W;
          hitBldg.hp = Math.max(0, hitBldg.hp - eb.dmg);
          hitBldg.hitFlash = 0.14;
          recalcBaseHp();
          state.shake = Math.max(state.shake, 5.5);
          addExplosion(eb.x, eb.y, 18, false);
          addFloatText(bx, byPos - hitBldg.h * 0.45, "-" + eb.dmg, "#f87171");
          if (hitBldg.hp <= 0 && !hitBldg.destroyed) {
            hitBldg.destroyed = true;
            SFX.boom();
            state.shake = Math.max(state.shake, 11);
            addExplosion(bx, byPos, 34, true);
            showToast(hitBldg.name + " 被摧毁！");
          }
          continue;
        }
      }
      if (eb.y >= H - 4 || eb.x < -20 || eb.x > W + 20) {
        eb.dead = true;
        if (eb.y >= H - 4) {
          for (let i = 0; i < 5; i++) {
            state.particles.push({
              x: eb.x, y: H - 6,
              vx: (Math.random() - 0.5) * 90,
              vy: -25 - Math.random() * 55,
              r: 2,
              color: i % 2 === 0 ? "#fb923c" : "#94a3b8",
              life: 0.18,
              maxLife: 0.18,
            });
          }
        }
      }
    }
    state.enemyBullets = state.enemyBullets.filter((b) => !b.dead);

    // Decay VFX
    state.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    state.particles = state.particles.filter((p) => p.life > 0);
    state.explosions.forEach((ex) => { ex.life -= dt; });
    state.explosions = state.explosions.filter((ex) => ex.life > 0);
    state.muzzles.forEach((m) => { m.life -= dt; });
    state.muzzles = state.muzzles.filter((m) => m.life > 0);
    state.shockwaves.forEach((s) => { s.life -= dt; s.r = s.maxR * (1 - s.life / s.maxLife); });
    state.shockwaves = state.shockwaves.filter((s) => s.life > 0);
    state.floatTexts.forEach((f) => { f.y -= 28 * dt; f.life -= dt; });
    state.floatTexts = state.floatTexts.filter((f) => f.life > 0);
    if (state.nukeFlash > 0) state.nukeFlash = Math.max(0, state.nukeFlash - dt * 1.35);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

    // Victory / Defeat
    if (state.baseHp <= 0) {
      state.ended = true;
      state.aliveBuildings = 0;
      state.stars = 0;
      save.bestScore = Math.max(save.bestScore, state.score);
      persistLocal();
      openResultModal(false);
    } else if (state.waveQueue.length === 0 && state.enemies.length === 0) {
      state.ended = true;
      const aliveCount = state.buildings.filter((b) => b.hp > 0).length;
      state.aliveBuildings = aliveCount;
      state.stars = aliveCount >= 4 ? 3 : (aliveCount >= 2 ? 2 : 1);
      const bonusGold = 1 + (state.level % 2 === 0 ? 1 : 0) + (aliveCount === 4 ? 1 : 0);
      const bonusSilver = 50 + state.level * 15 + aliveCount * 15;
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

  // --- HD Sprite Rendering ---
  function draw() {
    if (!state) return;
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    if (terrainCanvas) ctx.drawImage(terrainCanvas, 0, 0, W, H);

    // Dual dark tread marks
    ctx.fillStyle = "rgba(20, 16, 10, 0.28)";
    for (const tr of state.treads) {
      ctx.fillRect(tr.x - tr.w * 0.52, tr.y, 4.5, 4);
      ctx.fillRect(tr.x + tr.w * 0.52 - 4.5, tr.y, 4.5, 4);
    }

    // Real painted blast craters
    for (const cr of state.craters) {
      if (IMG.crater) {
        ctx.save();
        ctx.translate(cr.x, cr.y);
        ctx.rotate(cr.rot);
        ctx.globalAlpha = 0.86;
        ctx.drawImage(IMG.crater, -cr.size / 2, -cr.size / 2, cr.size, cr.size);
        ctx.restore();
      }
    }

    // 4 Auxiliary Green Tank pads & Lv1/Lv2/Lv3 sprites
    const auxPos = auxSlotPositions();
    const auxSizes = [0, 34, 40, 46];
    for (let i = 0; i < 4; i++) {
      const pos = auxPos[i];
      const tier = save.auxSlots[i] || 0;
      ctx.save();
      ctx.fillStyle = tier > 0 ? "rgba(15, 23, 42, 0.34)" : "rgba(15, 23, 42, 0.58)";
      ctx.strokeStyle = tier === 3 ? "#fde047" : (tier === 2 ? "#4ade80" : (tier === 1 ? "rgba(134, 239, 172, 0.75)" : "rgba(148, 163, 184, 0.45)"));
      ctx.lineWidth = tier === 3 ? 2.2 : 1.6;
      if (tier === 3) {
        ctx.shadowColor = "rgba(250, 204, 21, 0.55)";
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, tier === 3 ? 19 : 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const auxSpr = tier > 0 ? (IMG["aux_tank_lv" + tier] || IMG.aux_tank_lv1) : null;
      if (tier === 0) {
        ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
        ctx.font = "800 9px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("空位", pos.x, pos.y);
      } else if (auxSpr) {
        const s = auxSizes[tier] || 38;
        const recoil = state.auxRecoils[i] || 0;
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(state.auxAngles[i] + Math.PI / 2);
        ctx.shadowColor = "rgba(0,0,0,0.62)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(auxSpr, -s / 2, -s / 2 + recoil, s, s);
        ctx.restore();
        ctx.save();
        ctx.font = "900 8px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(2, 6, 23, 0.9)";
        ctx.fillText("★".repeat(tier), pos.x + 1, pos.y + 21);
        ctx.fillStyle = tier === 3 ? "#fde047" : "#bbf7d0";
        ctx.fillText("★".repeat(tier), pos.x, pos.y + 20);
        ctx.restore();
      }
    }

    // 4 Destructible Base Buildings & vertical HP bars (authentic back-row warehouse mechanics)
    const byDraw = bldgY();
    for (const b of state.buildings) {
      const bx = b.xFrac * W;
      if (b.destroyed || b.hp <= 0) {
        if (IMG.crater) {
          ctx.save();
          ctx.globalAlpha = 0.92;
          ctx.drawImage(IMG.crater, bx - 24, byDraw - 24, 48, 48);
          ctx.restore();
        }
        continue;
      }
      const bSpr = IMG[b.sprite];
      if (bSpr) {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.65)";
        ctx.shadowBlur = 7;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(bSpr, bx - b.w / 2, byDraw - b.h / 2, b.w, b.h);
        if (b.hitFlash > 0) {
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.fillRect(bx - b.w / 2, byDraw - b.h / 2, b.w, b.h);
        }
        ctx.restore();
      }
      // Vertical HP bar to the left of each surviving building
      const barW = 4;
      const barH = b.h - 4;
      const barX = bx - b.w / 2 - 7;
      const barY = byDraw - barH / 2;
      const ratio = Math.max(0, Math.min(1, b.hp / b.maxHp));
      const fillH = barH * ratio;
      ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
      ctx.fillStyle = ratio > 0.6 ? "#22c55e" : (ratio > 0.3 ? "#facc15" : "#ef4444");
      ctx.fillRect(barX, barY + (barH - fillH), barW, fillH);
    }

    // Main Sliding Turret Sprite (pivots around golden core at y=0.68)
    const py = railY();
    if (IMG.player_turret) {
      const tw = 64;
      const th = 64;
      ctx.save();
      ctx.translate(state.playerX, py);
      ctx.rotate(state.turretAngle + Math.PI / 2);
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(IMG.player_turret, -tw / 2, -th * 0.68 + state.turretRecoil, tw, th);
      ctx.restore();
    }

    // Layered glowing cyan Energy Shield Arc
    if (state.shieldHp > 0) {
      const shieldW = state.shieldOverdrive > 0 ? 78 : 52;
      const ratio = state.shieldHp / state.maxShield;
      const pulse = state.shieldPulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = state.shieldOverdrive > 0
        ? "rgba(103, 232, 249, 0.95)"
        : \`rgba(56, 189, 248, \${Math.min(1, 0.42 + ratio * 0.45 + pulse * 0.35)})\`;
      ctx.lineWidth = (state.shieldOverdrive > 0 ? 9 : 6) + pulse * 3;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 16 + pulse * 10;
      ctx.beginPath();
      ctx.ellipse(state.playerX, py - 16, shieldW, 24, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      // Inner white-hot plasma core line
      ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(state.playerX, py - 16, shieldW - 1, 23, 0, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    }

    // Ground Enemies first, then Air Enemies on top!
    const orderedEnemies = [...state.enemies].sort((a, b) => (a.isAir ? 1 : 0) - (b.isAir ? 1 : 0));
    for (const e of orderedEnemies) {
      const spr = e.type === "jeep" ? IMG.enemy_jeep
        : (e.type === "heli" ? IMG.enemy_heli
        : (e.type === "boss" ? IMG.enemy_boss : IMG.enemy_tank));
      const sz = e.spriteSize;

      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.isAir) {
        // Offset floating ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.34)";
        ctx.beginPath();
        ctx.ellipse(10, 18, sz * 0.28, sz * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(e.vx * 0.004);
      } else {
        ctx.shadowColor = "rgba(0,0,0,0.58)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 5;
      }

      if (spr) {
        const aspect = spr.width / Math.max(1, spr.height);
        const dw = aspect >= 1 ? sz : sz * aspect;
        const dh = aspect >= 1 ? sz / aspect : sz;
        ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
      }

      // Extra spinning rotor blur on helicopters
      if (e.isAir) {
        ctx.save();
        ctx.rotate(e.rotor);
        ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-sz * 0.46, 0); ctx.lineTo(sz * 0.46, 0);
        ctx.moveTo(0, -sz * 0.46); ctx.lineTo(0, sz * 0.46);
        ctx.stroke();
        ctx.restore();
      }

      // EMP slow tint or hit flash overlay
      if (e.slowTimer > 0) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (e.hitFlash > 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Crisp HP bar
      if (e.hp < e.maxHp || e.type === "boss") {
        const bw = e.radius * 2.1;
        const bx = e.x - bw / 2;
        const by = e.y - e.radius - 10;
        ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
        ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = e.type === "boss" ? "#f43f5e" : "#22c55e";
        ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }

    // Muzzle flashes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const m of state.muzzles) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      const mg = ctx.createRadialGradient(0, 0, 1, 0, 0, m.size);
      mg.addColorStop(0, "#ffffff");
      mg.addColorStop(0.5, m.color);
      mg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(m.size * 0.35, 0, m.size, m.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Elongated Glowing Tracer Bullets
    for (const b of state.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.isHe ? 12 : 7;
      const len = b.isHe ? 16 : 13;
      const wid = b.isHe ? 6 : 3.6;
      const bg = ctx.createLinearGradient(-len, 0, len * 0.4, 0);
      bg.addColorStop(0, "rgba(255,255,255,0)");
      bg.addColorStop(0.5, b.color);
      bg.addColorStop(1, "#ffffff");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, len, wid * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Enemy Elongated Glowing Red Missiles
    for (const eb of state.enemyBullets) {
      ctx.save();
      ctx.translate(eb.x, eb.y);
      ctx.rotate(eb.angle);
      const len = eb.isBoss ? 15 : 12;
      const wid = eb.isBoss ? 5.6 : 4.2;
      ctx.shadowColor = eb.color;
      ctx.shadowBlur = 10;
      const mg = ctx.createLinearGradient(-len, 0, len * 0.6, 0);
      mg.addColorStop(0, "rgba(239, 68, 68, 0.05)");
      mg.addColorStop(0.45, eb.color);
      mg.addColorStop(1, "#fef08a");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(0, 0, len, wid * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.ellipse(len * 0.32, 0, len * 0.32, wid * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shockwaves
    for (const s of state.shockwaves) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Animated Sprite Explosions
    for (const ex of state.explosions) {
      if (!IMG.explosion) continue;
      const prog = 1 - ex.life / ex.maxLife;
      const scale = prog < 0.35 ? (0.45 + (prog / 0.35) * 0.65) : (1.1 + (prog - 0.35) * 0.25);
      const alpha = prog < 0.55 ? 1 : Math.max(0, 1 - (prog - 0.55) / 0.45);
      const sz = ex.maxSize * scale;
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.rotate(ex.rot + prog * 0.4);
      ctx.globalAlpha = alpha;
      if (ex.bigFx) ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(IMG.explosion, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    // Sparks & Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating combat numbers
    ctx.font = "900 12px -apple-system, sans-serif";
    ctx.textAlign = "center";
    for (const f of state.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Nuke flash
    if (state.nukeFlash > 0) {
      ctx.fillStyle = \`rgba(255, 255, 255, \${state.nukeFlash * 0.88})\`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // --- HUD & Modals ---
  function syncHud() {
    if (!state) return;
    const hpPct = Math.max(0, Math.min(100, (state.baseHp / Math.max(1, state.maxBaseHp)) * 100));
    const hpFill = document.getElementById("hp-fill");
    hpFill.style.width = hpPct + "%";
    hpFill.style.background = hpPct > 60
      ? "linear-gradient(180deg, #4ade80, #16a34a)"
      : (hpPct > 30 ? "linear-gradient(180deg, #fde047, #eab308)" : "linear-gradient(180deg, #fb7185, #dc2626)");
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
        ? \`\${SKILL_SVGS[s.id] || s.shortLabel}<span class="skill-cost">\${s.energyCost}</span><div class="skill-cd" style="display:none"></div>\`
        : \`\${SKILL_SVGS.lock}<span class="skill-cost">★\${s.goldUnlockCost}</span>\`;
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
      <div class="modal-header"><div class="modal-title">游戏暂停 · 第 \${state.level} 关</div></div>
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
    const starStr = victory ? ("★".repeat(state.stars || 1) + "☆".repeat(3 - (state.stars || 1))) : "☆☆☆";
    const aliveNum = state.aliveBuildings || 0;
    box.innerHTML = \`
      <div class="modal-header">
        <div class="modal-title">\${victory ? "防线守卫成功！" : "基地仓库全毁"}</div>
        <div class="gold-txt" style="font-size:17px;letter-spacing:2px">\${starStr}</div>
      </div>
      <div class="summary-grid">
        <div class="stat-box"><small>本关获得银币</small><strong class="silver-txt">+\${state.earnedSilver} ⚙</strong></div>
        <div class="stat-box"><small>本关获得金币</small><strong class="gold-txt">+\${state.earnedGold} ★</strong></div>
        <div class="stat-box"><small>建筑完好度</small><strong>\${aliveNum} / 4 座</strong></div>
        <div class="stat-box"><small>完好奖励</small><strong class="gold-txt">\${aliveNum === 4 ? "满分 +1★" : "+" + (aliveNum * 15) + " ⚙"}</strong></div>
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
      const tierNames = ["未部署", "Lv.1 单管轻型坦", "Lv.2 双管速射坦", "Lv.3 精英防空重坦"];
      bodyHtml = save.auxSlots.map((tier, idx) => {
        const maxed = tier >= 3;
        const cost = tier === 0 ? 110 + idx * 55 : (tier === 1 ? 160 : 280);
        const afford = !maxed && save.silver >= cost;
        const previewTier = Math.max(1, tier);
        const thumbUri = SPRITE_URIS["aux_tank_lv" + previewTier] || "";
        return \`<div class="card">
          <div class="card-left">
            <div class="aux-thumb lv\${tier}"><img src="\${thumbUri}" alt="" style="opacity:\${tier === 0 ? 0.42 : 1}" /></div>
            <div class="card-info">
              <div class="card-title">阵地 #\${idx + 1} · \${tierNames[tier]}</div>
              <div class="card-sub">\${tier === 0 ? "部署自动索敌的绿色轻型副炮" : (maxed ? "已满级 · 双炮+侧翼导弹防空溅射" : "升级后更换更强外观与火力")}</div>
            </div>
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

    box.querySelectorAll("[data-tab]").forEach((btn) => { btn.onclick = () => openArmory(btn.getAttribute("data-tab")); });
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
          if (hpDiff > 0 && state.buildings) {
            const per = Math.floor(hpDiff / 4);
            const rem = hpDiff - per * 4;
            state.buildings.forEach((b, i) => {
              const add = per + (i < rem ? 1 : 0);
              b.maxHp += add;
              if (!b.destroyed && b.hp > 0) b.hp = Math.min(b.maxHp, b.hp + add);
            });
            recalcBaseHp();
          }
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
    state.targetX = Math.max(34, Math.min(W - 34, ev.clientX - rect.left));
  }
  canvas.addEventListener("pointerdown", (ev) => {
    SFX.unlock();
    dragging = true;
    canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
    setPointerTarget(ev);
  });
  canvas.addEventListener("pointermove", (ev) => { if (dragging) setPointerTarget(ev); });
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
      if (hudAccum >= 0.1) { hudAccum = 0; syncHud(); }
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  loadSprites(() => {
    resize();
    startLevel(save.level);
    requestAnimationFrame(loop);
  });
})();
</script>
</body>
</html>`
}
