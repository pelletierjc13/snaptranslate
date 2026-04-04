import { useEffect, useId, useState } from 'react'
import {
  translateImage,
  type TranslateImageResponse,
} from './api/translate'
import './App.css'

const TARGET_LANGUAGES: { code: string; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'Anglais' },
  { code: 'es', label: 'Espagnol' },
  { code: 'de', label: 'Allemand' },
  { code: 'it', label: 'Italien' },
  { code: 'pt', label: 'Portugais' },
  { code: 'nl', label: 'Néerlandais' },
  { code: 'pl', label: 'Polonais' },
  { code: 'sv', label: 'Suédois' },
  { code: 'tr', label: 'Turc' },
  { code: 'ar', label: 'Arabe' },
  { code: 'zh-Hans', label: 'Chinois (simplifié)' },
  { code: 'ja', label: 'Japonais' },
  { code: 'ko', label: 'Coréen' },
  { code: 'ru', label: 'Russe' },
  { code: 'hi', label: 'Hindi' },
]

const ACCEPT_IMAGES = 'image/jpeg,image/png,image/gif,image/webp'

function formatConfidence(value: number | null): string {
  if (value == null || Number.isNaN(value)) return '—'
  const pct = value <= 1 ? value * 100 : value
  return `${Math.round(pct)} %`
}

function App() {
  const fileInputId = useId()
  const langSelectId = useId()
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [targetLanguage, setTargetLanguage] = useState('fr')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TranslateImageResponse | null>(null)

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [file])

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    setFile(f)
    setError(null)
    setResult(null)
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      setError('Veuillez choisir une image.')
      return
    }
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await translateImage(file, targetLanguage)
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  const emptyExtraction =
    result &&
    !result.extractedText?.trim() &&
    !result.translatedText?.trim()

  return (
    <>
      <header>
        <h1>SnapTranslate</h1>
        <p className="lead">
          Envoyez une image : le texte est extrait puis traduit vers la langue
          choisie (détection automatique de la langue source).
        </p>
      </header>

      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <form className="app-card" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor={fileInputId}>Image</label>
          <input
            id={fileInputId}
            type="file"
            accept={ACCEPT_IMAGES}
            onChange={onFileChange}
            disabled={loading}
          />
          <p className="hint">
            Formats acceptés : JPEG, PNG, GIF, WebP. Taille maximale : 10 Mo.
          </p>
          {previewUrl ? (
            <div className="preview">
              <img src={previewUrl} alt="Aperçu du fichier choisi" />
            </div>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={langSelectId}>Langue cible</label>
          <select
            id={langSelectId}
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            disabled={loading}
          >
            {TARGET_LANGUAGES.map(({ code, label }) => (
              <option key={code} value={code}>
                {label} ({code})
              </option>
            ))}
          </select>
        </div>

        <div className="actions">
          <button type="submit" disabled={loading || !file}>
            {loading ? (
              <span className="loading">Traduction en cours…</span>
            ) : (
              'Traduire'
            )}
          </button>
        </div>
      </form>

      {result ? (
        <section className="app-card" aria-live="polite">
          {emptyExtraction ? (
            <p className="hint" role="status">
              Aucun texte détecté dans l’image. Essayez une image plus nette ou
              un texte plus contrasté.
            </p>
          ) : (
            <>
              <div className="result-block">
                <h2>Texte extrait</h2>
                <pre>{result.extractedText || '—'}</pre>
              </div>
              <div className="result-block" style={{ marginTop: '1rem' }}>
                <h2>Traduction</h2>
                <pre>{result.translatedText || '—'}</pre>
              </div>
              <div className="meta">
                <span>
                  Langue détectée : <strong>{result.detectedLanguage}</strong>
                </span>
                <span>
                  Confiance de la détection :{' '}
                  <strong>{formatConfidence(result.detectionConfidence)}</strong>
                </span>
                <span>
                  Langue cible : <strong>{result.targetLanguage}</strong>
                </span>
              </div>
            </>
          )}
        </section>
      ) : null}
    </>
  )
}

export default App
