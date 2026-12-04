import type { Field, Lang } from '../data/types.ts'
import { strings } from '../i18n/strings.ts'
import { hasItem, isKnown, toggleItem, unknownAnswer } from '../lib/answers.ts'

interface Props {
  field: Field
  number: number
  lang: Lang
  value: string
  invalid: boolean
  onChange: (value: string) => void
}

const tag = {
  required: 'font-bold text-accent-deep',
  recommended: 'text-ink',
  optional: 'text-ink-soft',
}

export function FieldInput({ field, number, lang, value, invalid, onChange }: Props) {
  const t = strings[lang]
  const { id } = field
  const unknown = unknownAnswer[lang]
  const offerUnknown = field.allowUnknown && !isKnown(value)

  const shared = {
    id,
    value,
    placeholder: field.placeholder[lang],
    required: field.requirement === 'required',
    'aria-invalid': invalid,
    'aria-describedby': `${id}-help${invalid ? ` ${id}-error` : ''}`,
    className: `input mt-3 ${invalid ? 'border-2 border-alert' : ''}`,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  }

  const chip = (label: string, pressed: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 text-base leading-tight ${
        pressed ? 'border-accent-deep bg-accent-wash font-bold text-accent-deep' : 'border-line text-ink'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="scroll-mt-6">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-xl leading-snug font-bold">
          {number}. {field.label[lang]}
        </label>
        <span className={`shrink-0 text-base ${tag[field.requirement]}`}>{t.requirement[field.requirement]}</span>
      </div>
      <p id={`${id}-help`} className="mt-1 text-base text-ink-soft">
        {field.help[lang]}
      </p>
      {field.multiline ? (
        <textarea rows={3} {...shared} className={`${shared.className} field-sizing-content min-h-24`} />
      ) : (
        <input type="text" autoComplete="off" {...shared} />
      )}
      {invalid && (
        <p id={`${id}-error`} className="mt-2 text-base font-bold text-alert">
          {field.allowUnknown ? t.errorUnknownAllowed : t.errorRequired}
        </p>
      )}
      {(field.suggestions || offerUnknown) && (
        <div role="group" aria-label={field.label[lang]} className="mt-3 flex flex-wrap gap-2">
          {field.suggestions?.[lang].map((s) =>
            chip(s, hasItem(field, value, s), () => onChange(toggleItem(field, value, s))),
          )}
          {offerUnknown && chip(unknown, value === unknown, () => onChange(value === unknown ? '' : unknown))}
        </div>
      )}
    </div>
  )
}
