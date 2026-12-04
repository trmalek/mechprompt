export type Lang = 'en' | 'fr'
export type Localized<T = string> = Record<Lang, T>
export type Requirement = 'required' | 'recommended' | 'optional'

export type FieldId =
  | 'objective'
  | 'material'
  | 'process'
  | 'wallThickness'
  | 'problem'
  | 'constraints'
  | 'environment'
  | 'cad'
  | 'output'
  | 'additional'

export type Values = Record<FieldId, string>

export interface Field {
  id: FieldId
  requirement: Requirement
  multiline: boolean
  /** A required field that accepts "Not known yet" as an answer. */
  allowUnknown?: boolean
  label: Localized
  help: Localized
  placeholder: Localized
  /** Tappable answers. Same order in both languages so they can be translated. */
  suggestions?: Localized<string[]>
}
