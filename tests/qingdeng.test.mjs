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
  playSfx = playBgm = setBg = switchScreen = renderCombat = enterExplore =
    triggerEnemyHurtFx = spawnSlashVfx = spawnRingVfx = triggerPlayerHitVfx = floatPop = showToast =
    showVoiceLine = openCardPickModal = openLevelUpModal = wait = () => {};
  globalThis.api = { store, DATA, difficulty, startChapter2Run, startCombat,
    get c() { return combat }, playHandCard, endPlayerTurn, executeEnemyTurn,
    useConsumableInCombat, dealDamageToEnemy, onCombatVictory, blockLethal };
  return;
`))

function setup(id = 'rusheng', blessing, tier = 0) {
  const el = { addEventListener() {}, classList: { add() {}, remove() {} } }
  const ctx = { window: el, document: { addEventListener() {}, getElementById: key => key === 'game-assets-json' ? null : el }, setTimeout() {} }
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
  return { g, r, c }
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
  c.enemy.intents = [{ type: 'attack', value: 5 }]
  await g.executeEnemyTurn()
  assert.equal(c.enemyHp, 95)
  assert.equal(r.hp, r.maxHp)
})

test('opera doll blocks a lethal curse once, or a charged hit', async () => {
  for (const type of ['charge', 'attack', 'armor']) {
    const { g, r, c } = setup()
    r.pouch = ['item_c2_opera_doll']
    await g.useConsumableInCombat(0)
    r.hp = 3
    c.enemy.intents = [{ type, value: 16 }]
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
    c.enemy.intents = [{ type: 'multi_attack', value: 16, hits: 2 }]
    await g.endPlayerTurn()
    assert.equal(r.hp, item === 'paper_substitute' ? 5 : 4)
  }
})
