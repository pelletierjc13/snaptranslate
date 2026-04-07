# SnapTranslate

Service **SnapTranslate** : extraction de texte depuis une image (OCR avec **Tesseract.js**), puis traduction avec **Azure Translator** (détection automatique de la langue source vers une langue cible). L’API est en **NestJS** ; une interface **React (Vite)** se trouve dans le dossier `frontend/`.

Les messages visibles par l’utilisateur (API et UI) sont en **français**.

## Prérequis

- **Node.js** (LTS recommandé)
- Compte **Azure Cognitive Services** — clé et région **Translator**
- Fichier **`.env`** à la racine du backend (voir [`env_ex`](./env_ex))

## Installation

À la racine du dépôt (API) :

```bash
npm install
```

Interface web :

```bash
cd frontend
npm install
```

## Configuration

1. Copiez `env_ex` vers `.env` à la racine du backend.
2. Renseignez au minimum :
   - `AZURE_TRANSLATOR_KEY`
   - `AZURE_TRANSLATOR_REGION`
   - (optionnel) `AZURE_TRANSLATOR_ENDPOINT` — par défaut l’endpoint public Microsoft
   - (optionnel) `CORS_ORIGIN` — origines autorisées, séparées par des virgules ; par défaut `http://localhost:5173` ; `*` pour tout autoriser
3. Pour le frontend, copiez `frontend/.env.example` vers `frontend/.env` si besoin :
   - `VITE_API_BASE_URL` — URL de l’API (ex. `http://localhost:3000`). Vide en dev : le proxy Vite envoie `/translate` et `/health` vers le port 3000.

## Lancer le projet

**Terminal 1 — API**

```bash
npm run start:dev
```

L’API écoute sur **`http://localhost:3000`** (ou la variable `PORT`).

**Terminal 2 — Interface**

```bash
cd frontend
npm run dev
```

Ouvrez **`http://localhost:5173`**.

## Résultat attendu

| Action | Résultat |
|--------|----------|
| `GET http://localhost:3000/` | JSON décrivant l’API et les chemins utiles |
| `GET http://localhost:3000/health` | `{ "status": "ok" }` |
| `POST http://localhost:3000/translate/image` | Corps **multipart** : champ fichier **`image`** (JPEG, PNG, GIF, WebP, max 10 Mo) et **`targetLanguage`** (code Azure, ex. `fr`, `en`) |
| Réponse 200 | `extractedText`, `translatedText`, `detectedLanguage`, `detectionConfidence`, `targetLanguage` |
| UI | Choix d’image + langue cible → affichage du texte extrait, de la traduction et des métadonnées |

Sans texte détectable sur l’image, l’API renvoie des chaînes vides et `detectedLanguage: "unknown"` sans appeler Azure pour la traduction.

**Note OCR :** le modèle Tesseract chargé est l’**anglais** (`eng`) ; le texte dans d’autres écritures peut être mal reconnu.

## Tests

```bash
# Unités + e2e backend, puis tests frontend (Vitest)
npm run test:all
```

Ou séparément :

```bash
npm test                 # Jest (src/**/*.spec.ts)
npm run test:e2e         # Supertest (test/app.e2e-spec.ts)
cd frontend && npm test  # Vitest (src/**/*.test.ts)
```

Couverture backend : `npm run test:cov`.

## Build production

```bash
npm run build
node dist/main
```

```bash
cd frontend
npm run build
npm run preview   # sert le build localement
```

## Structure utile

- `src/main.ts` — bootstrap, CORS
- `src/health.controller.ts` — `GET /`, `GET /health`
- `src/translate/` — `POST /translate/image`, OCR, Azure
- `frontend/src/` — application React
- `test/app.e2e-spec.ts` — tests HTTP d’intégration (OCR/Azure mockés pour `/translate/image`)

## Licence

`UNLICENSED` (voir `package.json`).
