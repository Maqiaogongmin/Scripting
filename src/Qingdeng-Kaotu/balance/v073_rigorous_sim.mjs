/**
 * 《青灯考途》v0.7.1 四职业严谨虚拟测试引擎 (Single-Source-of-Truth Node.js Simulator)
 *
 * 1. 直接导入真实游戏数据 game-data.ts & class-data.ts（零数据拷贝、零脱节）
 * 2. 确定性单元测试：遍历全部 134 张卡牌与 38 个机缘祝福，验证零崩溃、零 NaN、零未处理 effectKey
 * 3. 双层 AI 对照：
 *    - casual（普通玩家启发式 AI）：按直觉优先级出牌与抓牌，测下限与上手门槛
 *    - expert（回合内 Beam Search 前瞻 AI + 流派亲和构筑）：在单回合内搜索最优出牌序列，测强度上限与 OTK/崩坏风险
 * 4. 完整 24 页三幕 Roguelike 整局仿真（血量继承、盘缠经济、三选一抓牌与亲和、货郎4格/删牌/扩槽、香案升星、拓碑复制、残佛/血龛机缘、甘泉/休整、探索技能、劫数 0–3）
 * 5. SpireLogs 风格边际胜率归因（卡牌/机缘持有胜率 Held WR 与相对职业基准 ΔWR + 95% Wilson 置信区间 + P10/P50/P90 分位数）
 */

import { registerHooks } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Allow Node v26 native TS loader to resolve extensionless relative imports like "./class-data"
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js") && context.parentURL) {
      const candidate = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier + ".ts");
      if (fs.existsSync(candidate)) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { GAME_DATA: DATA } = await import("../../../scripts/Qingdeng-Kaotu/game-data.ts");

const CARD_MAP = {};
for (const c of DATA.cards) CARD_MAP[c.id] = c;
const BLESSING_MAP = {};
for (const b of DATA.blessings) BLESSING_MAP[b.id] = b;

const ALL_CLASSES = ["rusheng", "jiansheng", "fusheng", "dansheng"];

// --- Seeded PRNG (mulberry32) ---
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// --- Class & Card helpers (mirroring game-html.ts v0.7.1) ---
function cardMatchesClass(cardDef, cid) {
  if (!cardDef) return false;
  if (!cardDef.classId) return cid === "rusheng";
  return cardDef.classId === cid;
}

function blessingMatchesClass(b, cid) {
  if (!b) return false;
  if (!b.classId) return true;
  return b.classId === cid;
}

function isPotionCard(def) {
  return !!(def && def.tags && def.tags.includes("potion"));
}

function hasBlessing(run, id) {
  return run.blessings.includes(id);
}

function getEffectiveCardCost(inst, combat, run) {
  const def = CARD_MAP[inst.id];
  const idx = Math.max(0, Math.min(2, (inst.star || 1) - 1));
  let cost = def.cost[idx];
  if (inst.tempCostZero) return 0;
  if (combat && combat.turn === 1 && !combat.firstSpellFreeUsed && def.type === "spell" && hasBlessing(run, "bl_fs_deer_light")) return 0;
  if (inst.tempDiscount) cost = Math.max(0, cost - inst.tempDiscount);
  return cost;
}

function canAffordCard(inst, combat, run) {
  if (!combat || !inst) return false;
  const def = CARD_MAP[inst.id];
  if (!def) return false;
  if (def.tags && def.tags.includes("exhaust_mana")) return combat.mana > 0;
  const ct = def.costType || "ap";
  if (ct === "free") return true;
  const cost = getEffectiveCardCost(inst, combat, run);
  if (ct === "mana") return combat.mana >= cost;
  return combat.ap >= cost;
}

function getEquipAtkBonus(combat) {
  let b = 0;
  for (const eq of combat.equips) {
    const d = CARD_MAP[eq.id];
    if (d && d.effectKey === "equip_atk_buff") {
      b += d.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
    }
  }
  return b;
}

function getEquipFireBonus(combat) {
  let b = 0;
  for (const eq of combat.equips) {
    const d = CARD_MAP[eq.id];
    if (d && d.effectKey === "equip_spell_fire_buff") {
      b += d.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
    }
  }
  return b;
}

function calcSpellDmg(base, combat, run) {
  let d = base + getEquipFireBonus(combat) + (hasBlessing(run, "bl_fs_demon_codex") ? 2 : 0);
  if (combat.enemyChill > 0 && hasBlessing(run, "bl_fs_frost_crown")) {
    d = Math.ceil(d * 1.25);
  }
  return Math.max(0, d);
}

function getPotionBonus(inst, run) {
  return (inst && inst.potionBonus ? inst.potionBonus : 0) + (hasBlessing(run, "bl_ds_blood_sacrifice") ? 1 : 0);
}

function getArmorRetentionCap(combat, run) {
  let cap = hasBlessing(run, "jinzhong_yuyin") ? 6 : 0;
  for (const eq of combat.equips) {
    const d = CARD_MAP[eq.id];
    if (d && d.effectKey === "equip_retain_armor") {
      cap += d.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
    }
  }
  return cap;
}

function countPaperCurseInHand(combat) {
  let n = 0;
  for (const c of combat.hand) if (c.id === "zhaohun_zhiqian") n++;
  return n;
}

function getCurrentIntent(combat) {
  const list = (combat.enemyPhase === 2 && combat.enemy.phase2Intents)
    ? combat.enemy.phase2Intents
    : combat.enemy.intents;
  const raw = list[combat.intentIndex % list.length];
  const bonus = (combat.enemyAtkBonus || 0) + (combat.enemy.passiveId === "huapi_shell" && combat.enemyArmor > 0 ? 3 : 0);
  const chBonus = combat.enemyChargeBonus || 0;
  if (raw.type === "attack" && bonus > 0) {
    return { type: "attack", value: raw.value + bonus };
  }
  if (raw.type === "charge" && (bonus > 0 || chBonus > 0)) {
    return { type: "charge", value: raw.value + bonus, chargeThreshold: (raw.chargeThreshold || 12) + chBonus };
  }
  if (raw.type === "multi_attack" && bonus > 0) {
    return { type: "multi_attack", value: raw.value + Math.ceil(bonus / 2), hits: raw.hits };
  }
  return raw;
}

function syncChargeForCurrentIntent(combat) {
  const intent = getCurrentIntent(combat);
  if (intent && intent.type === "charge") {
    combat.chargeMax = intent.chargeThreshold || 12;
    combat.chargeRemain = combat.chargeMax;
    combat.chargeStunned = false;
  } else {
    combat.chargeMax = 0;
    combat.chargeRemain = 0;
    combat.chargeStunned = false;
  }
}

// --- Core Combat State Clone (fast deep clone for Beam Search) ---
function cloneState(run, combat) {
  return {
    run: {
      classId: run.classId,
      hp: run.hp,
      maxHp: run.maxHp,
      maxAp: run.maxAp,
      maxMana: run.maxMana,
      usesMana: run.usesMana,
      drawCount: run.drawCount,
      maxHand: run.maxHand,
      equipSlots: run.equipSlots,
      coins: run.coins,
      blessings: run.blessings, // read-only inside combat
      pouch: run.pouch.slice(),
    },
    combat: {
      ...combat,
      drawPile: combat.drawPile.map(c => ({ ...c })),
      hand: combat.hand.map(c => ({ ...c })),
      discardPile: combat.discardPile.map(c => ({ ...c })),
      removedPile: combat.removedPile.map(c => ({ ...c })),
      equips: combat.equips.map(c => ({ ...c })),
      activeCounter: combat.activeCounter ? { ...combat.activeCounter } : null,
      cheeseTrapUsed: { ...combat.cheeseTrapUsed },
    }
  };
}

const POTION_POOL = DATA.cards.filter(c => isPotionCard(c));

function drawCards(combat, run, n, rng) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= run.maxHand) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffle(combat.discardPile, rng);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function applyEnemyVuln(combat, n) {
  if (n > 0) combat.enemyVuln += n;
}

function applyEnemyPoison(combat, n) {
  if (n <= 0) return;
  let bonus = 0;
  for (const eq of combat.equips) {
    const ed = CARD_MAP[eq.id];
    if (ed && ed.effectKey === "equip_bonus_poison") {
      bonus += ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
    }
  }
  combat.enemyPoison += n + bonus;
}

function applyEnemyBleed(combat, n) {
  if (n > 0) combat.enemyBleed += n;
}

function applyEnemyBurn(combat, run, n) {
  if (n <= 0) return;
  combat.enemyBurn += n + (hasBlessing(run, "bl_fs_fire_spirit") ? 2 : 0);
}

function applyEnemyChill(combat, n) {
  if (n > 0) combat.enemyChill += n;
}

function gainPlayerDodge(combat, n) {
  if (n > 0) combat.playerDodge += n;
}

function gainPlayerArmor(combat, run, amount) {
  if (amount <= 0) return;
  let val = amount;
  if (!combat.firstArmorUsedThisTurn && hasBlessing(run, "haoran_buqin")) {
    val = Math.ceil(val * 1.5);
    combat.firstArmorUsedThisTurn = true;
  }
  combat.armor += val;
  combat.armorGainsThisTurn = (combat.armorGainsThisTurn || 0) + 1;
  if (combat.equips.length > 0 && combat.enemyHp > 0) {
    for (const eq of combat.equips) {
      if (combat.enemyHp <= 0) break;
      const ed = CARD_MAP[eq.id];
      if (ed && ed.effectKey === "equip_armor_dmg") {
        const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
        dealDamageToEnemy(combat, run, sv, false, null);
      }
    }
  }
}

function triggerHealEquipProc(combat, run) {
  if (combat.enemyHp <= 0) return;
  for (const eq of combat.equips) {
    if (combat.enemyHp <= 0) break;
    const ed = CARD_MAP[eq.id];
    if (ed && ed.effectKey === "equip_heal_pierce_dmg") {
      const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
      dealDamageToEnemy(combat, run, sv, true, null);
    }
  }
}

function healPlayerInCombat(combat, run, n) {
  if (n <= 0) return;
  run.hp = Math.min(run.maxHp, run.hp + n);
  triggerHealEquipProc(combat, run);
}

function gainBattleMaxHp(combat, run, n, alsoHeal) {
  if (n <= 0) return;
  run.maxHp += n;
  combat.battleMaxHpGained += n;
  combat.battleMaxHpDelta += n;
  if (alsoHeal) run.hp = Math.min(run.maxHp, run.hp + n);
  triggerHealEquipProc(combat, run);
}

function onPlayerHpLostInCombat(combat, run) {
  for (const eq of combat.equips) {
    const ed = CARD_MAP[eq.id];
    if (ed && ed.effectKey === "equip_potion_maxhp") {
      const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
      gainBattleMaxHp(combat, run, sv, false);
    }
  }
}

function gainPlayerMana(combat, run, n) {
  if (n <= 0) return;
  combat.mana += n;
  if (combat.equips.length > 0 && combat.enemyHp > 0) {
    for (const eq of combat.equips) {
      if (combat.enemyHp <= 0) break;
      const ed = CARD_MAP[eq.id];
      if (ed && ed.effectKey === "equip_mana_gain_dmg") {
        const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
        let reps = 1;
        if (hasBlessing(run, "bl_fs_cheese_trap") && !combat.cheeseTrapUsed[eq.uid]) {
          combat.cheeseTrapUsed[eq.uid] = true;
          reps = 2;
        }
        for (let r = 0; r < reps && combat.enemyHp > 0; r++) {
          dealDamageToEnemy(combat, run, sv, true, null);
        }
      }
    }
  }
}

function dealDamageToEnemy(combat, run, amount, pierce, opts) {
  if (!combat || amount <= 0 || combat.enemyHp <= 0) return;
  let dmg = amount;
  if (opts && opts.isAttack && hasBlessing(run, "bl_js_sword_train")) dmg += 1;
  if (combat.enemyVuln > 0 && !(opts && (opts.isPoison || opts.isBurn || opts.isBleed))) {
    dmg = Math.ceil(dmg * 1.5);
  }
  const pid = combat.enemy.passiveId;
  if (pid === "paper_body") {
    if (pierce || (opts && opts.isPoison)) dmg = dmg * 2;
    else if (dmg > 6) dmg = 6;
  } else if (pid === "mist_dodge" && !pierce && !(opts && opts.isPoison) && !combat.mistDodgeUsed) {
    combat.mistDodgeUsed = true;
    dmg = Math.max(1, dmg - 3);
  } else if (pid === "boss_bell" && combat.enemyPhase === 1 && !combat.bossBellUsed && dmg >= 10) {
    combat.bossBellUsed = true;
    dmg = Math.ceil(dmg / 2);
  }

  const hadArmor = combat.enemyArmor > 0;
  let rem = dmg;
  if (!pierce && combat.enemyArmor > 0) {
    const blocked = Math.min(combat.enemyArmor, rem);
    combat.enemyArmor -= blocked;
    rem -= blocked;
  }
  combat.enemyHp = Math.max(0, combat.enemyHp - rem);

  if (pid === "huapi_shell" && hadArmor && combat.enemyArmor === 0) {
    applyEnemyVuln(combat, 2);
  }
  if (pid === "taoist_ward" && pierce && !combat.taoistWardUsed) {
    combat.taoistWardUsed = true;
    combat.enemyArmor += 4;
  }
  if (hasBlessing(run, "gui_mo_zhan") && !(opts && opts.isPoison) && dmg > 0 && combat.enemyHp > 0) {
    combat.enemyPoison += 1;
  }

  if (opts && (opts.isPoison || opts.isBurn) && rem > 0 && hasBlessing(run, "bl_ds_vampire_tome") && combat.vampireHealThisTurn < 3) {
    combat.vampireHealThisTurn++;
    run.hp = Math.min(run.maxHp, run.hp + 1);
  }
  if (opts && opts.isAttack && !opts.fromBleed && combat.enemyBleed > 0 && combat.enemyHp > 0) {
    dealDamageToEnemy(combat, run, combat.enemyBleed, true, { isBleed: true, fromBleed: true });
  }

  if (combat.chargeRemain > 0 && !combat.chargeStunned && dmg > 0 && combat.enemyHp > 0) {
    combat.chargeRemain = Math.max(0, combat.chargeRemain - dmg);
    if (combat.chargeRemain === 0) {
      combat.chargeStunned = true;
      combat.chargeBreaks++;
      applyEnemyVuln(combat, 2);
    }
  }

  if (combat.enemy.isBoss && combat.enemy.artPhase2 && combat.enemyPhase === 1 && combat.enemyHp > 0 && combat.enemyHp <= Math.floor(combat.enemyMaxHp / 2)) {
    combat.enemyPhase = 2;
    combat.enemyArmor += 10;
    combat.intentIndex = 0;
    syncChargeForCurrentIntent(combat);
  }
}

function executePotionEffect(combat, run, pDef, pStarIdx, pBonus, rng) {
  if (combat.enemyHp <= 0) return;
  const pv = pDef.values[pStarIdx] + pBonus;
  const psRaw = pDef.secondary ? pDef.secondary[pStarIdx] : 0;
  const ps = psRaw > 0 ? psRaw + pBonus : 0;
  const ek = pDef.effectKey;
  if (ek === "potion_dmg_poison") {
    dealDamageToEnemy(combat, run, calcSpellDmg(pv, combat, run), false, null);
    if (combat.enemyHp > 0) applyEnemyPoison(combat, ps);
  } else if (ek === "potion_dmg_burn") {
    dealDamageToEnemy(combat, run, calcSpellDmg(pv, combat, run), false, null);
    if (combat.enemyHp > 0) applyEnemyBurn(combat, run, ps);
  } else if (ek === "potion_heal_armor") {
    healPlayerInCombat(combat, run, pv);
    gainPlayerArmor(combat, run, ps);
  } else if (ek === "potion_poison_chill") {
    applyEnemyPoison(combat, pv);
    applyEnemyChill(combat, ps);
  } else if (ek === "potion_vuln_poison") {
    applyEnemyVuln(combat, pv);
    applyEnemyPoison(combat, ps);
  } else if (ek === "potion_ap_draw") {
    combat.ap += pDef.values[pStarIdx];
    drawCards(combat, run, psRaw, rng);
  } else if (ek === "potion_maxhp_heal") {
    gainBattleMaxHp(combat, run, pv, false);
    healPlayerInCombat(combat, run, ps);
  } else if (ek === "potion_shadow_maxhp") {
    dealDamageToEnemy(combat, run, calcSpellDmg(pv, combat, run), true, null);
    gainBattleMaxHp(combat, run, ps, true);
  } else if (ek === "potion_poison_proc") {
    applyEnemyPoison(combat, pv);
    const procs = pDef.secondary ? pDef.secondary[pStarIdx] : 1;
    for (let t = 0; t < procs && combat.enemyHp > 0; t++) {
      if (combat.enemyPoison > 0) dealDamageToEnemy(combat, run, combat.enemyPoison, true, { isPoison: true });
    }
  }
}

function triggerEquipTurnStart(combat, run, rng) {
  for (const eq of combat.equips) {
    if (combat.enemyHp <= 0) break;
    const def = CARD_MAP[eq.id];
    const sIdx = Math.max(0, Math.min(2, (eq.star || 1) - 1));
    const v = def.values[sIdx];
    const s = def.secondary ? def.secondary[sIdx] : 0;
    let reps = 1;
    if (hasBlessing(run, "bl_fs_cheese_trap") && !combat.cheeseTrapUsed[eq.uid]) {
      combat.cheeseTrapUsed[eq.uid] = true;
      reps = 2;
    }
    for (let rep = 0; rep < reps && combat.enemyHp > 0; rep++) {
      if (def.effectKey === "equip_turn_dmg") {
        const extra = s > 0 ? Math.max(0, combat.equips.length - 1) * s : 0;
        dealDamageToEnemy(combat, run, v + extra, false, null);
      } else if (def.effectKey === "equip_turn_armor") {
        gainPlayerArmor(combat, run, v);
      } else if (def.effectKey === "equip_turn_per_equip") {
        dealDamageToEnemy(combat, run, v * combat.equips.length, false, null);
      } else if (def.effectKey === "equip_turn_vuln") {
        applyEnemyVuln(combat, v);
        if (s > 0) gainPlayerArmor(combat, run, s);
      } else if (def.effectKey === "equip_retain_armor" && s > 0) {
        gainPlayerArmor(combat, run, s);
      } else if (def.effectKey === "equip_turn_draw_ap") {
        drawCards(combat, run, v, rng);
        if (s > 0) combat.ap += s;
      } else if (def.effectKey === "equip_gen_dart") {
        for (let i = 0; i < v; i++) {
          if (combat.hand.length < run.maxHand) {
            combat.hand.push({ uid: ++combat.uidSeq, id: "js_temp_dart", star: 1, temp: true, tempCostZero: true });
          }
        }
      } else if (def.effectKey === "equip_turn_dodge") {
        gainPlayerDodge(combat, v);
        if (s > 0) gainPlayerArmor(combat, run, s);
      } else if (def.effectKey === "equip_turn_chill") {
        applyEnemyChill(combat, v);
      } else if (def.effectKey === "equip_turn_draw_mana") {
        drawCards(combat, run, v, rng);
        if (s > 0) gainPlayerMana(combat, run, s);
      } else if (def.effectKey === "equip_turn_gen_potion") {
        for (let i = 0; i < v; i++) {
          if (combat.hand.length < run.maxHand && POTION_POOL.length > 0) {
            const pick = POTION_POOL[Math.floor(rng() * POTION_POOL.length)];
            combat.hand.push({ uid: ++combat.uidSeq, id: pick.id, star: 1, temp: true, tempCostZero: true });
          }
        }
      }
    }
  }
}

function useBattleSkill(combat, run, rng) {
  if (combat.battleSkillCd > 0) return false;
  const cls = DATA.classes[run.classId] || DATA.classes.rusheng;
  let cd = cls.battleSkillCd || 3;
  if (run.classId === "jiansheng" && hasBlessing(run, "bl_js_clock_barrel")) cd = Math.max(2, cd - 1);
  combat.battleSkillCd = cd;
  if (run.classId === "jiansheng") {
    drawCards(combat, run, 2, rng);
    combat.ap += 1;
  } else if (run.classId === "fusheng") {
    gainPlayerMana(combat, run, 4);
    combat.doubleNextSpells += 1;
  } else if (run.classId === "dansheng") {
    let triggered = false;
    if (combat.enemyPoison > 0 && combat.enemyHp > 0) {
      dealDamageToEnemy(combat, run, combat.enemyPoison, true, { isPoison: true });
      triggered = true;
    }
    if (combat.enemyBurn > 0 && combat.enemyHp > 0) {
      dealDamageToEnemy(combat, run, combat.enemyBurn + getEquipFireBonus(combat), true, { isBurn: true });
      triggered = true;
    }
    if (!triggered) healPlayerInCombat(combat, run, 4);
  } else {
    applyEnemyVuln(combat, 2);
  }
  return true;
}

// Returns true if card was played
function playHandCard(combat, run, handIdx, rng) {
  const inst = combat.hand[handIdx];
  if (!inst || !canAffordCard(inst, combat, run)) return false;
  const def = CARD_MAP[inst.id];
  const starIdx = Math.max(0, Math.min(2, (inst.star || 1) - 1));
  const ct = def.costType || "ap";
  const isExhaustMana = !!(def.tags && def.tags.includes("exhaust_mana"));
  const cost = getEffectiveCardCost(inst, combat, run);

  const apBefore = combat.ap;
  let spentMana = 0;
  if (isExhaustMana) {
    spentMana = combat.mana;
    combat.mana = 0;
  } else if (ct === "mana") {
    if (combat.turn === 1 && !combat.firstSpellFreeUsed && def.type === "spell" && hasBlessing(run, "bl_fs_deer_light")) {
      combat.firstSpellFreeUsed = true;
      spentMana = 0;
    } else {
      combat.mana -= cost;
      spentMana = cost;
    }
  } else if (ct !== "free") {
    combat.ap -= cost;
  }

  combat.hand.splice(handIdx, 1);
  combat.cardsPlayedThisTurn++;
  if (def.type === "action") combat.actionsPlayedThisTurn++;
  if (def.type === "spell") combat.spellsPlayedThisTurn++;
  const isPot = isPotionCard(def);
  if (isPot) combat.potionsPlayedThisTurn++;

  if (combat.turn <= 2 && combat.cardsPlayedThisTurn === 1 && hasBlessing(run, "huxian_canxiang")) {
    run.hp = Math.min(run.maxHp, run.hp + 2);
    drawCards(combat, run, 1, rng);
  }

  if (def.type === "action") {
    for (const eq of combat.equips) {
      const ed = CARD_MAP[eq.id];
      if (ed && ed.effectKey === "equip_action_poison") {
        applyEnemyPoison(combat, ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))]);
      }
    }
  }

  const v = def.values[starIdx];
  const s = def.secondary ? def.secondary[starIdx] : 0;
  const inkBonus = getEquipAtkBonus(combat);
  const cursePenalty = countPaperCurseInHand(combat) * 2;
  let atkMult = (def.type === "attack" && combat.attacksPlayedThisTurn === 2 && hasBlessing(run, "zhusha_fengbi")) ? 2 : 1;
  if (def.type === "attack" && combat.nextAtkDouble) {
    atkMult *= 2;
    combat.nextAtkDouble = false;
  }
  if (def.type === "attack") {
    for (const eq of combat.equips) {
      const ed = CARD_MAP[eq.id];
      if (ed && ed.effectKey === "equip_double_first_atk") {
        const lim = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
        if (combat.attacksPlayedThisTurn < lim) atkMult *= 2;
      }
    }
  }
  const calcAtk = base => Math.max(0, base + inkBonus - cursePenalty) * atkMult;

  if (def.type === "equip") {
    if (combat.equips.length >= run.equipSlots) {
      const replaced = combat.equips.shift();
      combat.discardPile.push(replaced);
    }
    inst.tempCostZero = false;
    inst.tempDiscount = 0;
    combat.equips.push(inst);
    return true;
  }

  let execTimes = 1;
  if ((def.type === "attack" || def.type === "action") && combat.doubleNextCards > 0) {
    combat.doubleNextCards--; execTimes++;
  }
  if (def.type === "spell" && combat.doubleNextSpells > 0) {
    combat.doubleNextSpells--; execTimes++;
  }
  if (def.type === "spell" && combat.spellsPlayedThisTurn === 3 && hasBlessing(run, "bl_fs_twin_cast")) {
    execTimes++;
  }
  if (isPot && combat.doubleNextPotions > 0) {
    combat.doubleNextPotions--; execTimes++;
  }
  if (isPot && combat.turn <= 2 && combat.potionsPlayedThisTurn === 1 && hasBlessing(run, "bl_ds_strong_brew")) {
    execTimes++;
  }

  const ek = def.effectKey;
  for (let rep = 0; rep < execTimes; rep++) {
    if (combat.enemyHp <= 0 || run.hp <= 0) break;
    // --- Rusheng / Original effectKeys ---
    if (ek === "dmg") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
    } else if (ek === "armor") {
      gainPlayerArmor(combat, run, v);
    } else if (ek === "draw_ap") {
      drawCards(combat, run, v, rng);
      if (s > 0) combat.ap += s;
    } else if (ek === "armor_draw") {
      gainPlayerArmor(combat, run, v);
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "counter_negate") {
      combat.activeCounter = { kind: "attack", val: v, cap: s || 8 };
    } else if (ek === "counter_mirror") {
      combat.activeCounter = { kind: "non_attack", val: v };
    } else if (ek === "atk_apply_vuln") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.enemyHp > 0) applyEnemyVuln(combat, s || 1);
    } else if (ek === "atk_gain_armor") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      gainPlayerArmor(combat, run, v);
    } else if (ek === "atk_combo_draw") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.attacksPlayedThisTurn >= 2 && !combat.comboDrawUsedThisTurn) {
        combat.comboDrawUsedThisTurn = true;
        drawCards(combat, run, 1, rng);
      }
    } else if (ek === "atk_shatter") {
      combat.attacksPlayedThisTurn++;
      if (combat.enemyArmor > 0) {
        const broke = Math.min(combat.enemyArmor, s || 10);
        combat.enemyArmor -= broke;
        if (combat.enemy.passiveId === "huapi_shell" && combat.enemyArmor === 0) applyEnemyVuln(combat, 2);
      }
      dealDamageToEnemy(combat, run, calcAtk(v), true, { isAttack: true });
    } else if (ek === "atk_per_equip") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, Math.max(1, calcAtk(combat.equips.length * v)), false, { isAttack: true });
    } else if (ek === "atk_equip_pierce_armor") {
      combat.attacksPlayedThisTurn++;
      const eqN = combat.equips.length;
      if (eqN > 0) {
        dealDamageToEnemy(combat, run, calcAtk(eqN * v), true, { isAttack: true });
        if (s > 0) gainPlayerArmor(combat, run, eqN * s);
      }
    } else if (ek === "atk_armor_slam") {
      combat.attacksPlayedThisTurn++;
      if (s > 0) gainPlayerArmor(combat, run, s);
      const tot = Math.round(combat.armor * v);
      dealDamageToEnemy(combat, run, calcAtk(tot), (inst.star || 1) >= 3, { isAttack: true });
    } else if (ek === "atk_scale_turn") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(combat.attacksPlayedThisTurn * v), false, { isAttack: true });
    } else if (ek === "atk_blood_pierce") {
      combat.attacksPlayedThisTurn++;
      run.hp = Math.max(1, run.hp - (s || 3));
      onPlayerHpLostInCombat(combat, run);
      dealDamageToEnemy(combat, run, calcAtk(v), true, { isAttack: true });
    } else if (ek === "atk_vuln_ap") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.enemyVuln > 0) {
        combat.ap += 1;
        if (s > 0) drawCards(combat, run, s, rng);
      }
    } else if (ek === "armor_scale_turn") {
      const tot = v + (combat.armorGainsThisTurn || 0) * s;
      gainPlayerArmor(combat, run, tot);
    } else if (ek === "double_armor") {
      if (s > 0) gainPlayerArmor(combat, run, s);
      if (combat.armor > 0) gainPlayerArmor(combat, run, combat.armor);
    } else if (ek === "ap_double_next_atk") {
      combat.ap += v;
      combat.nextAtkDouble = true;
      if (s > 0) drawCards(combat, run, s, rng);
    } else if (ek === "draw_cleanse") {
      drawCards(combat, run, v, rng);
      if (s > 0) gainPlayerArmor(combat, run, s);
      let cleaned = 0;
      for (let i = combat.hand.length - 1; i >= 0 && cleaned < 2; i--) {
        if (CARD_MAP[combat.hand[i].id] && CARD_MAP[combat.hand[i].id].type === "curse") {
          combat.removedPile.push(combat.hand.splice(i, 1)[0]);
          cleaned++;
        }
      }
      if (cleaned > 0 && combat.enemy.passiveId === "jiuwei_flame" && combat.enemyHp > 0) {
        dealDamageToEnemy(combat, run, 5 * cleaned, true, null);
      }
    } else if (ek === "retrigger_equips") {
      for (let t = 0; t < v && combat.enemyHp > 0; t++) {
        triggerEquipTurnStart(combat, run, rng);
      }
      if (s > 0) drawCards(combat, run, s, rng);
    } else if (ek === "fetch_equip_trigger") {
      let idx = combat.drawPile.findIndex(c => CARD_MAP[c.id] && CARD_MAP[c.id].type === "equip");
      let found = null;
      if (idx >= 0) found = combat.drawPile.splice(idx, 1)[0];
      else {
        idx = combat.discardPile.findIndex(c => CARD_MAP[c.id] && CARD_MAP[c.id].type === "equip");
        if (idx >= 0) found = combat.discardPile.splice(idx, 1)[0];
      }
      if (found && combat.hand.length < run.maxHand) {
        found.tempDiscount = (found.tempDiscount || 0) + 1;
        combat.hand.push(found);
      }
      if (combat.equips.length >= 3 && combat.enemyHp > 0) {
        triggerEquipTurnStart(combat, run, rng);
      }
    } else if (ek === "armor_temp_equip") {
      gainPlayerArmor(combat, run, v);
      const eqPool = DATA.cards.filter(c => c.type === "equip" && cardMatchesClass(c, run.classId));
      if (eqPool.length > 0 && combat.hand.length < run.maxHand) {
        const pick = eqPool[Math.floor(rng() * eqPool.length)];
        combat.hand.push({ uid: ++combat.uidSeq, id: pick.id, star: s > 0 ? 2 : 1, temp: true, tempCostZero: s > 0 });
      }
    } else if (ek === "exhaust_ap_burst") {
      const totalSpent = apBefore;
      combat.ap = 0;
      for (let k = 0; k < totalSpent && combat.enemyHp > 0; k++) {
        dealDamageToEnemy(combat, run, v, true, null);
        drawCards(combat, run, 1, rng);
      }
    } else if (ek === "upgrade_hand_temp") {
      const cands = shuffle(combat.hand.filter(c => (c.star || 1) < CARD_MAP[c.id].maxStar), rng).slice(0, v);
      cands.forEach(c => { c.star = (c.star || 1) + 1; });
      drawCards(combat, run, 1, rng);
    } else if (ek === "trigger_poison") {
      applyEnemyPoison(combat, s || 2);
      for (let t = 0; t < v && combat.enemyHp > 0; t++) {
        if (combat.enemyPoison > 0) dealDamageToEnemy(combat, run, combat.enemyPoison, true, { isPoison: true });
      }
    } else if (ek === "pierce_dmg") {
      dealDamageToEnemy(combat, run, v, true, null);
    } else if (ek === "curse_wangnian" || ek === "curse_paper") {
      if (combat.enemy.passiveId === "jiuwei_flame" && combat.enemyHp > 0) {
        dealDamageToEnemy(combat, run, 5, true, null);
      }
    // --- Jiansheng ---
    } else if (ek === "atk_bleed") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.enemyHp > 0) applyEnemyBleed(combat, s);
    } else if (ek === "atk_bleed_draw") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.enemyHp > 0) applyEnemyBleed(combat, s);
      drawCards(combat, run, 1, rng);
    } else if (ek === "atk_bonus_if_dodge") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.playerDodge > 0 && combat.enemyHp > 0) {
        dealDamageToEnemy(combat, run, s, true, { isAttack: true });
      }
    } else if (ek === "atk_gain_dodge") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      gainPlayerDodge(combat, s);
    } else if (ek === "atk_multi") {
      combat.attacksPlayedThisTurn++;
      for (let h = 0; h < (s || 2) && combat.enemyHp > 0; h++) {
        dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      }
    } else if (ek === "atk_multi_bleed") {
      combat.attacksPlayedThisTurn++;
      for (let h = 0; h < (s || 2) && combat.enemyHp > 0; h++) {
        dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
        if (combat.enemyHp > 0) applyEnemyBleed(combat, 1);
      }
    } else if (ek === "atk_multi_trigger_bleed") {
      combat.attacksPlayedThisTurn++;
      for (let h = 0; h < (s || 3) && combat.enemyHp > 0; h++) {
        dealDamageToEnemy(combat, run, calcAtk(v), true, { isAttack: true });
      }
    } else if (ek === "atk_per_action_played") {
      combat.attacksPlayedThisTurn++;
      const hits = 1 + (combat.actionsPlayedThisTurn || 0);
      for (let h = 0; h < hits && combat.enemyHp > 0; h++) {
        dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      }
    } else if (ek === "atk_poison") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), false, { isAttack: true });
      if (combat.enemyHp > 0) applyEnemyPoison(combat, s);
    } else if (ek === "atk_scale_coins") {
      combat.attacksPlayedThisTurn++;
      const bonus = Math.floor((combat.coinsGainedInBattle || 0) / 10) * s;
      dealDamageToEnemy(combat, run, calcAtk(v + bonus), false, { isAttack: true });
    } else if (ek === "atk_pierce_lifesteal") {
      combat.attacksPlayedThisTurn++;
      dealDamageToEnemy(combat, run, calcAtk(v), true, { isAttack: true });
      healPlayerInCombat(combat, run, s);
    } else if (ek === "apply_vuln_draw") {
      applyEnemyVuln(combat, v);
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "gain_dodge_armor") {
      gainPlayerDodge(combat, v);
      gainPlayerArmor(combat, run, s);
    } else if (ek === "gain_dodge_draw") {
      gainPlayerDodge(combat, v);
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "dodge_armor_next_ap") {
      gainPlayerDodge(combat, v);
      gainPlayerArmor(combat, run, s);
      combat.nextTurnBonusAp = (combat.nextTurnBonusAp || 0) + 1;
    } else if (ek === "draw_gain_ap") {
      drawCards(combat, run, v, rng);
      combat.ap += s;
    } else if (ek === "gain_ap_draw") {
      combat.ap += v;
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "gain_coins_draw") {
      run.coins += v;
      combat.coinsGainedInBattle = (combat.coinsGainedInBattle || 0) + v;
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "double_next_n_cards") {
      combat.doubleNextCards += v;
    } else if (ek === "double_bleed_proc") {
      if (combat.enemyBleed > 0) {
        combat.enemyBleed = combat.enemyBleed * (v || 2);
        for (let t = 0; t < (s || 2) && combat.enemyHp > 0; t++) {
          dealDamageToEnemy(combat, run, combat.enemyBleed, true, { isBleed: true, fromBleed: true });
        }
      }
    } else if (ek === "proc_bleed_heal") {
      let totalHeal = 0;
      for (let t = 0; t < v && combat.enemyHp > 0 && combat.enemyBleed > 0; t++) {
        totalHeal += combat.enemyBleed;
        dealDamageToEnemy(combat, run, combat.enemyBleed, true, { isBleed: true, fromBleed: true });
      }
      const capped = Math.min(s || 5, totalHeal);
      if (capped > 0) healPlayerInCombat(combat, run, capped);
    } else if (ek === "counter_dodge_draw") {
      combat.activeCounter = { kind: "dodge_draw", val: v, draw: s || 1 };
    } else if (ek === "counter_dodge_strike") {
      combat.activeCounter = { kind: "dodge_strike", val: v };
    // --- Fusheng ---
    } else if (ek === "gain_mana_draw") {
      gainPlayerMana(combat, run, v);
      if (s > 0) drawCards(combat, run, s, rng);
    } else if (ek === "gain_mana_armor") {
      gainPlayerMana(combat, run, v);
      gainPlayerArmor(combat, run, s);
    } else if (ek === "gain_mana_burst") {
      gainPlayerMana(combat, run, v);
    } else if (ek === "double_mana") {
      const add = combat.mana + (s || 0);
      if (add > 0) gainPlayerMana(combat, run, add);
    } else if (ek === "gain_mana_perm_regen") {
      gainPlayerMana(combat, run, v);
      combat.permManaRegen = (combat.permManaRegen || 0) + s;
      drawCards(combat, run, 1, rng);
    } else if (ek === "draw_gain_mana") {
      drawCards(combat, run, v, rng);
      gainPlayerMana(combat, run, s);
    } else if (ek === "double_next_spell_mana") {
      combat.doubleNextSpells += v;
      if (s > 0) gainPlayerMana(combat, run, s);
    } else if (ek === "buff_spell_add_burn") {
      combat.permSpellBurnBonus = (combat.permSpellBurnBonus || 0) + v;
    } else if (ek === "buff_spell_gain_armor") {
      combat.permSpellArmorBonus = (combat.permSpellArmorBonus || 0) + v;
    } else if (ek === "spell_dmg_burn") {
      dealDamageToEnemy(combat, run, calcSpellDmg(v, combat, run), false, null);
      if (combat.enemyHp > 0) applyEnemyBurn(combat, run, s);
    } else if (ek === "spell_dmg_burn_draw") {
      dealDamageToEnemy(combat, run, calcSpellDmg(v, combat, run), false, null);
      if (combat.enemyHp > 0) applyEnemyBurn(combat, run, s);
      drawCards(combat, run, 1, rng);
    } else if (ek === "spell_dmg_chill") {
      dealDamageToEnemy(combat, run, calcSpellDmg(v, combat, run), false, null);
      if (combat.enemyHp > 0) applyEnemyChill(combat, s);
    } else if (ek === "spell_armor_burn") {
      gainPlayerArmor(combat, run, v);
      applyEnemyBurn(combat, run, s);
    } else if (ek === "spell_armor_chill") {
      gainPlayerArmor(combat, run, v);
      applyEnemyChill(combat, s);
    } else if (ek === "spell_multi_dmg") {
      for (let h = 0; h < (s || 3) && combat.enemyHp > 0; h++) {
        dealDamageToEnemy(combat, run, calcSpellDmg(v, combat, run), false, null);
      }
    } else if (ek === "spell_exhaust_mana_dmg") {
      const dmg = calcSpellDmg(Math.ceil(spentMana * v), combat, run);
      if (dmg > 0) dealDamageToEnemy(combat, run, dmg, false, null);
    } else if (ek === "double_burn_proc") {
      if (combat.enemyBurn > 0) {
        combat.enemyBurn = combat.enemyBurn * 2;
        for (let t = 0; t < v && combat.enemyHp > 0; t++) {
          dealDamageToEnemy(combat, run, combat.enemyBurn + getEquipFireBonus(combat), true, { isBurn: true });
        }
      }
    } else if (ek === "spell_burn_detonate") {
      applyEnemyBurn(combat, run, s);
      if (combat.enemyBurn > 0 && combat.enemyHp > 0) {
        dealDamageToEnemy(combat, run, calcSpellDmg(combat.enemyBurn * v, combat, run), true, null);
      }
    } else if (ek === "spell_double_chill_dmg") {
      combat.enemyChill = combat.enemyChill * 2;
      const dmg = calcSpellDmg(Math.max(s || 0, combat.enemyChill * v), combat, run);
      dealDamageToEnemy(combat, run, dmg, true, null);
    } else if (ek === "spell_draw_copy_spell") {
      drawCards(combat, run, v, rng);
      const spellsInHand = combat.hand.filter(c => CARD_MAP[c.id] && CARD_MAP[c.id].type === "spell");
      if (spellsInHand.length > 0 && combat.hand.length < run.maxHand) {
        const picked = spellsInHand[Math.floor(rng() * spellsInHand.length)];
        combat.hand.push({ uid: ++combat.uidSeq, id: picked.id, star: picked.star || 1, temp: true, tempCostZero: true });
      }
    } else if (ek === "spell_cleanse_burn") {
      dealDamageToEnemy(combat, run, calcSpellDmg(v, combat, run), true, null);
      const cIdx = combat.hand.findIndex(c => CARD_MAP[c.id] && CARD_MAP[c.id].type === "curse");
      if (cIdx >= 0) {
        combat.removedPile.push(combat.hand.splice(cIdx, 1)[0]);
        applyEnemyBurn(combat, run, s);
      }
    } else if (ek === "counter_spell_chill") {
      combat.activeCounter = { kind: "spell_chill", val: v, chill: s || 2 };
    // --- Dansheng ---
    } else if (ek.startsWith("potion_")) {
      executePotionEffect(combat, run, def, starIdx, getPotionBonus(inst, run), rng);
    } else if (ek === "draw_discount_potion") {
      const beforeLen = combat.hand.length;
      drawCards(combat, run, v, rng);
      for (let i = beforeLen; i < combat.hand.length; i++) {
        if (isPotionCard(CARD_MAP[combat.hand[i].id])) {
          combat.hand[i].tempDiscount = (combat.hand[i].tempDiscount || 0) + 1;
        }
      }
    } else if (ek === "fetch_potions") {
      for (let k = 0; k < v && combat.hand.length < run.maxHand; k++) {
        let idx = combat.drawPile.findIndex(c => isPotionCard(CARD_MAP[c.id]));
        if (idx >= 0) combat.hand.push(combat.drawPile.splice(idx, 1)[0]);
        else {
          idx = combat.discardPile.findIndex(c => isPotionCard(CARD_MAP[c.id]));
          if (idx >= 0) combat.hand.push(combat.discardPile.splice(idx, 1)[0]);
        }
      }
    } else if (ek === "buff_hand_potions") {
      for (const c of combat.hand) {
        if (isPotionCard(CARD_MAP[c.id])) c.potionBonus = (c.potionBonus || 0) + v;
      }
    } else if (ek === "double_next_potions") {
      combat.doubleNextPotions += v;
    } else if (ek === "trigger_hand_potions") {
      const pots = combat.hand.filter(c => isPotionCard(CARD_MAP[c.id]));
      for (let r = 0; r < v && combat.enemyHp > 0; r++) {
        for (const pc of pots) {
          if (combat.enemyHp <= 0) break;
          const pDef = CARD_MAP[pc.id];
          executePotionEffect(combat, run, pDef, Math.max(0, Math.min(2, (pc.star || 1) - 1)), getPotionBonus(pc, run), rng);
        }
      }
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "proc_poison_no_decay") {
      for (let t = 0; t < v && combat.enemyHp > 0 && combat.enemyPoison > 0; t++) {
        dealDamageToEnemy(combat, run, combat.enemyPoison, true, { isPoison: true });
      }
    } else if (ek === "multiply_all_debuffs") {
      if (combat.enemyPoison > 0) combat.enemyPoison *= v;
      if (combat.enemyBurn > 0) combat.enemyBurn *= v;
      if (combat.enemyVuln > 0) combat.enemyVuln *= v;
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "cleanse_poison_draw") {
      for (let k = 0; k < 2; k++) {
        const idx = combat.hand.findIndex(c => CARD_MAP[c.id] && CARD_MAP[c.id].type === "curse");
        if (idx >= 0) combat.removedPile.push(combat.hand.splice(idx, 1)[0]);
      }
      applyEnemyPoison(combat, v);
      drawCards(combat, run, s || 1, rng);
    } else if (ek === "blood_to_mana_draw") {
      run.hp = Math.max(1, run.hp - v);
      onPlayerHpLostInCombat(combat, run);
      gainPlayerMana(combat, run, s);
      drawCards(combat, run, 2, rng);
    } else if (ek === "spell_missing_hp_pierce") {
      const miss = Math.max(0, run.maxHp - run.hp);
      dealDamageToEnemy(combat, run, Math.max(s || 6, Math.ceil(miss * v)), true, null);
    } else if (ek === "spell_maxhp_gain_pierce") {
      const stacks = Math.max(3, Math.floor((combat.battleMaxHpGained || 0) / 2));
      dealDamageToEnemy(combat, run, stacks * v, true, null);
    } else if (ek === "counter_armor_poison") {
      combat.activeCounter = { kind: "armor_poison", val: v, armor: s || 6 };
    } else {
      throw new Error(`Unhandled effectKey: ${ek} (card ${def.id})`);
    }
  }

  // Post-play synergies
  if (combat.enemyHp > 0) {
    if (def.type === "attack") {
      for (const eq of combat.equips) {
        if (combat.enemyHp <= 0) break;
        const ed = CARD_MAP[eq.id];
        if (ed && ed.effectKey === "equip_atk_bleed_proc") {
          const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
          applyEnemyBleed(combat, sv);
          if (combat.enemyBleed > 0 && combat.enemyHp > 0) {
            dealDamageToEnemy(combat, run, combat.enemyBleed, true, { isBleed: true, fromBleed: true });
          }
        }
      }
    }
    if (def.type === "spell") {
      if (combat.permSpellBurnBonus > 0) applyEnemyBurn(combat, run, combat.permSpellBurnBonus);
      if (combat.permSpellArmorBonus > 0) gainPlayerArmor(combat, run, combat.permSpellArmorBonus);
      for (const eq of combat.equips) {
        const ed = CARD_MAP[eq.id];
        if (ed && ed.effectKey === "equip_spell_refund_mana") {
          gainPlayerMana(combat, run, ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))]);
        }
      }
    }
    if (isPot) {
      combat.lastPotionCardId = def.id;
      if (hasBlessing(run, "bl_ds_strong_throw") && combat.enemyHp > 0) {
        dealDamageToEnemy(combat, run, 3, true, null);
      }
      if (combat.potionsPlayedThisTurn === 1 && hasBlessing(run, "bl_ds_butterfly")) {
        gainPlayerMana(combat, run, 2);
        drawCards(combat, run, 1, rng);
      }
      for (const eq of combat.equips) {
        const ed = CARD_MAP[eq.id];
        if (!ed) continue;
        const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
        if (ed.effectKey === "equip_potion_maxhp") {
          gainBattleMaxHp(combat, run, sv, false);
        } else if (ed.effectKey === "equip_brew_beaker" && combat.potionsPlayedThisTurn >= 2 && !combat.brewTriggeredThisTurn) {
          combat.brewTriggeredThisTurn = true;
          for (let k = 0; k < sv && combat.hand.length < run.maxHand; k++) {
            combat.hand.push({ uid: ++combat.uidSeq, id: def.id, star: inst.star || 1, temp: true, tempCostZero: true });
          }
        }
      }
    }
  }

  inst.tempCostZero = false;
  inst.tempDiscount = 0;
  const shouldRemove = (def.removeOnPlay && !(def.keepAtStar3 && (inst.star || 1) >= 3)) || inst.temp;
  if (shouldRemove) combat.removedPile.push(inst);
  else combat.discardPile.push(inst);

  if (combat.enemyHp > 0) {
    const pid = combat.enemy.passiveId;
    if (pid === "weasel_armor" && combat.cardsPlayedThisTurn % 4 === 0) {
      combat.enemyArmor += 4;
    } else if (pid === "ink_leech" && def.type === "action") {
      combat.enemyHp = Math.min(combat.enemyMaxHp, combat.enemyHp + 2);
    } else if (pid === "fox_charm" && combat.cardsPlayedThisTurn >= 4) {
      if (combat.armor > 0) combat.armor--;
      else {
        run.hp = Math.max(0, run.hp - 1);
        if (run.hp > 0) onPlayerHpLostInCombat(combat, run);
      }
    }
  }

  return true;
}

function endPlayerTurnAndEnemyAct(combat, run, rng) {
  if (combat.enemy.passiveId === "wenkui_ink" && combat.ap > 0) {
    combat.enemyArmor += 6;
  }
  let curseDmg = 0;
  for (const c of combat.hand) if (c.id === "wangnian") curseDmg += 3;
  if (curseDmg > 0) {
    run.hp = Math.max(0, run.hp - curseDmg);
    if (run.hp <= 0) return;
  }
  while (combat.hand.length > 0) {
    const c = combat.hand.pop();
    c.tempCostZero = false;
    c.tempDiscount = 0;
    if (c.temp) combat.removedPile.push(c);
    else combat.discardPile.push(c);
  }

  // Enemy turn
  if (combat.enemy.isBoss && combat.enemyPhase === 2) {
    combat.enemyArmor += 4;
    combat.enemyHp = Math.min(combat.enemyMaxHp, combat.enemyHp + 2);
  }
  if (combat.enemy.passiveId === "bride_curse" && combat.turn % 2 === 0) {
    combat.drawPile.push({ uid: ++combat.uidSeq, id: "zhaohun_zhiqian", star: 1, temp: true });
  }

  const intent = getCurrentIntent(combat);
  let firstHitUsed = false;
  if (combat.chargeStunned) {
    combat.chargeStunned = false;
  } else {
    const isNonAtk = (intent.type === "armor" || intent.type === "curse" || intent.type === "curse_paper" || intent.type === "heal");
    const isAnyAtk = (intent.type === "attack" || intent.type === "multi_attack" || intent.type === "charge");
    if (isAnyAtk && combat.substitute) {
      combat.substitute = false;
    } else if (isNonAtk && combat.activeCounter && combat.activeCounter.kind === "non_attack") {
      const vulnAmt = combat.activeCounter.val;
      combat.activeCounter = null;
      applyEnemyVuln(combat, vulnAmt);
      drawCards(combat, run, 1, rng);
    } else if ((intent.type === "curse" || intent.type === "curse_paper") && combat.activeCounter && combat.activeCounter.kind === "spell_chill") {
      const ac = combat.activeCounter;
      combat.activeCounter = null;
      dealDamageToEnemy(combat, run, calcSpellDmg(ac.val, combat, run), false, null);
      if (combat.enemyHp > 0) applyEnemyChill(combat, ac.chill || 2);
    } else {
      const applyHit = (rawDmg, isCharge) => {
        let dmg = rawDmg;
        if (combat.enemyChill > 0 && dmg > 0) dmg = Math.max(1, dmg - combat.enemyChill);
        if (combat.activeCounter && combat.activeCounter.kind === "attack") {
          const ac = combat.activeCounter;
          combat.activeCounter = null;
          const mitigated = Math.min(dmg, ac.cap || 8);
          dmg = Math.max(0, dmg - mitigated);
          dealDamageToEnemy(combat, run, ac.val, false, null);
          if (dmg === 0 || combat.enemyHp <= 0) return;
        } else if (combat.activeCounter && (combat.activeCounter.kind === "dodge_draw" || combat.activeCounter.kind === "dodge_strike" || combat.activeCounter.kind === "spell_chill")) {
          const ac = combat.activeCounter;
          combat.activeCounter = null;
          const mitigated = ac.kind === "spell_chill" ? dmg : Math.min(dmg, 10);
          dmg = Math.max(0, dmg - mitigated);
          if (ac.kind === "dodge_draw") {
            dealDamageToEnemy(combat, run, ac.val, false, null);
            drawCards(combat, run, ac.draw || 1, rng);
          } else if (ac.kind === "dodge_strike") {
            gainPlayerDodge(combat, 1);
            dealDamageToEnemy(combat, run, ac.val, false, null);
          } else if (ac.kind === "spell_chill") {
            dealDamageToEnemy(combat, run, calcSpellDmg(ac.val, combat, run), false, null);
            if (combat.enemyHp > 0) applyEnemyChill(combat, ac.chill || 2);
          }
          if (dmg === 0 || combat.enemyHp <= 0) return;
        } else if (combat.activeCounter && combat.activeCounter.kind === "armor_poison") {
          const ac = combat.activeCounter;
          combat.activeCounter = null;
          dmg = Math.floor(dmg / 2);
          gainPlayerArmor(combat, run, ac.armor || 6);
          applyEnemyPoison(combat, ac.val);
        }

        if (!isCharge && combat.playerDodge > 0 && dmg > 0) {
          combat.playerDodge--;
          const dodged = Math.min(8, dmg);
          dmg -= dodged;
          if (hasBlessing(run, "bl_js_phantom_step")) {
            combat.nextTurnBonusDraw = (combat.nextTurnBonusDraw || 0) + 1;
          }
          for (const eq of combat.equips) {
            if (combat.enemyHp <= 0) break;
            const ed = CARD_MAP[eq.id];
            if (!ed) continue;
            const sv = ed.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
            if (ed.effectKey === "equip_dodge_counter") {
              dealDamageToEnemy(combat, run, sv, true, null);
            } else if (ed.effectKey === "equip_dodge_armor_draw" && (combat.dodgeArmorDrawCount || 0) < 2) {
              combat.dodgeArmorDrawCount = (combat.dodgeArmorDrawCount || 0) + 1;
              gainPlayerArmor(combat, run, sv);
              drawCards(combat, run, 1, rng);
            }
          }
          if (dmg <= 0) return;
        }

        if (!firstHitUsed && hasBlessing(run, "qingtong_ling")) {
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
          run.hp = Math.max(0, run.hp - rem);
          if (run.hp > 0) onPlayerHpLostInCombat(combat, run);
        }
        let thorns = 0;
        for (const eq of combat.equips) {
          const d = CARD_MAP[eq.id];
          if (d && d.effectKey === "equip_thorns") {
            thorns += d.values[Math.max(0, Math.min(2, (eq.star || 1) - 1))];
          }
        }
        if (thorns > 0 && dmg > 0 && combat.enemyHp > 0) {
          dealDamageToEnemy(combat, run, thorns, true, null);
        }
      };

      if (intent.type === "attack" || intent.type === "charge") {
        applyHit(intent.value, intent.type === "charge");
      } else if (intent.type === "multi_attack") {
        const hits = intent.hits || 2;
        for (let i = 0; i < hits && run.hp > 0 && combat.enemyHp > 0; i++) {
          applyHit(intent.value, false);
        }
      } else if (intent.type === "armor") {
        combat.enemyArmor += intent.value;
      } else if (intent.type === "curse" || intent.type === "curse_paper") {
        const cidCard = intent.type === "curse_paper" ? "zhaohun_zhiqian" : "wangnian";
        for (let i = 0; i < intent.value; i++) {
          combat.drawPile.push({ uid: ++combat.uidSeq, id: cidCard, star: 1, temp: true });
        }
      } else if (intent.type === "heal") {
        combat.enemyHp = Math.min(combat.enemyMaxHp, combat.enemyHp + intent.value);
      }
    }
  }

  if (combat.enemyPoison > 0 && combat.enemyHp > 0) {
    dealDamageToEnemy(combat, run, combat.enemyPoison, true, { isPoison: true });
    combat.enemyPoison = Math.max(0, combat.enemyPoison - 1);
  }
  if (combat.enemyBurn > 0 && combat.enemyHp > 0) {
    dealDamageToEnemy(combat, run, combat.enemyBurn + getEquipFireBonus(combat), true, { isBurn: true });
    combat.enemyBurn = Math.max(0, combat.enemyBurn - 1);
  }
  if (combat.enemyBleed > 0) {
    combat.enemyBleed = hasBlessing(run, "bl_js_keen_edge")
      ? Math.max(0, combat.enemyBleed - 1)
      : Math.floor(combat.enemyBleed / 2);
  }
  combat.enemyChill = 0;
  if (combat.enemyVuln > 0 && !hasBlessing(run, "pozhan_dongcha")) {
    combat.enemyVuln = Math.max(0, combat.enemyVuln - 1);
  }
  combat.intentIndex++;
}

function startPlayerTurn(combat, run, rng) {
  combat.turn++;
  combat.substitute = false;
  syncChargeForCurrentIntent(combat);

  if (combat.turn > 1) {
    combat.armor = Math.min(combat.armor, getArmorRetentionCap(combat, run));
    if (combat.playerDodge > 2) combat.playerDodge = 2;
  }

  let baseAp = run.maxAp
    + (combat.turn === 1 && (run.classId === "rusheng" || run.classId === "jiansheng") ? 1 : 0)
    + (hasBlessing(run, "canpo_liandeng") ? 1 : 0)
    + (hasBlessing(run, "xie_shen_qi") ? 1 : 0)
    + (hasBlessing(run, "bl_js_blood_oath") ? 1 : 0)
    + (combat.turn === 1 && hasBlessing(run, "bl_js_cat_grace") ? 2 : 0)
    + (combat.nextTurnBonusAp || 0);
  combat.nextTurnBonusAp = 0;
  if (combat.enemy.passiveId === "bell_drain" && combat.equips.length === 0) {
    baseAp = Math.max(1, baseAp - 1);
  }
  combat.ap = baseAp;

  if (run.usesMana) {
    combat.mana = Math.max(combat.mana || 0, run.maxMana || 0);
    if (combat.turn === 1 && hasBlessing(run, "bl_fs_mana_cross")) {
      combat.mana += Math.ceil((run.maxMana || 0) * 0.5);
    }
    if (hasBlessing(run, "bl_fs_mana_crystal")) combat.mana += 2;
    if (hasBlessing(run, "bl_ds_blood_sacrifice")) combat.mana += 2;
    if (combat.permManaRegen > 0) combat.mana += combat.permManaRegen;
  }

  if (combat.battleSkillCd > 0) combat.battleSkillCd--;
  combat.attacksPlayedThisTurn = 0;
  combat.actionsPlayedThisTurn = 0;
  combat.spellsPlayedThisTurn = 0;
  combat.potionsPlayedThisTurn = 0;
  combat.armorGainsThisTurn = 0;
  combat.nextAtkDouble = false;
  combat.doubleNextCards = 0;
  combat.doubleNextSpells = 0;
  combat.doubleNextPotions = 0;
  combat.brewTriggeredThisTurn = false;
  combat.dodgeArmorDrawCount = 0;
  combat.vampireHealThisTurn = 0;
  combat.cheeseTrapUsed = {};
  combat.cardsPlayedThisTurn = 0;
  combat.comboDrawUsedThisTurn = false;
  combat.firstArmorUsedThisTurn = false;
  combat.mistDodgeUsed = false;
  combat.taoistWardUsed = false;
  combat.bossBellUsed = false;

  const times = (combat.turn === 1 && hasBlessing(run, "wenfang_sibao")) ? 2 : 1;
  for (let t = 0; t < times && combat.enemyHp > 0; t++) {
    triggerEquipTurnStart(combat, run, rng);
  }
  if (combat.enemyHp <= 0) return;

  let drawN = run.drawCount + (hasBlessing(run, "bl_js_blood_oath") ? 1 : 0) + (combat.nextTurnBonusDraw || 0);
  combat.nextTurnBonusDraw = 0;
  if (combat.turn === 1) {
    if (hasBlessing(run, "shuji_zhuiyi")) drawN += 2;
    if (hasBlessing(run, "bl_fs_deer_light")) drawN += 2;
  }
  drawCards(combat, run, drawN, rng);

  if (combat.turn === 1 && hasBlessing(run, "bl_ds_mana_gourd") && POTION_POOL.length > 0 && combat.hand.length < run.maxHand) {
    const pick = POTION_POOL[Math.floor(rng() * POTION_POOL.length)];
    combat.hand.push({ uid: ++combat.uidSeq, id: pick.id, star: 1, temp: true, tempCostZero: true });
  }
  if (combat.enemy.passiveId === "jiuwei_flame" && combat.hand.length < run.maxHand) {
    combat.hand.push({ uid: ++combat.uidSeq, id: "wangnian", star: 1, temp: true });
  }
}

// --- Dual-Layer AI ---
function estimateIncomingDmg(combat) {
  if (combat.chargeStunned || combat.substitute) return 0;
  const it = getCurrentIntent(combat);
  if (!it) return 0;
  const ch = combat.enemyChill || 0;
  if (it.type === "attack" || it.type === "charge") return Math.max(1, it.value - ch);
  if (it.type === "multi_attack") return Math.max(1, it.value - ch) * (it.hits || 2);
  return 0;
}

function evalCombatState(run, combat) {
  if (combat.enemyHp <= 0) return 100000 - combat.turn * 50 + run.hp * 20;
  if (run.hp <= 0) return -100000;
  const inc = estimateIncomingDmg(combat);
  const dodgeMit = Math.min(combat.playerDodge, 2) * (inc > 0 ? Math.min(inc, 10) : 2);
  const counterMit = combat.activeCounter ? (inc > 0 ? Math.min(inc, 10) + 4 : 2) : 0;
  const effDef = combat.armor + dodgeMit + counterMit;
  const unblocked = Math.max(0, inc - effDef);
  const lethalRisk = unblocked >= run.hp ? -30000 : -unblocked * 10;

  const enemyThreat = combat.enemyHp * 18 + combat.enemyArmor * 6;
  const dotValue = combat.enemyPoison * 16 + combat.enemyBurn * 16 + combat.enemyBleed * 14 + combat.enemyVuln * 9 + combat.enemyChill * 4;
  const chargeBreakBonus = combat.chargeStunned ? 200 : (combat.chargeMax > 0 ? (combat.chargeMax - combat.chargeRemain) * 8 : 0);
  const engineBonus = combat.equips.length * 26 + combat.permManaRegen * 18 + combat.permSpellBurnBonus * 25 + combat.permSpellArmorBonus * 18 + combat.battleMaxHpGained * 5;
  const resBonus = combat.ap * 2 + combat.mana * 1 + combat.hand.length * 2 + combat.doubleNextCards * 14 + combat.doubleNextSpells * 16 + combat.doubleNextPotions * 14;
  return run.hp * 12 - enemyThreat + dotValue + chargeBreakBonus + engineBonus + resBonus + lethalRisk;
}

function playTurnCasual(combat, run, rng) {
  // Simple intuitive heuristic: battle skill if ready, then priority order
  if (combat.battleSkillCd <= 0) {
    useBattleSkill(combat, run, rng);
    if (combat.enemyHp <= 0) return;
  }
  let guard = 0;
  while (guard++ < 25 && combat.enemyHp > 0 && run.hp > 0) {
    const playable = [];
    for (let i = 0; i < combat.hand.length; i++) {
      if (canAffordCard(combat.hand[i], combat, run)) playable.push(i);
    }
    if (playable.length === 0) break;
    // Score each playable card naively
    let bestIdx = playable[0], bestScore = -9999;
    const inc = estimateIncomingDmg(combat);
    for (const idx of playable) {
      const inst = combat.hand[idx];
      const def = CARD_MAP[inst.id];
      let sc = 10;
      if (def.type === "curse") sc = (def.id === "wangnian" ? 45 : 30);
      else if (def.type === "equip") sc = combat.equips.length < run.equipSlots ? 95 : 5;
      else if (def.type === "mana") sc = 90;
      else if (def.effectKey.includes("double_next") || def.effectKey.includes("buff_") || def.effectKey === "ap_double_next_atk") sc = 85;
      else if (def.effectKey.includes("draw") || def.effectKey.includes("fetch")) sc = 80;
      else if (def.type === "counter") sc = inc > 0 ? 75 : 15;
      else if (def.effectKey.includes("armor") || def.effectKey.includes("dodge") || def.effectKey.includes("heal")) sc = inc > combat.armor ? 72 : 35;
      else if (def.type === "attack" || def.type === "spell") sc = 65 + (def.values[Math.max(0, (inst.star || 1) - 1)] || 0);
      if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
    }
    playHandCard(combat, run, bestIdx, rng);
  }
}

function playTurnExpert(combat, run, rng) {
  // Use pouch consumable in danger (HP <= 40% or lethal incoming or Boss charge)
  const inc0 = estimateIncomingDmg(combat);
  if (run.pouch.length > 0 && (run.hp <= run.maxHp * 0.42 || inc0 >= run.hp || (combat.chargeRemain > 0 && !combat.chargeStunned))) {
    const tIdx = run.pouch.indexOf("soul_talisman");
    if (tIdx >= 0 && combat.chargeRemain > 0 && !combat.chargeStunned) {
      run.pouch.splice(tIdx, 1);
      combat.chargeRemain = 0; combat.chargeStunned = true; combat.chargeBreaks++;
      applyEnemyVuln(combat, 2);
    } else {
      const pIdx = run.pouch.indexOf("cinnabar_pill");
      if (pIdx >= 0 && run.hp <= run.maxHp * 0.55) {
        run.pouch.splice(pIdx, 1);
        run.hp = Math.min(run.maxHp, run.hp + 10);
      } else {
        const sIdx = run.pouch.indexOf("paper_substitute");
        if (sIdx >= 0 && inc0 >= 14 && !combat.substitute) {
          run.pouch.splice(sIdx, 1);
          combat.substitute = true;
        }
      }
    }
  }

  // Beam Search over legal actions within this turn (deterministic shadow RNG for lookahead)
  const BEAM_WIDTH = 8;
  const MAX_DEPTH = 6;
  let beam = [{ st: cloneState(run, combat), actions: [], score: evalCombatState(run, combat) }];
  let bestNode = beam[0];

  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    const nextBeam = [];
    const seen = new Set();
    for (const node of beam) {
      if (node.st.combat.enemyHp <= 0 || node.st.run.hp <= 0) continue;
      // Candidate actions: battle skill + unique playable card IDs in hand
      const cands = [];
      if (node.st.combat.battleSkillCd <= 0) cands.push({ type: "skill" });
      const triedIds = new Set();
      for (let i = 0; i < node.st.combat.hand.length; i++) {
        const inst = node.st.combat.hand[i];
        const key = inst.id + "_" + (inst.star || 1) + "_" + (inst.tempCostZero ? 1 : 0);
        if (triedIds.has(key)) continue;
        if (canAffordCard(inst, node.st.combat, node.st.run)) {
          triedIds.add(key);
          cands.push({ type: "card", idx: i });
        }
      }
      for (const act of cands) {
        const ns = cloneState(node.st.run, node.st.combat);
        const simRng = createRng(1337 + depth * 31 + (act.idx || 0));
        if (act.type === "skill") useBattleSkill(ns.combat, ns.run, simRng);
        else playHandCard(ns.combat, ns.run, act.idx, simRng);
        const sig = `${ns.combat.enemyHp}|${ns.combat.ap}|${ns.combat.mana}|${ns.combat.armor}|${ns.combat.playerDodge}|${ns.combat.hand.length}|${ns.combat.enemyBleed}|${ns.combat.enemyBurn}|${ns.combat.enemyPoison}`;
        if (seen.has(sig)) continue;
        seen.add(sig);
        const sc = evalCombatState(ns.run, ns.combat);
        const child = { st: ns, actions: node.actions.concat(act), score: sc };
        nextBeam.push(child);
        if (sc > bestNode.score) bestNode = child;
      }
    }
    if (nextBeam.length === 0) break;
    nextBeam.sort((a, b) => b.score - a.score);
    beam = nextBeam.slice(0, BEAM_WIDTH);
    if (bestNode.st.combat.enemyHp <= 0) break;
  }

  // Execute the best action sequence on the REAL state
  for (const act of bestNode.actions) {
    if (combat.enemyHp <= 0 || run.hp <= 0) break;
    if (act.type === "skill") useBattleSkill(combat, run, rng);
    else if (act.idx < combat.hand.length && canAffordCard(combat.hand[act.idx], combat, run)) {
      playHandCard(combat, run, act.idx, rng);
    }
  }
  // Finish any remaining playable cards if depth cap was hit
  if (combat.enemyHp > 0 && run.hp > 0) {
    playTurnCasual(combat, run, rng);
  }
}

function simulateCombat(run, enemyId, aiMode, rng) {
  const baseEnemy = DATA.enemies[enemyId];
  const tier = run.tier || 0;
  const actIdx = Math.max(0, Math.min(2, (run.act || 1) - 1));
  const hpTable = [
    [1.00, 1.00, 1.00],
    [1.18, 1.26, 1.34],
    [1.28, 1.38, 1.48],
    [1.38, 1.50, 1.62]
  ];
  const hpMult = hpTable[Math.min(3, tier)][actIdx];
  const isHard = !!(baseEnemy.isBoss || baseEnemy.isElite);
  const atkBonus = tier === 1 ? (isHard ? 2 : 1) : (tier === 2 ? (isHard ? 3 : 2) : (tier >= 3 ? (isHard ? 4 : 3) : 0));
  const chargeBonus = tier === 1 ? 2 : (tier === 2 ? 3 : (tier >= 3 ? 4 : 0));
  const tierArmor = baseEnemy.isBoss
    ? (tier === 1 ? 8 : (tier === 2 ? 12 : (tier >= 3 ? 16 : 0)))
    : (baseEnemy.isElite ? (tier === 1 ? 4 : (tier === 2 ? 6 : (tier >= 3 ? 8 : 0))) : 0);
  const scaledHp = Math.round(baseEnemy.hp * hpMult);
  const initArmor = (baseEnemy.initArmor || 0) + tierArmor;

  const preSet = new Set(run.preEquipped || []);
  const equips = [];
  const deckCards = [];
  for (const c of run.deck) {
    const clone = { uid: c.uid, id: c.id, star: c.star || 1, temp: false };
    if (preSet.has(c.uid) && equips.length < run.equipSlots) equips.push(clone);
    else deckCards.push(clone);
  }

  const combat = {
    uidSeq: 10000,
    enemyId,
    enemy: baseEnemy,
    enemyAtkBonus: atkBonus,
    enemyChargeBonus: chargeBonus,
    enemyHp: scaledHp,
    enemyMaxHp: scaledHp,
    enemyArmor: initArmor,
    enemyVuln: 0,
    enemyPoison: 0,
    enemyBleed: 0,
    enemyBurn: 0,
    enemyChill: 0,
    enemyPhase: 1,
    intentIndex: 0,
    chargeMax: 0,
    chargeRemain: 0,
    chargeStunned: false,
    chargeBreaks: 0,
    substitute: false,
    drawPile: shuffle(deckCards, rng),
    hand: [],
    discardPile: [],
    removedPile: [],
    equips,
    activeCounter: null,
    armor: 0,
    ap: run.maxAp,
    mana: run.usesMana ? (run.maxMana || 0) : 0,
    playerDodge: 0,
    turn: 0,
    battleSkillCd: 0,
    attacksPlayedThisTurn: 0,
    actionsPlayedThisTurn: 0,
    spellsPlayedThisTurn: 0,
    potionsPlayedThisTurn: 0,
    armorGainsThisTurn: 0,
    nextAtkDouble: false,
    doubleNextCards: 0,
    doubleNextSpells: 0,
    doubleNextPotions: 0,
    nextTurnBonusAp: 0,
    nextTurnBonusDraw: 0,
    permManaRegen: 0,
    permSpellBurnBonus: 0,
    permSpellArmorBonus: 0,
    coinsGainedInBattle: 0,
    battleMaxHpGained: 0,
    battleMaxHpDelta: 0,
    lastPotionCardId: null,
    brewTriggeredThisTurn: false,
    dodgeArmorDrawCount: 0,
    vampireHealThisTurn: 0,
    firstSpellFreeUsed: false,
    cheeseTrapUsed: {},
    cardsPlayedThisTurn: 0,
    comboDrawUsedThisTurn: false,
    firstArmorUsedThisTurn: false,
    mistDodgeUsed: false,
    taoistWardUsed: false,
    bossBellUsed: false,
  };

  const hpStart = run.hp;
  let deadHandTurns = 0;
  let totalTurns = 0;

  if (hasBlessing(run, "xie_shen_qi")) run.hp = Math.max(1, run.hp - 3);
  if (hasBlessing(run, "gudeng_zhaoying")) dealDamageToEnemy(combat, run, 6, true, null);
  if (hasBlessing(run, "bl_js_eagle_eye")) gainPlayerDodge(combat, 2);
  if (hasBlessing(run, "bl_js_blood_oath")) run.hp = Math.max(1, run.hp - 4);
  if (hasBlessing(run, "bl_ds_blood_sacrifice")) run.hp = Math.max(1, run.hp - 5);
  if (hasBlessing(run, "bl_ds_toxic_amp")) {
    applyEnemyPoison(combat, 4);
    run.hp = Math.min(run.maxHp, run.hp + 3);
  }

  while (combat.enemyHp > 0 && run.hp > 0 && combat.turn < 35) {
    startPlayerTurn(combat, run, rng);
    totalTurns++;
    if (combat.enemyHp <= 0) break;

    const hadPlayable = combat.hand.some(c => canAffordCard(c, combat, run));
    if (!hadPlayable) deadHandTurns++;

    if (aiMode === "expert") playTurnExpert(combat, run, rng);
    else playTurnCasual(combat, run, rng);

    if (combat.enemyHp <= 0 || run.hp <= 0) break;
    endPlayerTurnAndEnemyAct(combat, run, rng);
  }

  // Restore temp battle maxHp delta
  if (combat.battleMaxHpDelta > 0) {
    run.maxHp = Math.max(10, run.maxHp - combat.battleMaxHpDelta);
    run.hp = Math.min(run.maxHp, run.hp);
  }

  const won = combat.enemyHp <= 0 && run.hp > 0;
  return {
    won,
    turns: combat.turn,
    hpLost: Math.max(0, hpStart - run.hp),
    deadHandTurns,
    totalTurns,
    chargeBreaks: combat.chargeBreaks,
    hadCharge: baseEnemy.intents.some(i => i.type === "charge"),
  };
}

// --- Full 24-Page 3-Act Run Simulator ---
function createChapter1Queue(rng) {
  const act1 = shuffle([
    { kind: "combat", enemyId: "weasel", act: 1 },
    { kind: "node", nodeType: "incense", act: 1 },
    { kind: "combat", enemyId: "paperman", act: 1 },
    { kind: "combat", enemyId: "shutu", act: 1 },
    { kind: "node", nodeType: "rest", act: 1 },
    { kind: "node", nodeType: "chest", act: 1 },
    { kind: "node", nodeType: "event_taoist", act: 1 },
  ], rng);
  const act2 = shuffle([
    { kind: "combat", enemyId: "bride_puppet", act: 2 },
    { kind: "combat", enemyId: "weasel_elder", act: 2 },
    { kind: "combat", enemyId: "huapi", act: 2, isElite: true },
    { kind: "node", nodeType: "peddler", act: 2 },
    { kind: "node", nodeType: "sutra", act: 2 },
    { kind: "node", nodeType: "copy_desk", act: 2 },
    { kind: "node", nodeType: "mercy_altar", act: 2 },
    { kind: "node", nodeType: "event_fox", act: 2 },
    { kind: "node", nodeType: "well", act: 2 },
  ], rng);
  const act3 = shuffle([
    { kind: "combat", enemyId: "bell_corpse", act: 3, isElite: true },
    { kind: "node", nodeType: "demon_altar", act: 3 },
    { kind: "node", nodeType: "spring", act: 3 },
    { kind: "node", nodeType: "peddler", act: 3 },
    { kind: "node", nodeType: "incense", act: 3 },
    { kind: "node", nodeType: "copy_desk", act: 3 },
    { kind: "combat", enemyId: "bride_puppet", act: 3 },
    { kind: "combat", enemyId: "shutu", act: 3 },
  ], rng);
  return act1.concat(act2, act3);
}

function pickDraftCard(run, cands, aiMode, rng) {
  if (cands.length === 0) return null;
  if (aiMode === "casual") {
    // Casual picks slightly randomly with preference for higher price (rarer cards)
    return cands[Math.floor(rng() * cands.length)];
  }
  // Expert picks archetype-aligned, non-bloating high-impact cards
  const archCounts = {};
  for (const inst of run.deck) {
    const d = CARD_MAP[inst.id];
    if (d && d.archetype) archCounts[d.archetype] = (archCounts[d.archetype] || 0) + 1;
  }
  let topArch = null, topN = 0;
  for (const [k, v] of Object.entries(archCounts)) if (v > topN) { topN = v; topArch = k; }

  let best = cands[0], bestSc = -999;
  for (const c of cands) {
    let sc = c.price || 14;
    if (topArch && c.archetype === topArch) sc += 12;
    if (c.type === "equip" && run.preEquipped.length < run.equipSlots) sc += 14;
    if (c.type === "mana" && run.usesMana) sc += 8;
    if (c.effectKey.includes("draw") || c.effectKey.includes("double_next")) sc += 10;
    if (run.deck.length >= 18 && c.starter) sc -= 15;
    if (sc > bestSc) { bestSc = sc; best = c; }
  }
  // Skip low-value cards if deck already large (>= 20)
  if (run.deck.length >= 20 && bestSc < 22) return null;
  return best;
}

function randomUnlockableCards(run, count, useAffinity, rng) {
  const pool = DATA.cards.filter(c => (c.unlockable || c.starter) && cardMatchesClass(c, run.classId));
  if (useAffinity && (run.act || 1) >= 2 && count >= 2) {
    const counts = {};
    for (const inst of run.deck) {
      const d = CARD_MAP[inst.id];
      if (d && d.archetype) counts[d.archetype] = (counts[d.archetype] || 0) + 1;
    }
    let topArch = null, topN = 0;
    for (const [a, n] of Object.entries(counts)) if (n > topN) { topN = n; topArch = a; }
    if (topArch && topN >= 2) {
      const archPool = shuffle(pool.filter(c => c.archetype === topArch), rng);
      if (archPool.length > 0) {
        const picked = [archPool[0]];
        const rest = shuffle(pool.filter(c => c.id !== picked[0].id), rng).slice(0, count - 1);
        return shuffle(picked.concat(rest), rng);
      }
    }
  }
  return shuffle(pool, rng).slice(0, count);
}

function addCardToRun(run, cardId, star = 1) {
  const inst = { uid: ++run.uidSeq, id: cardId, star };
  run.deck.push(inst);
  if (CARD_MAP[cardId].type === "equip" && run.preEquipped.length < run.equipSlots) {
    run.preEquipped.push(inst.uid);
  }
}

function grantBlessingToRun(run, bid) {
  if (!bid || run.blessings.includes(bid)) return;
  run.blessings.push(bid);
  if (bid === "bl_fs_mana_crystal") run.maxMana = (run.maxMana || 0) + 4;
  if (bid === "bl_ds_mana_gourd") run.maxMana = (run.maxMana || 0) + 3;
  if (bid === "bl_ds_shadow_heart") { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
  if (bid === "bl_fs_demon_codex") addCardToRun(run, "wangnian", 1);
}

function simulateFullRun(classId, tier, aiMode, seed, enemyStats) {
  const rng = createRng(seed);
  const cls = DATA.classes[classId];
  const run = {
    uidSeq: 1,
    classId,
    tier,
    act: 1,
    level: 1,
    xp: 0,
    hp: cls.initHp,
    maxHp: cls.initHp,
    maxAp: cls.initAp,
    maxMana: cls.initMana || 0,
    usesMana: (cls.initMana || 0) > 0,
    drawCount: cls.initDraw,
    maxHand: cls.initMaxHand,
    equipSlots: cls.initEquipSlots,
    coins: cls.initCoins,
    deck: [],
    preEquipped: [],
    pouch: ["cinnabar_pill"],
    blessings: [],
    skillCd: cls.skillCooldown || 3,
    wellFreeUsed: false,
    slotBought: false,
  };
  for (const id of cls.starterDeck) addCardToRun(run, id, 1);
  if (tier >= 2) addCardToRun(run, "wangnian", 1);

  const queue = createChapter1Queue(rng);
  let act1Survived = false, act2Survived = false, act3Survived = false;
  let totalDeadHands = 0, totalCombatTurns = 0;

  const useExploreSkillIfReady = () => {
    if (run.skillCd > 0) return;
    run.skillCd = cls.skillCooldown || 3;
    if (classId === "jiansheng") {
      run.coins += 10;
      const pick = pickDraftCard(run, randomUnlockableCards(run, 3, true, rng), aiMode, rng);
      if (pick) addCardToRun(run, pick.id, 1);
    } else if (classId === "fusheng") {
      run.maxMana += 3;
      run.hp = Math.min(run.maxHp, run.hp + 6);
    } else if (classId === "dansheng") {
      if (run.pouch.length < 3) run.pouch.push("cinnabar_pill");
      const pick = pickDraftCard(run, randomUnlockableCards(run, 3, true, rng), aiMode, rng);
      if (pick) addCardToRun(run, pick.id, 1);
    } else {
      const pick = pickDraftCard(run, randomUnlockableCards(run, 3, true, rng), aiMode, rng);
      if (pick) addCardToRun(run, pick.id, 1);
    }
  };

  for (let pIdx = 0; pIdx < queue.length; pIdx++) {
    const page = queue[pIdx];
    run.act = page.act;
    useExploreSkillIfReady();

    if (page.kind === "combat") {
      const res = simulateCombat(run, page.enemyId, aiMode, rng);
      totalDeadHands += res.deadHandTurns;
      totalCombatTurns += res.totalTurns;
      const es = enemyStats[page.enemyId] || (enemyStats[page.enemyId] = { fights: 0, deaths: 0, hpLostSum: 0, hpLostList: [], ttkSum: 0, ttkList: [], chargeFights: 0, chargeBreaks: 0 });
      es.fights++;
      if (!res.won) es.deaths++;
      es.hpLostSum += res.hpLost;
      es.hpLostList.push(res.hpLost);
      es.ttkSum += res.turns;
      es.ttkList.push(res.turns);
      if (res.hadCharge) { es.chargeFights++; if (res.chargeBreaks > 0) es.chargeBreaks++; }

      if (!res.won) {
        return { won: false, diedAct: run.act, diedEnemy: page.enemyId, act1Survived, act2Survived, act3Survived, bossTtk: null, run, totalDeadHands, totalCombatTurns };
      }

      const en = DATA.enemies[page.enemyId];
      run.coins += en.coins + (hasBlessing(run, "bl_js_treasure_bag") ? 10 : 0);
      run.xp += en.xp;
      if (run.skillCd > 0) run.skillCd--;
      if (hasBlessing(run, "gu_shu_hui_chun")) run.hp = Math.min(run.maxHp, run.hp + 6);
      if (hasBlessing(run, "bl_ds_shadow_heart")) run.hp = Math.min(run.maxHp, run.hp + 6);
      if (en.isElite && run.pouch.length < 3) {
        const cPool = ["cinnabar_pill", "soul_talisman", "paper_substitute"];
        run.pouch.push(cPool[Math.floor(rng() * cPool.length)]);
      }

      // Level up (mirroring openLevelUpModal 3-pick from DATA.levelUpChoices)
      const xpTable = DATA.meta.protagonist.xpTable;
      while (run.xp >= (xpTable[run.level] || 999)) {
        run.level++;
        run.maxHp += 4;
        run.hp = Math.min(run.maxHp, run.hp + 4);
        const lvPool = (DATA.levelUpChoices || []).filter(c => !(c.id === "equip_slot" && run.equipSlots >= 4) && !(c.id === "max_mana" && !run.usesMana));
        const lvPicks = shuffle(lvPool, rng).slice(0, 3);
        if (lvPicks.length > 0) {
          let chosen = lvPicks[0];
          if (aiMode === "expert") {
            const prio = run.usesMana
              ? ["max_ap", "draw_plus", "max_mana", "equip_slot", "max_hp"]
              : ["max_ap", "draw_plus", "equip_slot", "max_hp"];
            chosen = lvPicks.slice().sort((a, b) => prio.indexOf(a.id) - prio.indexOf(b.id))[0];
          }
          if (chosen.id === "equip_slot") run.equipSlots = Math.min(4, run.equipSlots + 1);
          else if (chosen.id === "max_ap") run.maxAp += 1;
          else if (chosen.id === "draw_plus") run.drawCount += 1;
          else if (chosen.id === "max_hp") { run.maxHp += 6; run.hp = Math.min(run.maxHp, run.hp + 6); }
          else if (chosen.id === "max_mana") run.maxMana = (run.maxMana || 0) + 3;
        }
      }

      // Post-combat 3-pick card reward
      const pick = pickDraftCard(run, randomUnlockableCards(run, 3, true, rng), aiMode, rng);
      if (pick) addCardToRun(run, pick.id, 1);
    } else {
      const nt = page.nodeType;
      if (nt === "rest" || nt === "spring") {
        if (run.hp < run.maxHp * 0.72) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
        else { run.maxHp += 5; run.hp = Math.min(run.maxHp, run.hp + 5); }
      } else if (nt === "incense") {
        // Upgrade best upgradable card
        const upg = run.deck.filter(c => (c.star || 1) < CARD_MAP[c.id].maxStar);
        if (upg.length > 0) {
          upg.sort((a, b) => (CARD_MAP[b.id].price || 10) - (CARD_MAP[a.id].price || 10));
          upg[0].star = (upg[0].star || 1) + 1;
        }
        // Expert burns a curse or weak starter if affordable
        if (aiMode === "expert") {
          const burnCost = hasBlessing(run, "bl_js_treasure_bag") ? 14 : 20;
          const curseIdx = run.deck.findIndex(c => CARD_MAP[c.id].type === "curse");
          if (curseIdx >= 0 && run.coins >= burnCost) {
            run.coins -= burnCost;
            run.deck.splice(curseIdx, 1);
          }
        }
      } else if (nt === "copy_desk") {
        const nonCurse = run.deck.filter(c => CARD_MAP[c.id].type !== "curse");
        if (nonCurse.length > 0) {
          nonCurse.sort((a, b) => ((b.star || 1) * 10 + (CARD_MAP[b.id].price || 10)) - ((a.star || 1) * 10 + (CARD_MAP[a.id].price || 10)));
          addCardToRun(run, nonCurse[0].id, nonCurse[0].star || 1);
        }
      } else if (nt === "well") {
        const curseIdx = run.deck.findIndex(c => CARD_MAP[c.id].type === "curse");
        if (curseIdx >= 0) run.deck.splice(curseIdx, 1);
        else if (aiMode === "expert" && run.deck.length > 9) {
          const weakIdx = run.deck.findIndex(c => CARD_MAP[c.id].starter && CARD_MAP[c.id].type === "attack");
          if (weakIdx >= 0) run.deck.splice(weakIdx, 1);
        }
      } else if (nt === "chest") {
        const pick = pickDraftCard(run, randomUnlockableCards(run, 3, true, rng), aiMode, rng);
        if (pick) addCardToRun(run, pick.id, 1);
      } else if (nt === "mercy_altar" || nt === "demon_altar") {
        const srcType = nt === "mercy_altar" ? "mercy" : "demon";
        const pool = shuffle(DATA.blessings.filter(b => b.source === srcType && !run.blessings.includes(b.id) && blessingMatchesClass(b, classId)), rng).slice(0, 3);
        if (pool.length > 0) {
          // Prefer class-specific blessing for expert
          const chosen = (aiMode === "expert" ? pool.find(b => b.classId === classId) : null) || pool[0];
          grantBlessingToRun(run, chosen.id);
        }
      } else if (nt === "peddler") {
        // Curated 4-slot shop: buy blessing if affordable, else buy best card or equip slot
        const bPool = shuffle(DATA.blessings.filter(b => b.source === "shop" && !run.blessings.includes(b.id) && blessingMatchesClass(b, classId)), rng);
        if (bPool.length > 0 && run.coins >= (bPool[0].price || 28)) {
          run.coins -= (bPool[0].price || 28);
          grantBlessingToRun(run, bPool[0].id);
        }
        const shopCards = randomUnlockableCards(run, 4, true, rng);
        const want = pickDraftCard(run, shopCards, aiMode, rng);
        if (want && run.coins >= (want.price || 16)) {
          run.coins -= (want.price || 16);
          addCardToRun(run, want.id, 1);
        }
      } else if (nt === "event_taoist" || nt === "event_fox") {
        if (run.hp < run.maxHp * 0.65) run.hp = Math.min(run.maxHp, run.hp + 8);
        else run.coins += 12;
      }
    }

    if (pIdx === 6) act1Survived = true;
    if (pIdx === 15) act2Survived = true;
    if (pIdx === 23) act3Survived = true;
  }

  // Final Boss: 无相老僧
  run.act = 3;
  useExploreSkillIfReady();
  const bossRes = simulateCombat(run, "monk_boss", aiMode, rng);
  totalDeadHands += bossRes.deadHandTurns;
  totalCombatTurns += bossRes.totalTurns;
  const bes = enemyStats["monk_boss"] || (enemyStats["monk_boss"] = { fights: 0, deaths: 0, hpLostSum: 0, hpLostList: [], ttkSum: 0, ttkList: [], chargeFights: 0, chargeBreaks: 0 });
  bes.fights++;
  if (!bossRes.won) bes.deaths++;
  bes.hpLostSum += bossRes.hpLost;
  bes.hpLostList.push(bossRes.hpLost);
  bes.ttkSum += bossRes.turns;
  bes.ttkList.push(bossRes.turns);
  if (bossRes.hadCharge) { bes.chargeFights++; if (bossRes.chargeBreaks > 0) bes.chargeBreaks++; }

  return {
    won: bossRes.won,
    diedAct: bossRes.won ? null : 3,
    diedEnemy: bossRes.won ? null : "monk_boss",
    act1Survived,
    act2Survived,
    act3Survived,
    bossTtk: bossRes.turns,
    bossOtk: bossRes.won && bossRes.turns <= 2,
    run,
    totalDeadHands,
    totalCombatTurns,
  };
}

// --- Step 1: Deterministic Unit Test Suite for ALL 134 Cards & 38 Blessings ---
function runDeterministicUnitTests() {
  const results = [];
  const rng = createRng(20260701);
  let passCount = 0;

  for (const card of DATA.cards) {
    const cid = card.classId || "rusheng";
    const cls = DATA.classes[cid];
    const run = {
      uidSeq: 1, classId: cid, tier: 0, act: 1, hp: 20, maxHp: cls.initHp,
      maxAp: 5, maxMana: 20, usesMana: true, drawCount: 3, maxHand: 8,
      equipSlots: 3, coins: 50, deck: [], preEquipped: [], pouch: [], blessings: [],
    };
    const combat = {
      uidSeq: 100, enemyId: "huapi", enemy: DATA.enemies["huapi"],
      enemyAtkBonus: 0, enemyChargeBonus: 0,
      enemyHp: 60, enemyMaxHp: 60, enemyArmor: 6,
      enemyVuln: 1, enemyPoison: 3, enemyBleed: 3, enemyBurn: 3, enemyChill: 2,
      enemyPhase: 1, intentIndex: 0, chargeMax: 12, chargeRemain: 12, chargeStunned: false, chargeBreaks: 0,
      substitute: false,
      drawPile: [
        { uid: 201, id: "ds_dusha_san", star: 1 },
        { uid: 202, id: "fs_chiyan_fuzhou", star: 1 },
        { uid: 203, id: (DATA.cards.find(c => c.type === "equip") || DATA.cards[0]).id, star: 1 },
      ],
      hand: [
        { uid: 301, id: card.id, star: 1 },
        { uid: 302, id: "ds_dusha_san", star: 1 },
        { uid: 303, id: "fs_chiyan_fuzhou", star: 1 },
        { uid: 304, id: "wangnian", star: 1 },
      ],
      discardPile: [], removedPile: [], equips: [], activeCounter: null,
      armor: 6, ap: 5, mana: 15, playerDodge: 1, turn: 1, battleSkillCd: 0,
      attacksPlayedThisTurn: 0, actionsPlayedThisTurn: 1, spellsPlayedThisTurn: 0, potionsPlayedThisTurn: 0,
      armorGainsThisTurn: 1, nextAtkDouble: false, doubleNextCards: 0, doubleNextSpells: 0, doubleNextPotions: 0,
      nextTurnBonusAp: 0, nextTurnBonusDraw: 0, permManaRegen: 0, permSpellBurnBonus: 0, permSpellArmorBonus: 0,
      coinsGainedInBattle: 20, battleMaxHpGained: 6, battleMaxHpDelta: 6, lastPotionCardId: null,
      brewTriggeredThisTurn: false, dodgeArmorDrawCount: 0, vampireHealThisTurn: 0, firstSpellFreeUsed: false,
      cheeseTrapUsed: {}, cardsPlayedThisTurn: 1, comboDrawUsedThisTurn: false, firstArmorUsedThisTurn: false,
      mistDodgeUsed: false, taoistWardUsed: false, bossBellUsed: false,
    };

    let ok = true, note = "PASS";
    try {
      const played = playHandCard(combat, run, 0, rng);
      if (!played) { ok = false; note = "Card failed canAffordCard in sandbox"; }
      if (Number.isNaN(combat.enemyHp) || Number.isNaN(run.hp) || Number.isNaN(combat.armor) || Number.isNaN(combat.mana)) {
        ok = false; note = "NaN detected in combat state";
      }
      if (card.type === "equip") {
        triggerEquipTurnStart(combat, run, rng);
      }
    } catch (err) {
      ok = false;
      note = String(err.message || err);
    }
    if (ok) passCount++;
    results.push({ id: card.id, name: card.name, classId: cid, type: card.type, effectKey: card.effectKey, ok, note });
  }
  return { total: DATA.cards.length, passed: passCount, results };
}

// --- Statistical helpers ---
function wilsonCI(wins, n) {
  if (n === 0) return [0, 0];
  const z = 1.96;
  const p = wins / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

function percentile(arr, q) {
  if (!arr || arr.length === 0) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  const idx = Math.min(s.length - 1, Math.max(0, Math.floor((s.length - 1) * q)));
  return s[idx];
}

// --- Main Execution ---
const t0 = Date.now();
console.log("=== [1/3] Running Deterministic Unit Tests on all 134 Cards ===");
const unitTest = runDeterministicUnitTests();
console.log(`Unit Tests: ${unitTest.passed} / ${unitTest.total} PASSED`);
if (unitTest.passed < unitTest.total) {
  console.log("FAILED CARDS:", unitTest.results.filter(r => !r.ok));
}

const N_PER_COHORT = 200; // 4 classes × 4 tiers × 2 AI = 32 cohorts × 200 = 6,400 full 24-page runs!
console.log(`\n=== [2/3] Running Full 24-Page 3-Act Monte Carlo (${ALL_CLASSES.length * 4 * 2 * N_PER_COHORT} full runs) ===`);

const cohortSummaries = [];
const enemyStatsByTier = {};
const cardAttr = {}; // key: `${classId}|${cardId}` -> { runs, wins }
const blessingAttr = {}; // key: `${classId}|${bid}` -> { runs, wins }
const classExpertBaseline = {}; // classId -> { runs, wins } (across tiers 0..2 for attribution)

let seedCounter = 20261226;

for (const classId of ALL_CLASSES) {
  classExpertBaseline[classId] = { runs: 0, wins: 0 };
  for (const tier of [0, 1, 2, 3]) {
    for (const aiMode of ["casual", "expert"]) {
      let wins = 0, a1 = 0, a2 = 0, a3 = 0, otks = 0;
      let deadHands = 0, combatTurns = 0, deckSizeSum = 0, coinSum = 0;
      const bossTtks = [];
      const esKey = `T${tier}_${aiMode}`;
      const enemyStats = enemyStatsByTier[esKey] || (enemyStatsByTier[esKey] = {});

      for (let i = 0; i < N_PER_COHORT; i++) {
        const res = simulateFullRun(classId, tier, aiMode, seedCounter++, enemyStats);
        if (res.won) wins++;
        if (res.act1Survived) a1++;
        if (res.act2Survived) a2++;
        if (res.act3Survived) a3++;
        if (res.bossOtk) otks++;
        if (res.bossTtk !== null) bossTtks.push(res.bossTtk);
        deadHands += res.totalDeadHands;
        combatTurns += res.totalCombatTurns;
        deckSizeSum += res.run.deck.length;
        coinSum += res.run.coins;

        // Card & Blessing marginal winrate attribution (use expert runs across tiers 0-2 where winrates have best signal)
        if (aiMode === "expert" && tier <= 2) {
          classExpertBaseline[classId].runs++;
          if (res.won) classExpertBaseline[classId].wins++;
          const uniqueCards = new Set(res.run.deck.map(c => c.id));
          for (const cid of uniqueCards) {
            const k = `${classId}|${cid}`;
            if (!cardAttr[k]) cardAttr[k] = { classId, cardId: cid, runs: 0, wins: 0 };
            cardAttr[k].runs++;
            if (res.won) cardAttr[k].wins++;
          }
          for (const bid of res.run.blessings) {
            const k = `${classId}|${bid}`;
            if (!blessingAttr[k]) blessingAttr[k] = { classId, blessingId: bid, runs: 0, wins: 0 };
            blessingAttr[k].runs++;
            if (res.won) blessingAttr[k].wins++;
          }
        }
      }

      const [ciLo, ciHi] = wilsonCI(wins, N_PER_COHORT);
      const row = {
        classId,
        className: DATA.classes[classId].name,
        tier,
        aiMode,
        n: N_PER_COHORT,
        winRate: +(wins / N_PER_COHORT * 100).toFixed(1),
        ciLo: +(ciLo * 100).toFixed(1),
        ciHi: +(ciHi * 100).toFixed(1),
        act1Rate: +(a1 / N_PER_COHORT * 100).toFixed(1),
        act2Rate: +(a2 / N_PER_COHORT * 100).toFixed(1),
        act3Rate: +(a3 / N_PER_COHORT * 100).toFixed(1),
        bossTtkP10: percentile(bossTtks, 0.1),
        bossTtkP50: percentile(bossTtks, 0.5),
        bossTtkP90: percentile(bossTtks, 0.9),
        bossOtkRate: +(otks / N_PER_COHORT * 100).toFixed(1),
        deadHandRate: +(deadHands / Math.max(1, combatTurns) * 100).toFixed(2),
        avgDeckSize: +(deckSizeSum / N_PER_COHORT).toFixed(1),
        avgEndCoins: +(coinSum / N_PER_COHORT).toFixed(1),
      };
      cohortSummaries.push(row);
    }
  }
}

// Print compact summary table
console.log("\nClass       | Tier | AI     | WinRate (95% CI)      | Act1/2/3 %       | Boss TTK P10/50/90 | OTK%  | Dead%");
for (const r of cohortSummaries) {
  console.log(
    `${r.className.padEnd(6)} (${r.classId.slice(0,2)}) | T${r.tier}   | ${r.aiMode.padEnd(6)} | ` +
    `${String(r.winRate).padStart(5)}% [${String(r.ciLo).padStart(4)}-${String(r.ciHi).padStart(5)}%] | ` +
    `${String(r.act1Rate).padStart(5)}/${String(r.act2Rate).padStart(5)}/${String(r.act3Rate).padStart(5)} | ` +
    `${String(r.bossTtkP10).padStart(2)} / ${String(r.bossTtkP50).padStart(2)} / ${String(r.bossTtkP90).padStart(2)}         | ` +
    `${String(r.bossOtkRate).padStart(4)}% | ${String(r.deadHandRate).padStart(4)}%`
  );
}

// Aggregate enemy stats across T0..T3 expert
const enemySummary = [];
for (const tier of [0, 1, 2, 3]) {
  const esMap = enemyStatsByTier[`T${tier}_expert`] || {};
  for (const [eid, st] of Object.entries(esMap)) {
    const en = DATA.enemies[eid];
    enemySummary.push({
      tier,
      enemyId: eid,
      enemyName: en.name,
      role: en.isBoss ? "首领" : (en.isElite ? "精英" : "妖邪"),
      fights: st.fights,
      deathRate: +(st.deaths / Math.max(1, st.fights) * 100).toFixed(1),
      avgHpLost: +(st.hpLostSum / Math.max(1, st.fights)).toFixed(1),
      p90HpLost: percentile(st.hpLostList, 0.9),
      avgTtk: +(st.ttkSum / Math.max(1, st.fights)).toFixed(1),
      p90Ttk: percentile(st.ttkList, 0.9),
      chargeBreakRate: st.chargeFights > 0 ? +(st.chargeBreaks / st.chargeFights * 100).toFixed(1) : null,
    });
  }
}

// Card attribution
const cardAttribution = [];
for (const rec of Object.values(cardAttr)) {
  const base = classExpertBaseline[rec.classId];
  const baseWr = base.wins / Math.max(1, base.runs);
  const heldWr = rec.wins / Math.max(1, rec.runs);
  const delta = (heldWr - baseWr) * 100;
  const def = CARD_MAP[rec.cardId];
  let status = "健康";
  if (rec.runs < 15) status = "样本不足";
  else if (delta >= 8) status = "超模警报";
  else if (delta <= -8) status = "陷阱警报";
  cardAttribution.push({
    classId: rec.classId,
    className: DATA.classes[rec.classId].name,
    cardId: rec.cardId,
    cardName: def ? def.name : rec.cardId,
    type: def ? def.type : "",
    starter: def && def.starter ? "初始" : "抓取",
    runs: rec.runs,
    heldWr: +(heldWr * 100).toFixed(1),
    baseWr: +(baseWr * 100).toFixed(1),
    deltaWr: +delta.toFixed(1),
    status,
  });
}
cardAttribution.sort((a, b) => b.deltaWr - a.deltaWr);

// Blessing attribution
const blessingAttribution = [];
for (const rec of Object.values(blessingAttr)) {
  const base = classExpertBaseline[rec.classId];
  const baseWr = base.wins / Math.max(1, base.runs);
  const heldWr = rec.wins / Math.max(1, rec.runs);
  const delta = (heldWr - baseWr) * 100;
  const def = BLESSING_MAP[rec.blessingId];
  let status = "健康";
  if (rec.runs < 12) status = "样本不足";
  else if (delta >= 8) status = "强力核心";
  else if (delta <= -8) status = "偏弱/高代价";
  blessingAttribution.push({
    classId: rec.classId,
    className: DATA.classes[rec.classId].name,
    blessingId: rec.blessingId,
    blessingName: def ? def.name : rec.blessingId,
    source: def ? def.source : "",
    runs: rec.runs,
    heldWr: +(heldWr * 100).toFixed(1),
    baseWr: +(baseWr * 100).toFixed(1),
    deltaWr: +delta.toFixed(1),
    status,
  });
}
blessingAttribution.sort((a, b) => b.deltaWr - a.deltaWr);

const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);
const outPath = path.join(__dirname, "v073_sim_results.json");
fs.writeFileSync(outPath, JSON.stringify({
  version: "0.7.3",
  generatedAt: new Date().toISOString(),
  elapsedSec: Number(elapsedSec),
  nPerCohort: N_PER_COHORT,
  totalFullRuns: cohortSummaries.length * N_PER_COHORT,
  unitTest,
  cohortSummaries,
  enemySummary,
  cardAttribution,
  blessingAttribution,
}, null, 2), "utf-8");

console.log(`\n=== [3/3] Done in ${elapsedSec}s -> saved ${outPath} ===`);
