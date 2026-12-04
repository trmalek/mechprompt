import type { FieldId, Lang, Values } from '../data/types.ts'
import { strings } from '../i18n/strings.ts'
import { isKnown } from '../lib/answers.ts'
import { analyze, checks } from '../lib/missingData.ts'
import { PartDrawing } from './PartDrawing.tsx'

interface Props {
  values: Values
  lang: Lang
  onAdd: (field: FieldId) => void
}

export function DataCheck({ values, lang, onAdd }: Props) {
  const t = strings[lang]
  const { missingChecks } = analyze(values)
  const has = (id: (typeof checks)[number]['id']) => !missingChecks.includes(id)

  return (
    <section aria-labelledby="check">
      <h2 id="check" className="text-2xl font-bold">
        {t.checkTitle}
      </h2>
      <p className="mt-2 text-base text-ink-soft">{t.checkIntro}</p>
      <div className="mx-auto mt-6 max-w-md">
        <PartDrawing
          lang={lang}
          known={{
            material: isKnown(values.material),
            wall: has('wall'),
            loads: has('loads'),
            tolerances: has('tolerances'),
            dimensions: has('dimensions'),
          }}
        />
      </div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {checks.map((c) => (
          <li key={c.id} className="flex min-h-14 items-center justify-between gap-3 py-1">
            <span>
              <span className="block leading-snug">{c.label[lang]}</span>
              <span className={`block text-base leading-snug ${has(c.id) ? 'font-bold text-accent-deep' : 'text-ink-soft'}`}>
                {has(c.id) ? t.found : t.missing}
              </span>
            </span>
            {!has(c.id) && (
              <button type="button" className="btn-quiet" aria-label={`${t.add} ${c.label[lang]}`} onClick={() => onAdd(c.field)}>
                {t.add}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
