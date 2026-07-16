// Calls the Anthropic API directly from the browser using a key the user
// supplies and stores locally. This is fine for a personal, single-user
// tool — but note the key is visible in this browser's network requests.
// For a multi-user or public deployment, put this call behind your own
// small server instead so the key never reaches the client.

const ENDPOINT = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

const SYSTEM_PROMPT = `You review academic writing (essays, papers, theses) for tone, formality, and word choice.
Given the user's text, find up to 8 spots that read as informal, imprecise, or stylistically weak for academic writing — e.g. contractions, colloquialisms, vague intensifiers ("very", "a lot"), first-person hedging, informal connectors ("but", "so" at sentence start in excess), or clunky phrasing.

Respond with ONLY a JSON array (no prose, no markdown fences). Each item:
{
  "quote": "the exact substring from the text, verbatim, 3-12 words",
  "issue": "short label, e.g. 'Informal tone' or 'Vague intensifier'",
  "suggestion": "a more academic replacement for the quoted text",
  "explanation": "one short sentence on why"
}
Only include quotes that appear verbatim in the text. If the text is already strong, return [].`

/**
 * @param {string} text
 * @param {string} apiKey
 * @returns {Promise<Array<{quote:string, issue:string, suggestion:string, explanation:string}>>}
 */
export async function analyzeAcademicTone(text, apiKey) {
  if (!text || !text.trim()) return []
  if (!apiKey) throw new Error('Missing Claude API key')

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Required to allow this request to be made directly from a browser.
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: text }],
    }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Claude request failed: ${res.status} ${detail}`)
  }

  const data = await res.json()
  const raw = (data.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim()

  const cleaned = raw.replace(/^```json\s*|^```\s*|```$/g, '').trim()

  let parsed = []
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    return []
  }

  if (!Array.isArray(parsed)) return []

  return parsed
    .filter((item) => item && typeof item.quote === 'string' && text.includes(item.quote))
    .map((item, i) => ({
      id: `ai-${i}-${item.quote.slice(0, 10)}`,
      offset: text.indexOf(item.quote),
      length: item.quote.length,
      message: item.explanation || '',
      shortMessage: item.issue || 'Tone',
      replacements: item.suggestion ? [item.suggestion] : [],
      category: item.issue || 'Academic tone',
      type: 'tone',
    }))
}
