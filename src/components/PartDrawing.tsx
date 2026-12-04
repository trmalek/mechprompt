import { strings } from '../i18n/strings.ts'
import type { Lang } from '../data/types.ts'

export type Callout = keyof (typeof strings)['en']['callouts']

const SECTION = 'M50 70H62V150H150V100H158V150H215V85H225V140H235V85H245V150H298V70H310V162H50Z'

/** Arrowhead with its tip at (x, y), pointing along the given angle (0 = right, 90 = down). */
const Head = ({ x, y, angle }: { x: number; y: number; angle: number }) => (
  <path d="M0 0L-9 -3.5V3.5Z" transform={`translate(${x} ${y}) rotate(${angle})`} fill="currentColor" stroke="none" />
)

/** Cross-section of a ribbed housing. Each callout shows whether that data is known. */
export function PartDrawing({ known, lang }: { known: Record<Callout, boolean>; lang: Lang }) {
  const t = strings[lang]

  const callout = (id: Callout, x: number, y: number, anchor: 'start' | 'middle', lines: React.ReactNode) => (
    <g
      data-known={known[id]}
      className={known[id] ? 'text-accent-deep' : 'text-ink-soft'}
      stroke="currentColor"
      strokeWidth={known[id] ? 2 : 1.25}
      strokeDasharray={known[id] ? undefined : '4 3'}
      fill="none"
    >
      {lines}
      <text x={x} y={y} textAnchor={anchor} fill="currentColor" stroke="none" fontSize="15" fontWeight={known[id] ? 700 : 400}>
        {t.callouts[id]}
        {known[id] ? '' : ' ?'}
      </text>
    </g>
  )

  return (
    <svg viewBox="16 4 336 216" role="img" aria-label={t.drawingAlt} className="block w-full">
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V6" stroke="var(--color-accent)" strokeWidth="1.5" />
        </pattern>
      </defs>
      <path d={SECTION} fill="url(#hatch)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      {callout('wall', 90, 57, 'start', (
        <>
          <path d="M50 65V44M62 65V44M24 52H50M62 52H86" />
          <Head x={50} y={52} angle={0} />
          <Head x={62} y={52} angle={180} />
        </>
      ))}
      {callout('loads', 230, 19, 'middle', (
        <>
          <path d="M230 26V72" />
          <Head x={230} y={81} angle={90} />
        </>
      ))}
      {callout('tolerances', 262, 53, 'start', (
        <>
          <path d="M235 108L258 56" />
          <Head x={235} y={108} angle={114} />
        </>
      ))}
      {callout('material', 106, 112, 'middle', (
        <>
          <path d="M106 118V155" />
          <circle cx="106" cy="156" r="3" fill="currentColor" stroke="none" />
        </>
      ))}
      {callout('dimensions', 180, 212, 'middle', (
        <>
          <path d="M50 168V198M310 168V198M50 191H310" />
          <Head x={50} y={191} angle={180} />
          <Head x={310} y={191} angle={0} />
        </>
      ))}
    </svg>
  )
}
