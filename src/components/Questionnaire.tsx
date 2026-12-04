import { useState } from 'react'
import { fields, task } from '../data/plasticPart.ts'
import type { FieldId, Lang, Values } from '../data/types.ts'
import { strings } from '../i18n/strings.ts'
import { unansweredRequired } from '../lib/answers.ts'
import { DataCheck } from './DataCheck.tsx'
import { FieldInput } from './FieldInput.tsx'

interface Props {
  lang: Lang
  values: Values
  onChange: (id: FieldId, value: string) => void
  onReset: () => void
  onGenerate: () => void
}

const goTo = (id: FieldId) => {
  const el = document.getElementById(id)
  el?.focus({ preventScroll: true })
  el?.scrollIntoView({ block: 'center' })
}

export function Questionnaire({ lang, values, onChange, onReset, onGenerate }: Props) {
  const t = strings[lang]
  const [showErrors, setShowErrors] = useState(false)
  const unanswered = unansweredRequired(values)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (unanswered.length) {
      setShowErrors(true)
      goTo(unanswered[0])
    } else onGenerate()
  }

  const reset = () => {
    if (!window.confirm(t.resetConfirm)) return
    setShowErrors(false)
    onReset()
    window.scrollTo(0, 0)
  }

  return (
    <form noValidate onSubmit={submit} className="mx-auto max-w-2xl">
      <h1 tabIndex={-1} className="text-3xl leading-tight font-bold">
        {task[lang]}
      </h1>
      <p className="mt-3 text-ink-soft">{t.formIntro}</p>
      <div className="mt-9 space-y-11">
        {fields.map((f, i) => (
          <FieldInput
            key={f.id}
            field={f}
            number={i + 1}
            lang={lang}
            value={values[f.id]}
            invalid={showErrors && unanswered.includes(f.id)}
            onChange={(v) => onChange(f.id, v)}
          />
        ))}
      </div>
      <div className="mt-14">
        <DataCheck values={values} lang={lang} onAdd={goTo} />
      </div>
      <button type="button" className="btn-quiet mt-6 -ml-3" onClick={reset}>
        {t.reset}
      </button>
      <div className="sticky bottom-0 -mx-5 mt-6 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-3">
        <p className="text-base leading-snug" aria-live="polite">
          {t.requiredLeft(unanswered.length)}
        </p>
        <button type="submit" className="btn-primary shrink-0">
          {t.generate}
        </button>
      </div>
    </form>
  )
}
