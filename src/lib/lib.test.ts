import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyValues, fieldById, fields } from '../data/plasticPart.ts'
import type { Lang, Values } from '../data/types.ts'
import { isKnown, toggleItem, translateValues, unansweredRequired, unknownAnswer } from './answers.ts'
import { generatePrompt } from './generatePrompt.ts'
import { analyze, type CheckId } from './missingData.ts'

const make = (v: Partial<Values>): Values => ({ ...emptyValues, ...v })
const misses = (v: Partial<Values>, id: CheckId) => analyze(make(v)).missingChecks.includes(id)

test('unknown-like answers do not count as known', () => {
  for (const v of ['', '  ', '?', 'TBD', 'unknown', 'N/A', 'Inconnu', 'à définir', unknownAnswer.en, unknownAnswer.fr])
    assert.equal(isKnown(v), false, v)
  for (const v of ['ABS', '2 mm', 'Unknown supplier, ABS']) assert.equal(isKnown(v), true, v)
})

test('only required fields block; material and process accept "not known yet"', () => {
  assert.deepEqual(unansweredRequired(emptyValues), ['objective', 'material', 'process', 'problem'])
  const v = make({ objective: 'Lighter', problem: 'Warpage', material: unknownAnswer.en, process: unknownAnswer.en })
  assert.deepEqual(unansweredRequired(v), [])
  assert.deepEqual(unansweredRequired({ ...v, objective: '?' }), ['objective'])
})

test('suggestions toggle without destroying typed text', () => {
  const m = fieldById.material
  assert.equal(toggleItem(m, '', 'ABS'), 'ABS')
  assert.equal(toggleItem(m, 'my grade', 'ABS'), 'my grade, ABS')
  assert.equal(toggleItem(m, 'my grade, ABS', 'ABS'), 'my grade')
  assert.equal(toggleItem(m, unknownAnswer.en, 'ABS'), 'ABS')
  assert.equal(toggleItem(fieldById.problem, 'near gate', 'Warpage'), 'near gate\nWarpage')
})

test('suggestions exist in matching pairs and survive a language round trip', () => {
  for (const f of fields) {
    if (!f.suggestions) continue
    assert.equal(f.suggestions.en.length, f.suggestions.fr.length, f.id)
    const all = f.suggestions.en.reduce((v, s) => toggleItem(f, v, s), '')
    const v = make({ [f.id]: all })
    const fr = translateValues(v, 'en', 'fr')
    assert.equal(fr[f.id], f.suggestions.fr.join(f.multiline ? '\n' : ', '))
    assert.deepEqual(translateValues(fr, 'fr', 'en'), v)
  }
  const mixed = translateValues(make({ problem: 'Warpage\nnear the gate', material: unknownAnswer.en }), 'en', 'fr')
  assert.equal(mixed.problem, 'Gauchissement\nnear the gate')
  assert.equal(mixed.material, unknownAnswer.fr)
})

test('detects stated engineering data in both languages', () => {
  const found: [Partial<Values>, CheckId][] = [
    [{ material: 'ABS Terluran GP-35' }, 'grade'],
    [{ wallThickness: '2,5 mm' }, 'wall'],
    [{ constraints: '120 x 80 x 30 mm' }, 'dimensions'],
    [{ constraints: 'Longueur totale : 120 mm' }, 'dimensions'],
    [{ constraints: 'Static load 50 N on center' }, 'loads'],
    [{ constraints: 'Couple de serrage 2 N·m' }, 'loads'],
    [{ wallThickness: '2 ±0.1 mm' }, 'tolerances'],
    [{ constraints: 'Tolérance générale 0,2 mm' }, 'tolerances'],
    [{ environment: '-20 to 60 °C' }, 'temperature'],
    [{ process: 'Injection molding, mold temperature 60 °C' }, 'processParams'],
    [{ process: 'Injection, température du moule 60 °C' }, 'processParams'],
    [{ constraints: 'UL 94 V-0' }, 'standards'],
    [{ constraints: '50 000 pièces par an' }, 'volume'],
    [{ constraints: '10k/year' }, 'volume'],
  ]
  for (const [v, id] of found) assert.equal(misses(v, id), false, `${id}: ${JSON.stringify(v)}`)
})

test('flags data that is absent or incomplete', () => {
  const absent: [Partial<Values>, CheckId][] = [
    [{ material: 'ABS' }, 'grade'],
    [{ material: 'PA66-GF30' }, 'grade'],
    [{ wallThickness: '2.5' }, 'wall'],
    [{ wallThickness: 'thin' }, 'wall'],
    [{ constraints: 'Fixed outer dimensions' }, 'dimensions'],
    [{ constraints: 'High load on the clip' }, 'loads'],
    [{ process: 'Injection, mold temperature 60 °C' }, 'temperature'],
    [{ process: 'Clamping force 800 kN' }, 'loads'],
    [{ constraints: 'en 2024, rien' }, 'standards'],
  ]
  for (const [v, id] of absent) assert.equal(misses(v, id), true, `${id}: ${JSON.stringify(v)}`)
})

const minimal = make({ objective: 'OBJ', problem: 'PROB', material: unknownAnswer.en, process: unknownAnswer.en })

for (const lang of ['en', 'fr'] as Lang[]) {
  test(`${lang}: nine ordered sections, every answer present`, () => {
    const v = Object.fromEntries(fields.map((f) => [f.id, `answer-${f.id}`])) as Values
    const prompt = generatePrompt(v, lang)
    assert.deepEqual([...prompt.matchAll(/^## (\d)\. \S/gm)].map((m) => m[1]).join(''), '123456789')
    for (const f of fields) assert.ok(prompt.includes(`answer-${f.id}`), f.id)
    assert.ok(!prompt.includes('undefined'))
  })

  test(`${lang}: no engineering value is invented from minimal input`, () => {
    const prompt = generatePrompt(minimal, lang)
    const withoutNumbering = prompt.replace(/^(## )?\d+\. /gm, '').replace('section 9', '')
    assert.ok(!/\d/.test(withoutNumbering), withoutNumbering.match(/.*\d.*/)?.[0])
    const marker = lang === 'en' ? 'NOT PROVIDED' : 'NON FOURNI'
    assert.equal(prompt.split(marker).length - 1, 6)
    for (const s of fieldById.material.suggestions!.en) assert.ok(!new RegExp(`\\b${s}\\b`).test(prompt), s)
  })
}

test('suggested processes each get exactly one specific review step', () => {
  for (const lang of ['en', 'fr'] as Lang[])
    for (const p of fieldById.process.suggestions![lang]) {
      const prompt = generatePrompt({ ...minimal, process: p }, lang)
      const n = prompt.match(lang === 'en' ? /Review the (geometry|profile) for /g : /Analyse (la géométrie|le profilé) pour /g)
      assert.equal(n?.length, 1, p)
    }
})

test('a blank question is not listed twice as missing', () => {
  assert.ok(!generatePrompt(minimal, 'en').includes('Wall thickness with unit'))
  assert.ok(generatePrompt({ ...minimal, wallThickness: '2' }, 'en').includes('Wall thickness with unit'))
})
