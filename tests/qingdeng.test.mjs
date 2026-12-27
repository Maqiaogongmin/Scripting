import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import vm from 'node:vm'
import { buildGameHtml } from '../scripts/Qingdeng-Kaotu/game-html.ts'

const hooks = registerHooks({
  resolve(id, context, next) {
    return next(['./class-data', './chapter2-data'].includes(id) ? id + '.ts' : id, context)
  }
})
const { GAME_DATA } = await import('../scripts/Qingdeng-Kaotu/game-data.ts')
hooks.deregister()

// Exercise the shipped WebView script, replacing presentation and delays only.
const js = buildGameHtml({ assets: {}, data: GAME_DATA, initialSave: null }).split('<script>')[1].split('</script>')[0]
const game = new vm.Script(js.replace('// --- Wire Events ---', `
  openModal = html => { globalThis.api.modal = html };
  closeModal = playVoice = playSfx = playBgm = setBg = switchScreen = renderCombat = enterExplore =
    triggerEnemyHurtFx = spawnSlashVfx = spawnRingVfx = triggerPlayerHitVfx = floatPop = showToast =
    showBossPhase2Cutscene = showVoiceLine = openCardPickModal = openLevelUpModal = wait = () => {};
  globalThis.api = { store, DATA, randomUnlockableCards, loadState, startNewRun, finishChapter1, applyDialogueChoice, openStoryEvent, createChapter2Queue, difficulty, startChapter2Run, startCombat,
    get c() { return combat }, getCurrentIntent, maybeRunBossPhase2, triggerChargeBreak, gainEnemyArmor, playHandCard, endPlayerTurn, currentAct,
    useConsumableInCombat, dealDamageToEnemy, onCombatVictory, blockLethal };
  return;
`))

function setup(id = 'rusheng', blessing, tier = 0) {
  const el = { addEventListener() {}, classList: { add() {}, remove() {} } }
  const buttons = {}
  const ctx = { window: el, document: {
    addEventListener() {}, querySelectorAll: () => [],
    getElementById: key => key === 'game-assets-json' ? null : (buttons[key] ??= { ...el })
  }, setTimeout() {} }
  game.runInNewContext(ctx)
  const g = ctx.api
  Object.assign(g.store.meta, { selectedClassId: id, selectedTier: tier, maxClearedTierCh2: 2 })
  g.DATA.blessings = g.DATA.blessings.filter(b => b.id === blessing)
  g.startChapter2Run(false)
  const r = g.store.run
  r.preEquipped = []
  g.startCombat('weasel', -1)
  const c = g.c
  c.enemy = { intents: [{ type: 'armor', value: 0 }] }
  c.enemyHp = c.enemyMaxHp = 100
  return { g, r, c, buttons, ctx }
}

test('standalone blessings apply once, including permanent costs', () => {
  for (const [id, blessing, hp, mana] of [
    ['dansheng','bl_ds_shadow_heart',58,10], ['dansheng','bl_ds_mana_gourd',50,13],
    ['fusheng','bl_fs_mana_crystal',50,18], ['fusheng','bl_fs_demon_codex',50,14]
  ]) {
    const { g, r } = setup(id, blessing)
    assert.equal(r.maxHp, hp)
    assert.equal(r.maxMana, mana)
    if (blessing === 'bl_fs_demon_codex') assert.ok(r.deck.some(c => c.id === 'wangnian'))
    g.startChapter2Run(true)
    assert.equal(g.store.run.maxHp, hp)
    assert.equal(g.store.run.maxMana, mana)
    assert.equal(g.store.run.blessings.length, 1)
  }
})

test('veil applies at all health levels, post-battle healing stacks', () => {
  const { g, r, c } = setup()
  r.blessings = ['bl_c2_blood_veil','bl_ds_shadow_heart','bl_c2_begonia_lamp']
  for (r.hp of [60,30,20]) g.dealDamageToEnemy(10, true)
  assert.equal(c.enemyHp, 61)
  g.onCombatVictory({ xp: 0, coins: 0 })
  assert.equal(r.hp, 32)
})

test('wine reduces next draw once, dew prevents curse damage for one turn', async () => {
  const { g, r, c } = setup()
  const wine = { id: 'c2_curse_wine', star: 1, uid: 'wine' }
  c.hand = [wine]
  await g.playHandCard(0)
  await g.endPlayerTurn()
  assert.equal(c.hand.length, r.drawCount - 1)
  r.hp = 20
  c.hand = [wine]
  await g.useConsumableInCombat(0)
  await g.endPlayerTurn()
  assert.equal(r.hp, 32)
  assert.equal(c.hand.length, r.drawCount)
  c.hand = [wine]
  await g.endPlayerTurn()
  assert.equal(r.hp, 29)
})

test('accountant passive triggers ink charm before the enemy acts', async () => {
  const { g, r, c } = setup()
  r.blessings = ['bl_c2_ink_charm']
  c.turn = 2
  c.enemy.passiveId = 'c2_accountant_tax'
  c.enemy.intents = [{ type: 'attack', value: 5, label: '攻击' }]
  await g.endPlayerTurn()
  assert.equal(c.enemyHp, 95)
  assert.equal(r.hp, r.maxHp - 1)
})

test('opera doll blocks a lethal curse once, or a charged hit', async () => {
  for (const type of ['charge', 'attack', 'armor']) {
    const { g, r, c } = setup()
    r.pouch = ['item_c2_opera_doll']
    await g.useConsumableInCombat(0)
    r.hp = 3
    c.enemy.intents = [{ type, value: 16, label: '攻击' }]
    c.hand = type === 'armor' ? [{ id: 'wangnian' }] : []
    await g.endPlayerTurn()
    assert.equal(r.hp, type === 'attack' ? 2 : 3)
    assert.equal(g.blockLethal(99), false)
  }
})

test('chapter difficulty names the actual starting curse', () => {
  const { g, r } = setup('rusheng', undefined, 3)
  assert.match(g.difficulty(1,3).desc, /妄念/)
  assert.match(g.difficulty(2,3).desc, /合卺迷酒/)
  assert.match(g.difficulty(2,3).name, /柳府/)
  assert.ok(r.deck.some(c => c.id === 'c2_curse_wine'))
})

test('paper substitute still blocks a normal attack, opera doll saves the lethal hit of a combo', async () => {
  for (const item of ['paper_substitute', 'item_c2_opera_doll']) {
    const { g, r, c } = setup()
    r.pouch = [item]
    await g.useConsumableInCombat(0)
    r.hp = 5
    c.enemy.intents = [{ type: 'multi_attack', value: 16, hits: 2, label: '连击' }]
    await g.endPlayerTurn()
    assert.equal(r.hp, item === 'paper_substitute' ? 5 : 4)
  }
})

test('strength and remaining curses affect enemy hits after discarding', async () => {
  for (const [passiveId, expected] of [['c2_wine_force', 11], ['c2_troupe_rhythm', 7], ['c2_accountant_tax', 6]]) {
    const { g, r, c } = setup()
    c.turn = 2
    c.enemy.passiveId = passiveId
    c.enemy.intents = [{ type: 'attack', value: 5, label: '普通攻击' }]
    c.hand = [{ id: 'c2_curse_failed_scroll' }, { id: 'c2_curse_redthread' }]
    await g.endPlayerTurn()
    assert.equal(r.maxHp - r.hp, expected, passiveId)
  }
})

test('Ruyan clears every debuff at 90 HP, with no monk regeneration', async () => {
  const { g, r, c } = setup()
  c.enemy = g.DATA.enemies.c2_ruyan
  c.enemyMaxHp = c.enemy.hp
  c.enemyHp = 91
  c.enemyBleed = c.enemyChill = 4
  g.dealDamageToEnemy(1, true)
  await g.maybeRunBossPhase2()
  assert.equal(c.enemyPhase, 2)
  assert.equal(c.enemyBleed + c.enemyChill, 0)
  c.hand = [{ id: 'c2_curse_redthread' }]
  await g.endPlayerTurn()
  assert.equal(c.enemyHp, 90)
  assert.equal(r.maxHp - r.hp, 28)
})

test('damage over time triggering transformation keeps the first phase-two move', async () => {
  const { g, c } = setup()
  c.enemy = g.DATA.enemies.c2_ruyan
  c.enemyHp = 91
  c.enemyMaxHp = c.enemy.hp
  c.enemyBurn = 6
  c.hand = []
  await g.endPlayerTurn()
  assert.equal(c.enemyPhase, 2)
  assert.equal(g.getCurrentIntent().type, 'multi_attack')
})

test('silver hairpin never grants armor penetration to unrelated damage', () => {
  const { g, c, r } = setup()
  r.blessings = ['bl_c2_silver_hairpin']
  c.cardsPlayedThisTurn = 1
  c.enemyArmor = 10
  g.dealDamageToEnemy(5, false)
  assert.equal(c.enemyHp, 100)
})

test('both chapters use the map boundaries for reward affinity and upgraded stock', () => {
  const { g } = setup()
  const route = g.createChapter2Queue()
  assert.equal(g.currentAct({ chapter: 2, pagesCleared: route.findIndex(e => e.eventId === 'evt_c2_13_comb_hair') - 1 }), 2)
  for (const [chapter, second, third] of [[1,7,16], [2,8,19]]) {
    const act = pagesCleared => g.currentAct({ chapter, pagesCleared })
    assert.deepEqual([second-1, second, third-1, third].map(act), [1,2,2,3])
  }
})

test('every enemy move resolves, including both boss phases and strength buffs', async t => {
  let moves = 0
  for (const enemy of Object.values(GAME_DATA.enemies)) {
    for (const phase of [1, 2]) {
      const cycle = phase === 2 ? enemy.phase2Intents : enemy.intents
      if (!cycle) continue
      for (const [index, raw] of cycle.entries()) {
        const { g, r, c } = setup()
        Object.assign(c, { enemy, enemyPhase: phase, intentIndex: index, hand: [], attacksPlayedThisTurn: 1, enemyHp: 60 })
        const intent = g.getCurrentIntent()
        const key = enemy.id + ' ' + raw.label
        assert.ok(Number.isFinite(intent.value), key)
        await g.endPlayerTurn()
        switch (intent.type) {
          case 'attack': case 'multi_attack': case 'charge':
            assert.equal(r.maxHp - r.hp, intent.value * (intent.hits || 1), key)
            break
          case 'buff': assert.equal(c.enemyStr, raw.value, key); break
          case 'armor': assert.ok(c.enemyArmor >= raw.value, key); break
          case 'heal': assert.ok(c.enemyHp > 60, key); break
          case 'curse': case 'curse_paper':
            assert.ok([...c.hand,...c.drawPile,...c.discardPile].some(card => card.id === intent.curseId), key)
            break
          default: assert.fail(key)
        }
        moves++
      }
    }
  }
  t.diagnostic(Object.keys(GAME_DATA.enemies).length + ' enemies, ' + moves + ' moves')
})

test('all playable card ranks resolve with finite combat values', async t => {
  let played = 0
  for (const card of GAME_DATA.cards) {
    if (card.id === 'c2_curse_redthread') continue
    for (let star = 1; star <= card.maxStar; star++) {
      const { g, r, c } = setup(card.classId || 'rusheng')
      c.hand = [{ id: card.id, uid: 'play', star }]
      c.ap = c.mana = 10
      c.enemyHp = c.enemyMaxHp = 1000
      c.enemy.intents = [{ type: 'attack', value: 5, label: '攻击' }]
      await g.playHandCard(0)
      assert.equal(c.cardsPlayedThisTurn, 1, card.id)
      for (const v of [r.hp,c.ap,c.mana,c.armor,c.enemyHp,c.enemyArmor]) assert.ok(Number.isFinite(v), card.id)
      played++
    }
  }
  t.diagnostic(played + ' card ranks')
})

test('breaking Xie’s charge permanently lowers the armor cap, even after armor is gone', () => {
  const { g } = setup()
  g.startCombat('c2_xie', -1)
  const c = g.c
  const hp = c.enemyHp
  for (const limit of [5, 0]) {
    c.chargeStunned = false
    c.enemyArmor = 0
    g.triggerChargeBreak()
    g.gainEnemyArmor(20, '落榜朱卷')
    assert.equal(c.enemyArmor, limit)
  }
  assert.equal(c.enemyHp, hp - 24)
})

test('armor stops tailor stitches but both of Ruyan’s strikes still add red threads', async () => {
  for (const enemy of ['c2_tailor','c2_ruyan']) {
    const { g, c } = setup()
    c.enemy = g.DATA.enemies[enemy]
    if (enemy === 'c2_ruyan') c.enemyPhase = 2
    c.hand = []
    c.armor = 100
    await g.endPlayerTurn()
    const threads = [...c.hand,...c.discardPile,...c.drawPile].filter(card => card.id === 'c2_curse_redthread')
    assert.equal(threads.length, enemy === 'c2_tailor' ? 0 : 2)
  }
})

test('paid story choices require the full price before granting any rewards', () => {
  for (const event of Object.values(GAME_DATA.events)) {
    for (const choice of event.choices.filter(ch => ch.coins < 0)) {
      const { g, r } = setup()
      r.coins = -choice.coins - 1
      const before = JSON.stringify(g.store)
      g.applyDialogueChoice(event, choice)
      assert.equal(JSON.stringify(g.store), before)
      r.coins++
      g.applyDialogueChoice(event, choice)
      assert.equal(r.coins, 0)
      assert.ok(g.store.meta.rememberedChoices[choice.id])
    }
  }
})

test('all story rewards resolve and each ending pays its own chapter bonus', t => {
  const endings = new Set()
  let choices = 0
  for (const ev of Object.values(GAME_DATA.events)) {
    for (const ch of ev.choices) {
      const { g, r, buttons } = setup(ch.reqClass)
      g.store.meta.maxClearedTierCh2 = -1
      r.chapter = ev.id.startsWith('evt_c2_') ? 2 : 1
      r.tier = 1
      if (ch.reqFlag) r.flags[ch.reqFlag] = true
      g.applyDialogueChoice(ev, ch)
      choices++
      if (ch.addCard || ch.addCurse) assert.ok(r.deck.some(card => card.id === (ch.addCard || ch.addCurse)), ch.id)
      if (ch.addBlessing) assert.ok(r.blessings.includes(ch.addBlessing), ch.id)
      if (ch.addConsumable) assert.ok(r.pouch.includes(ch.addConsumable), ch.id)
      if (ch.triggerBattle) assert.ok(GAME_DATA.enemies[ch.triggerBattle], ch.id)
      if (ch.nextEvent) assert.ok(GAME_DATA.events[ch.nextEvent], ch.id)
      if (!ch.endingId) continue
      buttons['btn-choice-next'].onclick()
      if (r.chapter === 2) buttons['btn-c2-end-settle'].onclick()
      const meta = g.store.meta
      assert.equal(r.active, false)
      assert.equal(meta.runsCompleted, 1)
      assert.equal(meta.sparks, 4 + r.chapter + (ch.bonusSparks || 0))
      assert.equal(meta.maxClearedTier, r.chapter === 1 ? 1 : -1)
      assert.equal(meta.maxClearedTierCh2, r.chapter === 2 ? 1 : -1)
      assert.ok(meta.unlockedEndings.includes(ch.endingId))
      endings.add(ch.endingId)
    }
  }
  assert.deepEqual(endings, new Set(GAME_DATA.codex.endings.map(e => e.id)))
  t.diagnostic(choices + ' choices, ' + endings.size + ' endings')
})

test('story branches remain playable and hidden endings require the matching victory', () => {
  for (const id of Object.keys(GAME_DATA.classes)) {
    const { g, r } = setup(id)
    for (const flag of [null, 'spared_fox', 'betrayed_fox', 'c2_beat_xie', 'c2_beat_matriarch']) {
      r.flags = flag ? { [flag]: true } : {}
      for (const ev of Object.values(GAME_DATA.events)) {
        g.openStoryEvent(ev.id)
        assert.match(g.modal, /data-choice="0"/, ev.id)
        for (const ch of ev.choices) {
          const visible = (!ch.reqClass || ch.reqClass === id) &&
            (!ch.reqFlag || ch.reqFlag === flag) && ch.forbidFlag !== flag
          assert.equal(g.modal.includes(ch.text + '</span>'), visible, ch.id)
        }
      }
    }
  }
})

test('continue chapter one with the same deck, equipment and story across all classes and tiers', () => {
  for (const id of Object.keys(GAME_DATA.classes)) {
    for (const tier of [0, 1, 2, 3]) {
      const { g, buttons, ctx } = setup(id, undefined, tier)
      g.startNewRun()
      const first = g.store.run
      first.deck.shift()
      const equip = GAME_DATA.cards.find(d => d.type === 'equip' && (d.classId || 'rusheng') === id)
      first.deck.push({ id: equip.id, uid: 'kept', star: equip.maxStar })
      first.preEquipped = ['kept']
      first.flags.spared_fox = true
      first.coins = 123
      first.blessings = ['huxian_canxiang']
      first.hp = 1
      const deck = JSON.stringify(first.deck)
      g.finishChapter1('ch1_mercy', 0)
      buttons['btn-goto-ch2'].onclick()
      const r = g.store.run
      assert.equal(r.chapter, 2)
      assert.equal(r.classId, id)
      assert.equal(r.tier, tier)
      assert.equal(r.coins, 123)
      assert.equal(r.hp, Math.ceil(first.maxHp * 0.75))
      assert.ok(r.flags.spared_fox)
      assert.deepEqual([...r.blessings], ['huxian_canxiang'])
      assert.equal(JSON.stringify(r.deck), deck)
      assert.deepEqual([...r.preEquipped], ['kept'])
      const save = ctx.window.__EXPORT_SAVE__()
      const fresh = setup()
      fresh.ctx.localStorage = { getItem: () => save }
      fresh.g.loadState()
      assert.equal(JSON.stringify(fresh.g.store.run.deck), deck)
      for (const enemy of ['c2_paper_servant', 'c2_accountant', 'c2_ruyan']) {
        fresh.g.startCombat(enemy, -1)
        assert.deepEqual(Array.from(fresh.g.c.equips, card => card.uid), ['kept'])
        const hp = Math.round(GAME_DATA.enemies[enemy].hp * (1 + GAME_DATA.nightmares[tier].hpBonus / 100))
        assert.equal(fresh.g.c.enemyMaxHp, hp + (enemy === 'c2_paper_servant' ? 24 : 0))
      }
    }
  }
})

test('standalone chapter two keeps its fresh deck and original difficulty', () => {
  for (const [id, cls] of Object.entries(GAME_DATA.classes)) {
    for (const tier of [0, 1, 2, 3]) {
      const { g } = setup(id, undefined, tier)
      g.store.meta.selectedChapter = 2
      g.startNewRun()
      const r = g.store.run
      assert.equal(r.level, 4)
      const n = cls.starterDeck.length
      assert.equal(r.deck.length, n + 3 + Number(tier >= 2))
      assert.deepEqual(Array.from(r.deck.slice(0, n), card => card.id), cls.starterDeck)
      assert.deepEqual(Array.from(r.deck.slice(n,n+3), card => card.star), [2, 2, 1])
      if (tier >= 2) assert.equal(r.deck.at(-1).id, 'c2_curse_wine')
      g.startCombat('c2_paper_servant', -1)
      assert.equal(g.c.enemyMaxHp, Math.round(GAME_DATA.enemies.c2_paper_servant.hp * (1 + GAME_DATA.nightmares[tier].hpBonus / 100)))
    }
  }
})

test('a carried build gets a matching draft immediately upon entering the manor', () => {
  const { g } = setup()
  g.startNewRun()
  const core = GAME_DATA.cards.find(d => d.archetype === 'armor' && d.unlockable && !d.classId)
  g.store.run.deck = ['a','b'].map(uid => ({ id: core.id, uid, star: 1 }))
  g.startChapter2Run(true)
  for (let i = 0; i < 20; i++) {
    const picks = g.randomUnlockableCards(3, true)
    assert.ok(picks.some(c => c.archetype === core.archetype))
    assert.equal(new Set(picks.map(c => c.id)).size, 3)
  }
})
