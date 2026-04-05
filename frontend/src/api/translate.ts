/** Client helpers for POST /translate/image and NestJS error JSON shapes. */
export interface TranslateImageResponse {
  extractedText: string
  translatedText: string
  detectedLanguage: string
  detectionConfidence: number | null
  targetLanguage: string
}

function apiBase(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim()
  return raw ? raw.replace(/\/$/, '') : ''
}

export function translateImageUrl(): string {
  const base = apiBase()
  return base ? `${base}/translate/image` : '/translate/image'
}

interface NestErrorBody {
  message?: string | string[]
  statusCode?: number
}

export function formatNestErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') return fallback
  const msg = (body as NestErrorBody).message
  if (typeof msg === 'string') {
    const trimmed = msg.trim()
    if (trimmed) return trimmed
  }
  if (Array.isArray(msg) && msg.length > 0) {
    return msg.filter((m) => typeof m === 'string').join(' ')
  }
  return fallback
}

export async function translateImage(
  file: File,
  targetLanguage: string,
): Promise<TranslateImageResponse> {
  const form = new FormData()
  form.append('image', file)
  form.append('targetLanguage', targetLanguage)

  const res = await fetch(translateImageUrl(), {
    method: 'POST',
    body: form,
  })

  let data: unknown
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const fallback =
      res.status >= 500
        ? 'Erreur serveur. Réessayez plus tard.'
        : 'La requête n’a pas pu être traitée.'
    throw new Error(formatNestErrorMessage(data, fallback))
  }

  return data as TranslateImageResponse
}
