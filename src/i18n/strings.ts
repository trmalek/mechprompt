import type { Lang } from '../data/types.ts'

const en = {
  language: 'Language',
  slogan: ['Think Better.', 'Prompt Smarter.', 'Design Better.'],
  intro: 'Answer ten questions about your part. Get a structured engineering prompt to paste into any AI assistant.',
  taskIntro: 'Solve a defect, reduce weight or improve stiffness with a prompt that states what is known and what is not.',
  start: 'Start the questionnaire',
  resume: 'Continue the questionnaire',
  drawingAlt: 'Cross-section of a plastic part. Known data is in solid green, missing data is dashed with a question mark.',
  drawingCaption: 'Known data is drawn in solid green. Missing data stays dashed, and your prompt marks it as not provided.',
  callouts: { material: 'Material', wall: 'Wall', loads: 'Load', tolerances: 'Tolerance', dimensions: 'Dimensions' },
  factsTitle: 'What you can rely on',
  facts: [
    ['No invented values', 'The prompt uses only what you type. It tells the AI not to guess properties, loads or tolerances.'],
    ['Your data stays with you', 'Everything runs in your browser. Nothing is sent to a server.'],
    ['Free, with no account', 'Write the prompt here, then use it in the assistant you prefer.'],
  ],
  formIntro: 'Only required questions must be answered. Skip the others if you do not have the data.',
  requirement: { required: 'Required', recommended: 'Recommended', optional: 'Optional' },
  errorRequired: 'Answer this question to generate the prompt.',
  errorUnknownAllowed: 'Enter an answer or choose "Not known yet".',
  checkTitle: 'Engineering data check',
  checkIntro: 'Found by scanning your answers. Select a missing item to add it, or leave it: the prompt will list it as missing.',
  found: 'Provided',
  missing: 'Missing',
  add: 'Add',
  reset: 'Reset form',
  resetConfirm: 'Delete all answers and the generated prompt?',
  requiredLeft: (n: number) => (n === 0 ? 'Ready to generate' : n === 1 ? '1 required answer left' : `${n} required answers left`),
  generate: 'Generate prompt',
  overwriteConfirm: 'You edited the current prompt. Replace it with a new one?',
  resultTitle: 'Your prompt',
  resultIntro: 'Edit the text if needed, then copy it into your AI assistant.',
  resultMissing: (n: number) =>
    n === 0 ? 'No gap detected in the main engineering data.' : n === 1 ? '1 item is listed as missing in section 9.' : `${n} items are listed as missing in section 9.`,
  promptLabel: 'Prompt text',
  editAnswers: 'Edit answers',
  copy: 'Copy prompt',
  copied: 'Prompt copied',
  copyFailed: 'The browser blocked copying. The text is selected: use your browser menu to copy it.',
  otherLanguage: 'This prompt contains your edits, so it was not translated.',
  regenerate: 'Replace with an English version',
}

type Strings = typeof en

const fr: Strings = {
  language: 'Langue',
  slogan: ['Mieux penser.', 'Mieux formuler.', 'Mieux concevoir.'],
  intro: "Répondez à dix questions sur votre pièce. Obtenez un prompt d’ingénierie structuré à coller dans l’assistant IA de votre choix.",
  taskIntro: 'Corrigez un défaut, réduisez la masse ou améliorez la rigidité avec un prompt qui précise ce qui est connu et ce qui ne l’est pas.',
  start: 'Commencer le questionnaire',
  resume: 'Reprendre le questionnaire',
  drawingAlt: "Coupe d’une pièce plastique. Les données connues sont en vert continu, les données manquantes en pointillés avec un point d’interrogation.",
  drawingCaption: "Les données connues sont tracées en vert continu. Les données manquantes restent en pointillés, et votre prompt les signale comme non fournies.",
  callouts: { material: 'Matériau', wall: 'Épaisseur', loads: 'Charge', tolerances: 'Tolérance', dimensions: 'Dimensions' },
  factsTitle: 'Ce qui est garanti',
  facts: [
    ['Aucune valeur inventée', "Le prompt n’utilise que ce que vous saisissez. Il demande à l’IA de ne pas deviner les propriétés, charges ou tolérances."],
    ['Vos données restent chez vous', "Tout fonctionne dans votre navigateur. Rien n’est envoyé à un serveur."],
    ['Gratuit et sans compte', "Rédigez le prompt ici, puis utilisez-le dans l’assistant que vous préférez."],
  ],
  formIntro: 'Seules les questions obligatoires exigent une réponse. Passez les autres si vous n’avez pas la donnée.',
  requirement: { required: 'Obligatoire', recommended: 'Recommandé', optional: 'Facultatif' },
  errorRequired: 'Répondez à cette question pour générer le prompt.',
  errorUnknownAllowed: 'Saisissez une réponse ou choisissez « Pas encore connu ».',
  checkTitle: "Contrôle des données d’ingénierie",
  checkIntro: "Résultat de l’analyse de vos réponses. Sélectionnez un élément manquant pour l’ajouter, ou laissez-le : le prompt le signalera comme manquant.",
  found: 'Fourni',
  missing: 'Manquant',
  add: 'Ajouter',
  reset: 'Réinitialiser le formulaire',
  resetConfirm: 'Supprimer toutes les réponses et le prompt généré ?',
  requiredLeft: (n) =>
    n === 0 ? 'Prêt à générer' : n === 1 ? '1 réponse obligatoire restante' : `${n} réponses obligatoires restantes`,
  generate: 'Générer le prompt',
  overwriteConfirm: 'Vous avez modifié le prompt actuel. Le remplacer par un nouveau ?',
  resultTitle: 'Votre prompt',
  resultIntro: 'Modifiez le texte si besoin, puis copiez-le dans votre assistant IA.',
  resultMissing: (n) =>
    n === 0
      ? "Aucun manque détecté dans les principales données d’ingénierie."
      : n === 1
        ? '1 élément est signalé comme manquant dans la section 9.'
        : `${n} éléments sont signalés comme manquants dans la section 9.`,
  promptLabel: 'Texte du prompt',
  editAnswers: 'Modifier les réponses',
  copy: 'Copier le prompt',
  copied: 'Prompt copié',
  copyFailed: 'Le navigateur a bloqué la copie. Le texte est sélectionné : copiez-le avec le menu du navigateur.',
  otherLanguage: "Ce prompt contient vos modifications, il n’a donc pas été traduit.",
  regenerate: 'Remplacer par une version française',
}

export const strings: Record<Lang, Strings> = { en, fr }
