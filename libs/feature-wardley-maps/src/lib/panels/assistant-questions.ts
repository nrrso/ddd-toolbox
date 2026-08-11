/**
 * The five dimensions of the evolutionary-characteristics cheat sheet, each
 * with one option per stage (Genesis, Custom Built, Product, Commodity).
 * Condensed from Simon Wardley's cheat sheet (CC BY-SA 4.0) — see the Credits
 * entry in the app menu for the sources.
 */
export interface AssistantQuestion {
  dimension: string
  prompt: string
  options: [string, string, string, string]
}

export const ASSISTANT_QUESTIONS: AssistantQuestion[] = [
  {
    dimension: 'Market',
    prompt: 'How would you describe the market around it?',
    options: ['Undefined — barely exists', 'Forming — slowly emerging', 'Growing', 'Mature'],
  },
  {
    dimension: 'Failure',
    prompt: 'How is failure perceived?',
    options: [
      'High, tolerated, assumed',
      'Moderate — unsurprising but disappointing',
      'Not tolerated; constant improvement expected',
      'A genuine surprise — operational efficiency is assumed',
    ],
  },
  {
    dimension: 'User perception',
    prompt: 'How do users perceive it?',
    options: [
      'Different, confusing, exciting, surprising',
      'Leading edge, emerging',
      'Common — disappointing if not used or available',
      'Standard, expected, invisible',
    ],
  },
  {
    dimension: 'Focus of value',
    prompt: 'Where is the focus of value?',
    options: ['High future worth', 'Seeking profit / ROI', 'High profitability', 'High volume, reducing margin'],
  },
  {
    dimension: 'Comparison',
    prompt: 'How do people compare it?',
    options: [
      'Constantly changing — a differential, unstable',
      'Learning from others, testing the water',
      'Feature difference',
      'Essential — an operational advantage',
    ],
  },
]
