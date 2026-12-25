// Complete vertical-portrait WebView HTML/CSS/JS builder for 《青灯考途》

export function buildGameHtml(params: {
  assets: Record<string, string>
  data: unknown
  initialSave: string | null
}): string {
  const safeJson = (obj: unknown) =>
    JSON.stringify(obj).replace(/<\//g, "<\\/").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")

  const assetsJson = safeJson(params.assets)
  const dataJson = safeJson(params.data)
  const initialSaveJson = safeJson(params.initialSave)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<title>青灯考途</title>
<style>
:root {
  --ink-bg: #0c1317;
  --ink-panel: rgba(16, 25, 30, 0.88);
  --ink-card: #162127;
  --ink-border: rgba(208, 179, 126, 0.32);
  --gold: #e0be7c;
  --gold-soft: #b9975b;
  --cinnabar: #c94c3c;
  --jade: #5ab693;
  --cyan: #5ca5c6;
  --purple: #9b6bc9;
  --paper: #efe6d5;
  --muted: #98a8ae;
  --safe-top: env(safe-area-inset-top, 12px);
  --safe-bottom: env(safe-area-inset-bottom, 14px);
}
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; user-select: none; }
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
  background: var(--ink-bg); color: var(--paper);
  font-family: "PingFang SC", "Songti SC", "Hiragino Sans GB", -apple-system, serif;
}
#app {
  position: relative; width: 100%; height: 100%; overflow: hidden;
  display: flex; flex-direction: column;
}
.bg-layer {
  position: absolute; inset: 0; background-size: cover; background-position: center;
  transition: background-image 0.6s ease, filter 0.4s ease;
  z-index: 0;
}
.bg-vignette {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: linear-gradient(180deg, rgba(8,14,18,0.78) 0%, rgba(10,17,22,0.34) 38%, rgba(8,13,17,0.88) 85%, rgba(6,10,14,0.97) 100%);
}
#rain-canvas {
  position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0.45;
}
.screen {
  position: relative; z-index: 3; flex: 1; display: none; flex-direction: column;
  width: 100%; height: 100%; overflow: hidden;
}
.screen.active { display: flex; }

/* Title Screen */
#screen-title {
  justify-content: space-between; align-items: center;
  padding: calc(var(--safe-top) + 26px) 20px calc(var(--safe-bottom) + 22px);
}
.title-header { text-align: center; margin-top: 8px; }
.title-badge {
  display: inline-block; padding: 4px 12px; border-radius: 999px;
  border: 1px solid rgba(224,190,124,0.45); background: rgba(16,25,30,0.65);
  color: var(--gold); font-size: 12px; letter-spacing: 3px; margin-bottom: 10px;
}
.title-main {
  font-size: 42px; font-weight: 700; letter-spacing: 10px; margin: 0;
  color: #f6ebd5; text-shadow: 0 4px 20px rgba(0,0,0,0.85), 0 0 24px rgba(224,190,124,0.32);
  padding-left: 10px;
}
.title-sub {
  margin-top: 8px; font-size: 13px; color: #c7d1d4; letter-spacing: 2px;
}
.hero-card {
  width: 100%; max-width: 340px; border-radius: 18px;
  background: rgba(14, 22, 27, 0.84); border: 1px solid var(--ink-border);
  backdrop-filter: blur(10px); padding: 14px; display: flex; gap: 14px; align-items: center;
  box-shadow: 0 12px 32px rgba(0,0,0,0.55);
}
.hero-portrait {
  width: 84px; height: 112px; border-radius: 12px; object-fit: cover;
  border: 1px solid rgba(224,190,124,0.5); flex-shrink: 0;
}
.hero-info h3 { margin: 0 0 4px; font-size: 18px; color: var(--gold); letter-spacing: 1px; }
.hero-tag {
  display: inline-block; font-size: 11px; padding: 2px 8px; border-radius: 6px;
  background: rgba(90,182,147,0.18); color: var(--jade); border: 1px solid rgba(90,182,147,0.38);
  margin-bottom: 6px;
}
.hero-info p { margin: 0; font-size: 12px; line-height: 1.5; color: #cfd8db; }
.title-actions { width: 100%; max-width: 340px; display: flex; flex-direction: column; gap: 10px; }
.btn {
  appearance: none; border: 1px solid rgba(224,190,124,0.45); border-radius: 12px;
  background: linear-gradient(180deg, rgba(36,52,60,0.92), rgba(18,28,34,0.96));
  color: var(--paper); font-size: 15px; font-weight: 600; padding: 12px 16px;
  letter-spacing: 1px; cursor: pointer; transition: transform 0.12s ease, opacity 0.15s ease;
  text-align: center;
}
.btn:active { transform: scale(0.97); }
.btn-primary {
  background: linear-gradient(180deg, #b88844, #875d24);
  border-color: #f0d295; color: #fff8eb;
  box-shadow: 0 6px 20px rgba(184,136,68,0.35);
}
.btn-danger {
  background: linear-gradient(180deg, #a63d30, #78271e);
  border-color: #e47d6d; color: #fff4f2;
}
.btn-ghost {
  background: rgba(16, 25, 30, 0.72); border-color: rgba(255,255,255,0.18);
  color: #d6dfe2; font-size: 13px; padding: 10px 14px;
}
.btn-sm { padding: 7px 11px; font-size: 12px; border-radius: 9px; }

/* HUD Top Bar */
.hud {
  padding: calc(var(--safe-top) + 6px) 12px 8px;
  background: linear-gradient(180deg, rgba(10,16,20,0.94), rgba(10,16,20,0.72));
  border-bottom: 1px solid rgba(224,190,124,0.2);
  display: flex; flex-direction: column; gap: 6px; z-index: 5;
}
.hud-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.hud-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.hud-avatar {
  width: 38px; height: 38px; border-radius: 10px; object-fit: cover; object-position: top;
  border: 1px solid var(--gold-soft); flex-shrink: 0;
}
.hud-stats { display: flex; flex-direction: column; gap: 3px; }
.hud-name-row { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; }
.lv-pill {
  font-size: 10px; padding: 1px 6px; border-radius: 999px;
  background: rgba(224,190,124,0.2); color: var(--gold); border: 1px solid rgba(224,190,124,0.4);
}
.hp-bar-wrap {
  width: 112px; height: 12px; border-radius: 999px; background: rgba(255,255,255,0.12);
  overflow: hidden; position: relative; border: 1px solid rgba(255,255,255,0.14);
}
.hp-bar-fill {
  height: 100%; background: linear-gradient(90deg, #b83b2e, #df6452);
  transition: width 0.25s ease;
}
.hp-bar-text {
  position: absolute; inset: 0; font-size: 10px; line-height: 11px;
  text-align: center; color: #fff; font-weight: 700; text-shadow: 0 1px 2px #000;
}
.hud-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.stat-pill {
  font-size: 11px; padding: 3px 7px; border-radius: 8px;
  background: rgba(24,36,43,0.88); border: 1px solid rgba(255,255,255,0.12);
  display: inline-flex; align-items: center; gap: 3px; white-space: nowrap;
}
.stat-pill.coin { color: #f0cf7b; border-color: rgba(240,207,123,0.3); }
.stat-pill.ren { color: #7edbb6; border-color: rgba(126,219,182,0.3); }
.stat-pill.zhi { color: #ef8a7a; border-color: rgba(239,138,122,0.3); }
.hud-subrow { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.blessings-strip {
  display: flex; align-items: center; gap: 5px; overflow-x: auto; flex: 1;
  scrollbar-width: none;
}
.blessings-strip::-webkit-scrollbar { display: none; }
.blessing-chip {
  font-size: 10px; padding: 2px 7px; border-radius: 999px; white-space: nowrap;
  background: rgba(224,190,124,0.14); border: 1px solid rgba(224,190,124,0.38); color: var(--gold);
  cursor: pointer;
}
.hud-tools { display: flex; gap: 5px; }
.icon-btn {
  background: rgba(24,36,43,0.88); border: 1px solid rgba(224,190,124,0.3);
  color: var(--paper); border-radius: 8px; padding: 4px 8px; font-size: 11px; cursor: pointer;
}

/* Exploration Screen */
.explore-body {
  flex: 1; display: flex; flex-direction: column; justify-content: space-between;
  padding: 12px 12px calc(var(--safe-bottom) + 12px); overflow: hidden;
}
.chapter-banner {
  background: rgba(14,22,27,0.78); border: 1px solid var(--ink-border);
  border-radius: 12px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between;
}
.chapter-banner .loc { font-size: 13px; color: var(--gold); font-weight: 600; }
.chapter-banner .prog { font-size: 11px; color: #c4d0d4; }
.progress-track {
  width: 100%; height: 5px; background: rgba(255,255,255,0.1); border-radius: 999px;
  margin-top: 6px; overflow: hidden;
}
.progress-fill {
  height: 100%; background: linear-gradient(90deg, var(--jade), var(--gold));
  transition: width 0.35s ease;
}

.table-stage {
  flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center;
  gap: 10px; padding: 8px 0;
}
.table-hint { font-size: 12px; color: #c5d1d4; text-align: center; text-shadow: 0 1px 4px #000; }
.encounter-row {
  width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  align-items: stretch;
}
.encounter-row.boss-mode {
  display: flex; justify-content: center;
}
.enc-card {
  position: relative; border-radius: 14px; overflow: hidden;
  background: #131e24; border: 1.5px solid rgba(224,190,124,0.45);
  box-shadow: 0 10px 24px rgba(0,0,0,0.55); cursor: pointer;
  display: flex; flex-direction: column; transition: transform 0.14s ease;
  min-height: 218px;
}
.enc-card:active { transform: scale(0.96); }
.enc-card.combat { border-color: rgba(212, 88, 70, 0.72); }
.enc-card.event { border-color: rgba(155, 107, 201, 0.75); }
.enc-card.node { border-color: rgba(90, 182, 147, 0.65); }
.enc-card.boss {
  width: 210px; min-height: 280px; border: 2px solid #e76552;
  box-shadow: 0 0 28px rgba(201, 76, 60, 0.45);
}
.enc-art {
  width: 100%; aspect-ratio: 3 / 4; object-fit: cover; display: block;
}
.enc-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(8,12,16,0.35) 0%, transparent 40%, rgba(8,12,16,0.92) 82%, rgba(8,12,16,0.98) 100%);
  display: flex; flex-direction: column; justify-content: space-between; padding: 7px;
}
.enc-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 4px; }
.enc-tag {
  font-size: 10px; padding: 2px 6px; border-radius: 6px; font-weight: 700;
  background: rgba(10,16,20,0.82); border: 1px solid rgba(255,255,255,0.2);
}
.enc-tag.combat { color: #f18d7e; border-color: rgba(241,141,126,0.5); }
.enc-tag.event { color: #cfa7f7; border-color: rgba(207,167,247,0.5); }
.enc-tag.node { color: #8be0be; border-color: rgba(139,224,190,0.5); }
.enc-dismiss {
  width: 22px; height: 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.35);
  background: rgba(12,18,22,0.86); color: #eee; font-size: 13px; line-height: 19px;
  text-align: center; cursor: pointer; padding: 0;
}
.enc-bottom { text-align: center; }
.enc-title { font-size: 13px; font-weight: 700; color: #f6ebd5; line-height: 1.25; }
.enc-sub { font-size: 10px; color: #bdcacf; margin-top: 2px; line-height: 1.25; }
.enc-empty {
  border-radius: 14px; border: 1px dashed rgba(255,255,255,0.16);
  background: rgba(12,18,22,0.35); min-height: 218px;
  display: flex; align-items: center; justify-content: center; color: #67787f; font-size: 11px;
}

.explore-footer {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
}
.skill-btn {
  flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 10px 12px; border-radius: 12px;
  background: rgba(18, 30, 36, 0.9); border: 1px solid rgba(224,190,124,0.45);
  color: var(--paper); cursor: pointer;
}
.skill-btn.ready {
  background: linear-gradient(90deg, rgba(164,121,54,0.88), rgba(105,74,30,0.94));
  border-color: #f3d598; box-shadow: 0 0 18px rgba(224,190,124,0.35);
}
.skill-btn:disabled { opacity: 0.58; cursor: not-allowed; }
.skill-title { font-size: 13px; font-weight: 700; color: var(--gold); }
.skill-btn.ready .skill-title { color: #fff8ea; }
.skill-sub { font-size: 10px; color: #cad4d8; }

/* Combat Screen */
.combat-body {
  flex: 1; display: flex; flex-direction: column; justify-content: space-between;
  padding: 6px 10px calc(var(--safe-bottom) + 8px); overflow: hidden; gap: 6px;
}
.enemy-zone {
  position: relative; display: flex; flex-direction: column; align-items: center;
  padding-top: 2px;
}
.enemy-intent {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 11px; border-radius: 999px; font-size: 12px; font-weight: 700;
  background: rgba(20, 26, 30, 0.9); border: 1px solid rgba(235, 118, 99, 0.65);
  color: #ffb6a8; margin-bottom: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.45);
}
.enemy-intent.def { border-color: rgba(92,165,198,0.65); color: #a7ddf5; }
.enemy-intent.curse { border-color: rgba(155,107,201,0.7); color: #deb8ff; }
.enemy-card-wrap {
  position: relative; width: 146px; height: 186px; border-radius: 14px; overflow: hidden;
  border: 2px solid rgba(224,190,124,0.48); box-shadow: 0 10px 26px rgba(0,0,0,0.62);
  background: #10191e; transition: transform 0.15s ease;
}
.enemy-card-wrap.boss { border-color: #e46350; box-shadow: 0 0 24px rgba(228,99,80,0.38); }
.enemy-card-wrap.hit { animation: shakeHit 0.28s ease; }
@keyframes shakeHit {
  0%,100% { transform: translateX(0); }
  25% { transform: translateX(-7px) rotate(-1.5deg); }
  65% { transform: translateX(7px) rotate(1.5deg); }
}
.enemy-portrait { width: 100%; height: 100%; object-fit: cover; }
.enemy-nameplate {
  position: absolute; bottom: 0; left: 0; right: 0; padding: 18px 6px 6px;
  background: linear-gradient(180deg, transparent, rgba(7,11,14,0.94));
  text-align: center; font-size: 13px; font-weight: 700; color: #f6ebd5;
}
.enemy-bars {
  width: 220px; margin-top: 6px; display: flex; align-items: center; gap: 6px;
}
.enemy-hp-track {
  flex: 1; height: 15px; border-radius: 999px; background: rgba(255,255,255,0.12);
  overflow: hidden; position: relative; border: 1px solid rgba(255,255,255,0.18);
}
.enemy-hp-fill {
  height: 100%; background: linear-gradient(90deg, #9d2f24, #d95a49); transition: width 0.25s ease;
}
.enemy-hp-txt {
  position: absolute; inset: 0; text-align: center; font-size: 11px; line-height: 14px;
  font-weight: 700; color: #fff; text-shadow: 0 1px 2px #000;
}
.armor-badge {
  padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;
  background: rgba(92,165,198,0.22); border: 1px solid rgba(92,165,198,0.6); color: #a7e0fa;
  white-space: nowrap;
}
.enemy-quote {
  margin-top: 4px; font-size: 11px; color: #cfd8db; text-align: center;
  max-width: 92%; min-height: 16px; text-shadow: 0 1px 4px #000;
}

/* Equip & Counter Bar */
.mid-strip {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 5px 8px; border-radius: 10px;
  background: rgba(14,22,27,0.82); border: 1px solid rgba(224,190,124,0.24);
}
.equip-slots { display: flex; align-items: center; gap: 5px; overflow-x: auto; flex: 1; }
.equip-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px; border-radius: 8px;
  background: rgba(224,190,124,0.14); border: 1px solid rgba(224,190,124,0.45);
  font-size: 11px; color: var(--gold); white-space: nowrap;
}
.equip-empty {
  padding: 3px 7px; border-radius: 8px; border: 1px dashed rgba(255,255,255,0.2);
  font-size: 10px; color: #75868d; white-space: nowrap;
}
.counter-pill {
  padding: 3px 8px; border-radius: 8px; font-size: 11px; font-weight: 700;
  background: rgba(90,182,147,0.22); border: 1px solid rgba(90,182,147,0.65); color: #8ef0c9;
  white-space: nowrap;
}

/* Player Combat Controls */
.player-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 4px 2px;
}
.player-metrics { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ap-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; border-radius: 999px; font-size: 13px; font-weight: 700;
  background: rgba(224,190,124,0.22); border: 1.5px solid var(--gold); color: #ffe7b3;
}
.pile-pill {
  font-size: 11px; color: #c4d0d4; padding: 3px 7px; border-radius: 8px;
  background: rgba(16,25,30,0.82); border: 1px solid rgba(255,255,255,0.14);
}
.end-turn-btn {
  padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 700;
  background: linear-gradient(180deg, #b88844, #875d24); border: 1px solid #f2d394;
  color: #fff8eb; cursor: pointer; white-space: nowrap;
}
.end-turn-btn:disabled { opacity: 0.45; }

/* Hand Cards */
.hand-zone {
  display: flex; gap: 7px; overflow-x: auto; padding: 4px 2px 4px;
  min-height: 174px; align-items: stretch; scrollbar-width: none;
}
.hand-zone::-webkit-scrollbar { display: none; }
.card-item {
  width: 112px; min-width: 112px; border-radius: 12px; overflow: hidden;
  background: #152026; border: 1.5px solid rgba(224,190,124,0.45);
  display: flex; flex-direction: column; position: relative;
  box-shadow: 0 6px 16px rgba(0,0,0,0.5); cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease;
}
.card-item:active { transform: translateY(-6px) scale(0.98); }
.card-item.unplayable { opacity: 0.48; filter: grayscale(0.35); }
.card-item.type-attack { border-color: #d65f4d; }
.card-item.type-action { border-color: #5ca5c6; }
.card-item.type-equip { border-color: #e0be7c; }
.card-item.type-counter { border-color: #5ab693; }
.card-item.type-special { border-color: #ee8c45; }
.card-item.type-curse { border-color: #9b6bc9; background: #1e1627; }

.card-art-box { position: relative; width: 100%; height: 74px; overflow: hidden; }
.card-art-box img { width: 100%; height: 100%; object-fit: cover; }
.card-cost {
  position: absolute; top: 4px; left: 4px; width: 22px; height: 22px; border-radius: 999px;
  background: rgba(12,18,22,0.9); border: 1.5px solid var(--gold); color: #ffe7b3;
  font-size: 12px; font-weight: 800; line-height: 19px; text-align: center;
}
.card-stars {
  position: absolute; top: 4px; right: 4px; padding: 1px 5px; border-radius: 6px;
  background: rgba(12,18,22,0.85); color: #f6d379; font-size: 10px; letter-spacing: 0.5px;
}
.card-type-ribbon {
  position: absolute; bottom: 0; right: 0; padding: 1px 6px; font-size: 9px; font-weight: 700;
  border-top-left-radius: 6px; background: rgba(10,16,20,0.88); color: #dce5e8;
}
.card-body { padding: 5px 6px 6px; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.card-name { font-size: 12px; font-weight: 700; color: #f7ecd6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-desc { font-size: 10px; line-height: 1.32; color: #c8d3d7; }

/* Floating Combat Text & Toast */
.float-pop {
  position: fixed; left: 50%; top: 30%; transform: translate(-50%, 0);
  font-size: 22px; font-weight: 800; pointer-events: none; z-index: 40;
  text-shadow: 0 2px 8px rgba(0,0,0,0.9); animation: floatUp 0.85s ease forwards;
}
@keyframes floatUp {
  0% { opacity: 0; transform: translate(-50%, 10px) scale(0.85); }
  20% { opacity: 1; transform: translate(-50%, -6px) scale(1.08); }
  100% { opacity: 0; transform: translate(-50%, -44px) scale(0.95); }
}
#toast {
  position: fixed; left: 50%; top: calc(var(--safe-top) + 64px); transform: translateX(-50%);
  background: rgba(16,24,29,0.95); border: 1px solid var(--gold); color: #f7ecd6;
  padding: 7px 14px; border-radius: 999px; font-size: 12px; z-index: 60;
  opacity: 0; pointer-events: none; transition: opacity 0.22s ease; max-width: 88%; text-align: center;
}
#toast.show { opacity: 1; }

/* Modal Overlay */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 50; background: rgba(5, 9, 12, 0.82);
  backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center;
  padding: calc(var(--safe-top) + 12px) 14px calc(var(--safe-bottom) + 12px);
}
.modal-backdrop.open { display: flex; }
.modal-box {
  width: 100%; max-width: 390px; max-height: 86vh; overflow-y: auto;
  background: #121c22; border: 1.5px solid rgba(224,190,124,0.45); border-radius: 18px;
  padding: 16px; box-shadow: 0 18px 46px rgba(0,0,0,0.75);
  display: flex; flex-direction: column; gap: 12px;
}
.modal-title { font-size: 17px; font-weight: 700; color: var(--gold); text-align: center; margin: 0; }
.modal-sub { font-size: 12px; color: #c5d1d5; text-align: center; line-height: 1.5; margin: 0; }
.dialogue-art {
  width: 120px; height: 156px; border-radius: 12px; object-fit: cover; margin: 0 auto;
  border: 1.5px solid rgba(224,190,124,0.5); display: block;
}
.dialogue-text {
  background: rgba(10,16,20,0.75); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px; padding: 11px 12px; font-size: 13px; line-height: 1.6; color: #e8e0cf;
}
.choice-list { display: flex; flex-direction: column; gap: 8px; }
.choice-btn {
  text-align: left; padding: 10px 12px; border-radius: 12px;
  background: rgba(24,36,43,0.92); border: 1px solid rgba(224,190,124,0.35);
  color: var(--paper); cursor: pointer; display: flex; flex-direction: column; gap: 3px;
}
.choice-btn:active { transform: scale(0.98); }
.choice-head { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; }
.choice-class {
  font-size: 10px; padding: 1px 6px; border-radius: 5px;
  background: rgba(90,182,147,0.22); border: 1px solid rgba(90,182,147,0.5); color: #8ef0c9;
}
.choice-hint { font-size: 11px; color: var(--gold-soft); }
.choice-hint.unknown { color: #83949b; font-style: italic; }

.pick-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.pick-grid .card-item { width: 100%; min-width: 0; }
.list-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.shop-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px; border-radius: 10px; background: rgba(20,30,36,0.92);
  border: 1px solid rgba(255,255,255,0.12);
}
.shop-row img { width: 42px; height: 42px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
.shop-info { flex: 1; min-width: 0; }
.shop-info .n { font-size: 13px; font-weight: 700; color: #f6ebd5; }
.shop-info .d { font-size: 11px; color: #b9c7cb; line-height: 1.35; }
.deck-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
.deck-grid .card-item { width: 100%; min-width: 0; }
</style>
</head>
<body>
<div id="app">
  <div id="bg-layer" class="bg-layer"></div>
  <div class="bg-vignette"></div>
  <canvas id="rain-canvas"></canvas>

  <!-- Title Screen -->
  <section id="screen-title" class="screen active">
    <div class="title-header">
      <div class="title-badge">聊斋志异 · 竖屏构筑</div>
      <h1 class="title-main">青灯考途</h1>
      <div class="title-sub">第一章 · 暮雨兰若</div>
    </div>

    <div class="hero-card">
      <img id="title-hero-img" class="hero-portrait" alt="沈青崖" />
      <div class="hero-info">
        <h3>沈青崖</h3>
        <span class="hero-tag">儒生 · 器物浩然流</span>
        <p>赴京赶考误入兰若古刹。以文房四宝叠器物，以浩然正气守心神，在妖邪与人心间走出自己的考途。</p>
      </div>
    </div>

    <div class="title-actions">
      <button id="btn-continue" class="btn btn-primary" style="display:none;">继续上次考途</button>
      <button id="btn-new-run" class="btn btn-primary">执灯启程（新局）</button>
      <button id="btn-codex" class="btn btn-ghost">图鉴与旧梦记录</button>
    </div>
  </section>

  <!-- Explore Screen -->
  <section id="screen-explore" class="screen">
    <div class="hud">
      <div class="hud-row">
        <div class="hud-left">
          <img id="hud-avatar-e" class="hud-avatar" alt="沈青崖" />
          <div class="hud-stats">
            <div class="hud-name-row">
              <span>沈青崖</span>
              <span id="hud-lv-e" class="lv-pill">Lv.1</span>
            </div>
            <div class="hp-bar-wrap">
              <div id="hud-hp-fill-e" class="hp-bar-fill" style="width:100%"></div>
              <div id="hud-hp-txt-e" class="hp-bar-text">35/35</div>
            </div>
          </div>
        </div>
        <div class="hud-pills">
          <span id="hud-coin-e" class="stat-pill coin">💰 20</span>
          <span id="hud-ren-e" class="stat-pill ren">仁 0</span>
          <span id="hud-zhi-e" class="stat-pill zhi">执 0</span>
        </div>
      </div>
      <div class="hud-subrow">
        <div id="hud-blessings-e" class="blessings-strip"></div>
        <div class="hud-tools">
          <button id="btn-deck-e" class="icon-btn">牌库 10</button>
          <button id="btn-sound-e" class="icon-btn">🔊</button>
          <button id="btn-home-e" class="icon-btn">主界面</button>
        </div>
      </div>
    </div>

    <div class="explore-body">
      <div class="chapter-banner">
        <div style="flex:1;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span id="explore-loc" class="loc">暮雨山门</span>
            <span id="explore-prog" class="prog">剩余遭遇 12 / 12</span>
          </div>
          <div class="progress-track"><div id="explore-prog-fill" class="progress-fill" style="width:0%"></div></div>
        </div>
      </div>

      <div class="table-stage">
        <div id="table-hint" class="table-hint">择一遭遇前行；非战斗牌可点右上角 × 跳过，亦可留置桌面待用</div>
        <div id="encounter-row" class="encounter-row"></div>
      </div>

      <div class="explore-footer">
        <button id="btn-skill" class="skill-btn">
          <div>
            <div class="skill-title">📖 温故知新</div>
            <div id="skill-sub" class="skill-sub">战斗充能中 (0/3)</div>
          </div>
          <span id="skill-badge" class="lv-pill">3战</span>
        </button>
      </div>
    </div>
  </section>

  <!-- Combat Screen -->
  <section id="screen-combat" class="screen">
    <div class="hud">
      <div class="hud-row">
        <div class="hud-left">
          <img id="hud-avatar-c" class="hud-avatar" alt="沈青崖" />
          <div class="hud-stats">
            <div class="hud-name-row">
              <span>沈青崖</span>
              <span id="hud-lv-c" class="lv-pill">Lv.1</span>
            </div>
            <div class="hp-bar-wrap">
              <div id="hud-hp-fill-c" class="hp-bar-fill" style="width:100%"></div>
              <div id="hud-hp-txt-c" class="hp-bar-text">35/35</div>
            </div>
          </div>
        </div>
        <div class="hud-pills">
          <span id="hud-coin-c" class="stat-pill coin">💰 20</span>
          <span id="hud-ren-c" class="stat-pill ren">仁 0</span>
          <span id="hud-zhi-c" class="stat-pill zhi">执 0</span>
        </div>
      </div>
      <div class="hud-subrow">
        <div id="hud-blessings-c" class="blessings-strip"></div>
        <div class="hud-tools">
          <button id="btn-deck-c" class="icon-btn">牌库</button>
          <button id="btn-sound-c" class="icon-btn">🔊</button>
        </div>
      </div>
    </div>

    <div class="combat-body">
      <div class="enemy-zone">
        <div id="enemy-intent" class="enemy-intent">⚔️ 爪击 5</div>
        <div id="enemy-card-wrap" class="enemy-card-wrap">
          <img id="enemy-img" class="enemy-portrait" alt="敌方" />
          <div id="enemy-name" class="enemy-nameplate">讨封黄皮子</div>
        </div>
        <div class="enemy-bars">
          <div class="enemy-hp-track">
            <div id="enemy-hp-fill" class="enemy-hp-fill" style="width:100%"></div>
            <div id="enemy-hp-txt" class="enemy-hp-txt">24 / 24</div>
          </div>
          <span id="enemy-armor" class="armor-badge" style="display:none;">🛡️ 0</span>
        </div>
        <div id="enemy-quote" class="enemy-quote"></div>
      </div>

      <div class="mid-strip">
        <div id="equip-slots" class="equip-slots"></div>
        <span id="counter-pill" class="counter-pill" style="display:none;">🛡️ 反制就绪</span>
      </div>

      <div>
        <div class="player-bar">
          <div class="player-metrics">
            <span id="combat-ap" class="ap-badge">🏮 2/2</span>
            <span id="combat-armor" class="armor-badge">🛡️ 0</span>
            <span id="combat-piles" class="pile-pill">抽0 · 弃0</span>
          </div>
          <button id="btn-end-turn" class="end-turn-btn">结束回合</button>
        </div>
        <div id="hand-zone" class="hand-zone"></div>
      </div>
    </div>
  </section>

  <!-- Modal -->
  <div id="modal-backdrop" class="modal-backdrop">
    <div id="modal-box" class="modal-box"></div>
  </div>

  <div id="toast"></div>
</div>

<script>
(function() {
  const ASSETS = ${assetsJson};
  const DATA = ${dataJson};
  const INITIAL_SAVE = ${initialSaveJson};
  const LS_KEY = "qingdeng_kaotu_save_v1";

  const CARD_MAP = {};
  DATA.cards.forEach(c => { CARD_MAP[c.id] = c; });
  const BLESSING_MAP = {};
  DATA.blessings.forEach(b => { BLESSING_MAP[b.id] = b; });

  const TYPE_LABELS = {
    attack: "攻击", action: "行动", equip: "装备",
    counter: "反制", special: "符箓", curse: "诅咒"
  };

  let uidCounter = 1;
  function nextUid() { return "c_" + (uidCounter++) + "_" + Math.floor(Math.random() * 10000); }

  let store = {
    meta: {
      runsCompleted: 0,
      rememberedChoices: {},
      unlockedCards: {},
      unlockedEndings: []
    },
    run: null,
    soundOn: true
  };

  let combat = null;
  let audioCtx = null;

  // --- Audio (subtle Web Audio synth) ---
  function playSfx(kind) {
    if (!store.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      if (kind === "card") {
        osc.type = "triangle"; osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now); osc.stop(now + 0.08);
      } else if (kind === "hit") {
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.12);
        gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now); osc.stop(now + 0.14);
      } else if (kind === "shield") {
        osc.type = "sine"; osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.16);
      } else if (kind === "gong") {
        osc.type = "sine"; osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.45);
        gain.gain.setValueAtTime(0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.start(now); osc.stop(now + 0.48);
      }
    } catch (e) {}
  }

  // --- Save / Load ---
  function loadState() {
    let raw = null;
    try { raw = localStorage.getItem(LS_KEY); } catch (e) {}
    if (!raw && INITIAL_SAVE) raw = INITIAL_SAVE;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          store.meta = Object.assign(store.meta, parsed.meta || {});
          store.run = parsed.run || null;
          if (typeof parsed.soundOn === "boolean") store.soundOn = parsed.soundOn;
        }
      } catch (e) {}
    }
  }

  function persistState() {
    try {
      const raw = JSON.stringify(store);
      localStorage.setItem(LS_KEY, raw);
    } catch (e) {}
  }

  window.__EXPORT_SAVE__ = function() {
    try { return JSON.stringify(store); } catch (e) { return null; }
  };

  // --- UI Helpers ---
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function floatPop(text, color) {
    const el = document.createElement("div");
    el.className = "float-pop";
    el.textContent = text;
    el.style.color = color || "#f6ebd5";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 880);
  }

  function setBg(assetKey) {
    const url = ASSETS[assetKey] || ASSETS.bg_01_temple_gate;
    document.getElementById("bg-layer").style.backgroundImage = "url('" + url + "')";
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  }

  function openModal(html) {
    const box = document.getElementById("modal-box");
    box.innerHTML = html;
    document.getElementById("modal-backdrop").classList.add("open");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.remove("open");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function hasBlessing(id) {
    return !!(store.run && store.run.blessings.indexOf(id) >= 0);
  }

  function grantBlessing(id) {
    if (!store.run || hasBlessing(id)) return;
    store.run.blessings.push(id);
    const b = BLESSING_MAP[id];
    if (b) showToast("获得机缘「" + b.name + "」");
  }

  function checkAlignmentRewards() {
    if (!store.run) return;
    if (store.run.renxin >= 4 && !hasBlessing("canpo_liandeng")) {
      grantBlessing("canpo_liandeng");
      playSfx("gong");
    }
  }

  function formatCardDesc(cardDef, star, liveCombat) {
    const idx = Math.max(0, Math.min(2, (star || 1) - 1));
    let v = cardDef.values[idx];
    const s = cardDef.secondary ? cardDef.secondary[idx] : 0;
    let desc = cardDef.descTemplate;
    if (liveCombat) {
      const inkBonus = getEquipAtkBonus();
      if (cardDef.type === "attack" && cardDef.effectKey !== "atk_armor_slam" && cardDef.effectKey !== "atk_per_equip") {
        v = v + inkBonus;
      }
    }
    desc = desc.replace("{v}", String(v));
    desc = desc.replace("{s_ap}", s > 0 ? "，并 +" + s + " 行动力" : "");
    desc = desc.replace("{s_draw}", s > 0 ? "，并抽 " + s + " 张牌" : "");
    if (liveCombat && cardDef.effectKey === "atk_per_equip") {
      const tot = combat.equips.length * v + getEquipAtkBonus();
      desc += "（当前 " + tot + "）";
    } else if (liveCombat && cardDef.effectKey === "atk_armor_slam") {
      const tot = combat.armor * v + getEquipAtkBonus();
      desc += "（当前 " + tot + "）";
    }
    return desc;
  }

  function renderCardHtml(inst, opts) {
    const def = CARD_MAP[inst.id];
    const star = inst.star || 1;
    const idx = Math.max(0, Math.min(2, star - 1));
    const cost = def.cost[idx];
    const starsStr = def.maxStar > 1 ? "★".repeat(star) : (def.type === "curse" ? "厄" : "符");
    const desc = formatCardDesc(def, star, opts && opts.liveCombat);
    const unplayable = opts && opts.unplayable ? " unplayable" : "";
    const dataAttr = opts && opts.dataAttr ? opts.dataAttr : "";
    return (
      '<div class="card-item type-' + def.type + unplayable + '" ' + dataAttr + '>' +
        '<div class="card-art-box">' +
          '<img src="' + (ASSETS[def.art] || "") + '" alt="' + def.name + '" />' +
          '<div class="card-cost">' + cost + '</div>' +
          '<div class="card-stars">' + starsStr + '</div>' +
          '<div class="card-type-ribbon">' + (TYPE_LABELS[def.type] || "") + '</div>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-name">' + def.name + '</div>' +
          '<div class="card-desc">' + desc + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // --- New Run Setup ---
  function createChapter1Queue() {
    const act1 = shuffle([
      { kind: "combat", enemyId: "weasel", title: "讨封黄皮子", sub: "妖邪 · 24血", art: "char_weasel" },
      { kind: "node", nodeType: "incense", title: "破庙香案", sub: "升级一张卡牌", art: "node_incense" },
      { kind: "combat", enemyId: "paperman", title: "纸扎挑夫", sub: "妖邪 · 30血", art: "char_paperman" },
      { kind: "node", nodeType: "rest", title: "檐下休整", sub: "回复生命或提上限", art: "bg_01_temple_gate" }
    ]);
    const act2 = shuffle([
      { kind: "event", eventId: "evt_taoist_camp", title: "游方道士 · 玄尘子", sub: "奇遇 · 篝火对话", art: "char_taoist" },
      { kind: "node", nodeType: "peddler", title: "雨夜货郎", sub: "购买卡牌与机缘", art: "node_peddler" },
      { kind: "node", nodeType: "chest", title: "残破经箱", sub: "择一儒生秘卷", art: "card_scroll" },
      { kind: "combat", enemyId: "weasel_elder", title: "雨夜灰狐魅", sub: "妖邪 · 34血", art: "char_weasel" }
    ]);
    const act3 = shuffle([
      { kind: "event", eventId: "evt_fox_encounter", title: "檐下狐女 · 苏小青", sub: "奇遇 · 残灯孤影", art: "char_fox" },
      { kind: "node", nodeType: "well", title: "荒井照影", sub: "精简移除一张牌", art: "node_well" },
      { kind: "node", nodeType: "incense", title: "破庙香案", sub: "升级一张卡牌", art: "node_incense" },
      { kind: "combat", enemyId: "paperman", title: "阴雨纸傀", sub: "妖邪 · 30血", art: "char_paperman" }
    ]);
    return act1.concat(act2, act3);
  }

  function startNewRun() {
    const p = DATA.meta.protagonist;
    const deck = DATA.starterDeck.map(id => {
      store.meta.unlockedCards[id] = true;
      return { uid: nextUid(), id: id, star: 1 };
    });
    const queue = createChapter1Queue();
    const table = [queue.shift(), queue.shift(), queue.shift()];
    store.run = {
      active: true,
      level: 1,
      xp: 0,
      hp: p.initHp,
      maxHp: p.initHp,
      maxAp: p.initAp,
      drawCount: p.initDraw,
      maxHand: p.initMaxHand,
      equipSlots: p.initEquipSlots,
      coins: p.initCoins,
      renxin: 0,
      zhinian: 0,
      deck: deck,
      blessings: [],
      flags: {},
      skillCd: p.skillCooldown,
      pageQueue: queue,
      table: table,
      pagesCleared: 0,
      totalPages: DATA.meta.totalPages,
      bossSpawned: false,
      wellFreeUsed: false
    };
    persistState();
    playSfx("gong");
    enterExplore();
  }

  // --- HUD & Explore ---
  function updateHud(suffix) {
    const r = store.run;
    if (!r) return;
    document.getElementById("hud-avatar-" + suffix).src = ASSETS.char_scholar;
    document.getElementById("hud-lv-" + suffix).textContent = "Lv." + r.level;
    const pct = Math.max(0, Math.min(100, Math.round((r.hp / r.maxHp) * 100)));
    document.getElementById("hud-hp-fill-" + suffix).style.width = pct + "%";
    document.getElementById("hud-hp-txt-" + suffix).textContent = r.hp + "/" + r.maxHp;
    document.getElementById("hud-coin-" + suffix).textContent = "💰 " + r.coins;
    document.getElementById("hud-ren-" + suffix).textContent = "仁 " + r.renxin;
    document.getElementById("hud-zhi-" + suffix).textContent = "执 " + r.zhinian;
    document.getElementById("btn-sound-" + suffix).textContent = store.soundOn ? "🔊" : "🔇";
    if (suffix === "e") {
      document.getElementById("btn-deck-e").textContent = "牌库 " + r.deck.length;
    }
    const strip = document.getElementById("hud-blessings-" + suffix);
    if (r.blessings.length === 0) {
      strip.innerHTML = '<span style="font-size:10px;color:#788990;">尚无机缘</span>';
    } else {
      strip.innerHTML = r.blessings.map(id => {
        const b = BLESSING_MAP[id];
        return '<span class="blessing-chip" data-blessing="' + id + '">✦ ' + b.name + '</span>';
      }).join("");
      strip.querySelectorAll(".blessing-chip").forEach(el => {
        el.onclick = () => {
          const b = BLESSING_MAP[el.getAttribute("data-blessing")];
          if (b) showToast("【" + b.name + "】" + b.desc);
        };
      });
    }
  }

  function refillTable() {
    const r = store.run;
    for (let i = 0; i < 3; i++) {
      if (!r.table[i] && r.pageQueue.length > 0) {
        r.table[i] = r.pageQueue.shift();
      }
    }
    const remainingOnTable = r.table.filter(Boolean).length;
    if (remainingOnTable === 0 && r.pageQueue.length === 0) {
      r.bossSpawned = true;
    }
  }

  function enterExplore() {
    const r = store.run;
    if (!r || !r.active) { renderTitle(); return; }
    refillTable();
    if (r.bossSpawned) {
      setBg("bg_03_boss_shrine");
    } else if (r.pagesCleared >= 5) {
      setBg("bg_02_temple_hall");
    } else {
      setBg("bg_01_temple_gate");
    }
    switchScreen("screen-explore");
    renderExplore();
  }

  function renderExplore() {
    const r = store.run;
    updateHud("e");
    const locEl = document.getElementById("explore-loc");
    const progEl = document.getElementById("explore-prog");
    const fillEl = document.getElementById("explore-prog-fill");
    const hintEl = document.getElementById("table-hint");
    const rowEl = document.getElementById("encounter-row");

    const rem = Math.max(0, r.totalPages - r.pagesCleared);
    const pct = Math.min(100, Math.round((r.pagesCleared / r.totalPages) * 100));
    fillEl.style.width = pct + "%";

    if (r.bossSpawned) {
      locEl.textContent = "槐树荒祠 · 首领降临";
      progEl.textContent = "第一章决战";
      hintEl.textContent = "古刹深处梵音低沉，无相老僧正于槐树下静候施主。";
      rowEl.className = "encounter-row boss-mode";
      rowEl.innerHTML =
        '<div class="enc-card boss combat" id="btn-boss-card">' +
          '<img class="enc-art" src="' + ASSETS.char_monk_p1 + '" alt="无相老僧" />' +
          '<div class="enc-overlay">' +
            '<div class="enc-top"><span class="enc-tag combat">第一章首领</span></div>' +
            '<div class="enc-bottom">' +
              '<div class="enc-title">无相老僧</div>' +
              '<div class="enc-sub">点击迎战 · 76血（二阶段变身）</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.getElementById("btn-boss-card").onclick = () => startCombat("monk_boss", -1);
    } else {
      locEl.textContent = r.pagesCleared >= 5 ? "古刹大殿 · 深宵" : "暮雨山门 · 初入";
      progEl.textContent = "剩余遭遇 " + rem + " / " + r.totalPages;
      hintEl.textContent = "择一遭遇前行；非战斗牌可点右上角 × 跳过，亦可留置桌面待用";
      rowEl.className = "encounter-row";
      rowEl.innerHTML = r.table.map((enc, idx) => {
        if (!enc) return '<div class="enc-empty">空位</div>';
        const tagLabel = enc.kind === "combat" ? "妖邪" : (enc.kind === "event" ? "奇遇" : "机缘");
        const dismissHtml = enc.kind !== "combat"
          ? '<button class="enc-dismiss" data-dismiss="' + idx + '" title="跳过">×</button>'
          : "";
        return (
          '<div class="enc-card ' + enc.kind + '" data-slot="' + idx + '">' +
            '<img class="enc-art" src="' + (ASSETS[enc.art] || ASSETS.bg_01_temple_gate) + '" alt="' + enc.title + '" />' +
            '<div class="enc-overlay">' +
              '<div class="enc-top"><span class="enc-tag ' + enc.kind + '">' + tagLabel + '</span>' + dismissHtml + '</div>' +
              '<div class="enc-bottom">' +
                '<div class="enc-title">' + enc.title + '</div>' +
                '<div class="enc-sub">' + enc.sub + '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      rowEl.querySelectorAll(".enc-dismiss").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const slot = Number(btn.getAttribute("data-dismiss"));
          r.table[slot] = null;
          r.pagesCleared++;
          refillTable();
          persistState();
          playSfx("card");
          renderExplore();
        };
      });
      rowEl.querySelectorAll(".enc-card").forEach(card => {
        card.onclick = () => {
          const slot = Number(card.getAttribute("data-slot"));
          triggerEncounter(slot);
        };
      });
    }

    // Active skill button
    const skillBtn = document.getElementById("btn-skill");
    const skillSub = document.getElementById("skill-sub");
    const skillBadge = document.getElementById("skill-badge");
    if (r.skillCd <= 0) {
      skillBtn.disabled = false;
      skillBtn.classList.add("ready");
      skillSub.textContent = "已就绪：点击从 3 张随机儒生牌中择一加入牌库";
      skillBadge.textContent = "施展";
    } else {
      skillBtn.disabled = true;
      skillBtn.classList.remove("ready");
      skillSub.textContent = "再经历 " + r.skillCd + " 场战斗即可施展";
      skillBadge.textContent = "冷却 " + r.skillCd;
    }
  }

  function consumeSlot(slot) {
    const r = store.run;
    if (slot >= 0 && slot < 3 && r.table[slot]) {
      r.table[slot] = null;
      r.pagesCleared++;
      refillTable();
      persistState();
    }
  }

  function triggerEncounter(slot) {
    const r = store.run;
    const enc = r.table[slot];
    if (!enc) return;
    playSfx("card");
    if (enc.kind === "combat") {
      startCombat(enc.enemyId, slot);
    } else if (enc.kind === "event") {
      consumeSlot(slot);
      if (enc.eventId === "evt_fox_encounter" && r.flags.took_talisman) {
        showToast("苏小青察觉了你袖中的赤焰符，骤然发难！");
        startCombat("fox", -1);
      } else {
        openStoryEvent(enc.eventId);
      }
    } else if (enc.kind === "node") {
      consumeSlot(slot);
      if (enc.nodeType === "incense") openUpgradeNode();
      else if (enc.nodeType === "peddler") openShopNode();
      else if (enc.nodeType === "well") openWellNode();
      else if (enc.nodeType === "rest") openRestNode();
      else if (enc.nodeType === "chest") openChestNode();
    }
  }

  // --- Functional Nodes ---
  function randomUnlockableCards(count) {
    const pool = DATA.cards.filter(c => c.unlockable || c.starter);
    return shuffle(pool).slice(0, count);
  }

  function addCardToDeck(cardId, star) {
    store.run.deck.push({ uid: nextUid(), id: cardId, star: star || 1 });
    store.meta.unlockedCards[cardId] = true;
    persistState();
  }

  function openUpgradeNode() {
    const r = store.run;
    const upgradable = r.deck.filter(c => (c.star || 1) < CARD_MAP[c.id].maxStar);
    if (upgradable.length === 0) {
      showToast("牌库中暂无可升级的卡牌。");
      enterExplore();
      return;
    }
    const html =
      '<h3 class="modal-title">破庙香案 · 温书精进</h3>' +
      '<p class="modal-sub">择一张卡牌研读升星（1★→2★→3★）</p>' +
      '<div class="deck-grid">' +
        upgradable.map(inst => renderCardHtml(inst, { dataAttr: 'data-up-uid="' + inst.uid + '"' })).join("") +
      '</div>' +
      '<button class="btn btn-ghost" id="btn-cancel-node">暂不升级</button>';
    openModal(html);
    document.querySelectorAll("[data-up-uid]").forEach(el => {
      el.onclick = () => {
        const uid = el.getAttribute("data-up-uid");
        const target = r.deck.find(c => c.uid === uid);
        if (target) {
          target.star = (target.star || 1) + 1;
          playSfx("shield");
          showToast("「" + CARD_MAP[target.id].name + "」升至 " + target.star + "★");
          persistState();
        }
        closeModal();
        enterExplore();
      };
    });
    document.getElementById("btn-cancel-node").onclick = () => { closeModal(); enterExplore(); };
  }

  function openShopNode() {
    const r = store.run;
    const shopCards = randomUnlockableCards(4).map(c => ({ card: c, bought: false }));
    const shopBlessings = DATA.blessings
      .filter(b => b.source === "shop" && !hasBlessing(b.id))
      .slice(0, 2)
      .map(b => ({ blessing: b, bought: false }));

    function renderShop() {
      let rows = "";
      shopCards.forEach((item, i) => {
        const c = item.card;
        rows +=
          '<div class="shop-row">' +
            '<img src="' + ASSETS[c.art] + '" alt="' + c.name + '" />' +
            '<div class="shop-info"><div class="n">' + c.name + '（' + TYPE_LABELS[c.type] + '）</div>' +
            '<div class="d">' + formatCardDesc(c, 1, false) + '</div></div>' +
            '<button class="btn btn-sm ' + (item.bought ? "btn-ghost" : "btn-primary") + '" data-buy-card="' + i + '"' + (item.bought || r.coins < c.price ? " disabled" : "") + '>' +
              (item.bought ? "已购" : "💰 " + c.price) +
            '</button>' +
          '</div>';
      });
      shopBlessings.forEach((item, i) => {
        const b = item.blessing;
        rows +=
          '<div class="shop-row" style="border-color:rgba(224,190,124,0.45);">' +
            '<img src="' + ASSETS[b.art] + '" alt="' + b.name + '" />' +
            '<div class="shop-info"><div class="n">✦ 机缘 · ' + b.name + '</div>' +
            '<div class="d">' + b.desc + '</div></div>' +
            '<button class="btn btn-sm ' + (item.bought ? "btn-ghost" : "btn-primary") + '" data-buy-blessing="' + i + '"' + (item.bought || r.coins < b.price ? " disabled" : "") + '>' +
              (item.bought ? "已得" : "💰 " + b.price) +
            '</button>' +
          '</div>';
      });

      openModal(
        '<h3 class="modal-title">雨夜货郎</h3>' +
        '<p class="modal-sub">「书生赶路辛苦，挑些趁手文房器物防身罢？」 · 当前盘缠 💰 ' + r.coins + '</p>' +
        rows +
        '<button class="btn btn-ghost" id="btn-leave-shop">告辞离去</button>'
      );

      document.querySelectorAll("[data-buy-card]").forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute("data-buy-card"));
          const item = shopCards[idx];
          if (!item.bought && r.coins >= item.card.price) {
            r.coins -= item.card.price;
            item.bought = true;
            addCardToDeck(item.card.id, 1);
            playSfx("card");
            showToast("购得「" + item.card.name + "」");
            renderShop();
          }
        };
      });
      document.querySelectorAll("[data-buy-blessing]").forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute("data-buy-blessing"));
          const item = shopBlessings[idx];
          if (!item.bought && r.coins >= item.blessing.price) {
            r.coins -= item.blessing.price;
            item.bought = true;
            grantBlessing(item.blessing.id);
            persistState();
            playSfx("gong");
            renderShop();
          }
        };
      });
      document.getElementById("btn-leave-shop").onclick = () => { closeModal(); enterExplore(); };
    }
    renderShop();
  }

  function openWellNode() {
    const r = store.run;
    const fee = r.wellFreeUsed ? 10 : 0;
    const html =
      '<h3 class="modal-title">荒井照影 · 涤荡牌库</h3>' +
      '<p class="modal-sub">投入一张多余旧牌，令牌库运转更纯熟（' + (fee === 0 ? "首次免费" : "消耗 💰 " + fee) + '）</p>' +
      '<div class="deck-grid">' +
        r.deck.map(inst => renderCardHtml(inst, { dataAttr: 'data-del-uid="' + inst.uid + '"' })).join("") +
      '</div>' +
      '<button class="btn btn-ghost" id="btn-cancel-well">转身离开</button>';
    openModal(html);
    document.querySelectorAll("[data-del-uid]").forEach(el => {
      el.onclick = () => {
        if (r.deck.length <= 5) { showToast("牌库至少保留 5 张牌"); return; }
        if (r.coins < fee) { showToast("盘缠不足"); return; }
        const uid = el.getAttribute("data-del-uid");
        const idx = r.deck.findIndex(c => c.uid === uid);
        if (idx >= 0) {
          const removed = r.deck.splice(idx, 1)[0];
          r.coins -= fee;
          r.wellFreeUsed = true;
          persistState();
          playSfx("card");
          showToast("已精简移除「" + CARD_MAP[removed.id].name + "」");
        }
        closeModal();
        enterExplore();
      };
    });
    document.getElementById("btn-cancel-well").onclick = () => { closeModal(); enterExplore(); };
  }

  function openRestNode() {
    const r = store.run;
    const healAmt = Math.ceil(r.maxHp * 0.35);
    openModal(
      '<h3 class="modal-title">檐下休整</h3>' +
      '<img class="dialogue-art" src="' + ASSETS.bg_01_temple_gate + '" alt="檐下休整" />' +
      '<p class="modal-sub">冷雨敲瓦，你在廊下暂歇片刻，整理湿透的书箧。</p>' +
      '<div class="choice-list">' +
        '<button class="choice-btn" id="rest-heal"><div class="choice-head">烤火疗伤</div><div class="choice-hint">回复 ' + healAmt + ' 点生命</div></button>' +
        '<button class="choice-btn" id="rest-maxhp"><div class="choice-head">静心打坐</div><div class="choice-hint">最大生命 +4，并回复 4 点生命</div></button>' +
      '</div>'
    );
    document.getElementById("rest-heal").onclick = () => {
      r.hp = Math.min(r.maxHp, r.hp + healAmt);
      playSfx("shield");
      showToast("回复 " + healAmt + " 点生命");
      persistState(); closeModal(); enterExplore();
    };
    document.getElementById("rest-maxhp").onclick = () => {
      r.maxHp += 4; r.hp = Math.min(r.maxHp, r.hp + 4);
      playSfx("shield");
      showToast("生命上限 +4");
      persistState(); closeModal(); enterExplore();
    };
  }

  function openChestNode() {
    openCardPickModal("残破经箱 · 择一秘卷", "箱中藏着前代落第书生留下的手札，择一收入牌库：", true);
  }

  function openCardPickModal(title, subtitle, allowCoinsFallback, onDone) {
    const picks = randomUnlockableCards(3);
    const html =
      '<h3 class="modal-title">' + title + '</h3>' +
      '<p class="modal-sub">' + subtitle + '</p>' +
      '<div class="pick-grid">' +
        picks.map((c, i) => renderCardHtml({ id: c.id, star: 1 }, { dataAttr: 'data-pick-idx="' + i + '"' })).join("") +
      '</div>' +
      '<button class="btn btn-ghost" id="btn-skip-pick">' + (allowCoinsFallback ? "不取书卷，换取 💰 12 盘缠" : "跳过") + '</button>';
    openModal(html);
    document.querySelectorAll("[data-pick-idx]").forEach(el => {
      el.onclick = () => {
        const c = picks[Number(el.getAttribute("data-pick-idx"))];
        addCardToDeck(c.id, 1);
        playSfx("card");
        showToast("已将「" + c.name + "」加入牌库");
        closeModal();
        if (onDone) onDone(); else enterExplore();
      };
    });
    document.getElementById("btn-skip-pick").onclick = () => {
      if (allowCoinsFallback) {
        store.run.coins += 12;
        showToast("获得 💰 12 盘缠");
        persistState();
      }
      closeModal();
      if (onDone) onDone(); else enterExplore();
    };
  }

  // --- Story Dialogue Events ---
  function openStoryEvent(eventId) {
    const ev = DATA.events[eventId];
    if (!ev) { enterExplore(); return; }
    const html =
      '<h3 class="modal-title">' + ev.title + '</h3>' +
      '<img class="dialogue-art" src="' + (ASSETS[ev.art] || ASSETS.bg_02_temple_hall) + '" alt="' + ev.speaker + '" />' +
      '<div class="dialogue-text"><strong>' + ev.speaker + '：</strong>' + ev.body + '</div>' +
      '<div class="choice-list">' +
        ev.choices.map((ch, idx) => {
          const remembered = !!store.meta.rememberedChoices[ch.id];
          const classBadge = ch.classTag ? '<span class="choice-class">' + ch.classTag + '</span>' : "";
          const hintHtml = remembered
            ? '<div class="choice-hint">已探明：' + ch.hint + '</div>'
            : '<div class="choice-hint unknown">未知因果（选择后将铭记于旧梦）</div>';
          return '<button class="choice-btn" data-choice="' + idx + '"><div class="choice-head">' + classBadge + '<span>' + ch.text + '</span></div>' + hintHtml + '</button>';
        }).join("") +
      '</div>';
    openModal(html);

    document.querySelectorAll("[data-choice]").forEach(btn => {
      btn.onclick = () => {
        const ch = ev.choices[Number(btn.getAttribute("data-choice"))];
        applyDialogueChoice(ev, ch);
      };
    });
  }

  function applyDialogueChoice(ev, ch) {
    const r = store.run;
    store.meta.rememberedChoices[ch.id] = true;
    if (ch.renxin) r.renxin += ch.renxin;
    if (ch.zhinian) r.zhinian += ch.zhinian;
    if (ch.coins) r.coins += ch.coins;
    if (ch.heal) r.hp = Math.min(r.maxHp, r.hp + ch.heal);
    if (ch.addCard) addCardToDeck(ch.addCard, 1);
    if (ch.addBlessing) grantBlessing(ch.addBlessing);
    if (ch.flag) r.flags[ch.flag] = true;
    checkAlignmentRewards();
    persistState();

    openModal(
      '<h3 class="modal-title">' + ev.title + '</h3>' +
      '<img class="dialogue-art" src="' + (ASSETS[ev.art] || ASSETS.bg_02_temple_hall) + '" alt="' + ev.speaker + '" />' +
      '<div class="dialogue-text">' + ch.reply + '</div>' +
      '<p class="modal-sub" style="color:var(--gold);">' + ch.hint + '</p>' +
      '<button class="btn btn-primary" id="btn-choice-next">继续前行</button>'
    );
    document.getElementById("btn-choice-next").onclick = () => {
      closeModal();
      if (ch.triggerBattle) {
        startCombat(ch.triggerBattle, -1);
      } else if (ev.id === "evt_chapter1_ending") {
        finishChapter1();
      } else {
        enterExplore();
      }
    };
  }

  function finishChapter1() {
    const r = store.run;
    const endingTitle = r.renxin >= r.zhinian ? "清风明月 · 仁心破妄" : "寒锋问鼎 · 执念斩妖";
    if (store.meta.unlockedEndings.indexOf(endingTitle) < 0) {
      store.meta.unlockedEndings.push(endingTitle);
    }
    store.meta.runsCompleted++;
    r.active = false;
    persistState();
    playSfx("gong");

    openModal(
      '<h3 class="modal-title">第一章通关 · ' + endingTitle + '</h3>' +
      '<img class="dialogue-art" src="' + ASSETS.char_scholar + '" alt="沈青崖" />' +
      '<div class="dialogue-text">' +
        '沈青崖安然走出兰若古刹。最终等级 <strong>Lv.' + r.level + '</strong>，仁心 <strong>' + r.renxin + '</strong>，执念 <strong>' + r.zhinian + '</strong>，牌库共 <strong>' + r.deck.length + '</strong> 张，携机缘 <strong>' + r.blessings.length + '</strong> 件。<br><br>' +
        '远方薄雾中，第二章<strong>《荒野绣楼》</strong>的灯火已然亮起……' +
      '</div>' +
      '<button class="btn btn-primary" id="btn-back-title">返回主界面</button>'
    );
    document.getElementById("btn-back-title").onclick = () => { closeModal(); renderTitle(); };
  }

  // --- Combat Engine ---
  function getEquipAtkBonus() {
    if (!combat) return 0;
    let bonus = 0;
    combat.equips.forEach(eq => {
      const def = CARD_MAP[eq.id];
      if (def.effectKey === "equip_atk_buff") {
        bonus += def.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
      }
    });
    return bonus;
  }

  function startCombat(enemyId, sourceSlot) {
    const enemy = DATA.enemies[enemyId];
    if (!enemy) { enterExplore(); return; }
    const r = store.run;
    const drawPile = shuffle(r.deck.map(c => ({ uid: c.uid, id: c.id, star: c.star || 1, temp: false })));

    combat = {
      enemyId: enemyId,
      enemy: enemy,
      sourceSlot: sourceSlot,
      enemyHp: enemy.hp,
      enemyMaxHp: enemy.hp,
      enemyArmor: 0,
      enemyPhase: 1,
      intentIndex: 0,
      drawPile: drawPile,
      hand: [],
      discardPile: [],
      removedPile: [],
      equips: [],
      activeCounter: null,
      armor: 0,
      ap: r.maxAp,
      turn: 0,
      attacksPlayedThisTurn: 0,
      cardsPlayedThisTurn: 0,
      firstArmorUsedThisTurn: false,
      busy: false,
      quote: enemy.introLine
    };

    if (enemy.isBoss) setBg("bg_03_boss_shrine");
    switchScreen("screen-combat");

    if (hasBlessing("gudeng_zhaoying")) {
      dealDamageToEnemy(6, true, "孤灯照影");
    }
    startPlayerTurn();
  }

  function getCurrentIntent() {
    const list = (combat.enemyPhase === 2 && combat.enemy.phase2Intents)
      ? combat.enemy.phase2Intents
      : combat.enemy.intents;
    return list[combat.intentIndex % list.length];
  }

  function drawCards(n) {
    const r = store.run;
    const maxHand = r.maxHand + (hasBlessing("canpo_liandeng") ? 1 : 0);
    for (let i = 0; i < n; i++) {
      if (combat.hand.length >= maxHand) break;
      if (combat.drawPile.length === 0) {
        if (combat.discardPile.length === 0) break;
        combat.drawPile = shuffle(combat.discardPile);
        combat.discardPile = [];
      }
      combat.hand.push(combat.drawPile.pop());
    }
  }

  function gainPlayerArmor(amount) {
    let val = amount;
    if (!combat.firstArmorUsedThisTurn && hasBlessing("haoran_buqin")) {
      val = Math.ceil(val * 1.5);
      combat.firstArmorUsedThisTurn = true;
    }
    combat.armor += val;
    playSfx("shield");
    floatPop("🛡️ +" + val, "#9be1ff");
  }

  function triggerEquipTurnStart() {
    if (!combat || combat.equips.length === 0) return;
    combat.equips.forEach(eq => {
      const def = CARD_MAP[eq.id];
      const v = def.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
      if (def.effectKey === "equip_turn_dmg") {
        dealDamageToEnemy(v, false, def.name);
      } else if (def.effectKey === "equip_turn_armor") {
        gainPlayerArmor(v);
      } else if (def.effectKey === "equip_turn_per_equip") {
        dealDamageToEnemy(v * combat.equips.length, false, def.name);
      }
    });
  }

  function startPlayerTurn() {
    if (!combat) return;
    const r = store.run;
    combat.turn++;
    combat.armor = 0;
    combat.ap = r.maxAp + (hasBlessing("canpo_liandeng") ? 1 : 0);
    combat.attacksPlayedThisTurn = 0;
    combat.cardsPlayedThisTurn = 0;
    combat.firstArmorUsedThisTurn = false;
    combat.busy = false;

    const times = (combat.turn === 1 && hasBlessing("wenfang_sibao")) ? 2 : 1;
    for (let t = 0; t < times; t++) {
      triggerEquipTurnStart();
      if (checkEnemyDefeated()) return;
    }

    drawCards(r.drawCount);
    renderCombat();
  }

  function dealDamageToEnemy(amount, pierce, label) {
    if (!combat || amount <= 0) return;
    let rem = amount;
    if (!pierce && combat.enemyArmor > 0) {
      const blocked = Math.min(combat.enemyArmor, rem);
      combat.enemyArmor -= blocked;
      rem -= blocked;
    }
    combat.enemyHp = Math.max(0, combat.enemyHp - rem);
    playSfx("hit");
    const wrap = document.getElementById("enemy-card-wrap");
    wrap.classList.remove("hit");
    void wrap.offsetWidth;
    wrap.classList.add("hit");
    floatPop((pierce ? "🔥 " : "⚔️ ") + "-" + amount, pierce ? "#ffad66" : "#ff8573");

    // Boss Phase 2 check
    if (combat.enemy.isBoss && combat.enemyPhase === 1 && combat.enemyHp > 0 && combat.enemyHp <= Math.floor(combat.enemyMaxHp / 2)) {
      combat.enemyPhase = 2;
      combat.enemyArmor += 8;
      combat.intentIndex = 0;
      combat.quote = combat.enemy.phase2Line;
      playSfx("gong");
      showToast("无相老僧破体变身 · 枯槐诡僧！");
    }
  }

  function checkEnemyDefeated() {
    if (!combat || combat.enemyHp > 0) return false;
    combat.busy = true;
    const finished = combat;
    combat = null;
    if (finished.sourceSlot >= 0) consumeSlot(finished.sourceSlot);
    onCombatVictory(finished.enemy);
    return true;
  }

  function playHandCard(handIdx) {
    if (!combat || combat.busy) return;
    const inst = combat.hand[handIdx];
    if (!inst) return;
    const def = CARD_MAP[inst.id];
    const starIdx = Math.max(0, Math.min(2, (inst.star || 1) - 1));
    const cost = def.cost[starIdx];
    if (combat.ap < cost) {
      showToast("行动力不足");
      return;
    }

    combat.ap -= cost;
    combat.hand.splice(handIdx, 1);
    combat.cardsPlayedThisTurn++;
    playSfx("card");

    // Blessing: 狐仙残香
    if (combat.cardsPlayedThisTurn === 1 && hasBlessing("huxian_canxiang")) {
      store.run.hp = Math.min(store.run.maxHp, store.run.hp + 2);
      drawCards(1);
      floatPop("🌸 +2血 抽1", "#93f0ca");
    }

    const v = def.values[starIdx];
    const s = def.secondary ? def.secondary[starIdx] : 0;
    const inkBonus = getEquipAtkBonus();

    if (def.type === "equip") {
      if (combat.equips.length >= store.run.equipSlots) {
        const replaced = combat.equips.shift();
        combat.discardPile.push(replaced);
        showToast("装备槽已满，替换了「" + CARD_MAP[replaced.id].name + "」");
      }
      combat.equips.push(inst);
      renderCombat();
      return;
    }

    if (def.effectKey === "dmg") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(v + inkBonus, false);
    } else if (def.effectKey === "armor") {
      gainPlayerArmor(v);
    } else if (def.effectKey === "draw_ap") {
      drawCards(v);
      if (s > 0) combat.ap += s;
    } else if (def.effectKey === "armor_draw") {
      gainPlayerArmor(v);
      drawCards(s || 1);
    } else if (def.effectKey === "counter_negate") {
      combat.activeCounter = { val: v };
      playSfx("shield");
      showToast("反制已布下：将抵消敌方下次攻击并反击 " + v + " 点");
    } else if (def.effectKey === "atk_combo_draw") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(v + inkBonus, false);
      if (combat.attacksPlayedThisTurn >= 2) drawCards(1);
    } else if (def.effectKey === "atk_multi") {
      combat.attacksPlayedThisTurn++;
      const hits = s || 2;
      for (let h = 0; h < hits; h++) {
        dealDamageToEnemy(v + inkBonus, false);
        if (combat.enemyHp <= 0) break;
      }
    } else if (def.effectKey === "atk_per_equip") {
      combat.attacksPlayedThisTurn++;
      const dmg = combat.equips.length * v + inkBonus;
      dealDamageToEnemy(Math.max(1, dmg), false);
    } else if (def.effectKey === "atk_armor_slam") {
      combat.attacksPlayedThisTurn++;
      const dmg = combat.armor * v + inkBonus;
      dealDamageToEnemy(dmg, false);
    } else if (def.effectKey === "retrigger_equips") {
      for (let t = 0; t < v; t++) {
        triggerEquipTurnStart();
        if (combat.enemyHp <= 0) break;
      }
      if (s > 0) drawCards(s);
    } else if (def.effectKey === "armor_temp_equip") {
      gainPlayerArmor(v);
      const equipPool = DATA.cards.filter(c => c.type === "equip");
      const pick = equipPool[Math.floor(Math.random() * equipPool.length)];
      if (pick) {
        combat.hand.push({ uid: nextUid(), id: pick.id, star: 1, temp: true });
        showToast("临时生成「" + pick.name + "」");
      }
    } else if (def.effectKey === "double_armor") {
      if (combat.armor > 0) {
        gainPlayerArmor(combat.armor);
      } else {
        showToast("当前尚无浩然气可翻倍");
      }
    } else if (def.effectKey === "draw_cleanse") {
      drawCards(v);
      let cleansed = 0;
      for (let i = combat.hand.length - 1; i >= 0 && cleansed < 2; i--) {
        if (combat.hand[i].id === "wangnian") {
          combat.removedPile.push(combat.hand.splice(i, 1)[0]);
          cleansed++;
        }
      }
      if (cleansed > 0) showToast("净化了 " + cleansed + " 张「妄念」");
    } else if (def.effectKey === "pierce_dmg") {
      dealDamageToEnemy(v, true);
    } else if (def.effectKey === "curse_wangnian") {
      showToast("已祛除一张「妄念」");
    }

    if (def.removeOnPlay || inst.temp) {
      combat.removedPile.push(inst);
    } else {
      combat.discardPile.push(inst);
    }

    if (checkEnemyDefeated()) return;
    renderCombat();
  }

  function endPlayerTurn() {
    if (!combat || combat.busy) return;
    combat.busy = true;
    const r = store.run;

    // Check remaining 妄念 curses in hand
    let curseDmg = 0;
    combat.hand.forEach(c => {
      if (c.id === "wangnian") curseDmg += 3;
    });
    if (curseDmg > 0) {
      r.hp = Math.max(0, r.hp - curseDmg);
      floatPop("妄念噬心 -" + curseDmg, "#d79eff");
      if (r.hp <= 0) { onPlayerDefeated(); return; }
    }

    // Discard hand
    while (combat.hand.length > 0) {
      const c = combat.hand.pop();
      if (c.temp) combat.removedPile.push(c);
      else combat.discardPile.push(c);
    }

    renderCombat();

    setTimeout(() => {
      if (!combat) return;
      executeEnemyTurn();
    }, 360);
  }

  function executeEnemyTurn() {
    const r = store.run;
    const intent = getCurrentIntent();
    let firstHitUsed = false;

    const applyHit = (rawDmg) => {
      let dmg = rawDmg;
      if (combat.activeCounter) {
        const refVal = combat.activeCounter.val;
        combat.activeCounter = null;
        showToast("以礼相待！抵消攻击并反击 " + refVal + " 点");
        dealDamageToEnemy(refVal, false);
        return;
      }
      if (!firstHitUsed && hasBlessing("qingtong_ling")) {
        dmg = Math.floor(dmg / 2);
        firstHitUsed = true;
      }
      let rem = dmg;
      if (combat.armor > 0) {
        const blk = Math.min(combat.armor, rem);
        combat.armor -= blk;
        rem -= blk;
      }
      if (rem > 0) {
        r.hp = Math.max(0, r.hp - rem);
        playSfx("hit");
        floatPop("受到 -" + rem, "#ff6b57");
      } else {
        playSfx("shield");
        floatPop("浩然气格挡！", "#9ce0ff");
      }
      // 青铜镇纸 reflect
      let thorns = 0;
      combat.equips.forEach(eq => {
        const def = CARD_MAP[eq.id];
        if (def.effectKey === "equip_thorns") {
          thorns += def.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
        }
      });
      if (thorns > 0 && dmg > 0) {
        dealDamageToEnemy(thorns, true);
      }
    };

    if (intent.type === "attack") {
      applyHit(intent.value);
    } else if (intent.type === "multi_attack") {
      const hits = intent.hits || 2;
      for (let i = 0; i < hits; i++) {
        applyHit(intent.value);
        if (r.hp <= 0 || combat.enemyHp <= 0) break;
      }
    } else if (intent.type === "armor") {
      combat.enemyArmor += intent.value;
      playSfx("shield");
      floatPop("敌方护甲 +" + intent.value, "#a7ddf5");
    } else if (intent.type === "curse") {
      for (let i = 0; i < intent.value; i++) {
        combat.drawPile.push({ uid: nextUid(), id: "wangnian", star: 1, temp: true });
      }
      showToast("敌方置入了 " + intent.value + " 张「妄念」至抽牌堆顶！");
    } else if (intent.type === "heal") {
      combat.enemyHp = Math.min(combat.enemyMaxHp, combat.enemyHp + intent.value);
      floatPop("敌方回血 +" + intent.value, "#8ef0c9");
    }

    if (checkEnemyDefeated()) return;
    if (r.hp <= 0) { onPlayerDefeated(); return; }

    combat.intentIndex++;
    setTimeout(() => {
      if (combat) startPlayerTurn();
    }, 380);
  }

  function renderCombat() {
    if (!combat) return;
    updateHud("c");
    const e = combat.enemy;
    const isP2 = combat.enemyPhase === 2;
    document.getElementById("enemy-img").src = ASSETS[isP2 && e.artPhase2 ? e.artPhase2 : e.art];
    document.getElementById("enemy-name").textContent = isP2 && e.namePhase2 ? e.namePhase2 : e.name;
    document.getElementById("enemy-card-wrap").className = "enemy-card-wrap" + (e.isBoss ? " boss" : "");

    const hpPct = Math.max(0, Math.min(100, Math.round((combat.enemyHp / combat.enemyMaxHp) * 100)));
    document.getElementById("enemy-hp-fill").style.width = hpPct + "%";
    document.getElementById("enemy-hp-txt").textContent = combat.enemyHp + " / " + combat.enemyMaxHp;

    const eArmor = document.getElementById("enemy-armor");
    if (combat.enemyArmor > 0) {
      eArmor.style.display = "inline-block";
      eArmor.textContent = "🛡️ " + combat.enemyArmor;
    } else {
      eArmor.style.display = "none";
    }
    document.getElementById("enemy-quote").textContent = combat.quote || "";

    const intent = getCurrentIntent();
    const intentEl = document.getElementById("enemy-intent");
    const prefix = intent.type === "armor" ? "🛡️ " : (intent.type === "curse" ? "🌀 " : (intent.type === "heal" ? "💚 " : "⚔️ "));
    intentEl.textContent = "下回合：" + prefix + intent.label;
    intentEl.className = "enemy-intent" + (intent.type === "armor" ? " def" : (intent.type === "curse" ? " curse" : ""));

    // Equips
    const eqBox = document.getElementById("equip-slots");
    let eqHtml = "";
    for (let i = 0; i < store.run.equipSlots; i++) {
      if (combat.equips[i]) {
        const def = CARD_MAP[combat.equips[i].id];
        eqHtml += '<span class="equip-pill">🪶 ' + def.name + (combat.equips[i].star > 1 ? "★".repeat(combat.equips[i].star) : "") + '</span>';
      } else {
        eqHtml += '<span class="equip-empty">空器物槽</span>';
      }
    }
    eqBox.innerHTML = eqHtml;

    const cPill = document.getElementById("counter-pill");
    if (combat.activeCounter) {
      cPill.style.display = "inline-block";
      cPill.textContent = "🛡️ 反制 " + combat.activeCounter.val;
    } else {
      cPill.style.display = "none";
    }

    const maxAp = store.run.maxAp + (hasBlessing("canpo_liandeng") ? 1 : 0);
    document.getElementById("combat-ap").textContent = "🏮 " + combat.ap + "/" + maxAp;
    document.getElementById("combat-armor").textContent = "🛡️ " + combat.armor;
    document.getElementById("combat-piles").textContent = "抽" + combat.drawPile.length + " · 弃" + combat.discardPile.length;
    document.getElementById("btn-end-turn").disabled = combat.busy;

    const handEl = document.getElementById("hand-zone");
    handEl.innerHTML = combat.hand.map((inst, idx) => {
      const def = CARD_MAP[inst.id];
      const cost = def.cost[Math.max(0, Math.min(2, (inst.star || 1) - 1))];
      return renderCardHtml(inst, {
        liveCombat: true,
        unplayable: combat.ap < cost || combat.busy,
        dataAttr: 'data-hand-idx="' + idx + '"'
      });
    }).join("");

    handEl.querySelectorAll("[data-hand-idx]").forEach(el => {
      el.onclick = () => playHandCard(Number(el.getAttribute("data-hand-idx")));
    });
  }

  function onCombatVictory(enemy) {
    const r = store.run;
    r.coins += enemy.coins;
    r.xp += enemy.xp;
    if (r.skillCd > 0) r.skillCd--;
    playSfx("gong");

    const xpTable = DATA.meta.protagonist.xpTable;
    const nextNeed = xpTable[r.level] || 999;
    const leveledUp = r.xp >= nextNeed;
    if (leveledUp) {
      r.level++;
      r.hp = r.maxHp;
    }
    persistState();

    const afterLevel = () => {
      if (enemy.postBattleEventId) {
        openStoryEvent(enemy.postBattleEventId);
      } else {
        openCardPickModal(
          "战斗胜利 · 获 💰" + enemy.coins + " 经验+" + enemy.xp,
          enemy.defeatLine + " 从下列儒生牌中择一收入牌库：",
          false,
          () => enterExplore()
        );
      }
    };

    if (leveledUp) {
      openLevelUpModal(afterLevel);
    } else {
      afterLevel();
    }
  }

  function openLevelUpModal(onDone) {
    const r = store.run;
    const pool = DATA.levelUpChoices.filter(c => !(c.id === "equip_slot" && r.equipSlots >= 4));
    const picks = shuffle(pool).slice(0, 3);
    openModal(
      '<h3 class="modal-title">✨ 境界提升 · Lv.' + r.level + '</h3>' +
      '<p class="modal-sub">生命已完全回复！请择一项永久成长：</p>' +
      '<div class="choice-list">' +
        picks.map((p, i) =>
          '<button class="choice-btn" data-lv-pick="' + i + '">' +
            '<div class="choice-head">' + p.icon + ' ' + p.title + '</div>' +
            '<div class="choice-hint">' + p.desc + '</div>' +
          '</button>'
        ).join("") +
      '</div>'
    );
    document.querySelectorAll("[data-lv-pick]").forEach(btn => {
      btn.onclick = () => {
        const ch = picks[Number(btn.getAttribute("data-lv-pick"))];
        if (ch.id === "equip_slot") r.equipSlots = Math.min(4, r.equipSlots + 1);
        else if (ch.id === "max_ap") r.maxAp += 1;
        else if (ch.id === "draw_plus") r.drawCount += 1;
        else if (ch.id === "max_hp") { r.maxHp += 8; r.hp = r.maxHp; }
        persistState();
        playSfx("shield");
        showToast("已习得「" + ch.title + "」");
        closeModal();
        onDone();
      };
    });
  }

  function onPlayerDefeated() {
    combat = null;
    store.run.active = false;
    persistState();
    playSfx("gong");
    openModal(
      '<h3 class="modal-title">青灯熄灭 · 考途折戟</h3>' +
      '<img class="dialogue-art" src="' + ASSETS.bg_02_temple_hall + '" alt="兰若古刹" />' +
      '<div class="dialogue-text">冷雨漫过青石阶，手中的残灯终究没能撑到天明。但你在旧梦中探明的因果，仍会留待来世重逢。</div>' +
      '<button class="btn btn-primary" id="btn-retry-run">重燃青灯（再启一局）</button>' +
      '<button class="btn btn-ghost" id="btn-defeat-home">返回主界面</button>'
    );
    document.getElementById("btn-retry-run").onclick = () => { closeModal(); startNewRun(); };
    document.getElementById("btn-defeat-home").onclick = () => { closeModal(); renderTitle(); };
  }

  // --- Deck & Codex Modals ---
  function openDeckModal() {
    const r = store.run;
    if (!r) return;
    openModal(
      '<h3 class="modal-title">当前牌库（共 ' + r.deck.length + ' 张）</h3>' +
      '<p class="modal-sub">器物槽 ' + r.equipSlots + ' 格 · 每回合抽 ' + r.drawCount + ' 张 · 初始行动力 ' + r.maxAp + '</p>' +
      '<div class="deck-grid">' +
        r.deck.map(inst => renderCardHtml(inst, {})).join("") +
      '</div>' +
      '<button class="btn btn-ghost" id="btn-close-deck">关闭</button>'
    );
    document.getElementById("btn-close-deck").onclick = closeModal;
  }

  function openCodexModal() {
    const unlockedCount = Object.keys(store.meta.unlockedCards).length;
    const choiceCount = Object.keys(store.meta.rememberedChoices).length;
    const endings = store.meta.unlockedEndings.length > 0 ? store.meta.unlockedEndings.join("、") : "尚未达成";
    openModal(
      '<h3 class="modal-title">图鉴与旧梦记录</h3>' +
      '<div class="dialogue-text">' +
        '通关次数：<strong>' + store.meta.runsCompleted + '</strong><br>' +
        '已解锁卡牌：<strong>' + unlockedCount + ' / ' + DATA.cards.length + '</strong><br>' +
        '已探明对话因果：<strong>' + choiceCount + ' 项</strong><br>' +
        '已达成结局：<strong>' + endings + '</strong>' +
      '</div>' +
      '<button class="btn btn-ghost" id="btn-close-codex">关闭</button>'
    );
    document.getElementById("btn-close-codex").onclick = closeModal;
  }

  // --- Title Screen ---
  function renderTitle() {
    setBg("bg_01_temple_gate");
    document.getElementById("title-hero-img").src = ASSETS.char_scholar;
    const contBtn = document.getElementById("btn-continue");
    contBtn.style.display = (store.run && store.run.active) ? "block" : "none";
    switchScreen("screen-title");
  }

  // --- Subtle Rain & Ember Canvas ---
  function initRainCanvas() {
    const canvas = document.getElementById("rain-canvas");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const drops = [];
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();
    for (let i = 0; i < 42; i++) {
      drops.push({ x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 14, v: 4 + Math.random() * 5 });
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(186, 208, 218, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2, d.y + d.l);
        d.y += d.v;
        d.x -= 0.7;
        if (d.y > h) { d.y = -d.l; d.x = Math.random() * (w + 40); }
      }
      ctx.stroke();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // --- Wire Events ---
  document.getElementById("btn-continue").onclick = () => enterExplore();
  document.getElementById("btn-new-run").onclick = () => startNewRun();
  document.getElementById("btn-codex").onclick = () => openCodexModal();
  document.getElementById("btn-deck-e").onclick = () => openDeckModal();
  document.getElementById("btn-deck-c").onclick = () => openDeckModal();
  document.getElementById("btn-home-e").onclick = () => { persistState(); renderTitle(); };
  document.getElementById("btn-end-turn").onclick = () => endPlayerTurn();
  document.getElementById("btn-skill").onclick = () => {
    const r = store.run;
    if (!r || r.skillCd > 0) return;
    r.skillCd = DATA.meta.protagonist.skillCooldown;
    persistState();
    openCardPickModal("温故知新", "你翻阅随身书卷，顿悟新法，择一加入牌库：", false, () => enterExplore());
  };
  ["e", "c"].forEach(s => {
    document.getElementById("btn-sound-" + s).onclick = () => {
      store.soundOn = !store.soundOn;
      persistState();
      updateHud(s);
    };
  });

  loadState();
  initRainCanvas();
  renderTitle();
})();
</script>
</body>
</html>`
}
