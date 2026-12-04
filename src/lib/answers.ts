import { fields } from '../data/plasticPart.ts'
import type { Field, FieldId, Lang, Localized, Values } from '../data/types.ts'

export const unknownAnswer: Localized = { en: 'Not known yet', fr: 'Pas encore connu' }

const UNKNOWN =
  /^(\?+|-+|n\/?a|tbd|tbc|unknown|not known( yet)?|not decided( yet)?|not defined|none yet|i don['’]t know|inconnue?|pas encore connue?|non définie?|non connue?|à définir|je ne sais pas|nc)[.!]?$/i

/** True when the text carries real information: not blank, not "unknown", "TBD", "?"... */
export const isKnown = (value: string) => value.trim() !== '' && !UNKNOWN.test(value.trim())

/** Required fields that still block generation. */
export const unansweredRequired = (values: Values): FieldId[] =>
  fields
    .filter((f) => f.requirement === 'required')
    .filter((f) => (f.allowUnknown ? values[f.id].trim() === '' : !isKnown(values[f.id])))
    .map((f) => f.id)

const separator = (field: Field) => (field.multiline ? '\n' : ', ')

const split = (field: Field, value: string) =>
  value
    .split(field.multiline ? '\n' : /,\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

export const hasItem = (field: Field, value: string, item: string) => split(field, value).includes(item)

/** Adds or removes a suggestion, leaving the user's own text untouched. */
export function toggleItem(field: Field, value: string, item: string): string {
  const items = isKnown(value) ? split(field, value) : []
  const next = items.includes(item) ? items.filter((i) => i !== item) : [...items, item]
  return next.join(separator(field))
}

/** Translates picked suggestions when the language changes. Free text stays as typed. */
export function translateValues(values: Values, from: Lang, to: Lang): Values {
  const next = { ...values }
  for (const field of fields) {
    const value = values[field.id]
    if (value === unknownAnswer[from]) {
      next[field.id] = unknownAnswer[to]
      continue
    }
    const source = field.suggestions?.[from]
    const target = field.suggestions?.[to]
    if (!source || !target || !split(field, value).some((i) => source.includes(i))) continue
    next[field.id] = split(field, value)
      .map((item) => target[source.indexOf(item)] ?? item)
      .join(separator(field))
  }
  return next
}
