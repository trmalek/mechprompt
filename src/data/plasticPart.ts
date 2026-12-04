import type { Field, FieldId, Localized, Values } from './types.ts'

export const category: Localized = { en: 'Plastic & Materials', fr: 'Plastiques et matériaux' }

export const task: Localized = {
  en: 'Plastic Part Design Optimization',
  fr: 'Optimisation de conception de pièce plastique',
}

const same = (items: string[]): Localized<string[]> => ({ en: items, fr: items })

export const fields: Field[] = [
  {
    id: 'objective',
    requirement: 'required',
    multiline: true,
    label: { en: 'Project objective', fr: 'Objectif du projet' },
    help: {
      en: 'What the part does and what you want to improve.',
      fr: 'La fonction de la pièce et ce que vous voulez améliorer.',
    },
    placeholder: {
      en: 'e.g. Reduce the weight of a battery cover without losing stiffness',
      fr: 'ex. Alléger un couvercle de batterie sans perdre en rigidité',
    },
  },
  {
    id: 'material',
    requirement: 'required',
    multiline: false,
    allowUnknown: true,
    label: { en: 'Material', fr: 'Matériau' },
    help: {
      en: 'Add the exact grade after the family if you know it.',
      fr: 'Ajoutez le grade exact après la famille si vous le connaissez.',
    },
    placeholder: { en: 'Material family and grade', fr: 'Famille et grade du matériau' },
    suggestions: same(['ABS', 'PC', 'PC/ABS', 'PP', 'HDPE', 'PA6', 'PA66-GF30', 'POM', 'PBT', 'PMMA', 'TPU']),
  },
  {
    id: 'process',
    requirement: 'required',
    multiline: false,
    allowUnknown: true,
    label: { en: 'Manufacturing process', fr: 'Procédé de fabrication' },
    help: {
      en: 'Add known process settings, such as mold temperature or cycle time.',
      fr: 'Ajoutez les réglages connus, comme la température du moule ou le temps de cycle.',
    },
    placeholder: { en: 'Process and known settings', fr: 'Procédé et réglages connus' },
    suggestions: {
      en: ['Injection molding', '3D printing', 'CNC machining', 'Thermoforming', 'Blow molding', 'Extrusion'],
      fr: ['Moulage par injection', 'Impression 3D', 'Usinage CNC', 'Thermoformage', 'Extrusion-soufflage', 'Extrusion'],
    },
  },
  {
    id: 'wallThickness',
    requirement: 'recommended',
    multiline: false,
    label: { en: 'Wall thickness', fr: 'Épaisseur de paroi' },
    help: {
      en: 'Nominal value or range, with its unit.',
      fr: 'Valeur nominale ou plage, avec son unité.',
    },
    placeholder: { en: 'Value and unit', fr: 'Valeur et unité' },
  },
  {
    id: 'problem',
    requirement: 'required',
    multiline: true,
    label: { en: 'Main technical problem', fr: 'Problème technique principal' },
    help: {
      en: 'Say where it appears on the part and when.',
      fr: 'Précisez où il apparaît sur la pièce et à quel moment.',
    },
    placeholder: { en: 'Describe the defect or difficulty', fr: 'Décrivez le défaut ou la difficulté' },
    suggestions: {
      en: ['Warpage', 'Sink marks', 'Cracking', 'Insufficient stiffness', 'Weld lines', 'Excess weight', 'Short shots'],
      fr: ['Gauchissement', 'Retassures', 'Fissuration', 'Rigidité insuffisante', 'Lignes de soudure', 'Masse excessive', 'Pièces incomplètes'],
    },
  },
  {
    id: 'constraints',
    requirement: 'recommended',
    multiline: true,
    label: { en: 'Design constraints', fr: 'Contraintes de conception' },
    help: {
      en: 'Dimensions, loads, tolerances, standards, production volume, cost.',
      fr: 'Dimensions, charges, tolérances, normes, volume de production, coût.',
    },
    placeholder: { en: 'One constraint per line', fr: 'Une contrainte par ligne' },
    suggestions: {
      en: ['Fixed outer dimensions', 'Existing mold must be kept', 'Visible surface, no marks', 'No cost increase'],
      fr: ['Dimensions extérieures figées', 'Moule existant à conserver', 'Surface visible, sans marques', 'Aucun surcoût'],
    },
  },
  {
    id: 'environment',
    requirement: 'recommended',
    multiline: true,
    label: { en: 'Operating environment', fr: "Environnement d’utilisation" },
    help: {
      en: 'Temperature range, humidity, UV, chemicals, vibration.',
      fr: 'Plage de température, humidité, UV, produits chimiques, vibrations.',
    },
    placeholder: { en: 'One condition per line', fr: 'Une condition par ligne' },
    suggestions: {
      en: ['Indoor', 'Outdoor with UV exposure', 'High humidity', 'Contact with oils or fuels', 'Vibration', 'Food contact'],
      fr: ['Intérieur', 'Extérieur avec exposition UV', 'Humidité élevée', 'Contact avec huiles ou carburants', 'Vibrations', 'Contact alimentaire'],
    },
  },
  {
    id: 'cad',
    requirement: 'optional',
    multiline: false,
    label: { en: 'Available CAD software', fr: 'Logiciel de CAO disponible' },
    help: {
      en: 'Include simulation tools if you have them.',
      fr: 'Indiquez aussi vos outils de simulation.',
    },
    placeholder: { en: 'Software and version', fr: 'Logiciel et version' },
    suggestions: same(['SolidWorks', 'CATIA', 'Creo', 'Siemens NX', 'Inventor', 'Fusion', 'Moldflow']),
  },
  {
    id: 'output',
    requirement: 'recommended',
    multiline: true,
    label: { en: 'Expected AI output', fr: "Résultat attendu de l’IA" },
    help: {
      en: 'What you want to receive from the AI assistant.',
      fr: "Ce que vous voulez recevoir de l’assistant IA.",
    },
    placeholder: { en: 'One deliverable per line', fr: 'Un livrable par ligne' },
    suggestions: {
      en: ['Root cause analysis', 'Ranked design changes', 'Comparison table', 'Step-by-step CAD changes', 'Test plan'],
      fr: ['Analyse des causes racines', 'Modifications de conception classées', 'Tableau comparatif', 'Modifications CAO étape par étape', "Plan d’essais"],
    },
  },
  {
    id: 'additional',
    requirement: 'optional',
    multiline: true,
    label: { en: 'Additional information', fr: 'Informations complémentaires' },
    help: {
      en: 'Anything else: past trials, measurements, supplier data.',
      fr: 'Tout autre élément : essais passés, mesures, données fournisseur.',
    },
    placeholder: { en: 'Other useful facts', fr: 'Autres faits utiles' },
  },
]

export const fieldById = Object.fromEntries(fields.map((f) => [f.id, f])) as Record<FieldId, Field>

export const emptyValues = Object.fromEntries(fields.map((f) => [f.id, ''])) as Values
