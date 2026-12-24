import { EMU_JS_SOURCE, EMU_WASM_BASE64 } from "./emu-core"
import { BATTERY_BYTES, DEFAULT_PREFS, type EmulatorPrefs } from "./storage-bridge"

export function buildEmulatorHtml(initialPrefs: EmulatorPrefs): string {
  const safePrefsJson = JSON.stringify(initialPrefs).replace(/</g, "\\u003c")

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<title>Delta GBA</title>
<style>
  :root {
    --deck-bg: linear-gradient(180deg, #8624F5 0%, #6A11D8 52%, #5206B2 100%);
    --deck-rim: rgba(255, 255, 255, 0.22);
    --shoulder-bg: linear-gradient(180deg, #E4DFF2 0%, #C6BEDF 100%);
    --shoulder-pressed: linear-gradient(180deg, #BDB4D8 0%, #A398C6 100%);
    --shoulder-text: #7A7296;
    --well-bg: rgba(31, 4, 68, 0.52);
    --btn-bg: radial-gradient(circle at 35% 28%, #FFFFFF 0%, #E7E7EE 62%, #CFCFD9 100%);
    --btn-pressed: radial-gradient(circle at 50% 50%, #D5D5DF 0%, #BDBDCA 100%);
    --btn-text: #9494A3;
    --dpad-bg: linear-gradient(180deg, #F2F2F6 0%, #DCDCE4 100%);
    --dpad-tri: #C2C2CC;
    --label-color: #16052B;
    --accent: #8B2CF5;
  }

  body[data-skin="silver"] {
    --deck-bg: linear-gradient(180deg, #D8DCE3 0%, #B9C0CC 55%, #9DA6B5 100%);
    --deck-rim: rgba(255, 255, 255, 0.65);
    --shoulder-bg: linear-gradient(180deg, #8E96A4 0%, #6E7685 100%);
    --shoulder-pressed: linear-gradient(180deg, #636B78 0%, #4E5562 100%);
    --shoulder-text: #E9EDF2;
    --well-bg: rgba(35, 40, 50, 0.42);
    --btn-bg: radial-gradient(circle at 35% 28%, #4C525E 0%, #343943 65%, #232730 100%);
    --btn-pressed: radial-gradient(circle at 50% 50%, #262A33 0%, #1A1D24 100%);
    --btn-text: #C8CFD9;
    --dpad-bg: linear-gradient(180deg, #434954 0%, #2B303A 100%);
    --dpad-tri: #6E7685;
    --label-color: #2B303A;
    --accent: #5C677D;
  }

  body[data-skin="midnight"] {
    --deck-bg: linear-gradient(180deg, #1E1E28 0%, #13131B 58%, #0B0B10 100%);
    --deck-rim: rgba(155, 110, 255, 0.25);
    --shoulder-bg: linear-gradient(180deg, #353548 0%, #232332 100%);
    --shoulder-pressed: linear-gradient(180deg, #252536 0%, #191926 100%);
    --shoulder-text: #A59AC4;
    --well-bg: rgba(0, 0, 0, 0.68);
    --btn-bg: radial-gradient(circle at 35% 28%, #3B3B4E 0%, #262635 65%, #1A1A26 100%);
    --btn-pressed: radial-gradient(circle at 50% 50%, #20202E 0%, #14141E 100%);
    --btn-text: #C4B8E8;
    --dpad-bg: linear-gradient(180deg, #363648 0%, #232332 100%);
    --dpad-tri: #6A6388;
    --label-color: #9A92B5;
    --accent: #9B6EFF;
  }

  body[data-skin="atomic"] {
    --deck-bg: linear-gradient(180deg, rgba(108, 62, 198, 0.94) 0%, rgba(74, 34, 158, 0.96) 55%, rgba(48, 18, 116, 0.98) 100%);
    --deck-rim: rgba(210, 185, 255, 0.35);
    --shoulder-bg: linear-gradient(180deg, #C7B4F2 0%, #9E83DB 100%);
    --shoulder-pressed: linear-gradient(180deg, #967AD4 0%, #7C60BC 100%);
    --shoulder-text: #472B82;
    --well-bg: rgba(20, 6, 52, 0.56);
    --btn-bg: radial-gradient(circle at 35% 28%, #E6DCFA 0%, #C6B2EE 62%, #A68BD8 100%);
    --btn-pressed: radial-gradient(circle at 50% 50%, #B49CE0 0%, #9174C7 100%);
    --btn-text: #4F328B;
    --dpad-bg: linear-gradient(180deg, #DFD3F6 0%, #BA9FE6 100%);
    --dpad-tri: #7C5DB8;
    --label-color: #EAE0FF;
    --accent: #A57BFF;
  }

  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }

  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #000000;
    color: #FFFFFF;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif;
  }

  #console {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: #000000;
  }

  /* ===== Top Screen Area ===== */
  #screen-stage {
    position: relative;
    flex: 1 1 56%;
    min-height: 0;
    background: #000000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: env(safe-area-inset-top, 0px);
    overflow: hidden;
    container-type: size;
  }

  #screen-frame {
    position: relative;
    width: min(100cqw, 150cqh);
    aspect-ratio: 3 / 2;
    background: #000000;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  #gba-canvas {
    width: 100%;
    height: 100%;
    display: block;
    background: #000000;
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
  }

  #screen-placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: radial-gradient(circle at 50% 45%, #1A0B2E 0%, #05020A 75%);
    cursor: pointer;
  }

  #screen-placeholder.hidden {
    display: none;
  }

  .placeholder-logo {
    width: 54px;
    height: 54px;
    opacity: 0.9;
  }

  .placeholder-title {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.88);
  }

  .placeholder-sub {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.52);
  }

  #hud-badges {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + 6px);
    right: 10px;
    display: flex;
    gap: 6px;
    pointer-events: none;
    z-index: 5;
  }

  .hud-pill {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 3px 8px;
    border-radius: 999px;
    background: rgba(20, 12, 34, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #E7DBFF;
    display: none;
  }

  .hud-pill.visible {
    display: inline-block;
  }

  .hud-pill.ff {
    background: rgba(139, 44, 245, 0.85);
    color: #FFFFFF;
  }

  /* ===== Bottom Delta Controller Deck ===== */
  #controller-deck {
    position: relative;
    flex: 0 0 44%;
    min-height: 292px;
    max-height: 410px;
    background: var(--deck-bg);
    box-shadow: inset 0 1px 0 var(--deck-rim);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-bottom: max(env(safe-area-inset-bottom, 0px), 12px);
    overflow: hidden;
    touch-action: none;
  }

  /* Shoulder Bar with Center DELTA Cutout */
  #shoulder-bar {
    position: relative;
    height: 38px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .shoulder-notch {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 34%;
    height: 24px;
    background: #221035;
    border-radius: 0 0 9px 9px;
    box-shadow: inset 0 3px 6px #10071c;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 2;
  }

  .delta-wordmark {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: #F4F2F9;
    margin-top: -3px;
    padding-left: 0.22em;
  }

  .btn-shoulder {
    width: 34%;
    height: 36px;
    background: var(--shoulder-bg);
    color: var(--shoulder-text);
    font-size: 18px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow:
      0 3px 6px rgba(10, 2, 24, 0.45),
      inset 0 2px 1px rgba(255, 255, 255, 0.55),
      inset 0 -2px 2px rgba(40, 25, 70, 0.22);
    transition: transform 0.04s ease, filter 0.04s ease;
    position: relative;
    z-index: 3;
  }

  .btn-shoulder.left {
    border-radius: 0 0 24px 0;
  }

  .btn-shoulder.right {
    border-radius: 0 0 0 24px;
  }

  .btn-shoulder.pressed {
    background: var(--shoulder-pressed);
    transform: translateY(1px);
    box-shadow: 0 1px 2px rgba(10, 2, 24, 0.5), inset 0 2px 4px rgba(0, 0, 0, 0.28);
  }

  /* Main Controls Area (D-Pad + B/A) */
  #main-controls {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 18px 4px 18px;
  }

  /* D-Pad */
  #dpad-zone {
    position: relative;
    width: 158px;
    height: 158px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .dpad-well {
    position: relative;
    width: 146px;
    height: 146px;
  }

  .dpad-well::before,
  .dpad-well::after {
    content: "";
    position: absolute;
    background: var(--well-bg);
    border-radius: 13px;
    box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.55);
  }

  .dpad-well::before {
    left: 44px;
    top: 0;
    width: 58px;
    height: 146px;
  }

  .dpad-well::after {
    top: 44px;
    left: 0;
    width: 146px;
    height: 58px;
  }

  .dpad-cross {
    position: absolute;
    inset: 6px;
    pointer-events: none;
  }

  .dpad-arm-v,
  .dpad-arm-h {
    position: absolute;
    background: var(--dpad-bg);
    border-radius: 9px;
    box-shadow:
      0 4px 8px rgba(14, 3, 34, 0.45),
      inset 0 2px 1px rgba(255, 255, 255, 0.85),
      inset 0 -2px 2px rgba(0, 0, 0, 0.14);
  }

  .dpad-arm-v {
    left: 43px;
    top: 0;
    width: 48px;
    height: 134px;
  }

  .dpad-arm-h {
    top: 43px;
    left: 0;
    width: 134px;
    height: 48px;
  }

  /* Cover inner shadow seam */
  .dpad-center-patch {
    position: absolute;
    left: 44px;
    top: 44px;
    width: 46px;
    height: 46px;
    background: var(--dpad-bg);
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dpad-dimple {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: radial-gradient(circle at 60% 60%, rgba(255,255,255,0.45) 0%, rgba(160,160,175,0.28) 70%, rgba(110,110,128,0.38) 100%);
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.14);
  }

  .dpad-arrow {
    position: absolute;
    width: 0;
    height: 0;
    z-index: 3;
    transition: opacity 0.05s ease, transform 0.05s ease;
  }

  .dpad-arrow.up {
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-bottom: 16px solid var(--dpad-tri);
  }

  .dpad-arrow.down {
    bottom: 10px;
    left: 50%;
    transform: translateX(-50%);
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 16px solid var(--dpad-tri);
  }

  .dpad-arrow.left {
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    border-top: 10px solid transparent;
    border-bottom: 10px solid transparent;
    border-right: 16px solid var(--dpad-tri);
  }

  .dpad-arrow.right {
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    border-top: 10px solid transparent;
    border-bottom: 10px solid transparent;
    border-left: 16px solid var(--dpad-tri);
  }

  .dpad-arrow.active {
    filter: brightness(0.65);
    transform: translateX(-50%) scale(0.92);
  }
  .dpad-arrow.left.active,
  .dpad-arrow.right.active {
    transform: translateY(-50%) scale(0.92);
  }

  /* A / B Cluster */
  #ab-zone {
    position: relative;
    width: 164px;
    height: 152px;
    flex-shrink: 0;
  }

  .btn-round-well {
    position: absolute;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: var(--well-bg);
    box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.58);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .btn-round-well.btn-b-pos {
    left: 4px;
    bottom: 10px;
  }

  .btn-round-well.btn-a-pos {
    right: 2px;
    top: 10px;
  }

  .btn-round {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--btn-bg);
    color: var(--btn-text);
    font-size: 27px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow:
      0 5px 10px rgba(10, 2, 26, 0.5),
      inset 0 2px 2px rgba(255, 255, 255, 0.9),
      inset 0 -3px 4px rgba(0, 0, 0, 0.16);
    transition: transform 0.04s ease;
  }

  .btn-round-well.pressed .btn-round {
    background: var(--btn-pressed);
    transform: scale(0.94) translateY(1px);
    box-shadow: 0 2px 4px rgba(10, 2, 26, 0.55), inset 0 2px 5px rgba(0, 0, 0, 0.28);
  }

  /* Bottom Utility Row (MENU, SELECT, START, Watermark) */
  #bottom-controls {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 0 22px 4px 22px;
    flex-shrink: 0;
  }

  .small-btn-group {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    min-width: 44px;
    min-height: 44px;
    justify-content: center;
  }

  .center-pills {
    display: flex;
    align-items: center;
    gap: 34px;
  }

  .btn-dot-well {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: rgba(18, 4, 38, 0.72);
    box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
  }

  .btn-dot {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--btn-bg);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.9);
    transition: transform 0.04s ease;
  }

  .btn-dot.menu-green {
    background: radial-gradient(circle at 35% 28%, #85FF66 0%, #24D935 55%, #0D8C1C 100%);
    box-shadow: 0 0 8px rgba(56, 232, 72, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.75);
  }

  .small-btn-group.pressed .btn-dot {
    transform: scale(0.88);
    filter: brightness(0.84);
  }

  .small-label {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--label-color);
  }

  .speaker-grille {
    width: 44px;
    height: 18px;
    align-self: center;
    border-radius: 5px;
    background: repeating-linear-gradient(90deg, var(--well-bg) 0 3px, transparent 3px 7px);
    margin-bottom: 6px;
  }

  /* ===== Landscape Layout ===== */
  @media (orientation: portrait) and (max-width: 380px) {
    #main-controls { padding-inline: 0; }
    #dpad-zone, #ab-zone { transform: scale(0.88); }
    #ab-zone { margin-left: -12px; }
  }

  @media (orientation: landscape) {
    #console {
      flex-direction: row;
    }

    #screen-stage {
      flex: 1;
      height: 100%;
      padding: max(6px, env(safe-area-inset-top)) 0 max(6px, env(safe-area-inset-bottom));
    }

    #screen-frame {
      width: min(calc(100cqw - 320px), 150cqh);
    }

    #hud-badges {
      right: auto;
      left: 50%;
      transform: translateX(-50%);
    }

    #controller-deck {
      position: fixed;
      inset: 0;
      min-height: 0;
      max-height: none;
      background: transparent;
      box-shadow: none;
      pointer-events: none;
      padding: 0;
    }

    #shoulder-bar {
      position: fixed;
      top: max(env(safe-area-inset-top, 0px), 10px);
      left: max(env(safe-area-inset-left, 0px), 12px);
      right: max(env(safe-area-inset-right, 0px), 12px);
      height: 36px;
      pointer-events: none;
    }

    .shoulder-notch {
      display: none;
    }

    .btn-shoulder {
      width: 92px;
      height: 34px;
      border-radius: 14px !important;
      opacity: 0.78;
      pointer-events: auto;
    }

    #main-controls {
      position: fixed;
      left: max(env(safe-area-inset-left, 0px), 10px);
      right: max(env(safe-area-inset-right, 0px), 10px);
      top: 50%;
      transform: translateY(-48%);
      padding: 0;
      pointer-events: none;
    }

    #dpad-zone, #ab-zone {
      pointer-events: auto;
      opacity: 0.82;
      transform: scale(0.88);
    }

    #bottom-controls {
      position: fixed;
      left: max(env(safe-area-inset-left, 0px), 18px);
      right: max(env(safe-area-inset-right, 0px), 18px);
      bottom: max(env(safe-area-inset-bottom, 0px), 8px);
      padding: 0;
      pointer-events: none;
    }

    .small-btn-group {
      pointer-events: auto;
    }

    .small-label {
      color: rgba(255, 255, 255, 0.72);
    }

    .speaker-grille {
      visibility: hidden;
    }
  }

  /* ===== Overlays & Sheets (Library + Menu) ===== */
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(8, 4, 18, 0.84);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    z-index: 40;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 14px;
    padding-bottom: max(env(safe-area-inset-bottom, 0px), 16px);
  }

  .overlay.hidden {
    display: none;
  }

  .sheet {
    width: 100%;
    max-width: 440px;
    max-height: 86vh;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    background: #171324;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 22px;
    padding: 18px;
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65);
    touch-action: pan-y;
  }

  .sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  .sheet-title {
    font-size: 18px;
    font-weight: 700;
    color: #FFFFFF;
    margin: 0;
  }

  .sheet-sub {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.56);
    margin-top: 2px;
  }

  .icon-close {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.12);
    color: #FFFFFF;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
  }

  .primary-btn {
    width: 100%;
    padding: 13px 16px;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, #8B2CF5 0%, #6A11D8 100%);
    color: #FFFFFF;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 6px 18px rgba(123, 44, 191, 0.4);
  }

  .primary-btn:active {
    filter: brightness(0.9);
  }

  .secondary-btn {
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.07);
    color: #F3EEFF;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    text-align: center;
  }

  .secondary-btn:active {
    background: rgba(255, 255, 255, 0.14);
  }

  .secondary-btn.active {
    background: rgba(139, 44, 245, 0.35);
    border-color: #A56BFF;
    color: #FFFFFF;
  }

  .secondary-btn.danger {
    color: #FF8A8A;
    border-color: rgba(255, 110, 110, 0.28);
  }

  .rom-list {
    margin-top: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .rom-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 13px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .rom-main {
    flex: 1;
    min-width: 0;
    cursor: pointer;
  }

  .rom-name {
    font-size: 14px;
    font-weight: 600;
    color: #FFFFFF;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .rom-meta {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.52);
    margin-top: 3px;
  }

  .rom-del {
    padding: 6px 10px;
    border-radius: 9px;
    border: none;
    background: rgba(255, 90, 90, 0.14);
    color: #FF8A8A;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
  }

  .empty-state {
    padding: 24px 12px;
    text-align: center;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.56);
    line-height: 1.6;
  }

  .menu-section {
    margin-top: 14px;
  }

  .menu-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: rgba(255, 255, 255, 0.48);
    margin-bottom: 8px;
    text-transform: uppercase;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
  }

  .grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .cheat-box {
    width: 100%;
    min-height: 68px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(0, 0, 0, 0.35);
    color: #F4F0FF;
    padding: 10px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    resize: none;
    user-select: text;
    -webkit-user-select: text;
    touch-action: auto;
  }

  /* Loading & Toast */
  #loading-bar {
    position: fixed;
    inset: 0;
    background: rgba(6, 3, 14, 0.88);
    z-index: 60;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  #loading-bar.hidden {
    display: none;
  }

  .progress-track {
    width: 220px;
    height: 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    overflow: hidden;
  }

  .progress-fill {
    width: 0%;
    height: 100%;
    background: linear-gradient(90deg, #9B51E0, #C084FC);
    transition: width 0.12s linear;
  }

  #toast {
    position: fixed;
    top: calc(env(safe-area-inset-top, 0px) + 14px);
    left: 50%;
    transform: translateX(-50%) translateY(-16px);
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(24, 16, 40, 0.92);
    border: 1px solid rgba(168, 120, 255, 0.36);
    color: #F6F0FF;
    font-size: 13px;
    font-weight: 600;
    opacity: 0;
    pointer-events: none;
    z-index: 80;
    transition: opacity 0.2s ease, transform 0.2s ease;
    white-space: nowrap;
  }

  #toast.show {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
</style>
</head>
<body data-skin="${initialPrefs.skin}">
  <div id="console">
    <!-- Top Screen Stage -->
    <div id="screen-stage">
      <div id="hud-badges">
        <span id="badge-ff" class="hud-pill ff">2x</span>
        <span id="badge-fps" class="hud-pill">60 FPS</span>
      </div>
      <div id="screen-frame">
        <canvas id="gba-canvas" width="240" height="160"></canvas>
        <div id="screen-placeholder">
          <svg class="placeholder-logo" viewBox="0 0 64 64" fill="none">
            <path d="M32 7L57 53H7L32 7Z" stroke="#9B51E0" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M32 23L44 46H20L32 23Z" fill="#9B51E0" fill-opacity="0.35"/>
          </svg>
          <div class="placeholder-title">DELTA GBA</div>
          <div class="placeholder-sub">点击导入或选择 .gba 游戏</div>
        </div>
      </div>
    </div>

    <!-- Bottom Delta Controller Deck -->
    <div id="controller-deck">
      <div id="shoulder-bar">
        <div class="btn-shoulder left" data-btn="l">L</div>
        <div class="shoulder-notch"><span class="delta-wordmark">DELTA</span></div>
        <div class="btn-shoulder right" data-btn="r">R</div>
      </div>

      <div id="main-controls">
        <div id="dpad-zone">
          <div class="dpad-well">
            <div class="dpad-cross">
              <div class="dpad-arm-v"></div>
              <div class="dpad-arm-h"></div>
              <div class="dpad-center-patch"><div class="dpad-dimple"></div></div>
              <div class="dpad-arrow up" id="arr-up"></div>
              <div class="dpad-arrow down" id="arr-down"></div>
              <div class="dpad-arrow left" id="arr-left"></div>
              <div class="dpad-arrow right" id="arr-right"></div>
            </div>
          </div>
        </div>

        <div id="ab-zone">
          <div class="btn-round-well btn-b-pos" data-btn="b">
            <div class="btn-round">B</div>
          </div>
          <div class="btn-round-well btn-a-pos" data-btn="a">
            <div class="btn-round">A</div>
          </div>
        </div>
      </div>

      <div id="bottom-controls">
        <div class="small-btn-group" id="btn-menu">
          <div class="btn-dot-well">
            <div class="btn-dot menu-green"></div>
          </div>
          <span class="small-label">MENU</span>
        </div>

        <div class="center-pills">
          <div class="small-btn-group" data-btn="select">
            <div class="btn-dot-well">
              <div class="btn-dot"></div>
            </div>
            <span class="small-label">SELECT</span>
          </div>
          <div class="small-btn-group" data-btn="start">
            <div class="btn-dot-well">
              <div class="btn-dot"></div>
            </div>
            <span class="small-label">START</span>
          </div>
        </div>

        <div class="speaker-grille" aria-hidden="true"></div>
      </div>
    </div>
  </div>

  <!-- Game Library Sheet -->
  <div id="library-overlay" class="overlay">
    <div class="sheet">
      <div class="sheet-header">
        <div>
          <h2 class="sheet-title">游戏库</h2>
          <div class="sheet-sub" id="core-status">正在初始化离线 GBA 内核…</div>
        </div>
        <button class="icon-close" id="btn-close-lib" title="关闭">×</button>
      </div>
      <button class="primary-btn" id="btn-import-rom">+ 导入 .gba 游戏文件</button>
      <input type="file" id="fallback-file-input" accept=".gba" style="display:none" />
      <div class="rom-list" id="rom-list"></div>
    </div>
  </div>

  <!-- Pause / MENU Sheet -->
  <div id="menu-overlay" class="overlay hidden">
    <div class="sheet">
      <div class="sheet-header">
        <div>
          <h2 class="sheet-title" id="menu-game-title">Delta GBA</h2>
          <div class="sheet-sub" id="menu-game-sub">游戏已暂停</div>
        </div>
        <button class="icon-close" id="btn-resume-top" title="继续">×</button>
      </div>

      <button class="primary-btn" id="btn-resume">继续游戏</button>

      <div class="menu-section">
        <div class="menu-label">运行速度</div>
        <div class="grid-3">
          <button class="secondary-btn" data-speed="1">1x 原速</button>
          <button class="secondary-btn" data-speed="2">2x 快进</button>
          <button class="secondary-btn" data-speed="3">3x 极速</button>
        </div>
      </div>

      <div class="menu-section">
        <div class="menu-label">存档管理（与文件 App 同步）</div>
        <div class="grid-3">
          <button class="secondary-btn" id="btn-manual-save">立即存档</button>
          <button class="secondary-btn" id="btn-export-save">导出 .sav</button>
          <button class="secondary-btn" id="btn-import-save">导入 .sav</button>
        </div>
      </div>

      <div class="menu-section">
        <div class="menu-label">掌机皮肤</div>
        <div class="grid-4">
          <button class="secondary-btn" data-skin-opt="purple">经典紫</button>
          <button class="secondary-btn" data-skin-opt="silver">银色SP</button>
          <button class="secondary-btn" data-skin-opt="midnight">午夜黑</button>
          <button class="secondary-btn" data-skin-opt="atomic">透明紫</button>
        </div>
      </div>

      <div class="menu-section">
        <div class="menu-label">选项</div>
        <div class="grid-3">
          <button class="secondary-btn" id="btn-toggle-sound">声音：开</button>
          <button class="secondary-btn" id="btn-toggle-haptics">震动：开</button>
          <button class="secondary-btn" id="btn-toggle-fps">帧率：关</button>
        </div>
      </div>

      <div class="menu-section">
        <div class="menu-label">金手指（GameShark / CodeBreaker）</div>
        <textarea id="cheat-input" class="cheat-box" placeholder="每行一条，例如：&#10;82025840 0044&#10;保存后重启游戏生效"></textarea>
        <div class="grid-2" style="margin-top:8px">
          <button class="secondary-btn" id="btn-save-cheats">保存并应用</button>
          <button class="secondary-btn" id="btn-reset-game">重启当前游戏</button>
        </div>
      </div>

      <div class="menu-section">
        <div class="grid-2">
          <button class="secondary-btn" id="btn-open-library">切换游戏</button>
          <button class="secondary-btn danger" id="btn-exit-app">退出模拟器</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Loading Indicator -->
  <div id="loading-bar" class="hidden">
    <div id="loading-text" style="font-size:14px;font-weight:600;color:#F2EBFF;">正在加载 ROM…</div>
    <div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div>
  </div>

  <div id="toast"></div>

<script>
(function() {
  "use strict";

  const INITIAL_PREFS = ${safePrefsJson};
  const WASM_BASE64 = ${JSON.stringify(EMU_WASM_BASE64)};
  const KEY_LIST = ["a", "b", "select", "start", "right", "left", "up", "down", "r", "l"];
  const WASM_SAVE_LEN = ${BATTERY_BYTES};
  const FRAME_MS = 1000 * 280896 / 16777216;
  const AUDIO_BLOCK_SIZE = 1024;
  const AUDIO_FIFO_MAXLEN = 4900;

  const prefs = Object.assign(${JSON.stringify(DEFAULT_PREFS)}, INITIAL_PREFS);
  let isWasmReady = false;
  let isRunning = false;
  let hasLoadedRom = false;
  let speedMultiplier = 1;
  let currentGameId = "";
  let currentDisplayName = "";

  let romBufferPtr = 0;
  let wasmSaveBuf = null;
  let fbImageData = null;
  let wasmAudioBuf = null;
  let lastCheckedSaveState = 0;
  let saveDirty = false;
  let pendingSave = null;
  let isLoadingRom = false;
  let frameCount = 0;
  let fpsFrameCounter = 0;
  let fpsLastStamp = performance.now();
  let nextFrameAt = null;

  const canvas = document.getElementById("gba-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const placeholder = document.getElementById("screen-placeholder");
  const libraryOverlay = document.getElementById("library-overlay");
  const menuOverlay = document.getElementById("menu-overlay");
  const loadingBar = document.getElementById("loading-bar");
  const loadingText = document.getElementById("loading-text");
  const progressFill = document.getElementById("progress-fill");
  const toastEl = document.getElementById("toast");
  const badgeFps = document.getElementById("badge-fps");
  const badgeFf = document.getElementById("badge-ff");

  // Audio ring buffer
  let audioCtx = null;
  let scriptNode = null;
  const audioFifoL = new Int16Array(AUDIO_FIFO_MAXLEN);
  const audioFifoR = new Int16Array(AUDIO_FIFO_MAXLEN);
  let audioHead = 0;
  let audioCnt = 0;

  // Input state
  const touchButtons = Object.create(null);
  const kbButtons = Object.create(null);
  const dpadState = { up: false, down: false, left: false, right: false };
  const activeTouches = new Map(); // pointer ID to held button

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1700);
  }

  function hasNativeBridge() {
    return !!(window.webkit && window.webkit.messageHandlers);
  }

  async function callNative(name, payload) {
    if (!hasNativeBridge() || !window.webkit.messageHandlers[name]) {
      return null;
    }
    return await window.webkit.messageHandlers[name].postMessage(payload === undefined ? {} : payload);
  }

  function haptic(style) {
    if (!prefs.hapticsEnabled) return;
    callNative("haptic", { style: style || "light" }).catch(() => {});
  }

  function base64ToUint8Array(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function uint8ArrayToBase64(u8) {
    const chunk = 0x8000;
    const parts = [];
    for (let i = 0; i < u8.length; i += chunk) {
      parts.push(String.fromCharCode.apply(null, u8.subarray(i, i + chunk)));
    }
    return btoa(parts.join(""));
  }

  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(0) + " KB";
    return bytes + " B";
  }

  // ===== Audio =====
  function ensureAudio() {
    if (!prefs.soundEnabled) return;
    if (audioCtx) {
      if (audioCtx.state !== "running") {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      audioCtx = new AudioCtor({ latencyHint: "interactive", sampleRate: 48000 });
      if (hasLoadedRom) window.Module._emuSetSampleRate(audioCtx.sampleRate);
      scriptNode = audioCtx.createScriptProcessor(AUDIO_BLOCK_SIZE, 0, 2);
      scriptNode.onaudioprocess = function(ev) {
        const outL = ev.outputBuffer.getChannelData(0);
        const outR = ev.outputBuffer.getChannelData(1);
        const playing = isRunning && prefs.soundEnabled && speedMultiplier === 1;
        const n = playing ? Math.min(AUDIO_BLOCK_SIZE, audioCnt) : 0;
        for (let i = 0; i < n; i++) {
          outL[i] = audioFifoL[audioHead] / 32768.0;
          outR[i] = audioFifoR[audioHead] / 32768.0;
          audioHead = (audioHead + 1) % AUDIO_FIFO_MAXLEN;
          audioCnt--;
        }
        for (let i = n; i < AUDIO_BLOCK_SIZE; i++) {
          outL[i] = 0;
          outR[i] = 0;
        }
      };
      scriptNode.connect(audioCtx.destination);
      audioCtx.resume().catch(() => {});
    } catch (e) {
      console.warn("Audio init failed:", e);
    }
  }

  // Global callback required by 44gba.wasm
  window.writeAudio = function(ptr, frames) {
    if (!audioCtx || audioCtx.state !== "running" || !prefs.soundEnabled || speedMultiplier > 1) return;
    if (!wasmAudioBuf || wasmAudioBuf.byteOffset !== ptr || wasmAudioBuf.length !== frames * 2 ||
        wasmAudioBuf.buffer !== window.Module.HEAPU8.buffer) {
      wasmAudioBuf = new Int16Array(window.Module.HEAPU8.buffer, ptr, frames * 2);
    }
    if (audioCnt + frames >= AUDIO_FIFO_MAXLEN) return;
    let tail = (audioHead + audioCnt) % AUDIO_FIFO_MAXLEN;
    for (let i = 0; i < frames; i++) {
      audioFifoL[tail] = wasmAudioBuf[i * 2];
      audioFifoR[tail] = wasmAudioBuf[i * 2 + 1];
      tail = (tail + 1) % AUDIO_FIFO_MAXLEN;
    }
    audioCnt += frames;
  };

  // Global callback required by 44gba.wasm
  window.wasmReady = function() {
    const M = window.Module;
    romBufferPtr = M._emuGetSymbol(1);
    const savePtr = M._emuGetSymbol(2);
    wasmSaveBuf = M.HEAPU8.subarray(savePtr, savePtr + WASM_SAVE_LEN);
    const fbPtr = M._emuGetSymbol(3);
    fbImageData = new ImageData(new Uint8ClampedArray(M.HEAPU8.buffer).subarray(fbPtr, fbPtr + 240 * 160 * 4), 240, 160);
    isWasmReady = true;
    document.getElementById("core-status").textContent = "离线 GBA 内核已就绪（支持 .gba / 自动存档）";
    refreshLibrary();
  };

  function getKeyBitmask() {
    let mask = 0;
    for (let i = 0; i < KEY_LIST.length; i++) {
      const k = KEY_LIST[i];
      const active = !!(touchButtons[k] || kbButtons[k] || dpadState[k]);
      if (active) mask |= (1 << i);
    }
    return mask;
  }

  function stepFrame(draw) {
    if (!isRunning || !isWasmReady) return;
    frameCount++;
    if (frameCount % 60 === 0) {
      checkAutoSave();
    }
    window.Module._emuRunFrame(getKeyBitmask());
    if (draw && fbImageData) {
      ctx.putImageData(fbImageData, 0, 0);
      fpsFrameCounter++;
      const now = performance.now();
      if (now - fpsLastStamp >= 500) {
        const fps = Math.round((fpsFrameCounter * 1000) / (now - fpsLastStamp));
        badgeFps.textContent = fps + " FPS";
        fpsFrameCounter = 0;
        fpsLastStamp = now;
      }
    }
  }

  function mainLoop(now) {
    requestAnimationFrame(mainLoop);
    if (!isRunning || !isWasmReady) {
      nextFrameAt = null;
      return;
    }
    const interval = FRAME_MS / speedMultiplier;
    if (nextFrameAt === null || now - nextFrameAt > 2 * FRAME_MS) nextFrameAt = now;
    if (now < nextFrameAt) return;
    const count = Math.floor((now - nextFrameAt) / interval) + 1;
    nextFrameAt += count * interval;
    for (let i = 0; i < count; i++) stepFrame(i === count - 1);
  }
  requestAnimationFrame(mainLoop);

  // ===== Save Management =====
  function clearSaveState() {
    lastCheckedSaveState = 0;
    saveDirty = false;
    if (isWasmReady) {
      window.Module._emuUpdateSavChangeFlag();
    }
  }

  async function persistCurrentSave(silent, onlyIfDirty = false) {
    if (!hasLoadedRom || !currentGameId || !wasmSaveBuf) return false;
    while (pendingSave) await pendingSave;
    if (window.Module._emuUpdateSavChangeFlag()) saveDirty = true;
    if (onlyIfDirty && !saveDirty) return true;
    saveDirty = false;
    const gameId = currentGameId;
    const base64 = uint8ArrayToBase64(wasmSaveBuf);
    pendingSave = (async () => {
      try {
        if (hasNativeBridge()) {
          const res = await callNative("saveBattery", { gameId, base64 });
          if (!res || !res.ok) throw new Error((res && res.error) || "无法写入存档");
        } else {
          localStorage.setItem("delta_gba_sav_" + gameId, base64);
        }
        if (!silent) showToast("已保存存档");
        return true;
      } catch (err) {
        saveDirty = true;
        if (!silent) showToast("保存失败：" + err.message);
        return false;
      }
    })();
    try {
      return await pendingSave;
    } finally {
      pendingSave = null;
    }
  }

  function checkAutoSave() {
    if (!isRunning || !hasLoadedRom) return;
    const changed = window.Module._emuUpdateSavChangeFlag();
    if (changed === 1) {
      saveDirty = true;
    }
    if (saveDirty && changed === 0 && lastCheckedSaveState === 1 && !pendingSave) {
      void persistCurrentSave(false, true);
    }
    lastCheckedSaveState = changed;
  }

  window.__DELTA_FLUSH_SAVE__ = function() {
    if (!hasLoadedRom || !currentGameId || !wasmSaveBuf) return null;
    if (!saveDirty && window.Module._emuUpdateSavChangeFlag() === 0) return null;
    return {
      gameId: currentGameId,
      base64: uint8ArrayToBase64(wasmSaveBuf),
    };
  };

  function applyCheats(rawCode) {
    if (!isWasmReady || !rawCode) return;
    const M = window.Module;
    const ptrGBuf = M._emuGetSymbol(4);
    const gbuf = M.HEAPU8.subarray(ptrGBuf, ptrGBuf + 0x1000);
    const enc = new TextEncoder();
    const lines = rawCode.split(/\\r?\\n/);
    for (const rawLine of lines) {
      const compact = rawLine.trim().replace(/\\s+/g, "").toUpperCase();
      if (!compact || /[^0-9A-F]/.test(compact)) continue;
      let formatted = compact;
      if (compact.length === 12) {
        formatted = compact.slice(0, 8) + " " + compact.slice(8, 12);
      } else if (compact.length !== 16) {
        continue;
      }
      const bytes = enc.encode(formatted);
      gbuf.set(bytes);
      gbuf[bytes.length] = 0;
      M._emuAddCheat(ptrGBuf);
    }
  }

  async function bootRomBytes(u8, fileName) {
    if (!isWasmReady) {
      showToast("内核尚未就绪，请稍候");
      return;
    }
    if (u8.length < 0xC0 || u8[0xB2] !== 0x96) {
      showToast("不是有效的 GBA ROM 文件");
      return;
    }

    isRunning = false;
    if (hasLoadedRom && !(await persistCurrentSave(false, true))) return;
    audioHead = 0;
    audioCnt = 0;

    let id = "";
    for (let i = 0xAC; i < 0xB2; i++) {
      id += String.fromCharCode(u8[i]);
    }
    if (u8[0xAC] === 0 || id.startsWith("0000")) {
      id = fileName.replace(/\\.gba$/i, "");
    }

    const saveRes = await callNative("loadSave", { gameId: id });
    let savedBase64 = saveRes && saveRes.exists && saveRes.base64;
    if (!savedBase64 && !hasNativeBridge()) {
      try {
        savedBase64 = localStorage.getItem("delta_gba_sav_" + id);
      } catch {
        // Browsers can deny local storage access.
      }
    }
    const cheatRes = await callNative("loadCheats", { gameId: id });

    const M = window.Module;
    M.HEAPU8.fill(0, romBufferPtr, romBufferPtr + 32 * 1024 * 1024);
    M.HEAPU8.set(u8, romBufferPtr);
    M._emuLoadROM(u8.length);
    if (audioCtx) M._emuSetSampleRate(audioCtx.sampleRate);

    // Load battery save
    wasmSaveBuf.fill(0xff);
    if (savedBase64) wasmSaveBuf.set(base64ToUint8Array(savedBase64).subarray(0, WASM_SAVE_LEN));

    M._emuResetCpu();
    currentGameId = id;
    currentDisplayName = fileName.replace(/\\.gba$/i, "");
    clearSaveState();

    // Load cheats
    const cheatCode = (cheatRes && cheatRes.code) || "";
    document.getElementById("cheat-input").value = cheatCode;
    if (cheatCode) {
      applyCheats(cheatCode);
    }

    hasLoadedRom = true;
    placeholder.classList.add("hidden");
    libraryOverlay.classList.add("hidden");
    menuOverlay.classList.add("hidden");
    ensureAudio();
    isRunning = true;

    prefs.lastRom = fileName;
    callNative("setPrefs", { lastRom: fileName }).catch(() => {});
    showToast("已载入 " + currentDisplayName);
  }

  async function loadRomByName(fileName) {
    if (isLoadingRom) return;
    if (!isWasmReady) {
      showToast("正在初始化内核，请稍候");
      return;
    }
    isLoadingRom = true;
    loadingText.textContent = "正在读取 " + fileName.replace(/\\.gba$/i, "") + "…";
    progressFill.style.width = "4%";
    loadingBar.classList.remove("hidden");

    try {
      const meta = await callNative("getRomMeta", { fileName });
      if (!meta || !meta.ok) {
        showToast((meta && meta.error) || "读取 ROM 失败");
        return;
      }
      const total = meta.size;
      const chunkSize = meta.chunkSize;
      const romBytes = new Uint8Array(total);
      let offset = 0;

      while (offset < total) {
        const len = Math.min(chunkSize, total - offset);
        const chunkRes = await callNative("readRomChunk", { fileName, offset, length: len });
        if (!chunkRes || !chunkRes.ok || !chunkRes.base64) {
          throw new Error((chunkRes && chunkRes.error) || "分块读取失败");
        }
        const part = base64ToUint8Array(chunkRes.base64);
        if (part.length !== len) throw new Error("ROM 分块大小不符");
        romBytes.set(part, offset);
        offset += part.length;
        progressFill.style.width = Math.min(98, Math.round((offset / total) * 100)) + "%";
      }

      progressFill.style.width = "100%";
      await bootRomBytes(romBytes, fileName);
    } catch (err) {
      showToast("加载失败：" + err.message);
    } finally {
      await callNative("releaseRomCache", {}).catch(() => {});
      isLoadingRom = false;
      loadingBar.classList.add("hidden");
    }
  }

  // ===== Library UI =====
  async function refreshLibrary() {
    const listEl = document.getElementById("rom-list");
    const roms = (await callNative("listRoms", {})) || [];
    listEl.innerHTML = "";
    if (!roms.length) {
      listEl.innerHTML = '<div class="empty-state">还没有导入游戏。请选择本地 .gba 文件。</div>';
      return;
    }
    for (const rom of roms) {
      const item = document.createElement("div");
      item.className = "rom-item";

      const main = document.createElement("div");
      main.className = "rom-main";
      main.innerHTML =
        '<div class="rom-name"></div>' +
        '<div class="rom-meta"></div>';
      main.querySelector(".rom-name").textContent = rom.displayName;
      main.querySelector(".rom-meta").textContent = formatBytes(rom.size);
      main.addEventListener("click", () => {
        ensureAudio();
        haptic("selection");
        loadRomByName(rom.fileName);
      });

      const delBtn = document.createElement("button");
      delBtn.className = "rom-del";
      delBtn.textContent = "删除";
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        haptic("light");
        const result = await callNative("deleteRom", { fileName: rom.fileName });
        if (!result || !result.ok) {
          showToast((result && result.error) || "删除 ROM 失败");
          return;
        }
        showToast("已删除 " + rom.displayName);
        refreshLibrary();
      });

      item.appendChild(main);
      item.appendChild(delBtn);
      listEl.appendChild(item);
    }
  }

  document.getElementById("btn-import-rom").addEventListener("click", async () => {
    ensureAudio();
    haptic("light");
    if (hasNativeBridge()) {
      const res = await callNative("importRom", {});
      if (!res || res.cancelled) return;
      if (res.error) {
        showToast(res.error);
        return;
      }
      await refreshLibrary();
      if (res.rom && res.rom.fileName) {
        loadRomByName(res.rom.fileName);
      }
    } else {
      document.getElementById("fallback-file-input").click();
    }
  });

  document.getElementById("fallback-file-input").addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      bootRomBytes(new Uint8Array(reader.result), file.name);
    };
    reader.readAsArrayBuffer(file);
  });

  document.getElementById("btn-close-lib").addEventListener("click", () => {
    libraryOverlay.classList.add("hidden");
    if (hasLoadedRom) isRunning = true;
  });

  placeholder.addEventListener("click", () => {
    ensureAudio();
    libraryOverlay.classList.remove("hidden");
    refreshLibrary();
  });

  // ===== Menu UI =====
  function syncMenuUi() {
    document.body.setAttribute("data-skin", prefs.skin);
    badgeFps.classList.toggle("visible", !!prefs.showFps);
    badgeFf.classList.toggle("visible", speedMultiplier > 1);
    badgeFf.textContent = speedMultiplier + "x";

    document.getElementById("btn-toggle-sound").textContent = "声音：" + (prefs.soundEnabled ? "开" : "关");
    document.getElementById("btn-toggle-sound").classList.toggle("active", !!prefs.soundEnabled);
    document.getElementById("btn-toggle-haptics").textContent = "震动：" + (prefs.hapticsEnabled ? "开" : "关");
    document.getElementById("btn-toggle-haptics").classList.toggle("active", !!prefs.hapticsEnabled);
    document.getElementById("btn-toggle-fps").textContent = "帧率：" + (prefs.showFps ? "开" : "关");
    document.getElementById("btn-toggle-fps").classList.toggle("active", !!prefs.showFps);

    document.querySelectorAll("[data-speed]").forEach((el) => {
      el.classList.toggle("active", Number(el.getAttribute("data-speed")) === speedMultiplier);
    });
    document.querySelectorAll("[data-skin-opt]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-skin-opt") === prefs.skin);
    });
  }
  syncMenuUi();

  function openMenu() {
    haptic("medium");
    if (hasLoadedRom) {
      isRunning = false;
      audioHead = audioCnt = 0;
      void persistCurrentSave(true, true);
      document.getElementById("menu-game-title").textContent = currentDisplayName || "Delta GBA";
      document.getElementById("menu-game-sub").textContent = "ID: " + currentGameId + " · 已暂停";
    } else {
      document.getElementById("menu-game-title").textContent = "Delta GBA";
      document.getElementById("menu-game-sub").textContent = "尚未载入游戏";
    }
    syncMenuUi();
    menuOverlay.classList.remove("hidden");
  }

  function closeMenu() {
    menuOverlay.classList.add("hidden");
    if (hasLoadedRom) {
      ensureAudio();
      isRunning = true;
    }
  }

  document.getElementById("btn-menu").addEventListener("click", (e) => {
    e.preventDefault();
    openMenu();
  });

  document.getElementById("btn-resume").addEventListener("click", closeMenu);
  document.getElementById("btn-resume-top").addEventListener("click", closeMenu);

  document.querySelectorAll("[data-speed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      speedMultiplier = Number(btn.getAttribute("data-speed")) || 1;
      audioHead = audioCnt = 0;
      haptic("selection");
      syncMenuUi();
    });
  });

  document.querySelectorAll("[data-skin-opt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.skin = btn.getAttribute("data-skin-opt") || "purple";
      haptic("selection");
      syncMenuUi();
      callNative("setPrefs", { skin: prefs.skin }).catch(() => {});
    });
  });

  document.getElementById("btn-toggle-sound").addEventListener("click", () => {
    prefs.soundEnabled = !prefs.soundEnabled;
    audioHead = audioCnt = 0;
    if (prefs.soundEnabled) ensureAudio();
    haptic("selection");
    syncMenuUi();
    callNative("setPrefs", { soundEnabled: prefs.soundEnabled }).catch(() => {});
  });

  document.getElementById("btn-toggle-haptics").addEventListener("click", () => {
    prefs.hapticsEnabled = !prefs.hapticsEnabled;
    if (prefs.hapticsEnabled) haptic("selection");
    syncMenuUi();
    callNative("setPrefs", { hapticsEnabled: prefs.hapticsEnabled }).catch(() => {});
  });

  document.getElementById("btn-toggle-fps").addEventListener("click", () => {
    prefs.showFps = !prefs.showFps;
    haptic("selection");
    syncMenuUi();
    callNative("setPrefs", { showFps: prefs.showFps }).catch(() => {});
  });

  document.getElementById("btn-manual-save").addEventListener("click", async () => {
    if (!hasLoadedRom) {
      showToast("请先载入游戏");
      return;
    }
    const ok = await persistCurrentSave(false);
    if (ok) haptic("success");
  });

  document.getElementById("btn-export-save").addEventListener("click", async () => {
    if (!hasLoadedRom) {
      showToast("请先载入游戏");
      return;
    }
    if (!(await persistCurrentSave(false))) return;
    const res = await callNative("exportSave", {
      gameId: currentGameId,
      displayName: currentDisplayName,
    });
    if (res && res.ok) {
      haptic("success");
      showToast("存档已导出到文件 App");
    } else if (res && res.error) {
      showToast(res.error);
    }
  });

  document.getElementById("btn-import-save").addEventListener("click", async () => {
    if (!hasLoadedRom) {
      showToast("请先载入对应游戏");
      return;
    }
    if (!(await persistCurrentSave(false, true))) return;
    const res = await callNative("importSave", { gameId: currentGameId });
    if (res && res.ok && res.base64) {
      const savBytes = base64ToUint8Array(res.base64);
      wasmSaveBuf.fill(0xff);
      wasmSaveBuf.set(savBytes.subarray(0, Math.min(savBytes.length, WASM_SAVE_LEN)));
      window.Module._emuResetCpu();
      clearSaveState();
      haptic("success");
      showToast("存档已导入并重启游戏");
      closeMenu();
    } else if (res && res.error) {
      showToast(res.error);
    }
  });

  document.getElementById("btn-save-cheats").addEventListener("click", async () => {
    if (!hasLoadedRom) {
      showToast("请先载入游戏");
      return;
    }
    const code = document.getElementById("cheat-input").value || "";
    await callNative("saveCheats", { gameId: currentGameId, code });
    applyCheats(code);
    haptic("success");
    showToast("金手指已保存");
  });

  document.getElementById("btn-reset-game").addEventListener("click", () => {
    if (!hasLoadedRom) return;
    window.Module._emuResetCpu();
    clearSaveState();
    haptic("medium");
    showToast("已重启游戏");
    closeMenu();
  });

  document.getElementById("btn-open-library").addEventListener("click", () => {
    menuOverlay.classList.add("hidden");
    libraryOverlay.classList.remove("hidden");
    refreshLibrary();
  });

  document.getElementById("btn-exit-app").addEventListener("click", async () => {
    if (hasLoadedRom && !(await persistCurrentSave(false, true))) return;
    callNative("closeApp", {});
  });

  // ===== Multi-Touch Controller Engine =====
  const dpadZone = document.getElementById("dpad-zone");
  const arrEls = {
    up: document.getElementById("arr-up"),
    down: document.getElementById("arr-down"),
    left: document.getElementById("arr-left"),
    right: document.getElementById("arr-right"),
  };

  function updateDpadFromPoint(clientX, clientY) {
    const rect = dpadZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const deadzone = rect.width * 0.11;

    const prev = dpadState.up + "|" + dpadState.down + "|" + dpadState.left + "|" + dpadState.right;
    dpadState.up = false;
    dpadState.down = false;
    dpadState.left = false;
    dpadState.right = false;

    if (dist >= deadzone) {
      const angle = Math.atan2(dy, dx) * (180 / Math.PI); // -180..180
      if (angle > -157.5 && angle < -22.5) dpadState.up = true;
      if (angle > 22.5 && angle < 157.5) dpadState.down = true;
      if (angle > -67.5 && angle < 67.5) dpadState.right = true;
      if (angle > 112.5 || angle < -112.5) dpadState.left = true;
    }

    const next = dpadState.up + "|" + dpadState.down + "|" + dpadState.left + "|" + dpadState.right;
    if (next !== prev && (dpadState.up || dpadState.down || dpadState.left || dpadState.right)) {
      haptic("light");
    }
    arrEls.up.classList.toggle("active", dpadState.up);
    arrEls.down.classList.toggle("active", dpadState.down);
    arrEls.left.classList.toggle("active", dpadState.left);
    arrEls.right.classList.toggle("active", dpadState.right);
  }

  function clearDpad() {
    dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    arrEls.up.classList.remove("active");
    arrEls.down.classList.remove("active");
    arrEls.left.classList.remove("active");
    arrEls.right.classList.remove("active");
  }

  function recomputeTouchButtons() {
    for (const k of KEY_LIST) touchButtons[k] = false;
    for (const button of activeTouches.values()) {
      if (button) touchButtons[button] = true;
    }
    document.querySelectorAll("[data-btn]").forEach((el) => {
      const k = el.getAttribute("data-btn");
      el.classList.toggle("pressed", !!touchButtons[k]);
    });
  }

  function hitTestButton(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const btnEl = el.closest("[data-btn]");
    return btnEl ? btnEl.getAttribute("data-btn") : null;
  }

  const deckEl = document.getElementById("controller-deck");
  let dpadPointer = null;
  deckEl.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("#btn-menu")) return;
    const button = hitTestButton(e.clientX, e.clientY);
    if (!button && (dpadPointer !== null || !e.target.closest("#dpad-zone"))) return;
    e.preventDefault();
    deckEl.setPointerCapture(e.pointerId);
    ensureAudio();
    if (button) {
      activeTouches.set(e.pointerId, button);
      haptic("light");
      recomputeTouchButtons();
    } else {
      dpadPointer = e.pointerId;
      updateDpadFromPoint(e.clientX, e.clientY);
    }
  });

  deckEl.addEventListener("pointermove", (e) => {
    if (dpadPointer === e.pointerId) {
      updateDpadFromPoint(e.clientX, e.clientY);
      return;
    }
    if (!activeTouches.has(e.pointerId)) return;
    const button = hitTestButton(e.clientX, e.clientY);
    if (button !== activeTouches.get(e.pointerId)) {
      activeTouches.set(e.pointerId, button);
      if (button) haptic("light");
      recomputeTouchButtons();
    }
  });

  deckEl.addEventListener("lostpointercapture", (e) => {
    if (dpadPointer === e.pointerId) {
      dpadPointer = null;
      clearDpad();
    }
    if (activeTouches.delete(e.pointerId)) recomputeTouchButtons();
  });

  window.addEventListener("blur", () => {
    dpadPointer = null;
    activeTouches.clear();
    for (const k of KEY_LIST) kbButtons[k] = false;
    clearDpad();
    recomputeTouchButtons();
  });

  // Keyboard controls (for iPad Magic Keyboard / desktop testing)
  const KB_MAP = {
    KeyX: "a",
    KeyZ: "b",
    ShiftRight: "select",
    ShiftLeft: "select",
    Enter: "start",
    ArrowRight: "right",
    ArrowLeft: "left",
    ArrowUp: "up",
    ArrowDown: "down",
    KeyW: "r",
    KeyQ: "l",
  };
  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "TEXTAREA") return;
    if (e.code === "Escape") {
      if (menuOverlay.classList.contains("hidden")) openMenu();
      else closeMenu();
      return;
    }
    const k = KB_MAP[e.code];
    if (k) {
      e.preventDefault();
      ensureAudio();
      kbButtons[k] = true;
    }
  });
  window.addEventListener("keyup", (e) => {
    const k = KB_MAP[e.code];
    if (k) {
      e.preventDefault();
      kbButtons[k] = false;
    }
  });

  // ===== Boot Embedded Offline 44VBA WASM Core =====
  window.Module = {
    wasmBinary: base64ToUint8Array(WASM_BASE64),
    print: function() {},
    printErr: function(txt) { console.warn("[GBA]", txt); },
  };
})();
</script>
<script>
${EMU_JS_SOURCE}
</script>
</body>
</html>`
}
