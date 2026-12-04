import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../data/types.ts'
import { strings } from '../i18n/strings.ts'
import { copyText } from '../lib/copyText.ts'

interface Props {
  lang: Lang
  prompt: string
  promptLang: Lang
  missingCount: number
  onEdit: (text: string) => void
  onRegenerate: () => void
}

export function Result({ lang, prompt, promptLang, missingCount, onEdit, onRegenerate }: Props) {
  const t = strings[lang]
  const area = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  // "Copied" is only true until the text changes.
  useEffect(() => setStatus('idle'), [prompt])

  const copy = async () => setStatus((await copyText(area.current!)) ? 'copied' : 'failed')

  return (
    <div className="mx-auto max-w-3xl">
      <h1 tabIndex={-1} className="text-3xl leading-tight font-bold">
        {t.resultTitle}
      </h1>
      <p className="mt-3 text-ink-soft">
        {t.resultIntro} {t.resultMissing(missingCount)}
      </p>
      {promptLang !== lang && (
        <div className="mt-5 border-l-4 border-accent pl-4">
          <p>{t.otherLanguage}</p>
          <button type="button" className="btn-quiet -ml-3 text-left" onClick={onRegenerate}>
            {t.regenerate}
          </button>
        </div>
      )}
      <label htmlFor="prompt" className="mt-7 block text-xl font-bold">
        {t.promptLabel}
      </label>
      <textarea
        id="prompt"
        ref={area}
        lang={promptLang}
        rows={20}
        spellCheck={false}
        className="input field-sizing-content mt-3 min-h-80"
        value={prompt}
        onChange={(e) => onEdit(e.target.value)}
      />
      <div className="sticky bottom-0 -mx-5 mt-6 border-t border-line bg-white px-5 py-3">
        <p role="status" className={status === 'failed' ? 'mb-2 text-base text-alert' : 'sr-only'}>
          {status === 'failed' ? t.copyFailed : status === 'copied' ? t.copied : ''}
        </p>
        <div className="flex items-center justify-between gap-3">
          <a href="#form" className="btn-quiet -ml-3 leading-tight">
            {t.editAnswers}
          </a>
          <button type="button" className="btn-primary shrink-0" onClick={copy}>
            {status === 'copied' ? t.copied : t.copy}
          </button>
        </div>
      </div>
    </div>
  )
}
