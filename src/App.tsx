import { useEffect, useRef, useState } from 'react'
import { Home } from './components/Home.tsx'
import { Questionnaire } from './components/Questionnaire.tsx'
import { Result } from './components/Result.tsx'
import { emptyValues } from './data/plasticPart.ts'
import type { Lang, Values } from './data/types.ts'
import { strings } from './i18n/strings.ts'
import { translateValues } from './lib/answers.ts'
import { generatePrompt } from './lib/generatePrompt.ts'
import { analyze } from './lib/missingData.ts'

interface State {
  lang: Lang
  values: Values
  prompt: { text: string; lang: Lang; edited: boolean; missing: number } | null
}

const initial: State = { lang: 'en', values: emptyValues, prompt: null }

// Android often discards background tabs. Session storage keeps the work while
// the user switches to an AI app, and is cleared when the tab is closed.
const KEY = 'mechprompt'

function load(): State {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return saved ? { ...initial, ...saved, values: { ...emptyValues, ...saved.values } } : initial
  } catch {
    return initial
  }
}

const build = (values: Values, lang: Lang): State['prompt'] => {
  const { missingFields, extraChecks } = analyze(values)
  return {
    text: generatePrompt(values, lang),
    lang,
    edited: false,
    missing: missingFields.length + extraChecks.length,
  }
}

/** The URL hash is the current screen, so the Android back button works. */
function useHash() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return hash
}

export default function App() {
  const [state, setState] = useState(load)
  const { lang, values, prompt } = state
  const t = strings[lang]
  const hash = useHash()
  const screen = hash === '#prompt' && prompt ? 'prompt' : hash === '#form' || hash === '#prompt' ? 'form' : 'home'

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // Storage blocked: the app still works, without recovery after a tab reload.
    }
  }, [state])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const main = useRef<HTMLElement>(null)
  const shown = useRef(screen)
  useEffect(() => {
    if (shown.current === screen) return
    shown.current = screen
    window.scrollTo(0, 0)
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [screen])

  const switchLang = (next: Lang) => {
    if (next === lang) return
    const translated = translateValues(values, lang, next)
    setState({ lang: next, values: translated, prompt: prompt && !prompt.edited ? build(translated, next) : prompt })
  }

  const generate = () => {
    if (prompt?.edited && !window.confirm(t.overwriteConfirm)) return
    setState({ ...state, prompt: build(values, lang) })
    location.hash = 'prompt'
  }

  return (
    <div className="mx-auto max-w-5xl px-5">
      <header className="flex items-center justify-between gap-3 py-3">
        <a href="#" className="flex min-h-11 items-center text-lg leading-tight font-bold">
          MechPrompt Generator
        </a>
        <div role="group" aria-label={t.language} className="flex shrink-0">
          {(['en', 'fr'] as const).map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-label={l === 'en' ? 'English' : 'Français'}
              aria-pressed={lang === l}
              onClick={() => switchLang(l)}
              className={`size-11 border-b-3 ${lang === l ? 'border-accent font-bold text-accent-deep' : 'border-transparent text-ink-soft'}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
      <main ref={main} className={`pt-6 md:pt-12 ${screen === 'home' ? 'pb-16' : ''}`}>
        {screen === 'home' && <Home lang={lang} started={Object.values(values).some((v) => v.trim())} />}
        {screen === 'form' && (
          <Questionnaire
            lang={lang}
            values={values}
            onChange={(id, value) => setState((s) => ({ ...s, values: { ...s.values, [id]: value } }))}
            onReset={() => setState({ ...initial, lang })}
            onGenerate={generate}
          />
        )}
        {screen === 'prompt' && prompt && (
          <Result
            lang={lang}
            prompt={prompt.text}
            promptLang={prompt.lang}
            missingCount={prompt.missing}
            onEdit={(text) => setState({ ...state, prompt: { ...prompt, text, edited: true } })}
            onRegenerate={() => setState({ ...state, prompt: build(values, lang) })}
          />
        )}
      </main>
    </div>
  )
}
