// Talks to the free LanguageTool public API. No key required.
// Docs: https://languagetool.org/http-api/
// Rate limit on the public endpoint is modest (~20 req/min) — the app
// debounces calls so normal typing stays under that.

const ENDPOINT = 'https://api.languagetool.org/v2/check'

/**
 * @param {string} text
 * @returns {Promise<Array<{
 *   id: string,
 *   offset: number,
 *   length: number,
 *   message: string,
 *   shortMessage: string,
 *   replacements: string[],
 *   category: string,
 *   type: 'grammar'
 * }>>}
 */
export async function checkGrammar(text) {
  if (!text || !text.trim()) return []

  const body = new URLSearchParams({
    text,
    language: 'en-US',
    // 'picky' surfaces style nits (wordiness, informal phrasing, passive
    // voice, etc.) on top of hard grammar errors — closer to what an
    // academic writer wants than the default 'default' level.
    level: 'picky',
  })

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!res.ok) {
    throw new Error(`LanguageTool request failed: ${res.status}`)
  }

  const data = await res.json()

  return (data.matches || []).map((m, i) => ({
    id: `lt-${i}-${m.offset}`,
    offset: m.offset,
    length: m.length,
    message: m.message,
    shortMessage: m.shortMessage || m.message,
    replacements: (m.replacements || []).slice(0, 5).map((r) => r.value),
    category: m.rule?.category?.name || 'Grammar',
    type: 'grammar',
  }))
}
