# 🎯 Klink Quiz Platform

> Live Quiz Platform med Real-time Quiz Master Controls

[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC.svg)](https://tailwindcss.com/)
[![Flask](https://img.shields.io/badge/Flask-Backend-green.svg)](https://flask.palletsprojects.com/)

## 🚀 Oversikt

Klink er en live quiz-plattform designet for team-building, utdanning og sosiale arrangementer. Plattformen tilbyr sanntids quiz-kontroll for quiz masters og sømløs deltakelse for lag.

### ✨ Nøkkelfunksjoner

- **🎮 Quiz Master Panel**: Komplett kontrollpanel for live quiz-administrasjon
- **📱 Team Interface**: Mobilvennlig grensesnitt for lag-deltakelse
- **⚡ Real-time Updates**: Live scoreboard og progresjon (polling-basert, WebSocket planlagt)
- **🏆 Bonus Points**: Fleksibelt bonuspoeng-system for quiz masters
- **📊 Live Scoreboard**: Sanntids oversikt over lag og poeng
- **🔢 Quiz Codes**: Enkle 6-sifrede koder for team-påmelding

## 🛠️ Teknisk Stack

### Frontend
- **React 18+** med Vite
- **Tailwind CSS** for styling
- **shadcn/ui** komponenter
- **Lucide React** ikoner
- Responsive design (desktop + mobil)

### Backend (Referanse)
- **Flask** med SQLAlchemy
- **SQLite** database (oppgraderbar til PostgreSQL)
- REST API med komplett CRUD
- CORS-aktivert for frontend integration

## 🎯 Nåværende Status

### ✅ Implementert
- Quiz opprettelse og administrasjon
- Team påmelding med quiz-koder
- Live quiz kontrollpanel
- Bonuspoeng system
- Sanntids scoreboard (polling)
- Responsive design
- Komplett API backend

### 🔄 Planlagt (Lovable.dev)
- **WebSocket integration** for ekte real-time updates
- **Fuzzy matching** for tekst-svar (stavefeil-toleranse)
- **Mobil-optimalisering** og PWA-funksjoner
- **Export funksjonalitet** (Excel/CSV)
- **Performance optimalisering** for større grupper
- **Node.js backend** (valgfritt, erstatte Flask)

## 🚀 Kom i Gang

### Forutsetninger
- Node.js 18+
- Python 3.8+ (for backend)
- Moderne nettleser

### Frontend Setup
```bash
npm install
npm run dev
```

### Backend Setup (Referanse)
```bash
cd backend
pip install -r requirements.txt
python main.py
```

## 📱 Brukerflyt

### Quiz Master
1. **Opprett Quiz** → Legg til spørsmål → Få quiz-kode
2. **Start Quiz** → Kontroller progresjon → Gi bonuspoeng
3. **Administrer** → Se lag-status → Avslutt quiz

### Team/Deltakere
1. **Meld på lag** → Skriv inn quiz-kode og lagnavn
2. **Delta** → Svar på spørsmål → Se live scoreboard
3. **Konkurrér** → Følg progresjon → Se sluttresultat

## 🎮 Demo Scenario

```bash
# Quiz Master:
1. Opprett quiz: "Fredagsquiz 2025"
2. Legg til 10 spørsmål
3. Start quiz → Få kode: #123456

# Teams:
1. Gå til team-interface
2. Skriv inn kode: 123456
3. Lagnavn: "Team Awesome"
4. Svar på spørsmål live

# Quiz Master Panel:
- Se alle lag og deres poeng
- Gi bonuspoeng for kreative svar
- Kontroller quiz-tempo
- Avslutt og se vinnere
```

## 🔧 API Endepunkter

### Quiz Management
- `POST /api/quizzes` - Opprett quiz
- `GET /api/quizzes` - Hent alle quizer
- `POST /api/quizzes/{id}/start` - Start quiz
- `POST /api/quizzes/{id}/next` - Neste spørsmål

### Team Management
- `POST /api/join` - Meld på lag
- `POST /api/teams/{id}/answer` - Send svar
- `GET /api/quizzes/{id}/teams` - Hent lag og poeng

### Live Features
- `GET /api/quizzes/{id}/current-question` - Nåværende spørsmål
- `POST /api/quizzes/{id}/teams/{team_id}/bonus` - Bonuspoeng

## 🎨 Design Prinsipper

- **Enkelhet**: Minimal læringskurve for alle brukere
- **Responsivitet**: Fungerer perfekt på alle enheter
- **Tilgjengelighet**: Tydelige kontraster og intuitive kontroller
- **Performance**: Rask respons og minimal latency
- **Skalerbarhet**: Støtter både små og store grupper

## 🌟 Unike Funksjoner

### Quiz Master Fokus
- **Show Management**: Fokus på å lede quiz, ikke tekniske detaljer
- **Fleksible Bonuspoeng**: Kompenser for stavefeil og kreative svar
- **Live Kontroll**: Endre tempo basert på gruppe-dynamikk

### Team Experience
- **Ingen Registrering**: Bare quiz-kode og lagnavn
- **Live Feedback**: Se poeng og progresjon umiddelbart
- **Mobil-først**: Optimalisert for telefon-bruk

## 🚀 Lovable.dev Integration

Dette prosjektet er klart for videreutvikling med Lovable.dev:

1. **Import Repository** til Lovable
2. **Analyser eksisterende kode** og arkitektur
3. **Implementer WebSocket** for real-time features
4. **Optimaliser for produksjon** og deployment

### Første Lovable Instruksjon
```
"Dette er et fungerende React quiz-platform. Jeg ønsker å implementere WebSocket for real-time updates, forbedre mobil-opplevelsen og legge til fuzzy matching for tekst-svar. Kan du analysere koden og foreslå beste tilnærming?"
```

## 📄 Lisens

MIT License - Se [LICENSE](LICENSE) for detaljer.

## 🤝 Bidrag

Prosjektet er åpent for bidrag og forbedringer. Se [CONTRIBUTING.md](CONTRIBUTING.md) for retningslinjer.

---

**Laget med ❤️ for bedre quiz-opplevelser**

