import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Separator } from '@/components/ui/separator.jsx'
import { Plus, Trash2, Save, Play, Users, Trophy } from 'lucide-react'
import { useApi } from '@/hooks/useApi.js'

export const QuizCreator = ({ onBack, onQuizCreated }) => {
  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    correct_answer: '',
    points: 1
  })
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: ''
  })
  
  const { loading, error, createQuiz, addQuestion, startQuiz, getQuestions } = useApi()

  const handleCreateQuiz = async (e) => {
    e.preventDefault()
    if (!quizForm.title.trim()) return

    try {
      const newQuiz = await createQuiz(quizForm.title, quizForm.description)
      setQuiz(newQuiz)
      onQuizCreated && onQuizCreated(newQuiz)
    } catch (err) {
      console.error('Failed to create quiz:', err)
    }
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    if (!newQuestion.text.trim() || !quiz) return

    try {
      const question = await addQuestion(quiz.id, newQuestion)
      setQuestions([...questions, question])
      setNewQuestion({ text: '', correct_answer: '', points: 1 })
    } catch (err) {
      console.error('Failed to add question:', err)
    }
  }

  const handleStartQuiz = async () => {
    if (!quiz || questions.length === 0) return

    try {
      const updatedQuiz = await startQuiz(quiz.id)
      setQuiz(updatedQuiz)
    } catch (err) {
      console.error('Failed to start quiz:', err)
    }
  }

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  if (!quiz) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Opprett Ny Quiz
          </CardTitle>
          <CardDescription>
            Start med å gi quizen din en tittel og beskrivelse
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateQuiz} className="space-y-4">
            <div>
              <Label htmlFor="title">Quiz Tittel *</Label>
              <Input
                id="title"
                value={quizForm.title}
                onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                placeholder="F.eks. Fredagsquiz eller Firmaquiz 2025"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">Beskrivelse</Label>
              <Textarea
                id="description"
                value={quizForm.description}
                onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                placeholder="Kort beskrivelse av quizen..."
                rows={3}
              />
            </div>
            
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Oppretter...' : 'Opprett Quiz'}
              </Button>
              <Button type="button" variant="outline" onClick={onBack}>
                Avbryt
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Quiz Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{quiz.title}</CardTitle>
              <CardDescription>{quiz.description || 'Ingen beskrivelse'}</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">#{quiz.quiz_code}</div>
              <div className="text-sm text-gray-500">Quiz-kode</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              {questions.length} spørsmål
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              Status: {quiz.status === 'created' ? 'Ikke startet' : quiz.status}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Questions */}
      <Card>
        <CardHeader>
          <CardTitle>Legg til Spørsmål</CardTitle>
          <CardDescription>
            Opprett spørsmål for quizen din
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddQuestion} className="space-y-4">
            <div>
              <Label htmlFor="question">Spørsmål *</Label>
              <Textarea
                id="question"
                value={newQuestion.text}
                onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                placeholder="Skriv inn spørsmålet..."
                rows={3}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="answer">Riktig Svar</Label>
                <Input
                  id="answer"
                  value={newQuestion.correct_answer}
                  onChange={(e) => setNewQuestion({ ...newQuestion, correct_answer: e.target.value })}
                  placeholder="Riktig svar (valgfritt)"
                />
              </div>
              <div>
                <Label htmlFor="points">Poeng</Label>
                <Input
                  id="points"
                  type="number"
                  min="1"
                  value={newQuestion.points}
                  onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) || 1 })}
                />
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              <Plus className="w-4 h-4 mr-2" />
              Legg til Spørsmål
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Questions List */}
      {questions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Spørsmål ({questions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((question, index) => (
              <div key={question.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium">
                      {index + 1}. {question.text}
                    </div>
                    {question.correct_answer && (
                      <div className="text-sm text-green-600 mt-1">
                        Svar: {question.correct_answer}
                      </div>
                    )}
                    <div className="text-sm text-gray-500 mt-1">
                      {question.points} poeng
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeQuestion(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            {questions.length > 0 && quiz.status === 'created' && (
              <Button onClick={handleStartQuiz} disabled={loading} className="bg-green-600 hover:bg-green-700">
                <Play className="w-4 h-4 mr-2" />
                Start Quiz
              </Button>
            )}
            <Button variant="outline" onClick={onBack}>
              Tilbake til Dashboard
            </Button>
          </div>
          
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

