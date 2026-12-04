import { category, task } from '../data/plasticPart.ts'
import type { Lang } from '../data/types.ts'
import { strings } from '../i18n/strings.ts'
import { PartDrawing } from './PartDrawing.tsx'

const example = { material: true, wall: true, loads: false, tolerances: false, dimensions: true }

export function Home({ lang, started }: { lang: Lang; started: boolean }) {
  const t = strings[lang]
  return (
    <>
      <div className="grid gap-10 md:grid-cols-2 md:items-center md:gap-14">
        <div>
          <h1 tabIndex={-1} className="text-[2.625rem] leading-[1.05] font-bold tracking-tight sm:text-6xl">
            {t.slogan.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-[34rem] text-ink-soft">{t.intro}</p>
        </div>
        <figure className="max-md:order-last">
          <PartDrawing known={example} lang={lang} />
          <figcaption className="mt-3 text-base text-ink-soft">{t.drawingCaption}</figcaption>
        </figure>
        <section className="border-l-4 border-accent pl-5 md:col-span-2" aria-labelledby="category">
          <h2 id="category" className="text-ink-soft">
            {category[lang]}
          </h2>
          <h3 className="mt-1 text-2xl leading-tight font-bold">{task[lang]}</h3>
          <p className="mt-2 max-w-[38rem] text-ink-soft">{t.taskIntro}</p>
          <a href="#form" className="btn-primary mt-5 max-sm:w-full">
            {started ? t.resume : t.start}
          </a>
        </section>
      </div>
      <section className="mt-14" aria-labelledby="facts">
        <h2 id="facts" className="text-2xl font-bold">
          {t.factsTitle}
        </h2>
        <dl className="mt-5 grid gap-6 md:grid-cols-3 md:gap-10">
          {t.facts.map(([title, body]) => (
            <div key={title}>
              <dt className="font-bold">{title}</dt>
              <dd className="mt-1 text-ink-soft">{body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
