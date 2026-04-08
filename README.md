# SnapTranslate

**SnapTranslate** est une application full-stack permettant d’extraire du texte depuis une image (**OCR**) puis de le traduire automatiquement dans une langue cible.

* 🔍 OCR via **Azure AI Vision (Computer Vision)**
* 🌍 Traduction via **Azure Translator**
* ⚙️ Backend en **NestJS**
* 🎨 Frontend en **React (Vite)**

---

## 🚀 Fonctionnalités

* Extraction de texte depuis images (JPEG, PNG, GIF, WebP)
* Support **multilingue automatique** (aucune langue à préciser)
* Traduction automatique vers une langue cible
* Détection automatique de la langue source
* API REST + interface web

---

## 🧠 Architecture

```text
Image → Azure OCR (Vision) → Texte → Azure Translator → Texte traduit
```

---

## 📦 Prérequis

* Node.js (LTS recommandé)
* Compte Azure (Azure for Students recommandé)
* Deux ressources Azure :

  * **Azure AI Vision (Computer Vision)** → OCR
  * **Azure Translator** → traduction

---

## ⚙️ Installation

### Backend

```bash
npm install
```

### Frontend

```bash
cd frontend
npm install
```

---

## 🔧 Configuration

### 1. Backend (.env)

Créer un fichier `.env` à la racine :

```env
# Azure OCR (Computer Vision)
AZURE_VISION_KEY=your_key
AZURE_VISION_ENDPOINT=https://your-resource.cognitiveservices.azure.com

# Azure Translator
AZURE_TRANSLATOR_KEY=your_key
AZURE_TRANSLATOR_REGION=eastus
AZURE_TRANSLATOR_ENDPOINT=https://api.cognitive.microsofttranslator.com

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

### 2. Frontend

Créer :

```bash
frontend/.env
```

Puis :

```env
VITE_API_BASE_URL=http://localhost:3000
```

En production :

```env
VITE_API_BASE_URL=https://your-backend.azurewebsites.net
```

---

## ▶️ Lancer le projet

### Backend

```bash
npm run start:dev
```

Disponible sur :

```
http://localhost:3000
```

---

### Frontend

```bash
cd frontend
npm run dev
```

```
http://localhost:5173
```

---

## 📡 API

### Health check

```http
GET /health
```

Réponse :

```json
{ "status": "ok" }
```

---

### Traduction d’image

```http
POST /translate/image
```

#### Form-data

| Champ          | Type   | Description                        |
| -------------- | ------ | ---------------------------------- |
| image          | file   | Image (max 10MB)                   |
| targetLanguage | string | Code langue (ex: `fr`, `en`, `es`) |

---

### Réponse

```json
{
  "extractedText": "...",
  "translatedText": "...",
  "detectedLanguage": "en",
  "detectionConfidence": 0.98,
  "targetLanguage": "fr"
}
```

---

## 🧪 Tests

```bash
npm run test:all
```

Ou :

```bash
npm test
npm run test:e2e
cd frontend && npm test
```

---

## 🏗️ Build production

### Backend

```bash
npm run build
node dist/main
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

---

## ☁️ Déploiement

### Backend

* Déployé sur **Azure App Service**
* Variables d’environnement configurées dans Azure

### Frontend

* Déployé sur **GitHub Pages**
* CI/CD avec **GitHub Actions**

---

## ⚠️ Notes

* Azure OCR supporte automatiquement plusieurs langues
* Le tier **Free (F0)** offre ~5000 requêtes/mois
* La qualité dépend de :

  * la résolution de l’image
  * le contraste
  * la lisibilité

---

## 📁 Structure

```
src/
  translate/
    ocr.service.ts
    translate.service.ts
    translation.service.ts
frontend/
```

---

## 📜 Licence

UNLICENSED
