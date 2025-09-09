# 🔧 Klink Quiz Platform - Backend (Referanse)

> Flask backend som referanse for Lovable.dev utvikling

## 📋 Oversikt

Dette er den fungerende Flask backend som kan brukes som referanse når Lovable.dev implementerer Node.js/Express backend eller forbedrer eksisterende løsning.

## 🛠️ Teknisk Stack

- **Flask** - Web framework
- **SQLAlchemy** - ORM for database
- **SQLite** - Database (oppgraderbar til PostgreSQL)
- **CORS** - Cross-origin resource sharing
- **Python 3.8+** - Runtime

## 🚀 Setup (Referanse)

```bash
# Installer dependencies
pip install -r requirements.txt

# Start server
python main.py

# Server kjører på http://localhost:5001
```

## 📊 Database Modeller

### Quiz Model
```python
class Quiz:
    id: int
    title: str
    description: str
    quiz_code: str (6 digits)
    status: str (created/active/finished)
    current_question_index: int
    created_at: datetime
```

### Question Model
```python
class Question:
    id: int
    quiz_id: int
    text: str
    correct_answer: str
    points: int
    order: int
```

### Team Model
```python
class Team:
    id: int
    quiz_id: int
    name: str
    score: int
    bonus_points: int
    joined_at: datetime
```

### Answer Model
```python
class Answer:
    id: int
    team_id: int
    question_id: int
    answer_text: str
    is_correct: bool
    points_awarded: int
    submitted_at: datetime
```

## 🔌 API Endepunkter

### Quiz Management
```
POST   /api/quizzes              # Opprett quiz
GET    /api/quizzes              # Hent alle quizer
GET    /api/quizzes/{id}         # Hent spesifikk quiz
POST   /api/quizzes/{id}/start   # Start quiz
POST   /api/quizzes/{id}/next    # Neste spørsmål
```

### Question Management
```
POST   /api/quizzes/{id}/questions     # Legg til spørsmål
GET    /api/quizzes/{id}/questions     # Hent spørsmål
GET    /api/quizzes/{id}/current-question  # Nåværende spørsmål
```

### Team Management
```
POST   /api/join                       # Meld på lag
GET    /api/quizzes/{id}/teams         # Hent lag og poeng
POST   /api/teams/{id}/answer          # Send svar
GET    /api/teams/{id}/quiz-status     # Hent quiz status for lag
```

### Bonus Points
```
POST   /api/quizzes/{id}/teams/{team_id}/bonus  # Gi bonuspoeng
```

## 🔄 Foreslåtte Forbedringer (Lovable.dev)

### 1. WebSocket Integration
```javascript
// Erstatt polling med WebSocket events:
- quiz_started
- question_changed
- team_joined
- answer_submitted
- score_updated
- bonus_awarded
```

### 2. Node.js/Express Konvertering
```javascript
// Moderne Node.js struktur:
- Express.js server
- Socket.io for WebSocket
- Prisma/TypeORM for database
- PostgreSQL/Supabase
```

### 3. Performance Optimalisering
```javascript
// Forbedringer:
- Connection pooling
- Caching (Redis)
- Rate limiting
- Input validation
- Error handling
```

## 📈 Skalering Betraktninger

### Nåværende Begrensninger
- SQLite (ikke optimal for produksjon)
- Polling (ikke ekte real-time)
- Ingen caching
- Begrenset concurrent users

### Lovable.dev Løsninger
- PostgreSQL database
- WebSocket for real-time
- Redis caching
- Load balancing
- Horizontal scaling

## 🧪 Testing

### Eksisterende Funksjonalitet
```bash
# Test quiz creation
curl -X POST http://localhost:5001/api/quizzes \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Quiz", "description": "Test"}'

# Test team join
curl -X POST http://localhost:5001/api/join \
  -H "Content-Type: application/json" \
  -d '{"quiz_code": "123456", "team_name": "Test Team"}'
```

### Ønsket Testing (Lovable)
- Unit tests for alle endepunkter
- Integration tests for WebSocket
- Load testing for performance
- E2E testing for complete flow

## 🔐 Sikkerhet

### Nåværende
- Basic input validation
- CORS aktivert
- Ingen authentication

### Forbedringer (Lovable)
- Input sanitization
- Rate limiting
- Authentication/Authorization
- HTTPS enforcement
- Environment variables

## 📦 Deployment

### Nåværende (Lokal)
```bash
python main.py  # Utviklingsserver
```

### Ønsket (Lovable + Produksjon)
```bash
# Automatisk deployment til:
- Railway/Render (backend)
- Supabase (database)
- Vercel (frontend)
```

Denne backend koden gir Lovable.dev et solid fundament for å bygge en moderne, skalerbar løsning!

