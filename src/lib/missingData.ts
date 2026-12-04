import { fieldById, fields } from '../data/plasticPart.ts'
import type { FieldId, Localized, Values } from '../data/types.ts'
import { isKnown } from './answers.ts'

/**
 * Detects which engineering data the user has stated. Detection is by pattern
 * only: it decides whether to flag an item as missing. It never extracts,
 * completes or guesses a value.
 */

export type CheckId =
  | 'grade'
  | 'wall'
  | 'dimensions'
  | 'loads'
  | 'tolerances'
  | 'temperature'
  | 'processParams'
  | 'standards'
  | 'volume'

export interface Check {
  id: CheckId
  /** Field the user is sent to in order to add the data. */
  field: FieldId
  label: Localized
  found: (values: Values) => boolean
}

const PROCESS_PARAM =
  /((melt|mou?ld|barrel|nozzle|injection|holding|packing|cycle|clamp(ing)?|bed|layer)\s+(temperature|temp|pressure|time|force|speed|height)|(température|pression|temps|vitesse|force|hauteur)\s+(de\s+la\s+|de\s+|du\s+|d['’])?(moule|injection|cycle|maintien|fermeture|matière|buse|fourreau|plateau|couche))[^\n]{0,25}\d/i

const statedText = (values: Values) =>
  fields
    .map((f) => values[f.id])
    .filter(isKnown)
    .join('\n')

/** Splits into statements, dropping machine settings so "mold temperature 60 °C" is not read as a service temperature. */
const statements = (values: Values) =>
  statedText(values)
    .split(/\n|;|,\s|\.\s/)
    .filter((s) => !PROCESS_PARAM.test(s))

const anyMatch = (values: Values, ...patterns: RegExp[]) =>
  statements(values).some((s) => patterns.some((p) => p.test(s)))

export const checks: Check[] = [
  {
    id: 'grade',
    field: 'material',
    label: { en: 'Exact material grade', fr: 'Grade exact du matériau' },
    found: (v) => {
      const families = fieldById.material.suggestions!.en.map((s) => s.toLowerCase())
      return (
        isKnown(v.material) &&
        v.material.split(/,\s*/).some((m) => /\S\s+\S|\d{3,}/.test(m.trim()) && !families.includes(m.trim().toLowerCase()))
      )
    },
  },
  {
    id: 'wall',
    field: 'wallThickness',
    label: { en: 'Wall thickness with unit', fr: 'Épaisseur de paroi avec unité' },
    found: (v) => /\d\s*(mm|cm|µm|μm|microns?|in\b|inch|"|mils?\b|po\b|pouces?)/i.test(v.wallThickness),
  },
  {
    id: 'dimensions',
    field: 'constraints',
    label: { en: 'Overall part dimensions', fr: 'Dimensions générales de la pièce' },
    found: (v) =>
      anyMatch(
        v,
        /\d\s*(mm|cm|m|in)?\s*[x×*]\s*\d/i,
        /[Øø⌀]\s*\d/,
        /(length|width|height|diameter|dimension|longueur|largeur|hauteur|diamètre|encombrement)s?[^\n]{0,25}\d/i,
      ),
  },
  {
    id: 'loads',
    field: 'constraints',
    label: { en: 'Loads and how they are applied', fr: "Charges et mode d'application" },
    found: (v) =>
      anyMatch(
        v,
        /\d\s*(k|da|m)?N(?![a-zA-Z/²])/,
        /\d\s*(k|da)?N\s?[·.*]?\s?m/,
        /(load|force|torque|charge|effort|couple)s?\b[^\n]{0,25}\d/i,
        /\d\s*(kg|lbs?|lbf|kgf)\b[^\n]{0,15}(load|force|charge)/i,
      ),
  },
  {
    id: 'tolerances',
    field: 'constraints',
    label: { en: 'Tolerances', fr: 'Tolérances' },
    found: (v) =>
      anyMatch(v, /±\s*\d|\+\/-\s*\d/, /ISO\s*(2768|20457)|DIN\s*16742/i, /tol[ée]rance[^\n]{0,25}\d/i, /\bIT\s?\d{1,2}\b/),
  },
  {
    id: 'temperature',
    field: 'environment',
    label: { en: 'Service temperature range', fr: 'Plage de température de service' },
    found: (v) => anyMatch(v, /\d\s*[°º]\s*[CF]/i, /temp[ée]rature[^\n]{0,25}\d/i),
  },
  {
    id: 'processParams',
    field: 'process',
    label: { en: 'Manufacturing parameters', fr: 'Paramètres de fabrication' },
    found: (v) => PROCESS_PARAM.test(statedText(v)),
  },
  {
    id: 'standards',
    field: 'constraints',
    label: { en: 'Applicable standards', fr: 'Normes applicables' },
    found: (v) => anyMatch(v, /\b(ISO|ASTM|UL|DIN|EN|IEC|NF|SAE|JIS)[\s-]*[A-Z]{0,3}[\s-]?\d/, /\b(FDA|RoHS|REACH)\b/),
  },
  {
    id: 'volume',
    field: 'constraints',
    label: { en: 'Production volume', fr: 'Volume de production' },
    found: (v) =>
      anyMatch(
        v,
        /\d[\d\s.,]{2,}\s*(parts|pieces|pcs|units|pièces|unités)/i,
        /\d\s*k?\s*(parts|pieces|pcs|units|pièces|unités)?\s*(\/|per |par )\s*(year|yr|month|an\b|mois)/i,
        /(production|annual|annuel|batch|série)\w*[^\n]{0,25}\d/i,
      ),
  },
]

export interface Analysis {
  /** Questionnaire fields left blank or marked unknown. */
  missingFields: FieldId[]
  /** Engineering data not found in any answer. */
  missingChecks: CheckId[]
  /** missingChecks without those already implied by a blank question. */
  extraChecks: CheckId[]
}

export function analyze(values: Values): Analysis {
  const missingFields = fields.map((f) => f.id).filter((id) => !isKnown(values[id]))
  const missing = checks.filter((c) => !c.found(values))
  const implied = (c: Check) => (c.id === 'grade' || c.id === 'wall') && missingFields.includes(c.field)
  return {
    missingFields,
    missingChecks: missing.map((c) => c.id),
    extraChecks: missing.filter((c) => !implied(c)).map((c) => c.id),
  }
}
