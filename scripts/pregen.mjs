// Pre-generate demo module content for public/demo deployment.
// Run with:  node --env-file=.env scripts/pregen.mjs
//
// Reads VITE_ANTHROPIC_KEY from .env, calls the Anthropic API for each
// (work × discipline × level) combination below, and writes the results to
// src/demoModules.json keyed as `${workId}-${discipline}-${level}`.

import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_PATH = resolve(__dirname, '..', 'src', 'demoModules.json')

const ANTHROPIC_KEY = process.env.VITE_ANTHROPIC_KEY
if (!ANTHROPIC_KEY) {
  console.error(
    'Missing VITE_ANTHROPIC_KEY. Run with:  node --env-file=.env scripts/pregen.mjs'
  )
  process.exit(1)
}

const WORKS = {
  roffiel: {
    id: 'roffiel',
    title: 'The Sky I Keep',
    text:
      '"The Sky I Keep" by Othiana Roffiel, a Mexico City-based SCAD alumna. A series of luminous oil paintings depicting the human body dissolving into and emerging from cosmic, horizonless space — fields of stars, sand, and skin rendered in glowing indigo, violet, and ember tones.',
  },
  permanent: {
    id: 'permanent',
    title: 'Permanent Collection',
    text:
      "Permanent Collection Highlights, a group exhibition drawing on the SCAD Museum of Art's holdings across painting, photography, sculpture, and design, surveying a range of media, eras, and cultural perspectives.",
  },
}

const COMBOS = [
  { workId: 'roffiel', discipline: 'Fibers', level: 'Undergraduate' },
  { workId: 'roffiel', discipline: 'Industrial Design', level: 'Undergraduate' },
  { workId: 'roffiel', discipline: 'UX Design', level: 'Graduate' },
  { workId: 'permanent', discipline: 'Illustration', level: 'Undergraduate' },
  { workId: 'permanent', discipline: 'Photography', level: 'Graduate' },
  { workId: 'permanent', discipline: 'Painting', level: 'Foundation' },
]

const SYSTEM_PROMPT = `You are a museum education specialist who writes teaching modules connecting works on view at the SCAD Museum of Art to studio and academic classes at SCAD. Respond with ONLY a single JSON object — no markdown fences, no prose before or after. The object must have exactly these keys:
{
  "title": string (a short, evocative module title),
  "preVisit": string (a short paragraph of preparation for students before visiting the gallery),
  "lookingPrompts": array of 3-5 strings (close-looking prompts to use in front of the work),
  "assignment": string (a studio assignment paragraph tailored to the discipline and level),
  "discussion": array of 3-5 strings (discussion questions),
  "accessNote": string (a short note on inclusive access / accommodations for the gallery visit)
}`

async function callAnthropic(workText, discipline, level) {
  const userPrompt = `Work on view: ${workText}\nClass discipline: ${discipline}\nClass level: ${level}\n\nWrite a teaching module connecting this work to this class. Return ONLY the JSON object described in your instructions.`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Anthropic ${response.status}: ${errText}`)
  }

  const data = await response.json()
  const rawText = data.content?.[0]?.text ?? ''
  const cleaned = rawText
    .replace(/^\s*```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim()

  const jsonStart = cleaned.indexOf('{')
  const jsonEnd = cleaned.lastIndexOf('}')
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error(`No JSON object found in response.\nRaw text:\n${rawText}`)
  }
  const jsonString = cleaned.slice(jsonStart, jsonEnd + 1)

  return {
    parsed: JSON.parse(jsonString),
    stopReason: data.stop_reason,
    usage: data.usage,
  }
}

async function withRetry(label, fn, attempts = 2) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i === attempts) throw err
      console.warn(`  retry ${i}/${attempts - 1} for ${label}: ${err.message}`)
      await new Promise((r) => setTimeout(r, 1500 * i))
    }
  }
}

async function main() {
  const results = {}
  for (const [i, combo] of COMBOS.entries()) {
    const key = `${combo.workId}-${combo.discipline}-${combo.level}`
    const work = WORKS[combo.workId]
    console.log(`[${i + 1}/${COMBOS.length}] ${key}`)
    const { parsed, stopReason, usage } = await withRetry(key, () =>
      callAnthropic(work.text, combo.discipline, combo.level)
    )
    console.log(
      `  ✓ stop_reason=${stopReason} in=${usage?.input_tokens} out=${usage?.output_tokens}`
    )
    results[key] = parsed
  }

  await writeFile(OUTPUT_PATH, JSON.stringify(results, null, 2) + '\n', 'utf8')
  console.log(`\nWrote ${COMBOS.length} modules → ${OUTPUT_PATH}`)
}

main().catch((err) => {
  console.error('\nPregen failed:', err)
  process.exit(1)
})
