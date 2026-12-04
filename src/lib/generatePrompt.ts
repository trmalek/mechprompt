import { category, fieldById, fields, task } from '../data/plasticPart.ts'
import type { FieldId, Lang, Values } from '../data/types.ts'
import { isKnown } from './answers.ts'
import { analyze, checks } from './missingData.ts'

/** Fixed prompt wording. It contains no numeric engineering value on purpose. */
const text = {
  en: {
    colon: ':',
    notProvided: 'NOT PROVIDED (do not assume a value)',
    titles: [
      'Expert role',
      'Project context',
      'Engineering objective',
      'Technical data',
      'Constraints',
      'Analysis methodology',
      'Expected deliverables',
      'Validation requirements',
      'Missing information',
    ],
    role: 'Act as a senior mechanical engineer specialized in plastic part design, polymer materials and plastics manufacturing. Reason as a design reviewer: precise, critical and explicit about uncertainty. Answer in English.',
    category: 'Category',
    task: 'Task',
    dataIntro: 'Use the known values in this brief exactly as written.',
    noConstraints: 'No design constraint was provided. Ask for them before recommending irreversible changes.',
    rules: [
      'Do not invent material properties, dimensions, loads, tolerances, manufacturing parameters or standards.',
      'If a missing value is needed, ask for it or continue with a symbolic variable. Never replace it with a typical value presented as fact.',
      'Label each technical statement as "Given" (from this brief), "Calculated" (show the formula) or "To confirm" (needs a datasheet, test or supplier).',
    ],
    steps: [
      'Restate the problem and list the given data. Point out any contradiction.',
      'Ask the questions from section 9 that could change the conclusion, most critical first.',
      'List the possible root causes of the main technical problem. Link each one to the given data and say what evidence would confirm or reject it.',
    ],
    materialStep: 'Check that the stated material suits the function and environment. Refer to the supplier datasheet for every property.',
    noMaterialStep: 'The material is not defined. Set out the selection criteria and the data needed to choose. Do not assume a material.',
    processRules: [
      [/inject/i, 'Review the geometry for injection molding: wall uniformity, ribs, bosses, corner radii, draft, gate position, weld lines, cooling and ejection.'],
      [/3d|fdm|sls|additive/i, 'Review the geometry for 3D printing: build orientation, layer anisotropy, overhangs, supports, minimum features and post-processing.'],
      [/cnc|machin/i, 'Review the geometry for machining: tool access, internal radii, clamping, thin-wall deflection, heat and residual stress.'],
      [/thermoform/i, 'Review the geometry for thermoforming: draw ratio, local thinning, corner radii, draft and trimming.'],
      [/blow/i, 'Review the geometry for blow molding: blow ratio, wall distribution, parting line, pinch-off and corner thinning.'],
      [/extrusion/i, 'Review the profile for extrusion: wall balance, die swell, cooling, calibration and cutting.'],
    ] as [RegExp, string][],
    otherProcessStep: 'Review the geometry against the design rules of the stated manufacturing process.',
    noProcessStep: 'The manufacturing process is not defined. Compare the candidate processes and state what data is needed to choose.',
    finalSteps: [
      'Propose design changes. For each one, explain the mechanism, the expected effect, the side effects and the impact on tooling and cost.',
      'Rank the changes by technical benefit, risk and effort.',
    ],
    cadStep: 'Describe the changes as operations that can be carried out with: ',
    defaultOutput: [
      'No specific output was requested. Provide:',
      'A root cause analysis',
      'A ranked table of design changes with benefit, risk and effort',
      'A list of open questions and next actions',
    ],
    validation: [
      'Say how to verify each recommendation: hand calculation, simulation, prototype or physical test.',
      'For each calculation, show the formula, units, inputs and limits of validity.',
      'Give the acceptance criterion for each check. If it depends on missing data, write "To be defined".',
      'Cite a standard only if it is listed in this brief or if you flag it as "To confirm".',
      'State that a qualified engineer must review the result before tooling or production.',
    ],
    missingFields: 'Questions left unanswered:',
    missingChecks: 'Engineering data not detected in the answers (if a value does appear above, use it):',
    nothingMissing: 'No gap was detected in the main engineering data. Still report any other data you need.',
    missingRule: 'Treat every item below as unknown.',
  },
  fr: {
    colon: ' :',
    notProvided: 'NON FOURNI (ne supposer aucune valeur)',
    titles: [
      "Rôle de l’expert",
      'Contexte du projet',
      "Objectif d’ingénierie",
      'Données techniques',
      'Contraintes',
      "Méthodologie d’analyse",
      'Livrables attendus',
      'Exigences de validation',
      'Informations manquantes',
    ],
    role: "Agis en tant qu’ingénieur mécanique senior spécialisé en conception de pièces plastiques, en matériaux polymères et en plasturgie. Raisonne comme en revue de conception : précis, critique et explicite sur les incertitudes. Réponds en français.",
    category: 'Catégorie',
    task: 'Tâche',
    dataIntro: 'Utilise les valeurs connues de ce brief exactement comme elles sont écrites.',
    noConstraints: "Aucune contrainte de conception n’a été fournie. Demande-les avant de recommander des modifications irréversibles.",
    rules: [
      "N’invente aucune propriété matériau, dimension, charge, tolérance, norme ni aucun paramètre de fabrication.",
      "Si une valeur manquante est nécessaire, demande-la ou poursuis avec une variable symbolique. Ne la remplace jamais par une valeur typique présentée comme un fait.",
      'Marque chaque affirmation technique comme « Donné » (issu de ce brief), « Calculé » (avec la formule) ou « À confirmer » (fiche technique, essai ou fournisseur nécessaire).',
    ],
    steps: [
      'Reformule le problème et liste les données fournies. Signale toute contradiction.',
      'Pose les questions de la section 9 qui pourraient changer la conclusion, les plus critiques en premier.',
      'Liste les causes racines possibles du problème technique principal. Relie chacune aux données fournies et indique quelle preuve la confirmerait ou l’écarterait.',
    ],
    materialStep: "Vérifie que le matériau indiqué convient à la fonction et à l’environnement. Renvoie à la fiche technique du fournisseur pour chaque propriété.",
    noMaterialStep: "Le matériau n’est pas défini. Présente les critères de sélection et les données nécessaires au choix. Ne suppose aucun matériau.",
    processRules: [
      [/inject/i, "Analyse la géométrie pour le moulage par injection : uniformité des parois, nervures, bossages, rayons, dépouilles, position du seuil d’injection, lignes de soudure, refroidissement et éjection."],
      [/3d|fdm|sls|additive/i, "Analyse la géométrie pour l’impression 3D : orientation, anisotropie des couches, porte-à-faux, supports, détails minimaux et post-traitement."],
      [/cnc|usinage/i, "Analyse la géométrie pour l’usinage : accès outil, rayons internes, bridage, flexion des parois minces, échauffement et contraintes résiduelles."],
      [/thermoform/i, "Analyse la géométrie pour le thermoformage : taux d’étirage, amincissement local, rayons, dépouilles et détourage."],
      [/souffl/i, "Analyse la géométrie pour l’extrusion-soufflage : taux de gonflage, répartition des épaisseurs, plan de joint, pincement et amincissement des angles."],
      [/extrusion(?!-souffl)/i, "Analyse le profilé pour l’extrusion : équilibre des parois, gonflement en sortie de filière, refroidissement, calibration et coupe."],
    ] as [RegExp, string][],
    otherProcessStep: 'Analyse la géométrie selon les règles de conception du procédé de fabrication indiqué.',
    noProcessStep: "Le procédé de fabrication n’est pas défini. Compare les procédés candidats et indique les données nécessaires au choix.",
    finalSteps: [
      "Propose des modifications de conception. Pour chacune, explique le mécanisme, l’effet attendu, les effets secondaires et l’impact sur l’outillage et le coût.",
      'Classe les modifications selon le gain technique, le risque et l’effort.',
    ],
    cadStep: 'Décris les modifications sous forme d’opérations réalisables avec : ',
    defaultOutput: [
      "Aucun résultat précis n’a été demandé. Fournis :",
      'Une analyse des causes racines',
      'Un tableau classé des modifications de conception avec gain, risque et effort',
      'Une liste des questions ouvertes et des prochaines actions',
    ],
    validation: [
      'Indique comment vérifier chaque recommandation : calcul manuel, simulation, prototype ou essai physique.',
      'Pour chaque calcul, montre la formule, les unités, les données d’entrée et les limites de validité.',
      "Donne le critère d’acceptation de chaque vérification. S’il dépend d’une donnée manquante, écris « À définir ».",
      'Ne cite une norme que si elle figure dans ce brief ou si tu la signales « À confirmer ».',
      "Précise qu’un ingénieur qualifié doit revoir le résultat avant l’outillage ou la production.",
    ],
    missingFields: 'Questions restées sans réponse :',
    missingChecks: "Données d’ingénierie non détectées dans les réponses (si une valeur figure plus haut, utilise-la) :",
    nothingMissing: "Aucun manque détecté dans les principales données d’ingénierie. Signale tout de même les autres données dont tu as besoin.",
    missingRule: 'Considère chaque élément ci-dessous comme inconnu.',
  },
}

const lines = (value: string) =>
  value
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n')

export function generatePrompt(values: Values, lang: Lang): string {
  const t = text[lang]
  const { missingFields, extraChecks } = analyze(values)
  const known = (id: FieldId) => isKnown(values[id])

  const entry = (label: string, value: string) => {
    const l = lines(value)
    return l.length > 1
      ? `- ${label}${t.colon}\n${l.map((i) => `  - ${i}`).join('\n')}`
      : `- ${label}${t.colon} ${l[0]}`
  }
  const field = (id: FieldId) => entry(fieldById[id].label[lang], known(id) ? values[id] : t.notProvided)

  const processSteps = known('process')
    ? t.processRules.filter(([pattern]) => pattern.test(values.process)).map(([, step]) => step)
    : [t.noProcessStep]
  const steps = [
    ...t.steps,
    known('material') ? t.materialStep : t.noMaterialStep,
    ...(processSteps.length ? processSteps : [t.otherProcessStep]),
    ...t.finalSteps,
    ...(known('cad') ? [t.cadStep + lines(values.cad).join(', ')] : []),
  ]

  const missing = [
    missingFields.length &&
      `${t.missingFields}\n${bullets(fields.filter((f) => missingFields.includes(f.id)).map((f) => f.label[lang]))}`,
    extraChecks.length &&
      `${t.missingChecks}\n${bullets(checks.filter((c) => extraChecks.includes(c.id)).map((c) => c.label[lang]))}`,
  ].filter(Boolean)

  const sections = [
    t.role,
    [
      entry(t.category, category[lang]),
      entry(t.task, task[lang]),
      field('environment'),
      field('cad'),
      field('additional'),
    ].join('\n'),
    [field('objective'), field('problem')].join('\n'),
    `${t.dataIntro}\n${[field('material'), field('process'), field('wallThickness')].join('\n')}`,
    `${known('constraints') ? bullets(lines(values.constraints)) : t.noConstraints}\n\n${bullets(t.rules)}`,
    steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    known('output') ? bullets(lines(values.output)) : `${t.defaultOutput[0]}\n${bullets(t.defaultOutput.slice(1))}`,
    bullets(t.validation),
    missing.length ? [t.missingRule, ...missing].join('\n\n') : t.nothingMissing,
  ]

  return sections.map((body, i) => `## ${i + 1}. ${t.titles[i]}\n${body}`).join('\n\n')
}
