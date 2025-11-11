import { GoogleGenerativeAI } from '@google/generative-ai'

let client = null
function getClient() {
  if (client) return client
  const key = import.meta.env.VITE_GEMINI_API_KEY
  if (!key) throw new Error('Missing VITE_GEMINI_API_KEY')
  client = new GoogleGenerativeAI(key)
  return client
}

function extractTextFromResult(result) {
  // Try known shapes (SDKs & REST differ slightly)
  try {
    // Preferred simple accessor (works with many SDK versions)
    if (result?.response?.text) {
      // some SDKs expose a function
      if (typeof result.response.text === 'function') return result.response.text().trim()
      if (typeof result.response.text === 'string') return result.response.text.trim()
    }

    // Fallback to candidates path (commonly works)
    const cand = result?.response?.candidates?.[0]
    const partText = cand?.content?.parts?.[0]?.text
    if (partText) return partText.trim()

    // Another fallback shape from older examples
    if (result?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return result.candidates[0].content.parts[0].text.trim()
    }

    // Some responses put it at top-level text
    if (result?.text) return result.text.trim()
  } catch (e) {
    // ignore and let outer code handle missing text
  }
  return null
}

export async function generateWeatherTip(weather) {
  const modelName = import.meta.env.VITE_GEMINI_MODEL
  if (!modelName) throw new Error('Missing VITE_GEMINI_MODEL')
  const gen = getClient().getGenerativeModel({ model: modelName })

  const prompt = [
    'You are a friendly assistant. Based on the following current weather JSON, give a short, helpful, safety-aware tip (max 2 sentences).',
    'Avoid emojis. No disclaimers.',
    'JSON:',
    '```json',
    JSON.stringify({
      location: weather?.location,
      current: {
        temp_c: weather?.current?.temp_c,
        condition: weather?.current?.condition?.text,
        wind_kph: weather?.current?.wind_kph,
        humidity: weather?.current?.humidity,
        feelslike_c: weather?.current?.feelslike_c
      }
    }, null, 2),
    '```'
  ].join('\n')

  // create the contents array
  const contents = [{ role: 'user', parts: [{ text: prompt }] }]

  // IMPORTANT: pass an object with `contents` (not the array alone)
  const res = await gen.generateContent({ contents })

  // parse result (SDK response shapes vary; handle multiple shapes)
  if (res?.response?.text) {
    return typeof res.response.text === 'function'
      ? res.response.text().trim()
      : res.response.text.trim()
  }
  const cand = res?.response?.candidates?.[0] || res?.candidates?.[0]
  const partText = cand?.content?.parts?.[0]?.text
  if (partText) return partText.trim()

  throw new Error('No text found in Gemini response')
}
