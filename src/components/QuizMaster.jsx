import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Separator } from '@/components/ui/separator.jsx'
import { 
  Play, 
  Pause, 
  SkipForward, 
  Trophy, 
  Users, 
  Clock, 
  Plus,
  Minus,
  RefreshCw,
  ArrowLeft,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { useApi } from '@/hooks/useApi.js'

export const QuizMaster = ({ quiz, onBack }) => {
  const [currentQuiz, setCurrentQuiz] = useState(quiz)
  const [questions, setQuestions] = useState([])
  const [teams, setTeams] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [bonusPoints, setBonusPoints] = useState({})
  const [refreshing, setRefreshing] = useState(false)
  
  const { 
    loading, 
    error, 
    getQuiz, 
    getQuestions, 
    getTeams, 
    getCurrentQuestion,
    startQuiz,
    nextQuestion,
    addBonusPoints
  } = useApi()

  useEffect(() => {
    loadQuizData()
    const interval = setInterval(loadQuizData, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const loadQuizData = async () => {
    try {
      setRefreshing(true)
      const [quizData, questionsData, teamsData] = await Promise.all([
        getQuiz(currentQuiz.id),
        getQuestions(currentQuiz.id),
        getTeams(currentQuiz.id)
      ])
      
      setCurrentQuiz(quizData)
      setQuestions(questionsData.questions || questionsData)
      setTeams(teamsData.teams || teamsData)
      
      // Get current question if quiz is active
      if (quizData.status === 'active') {
        try {
          const currentQ = await getCurrentQuestion(currentQuiz.id)
          setCurrentQuestion(currentQ)
        } catch (err) {
          // Quiz might be finished or no current question
          setCurrentQuestion(null)
        }
      }
    } catch (err) {
      console.error('Failed to load quiz data:', err)
    } finally {
      setRefreshing(false)
    }
  }

  const handleStartQuiz = async () => {
    try {
      const updatedQuiz = await startQuiz(currentQuiz.id)
      setCurrentQuiz(updatedQuiz)
      await loadQuizData()
    } catch (err) {
      console.error('Failed to start quiz:', err)
    }
  }

  const handleNextQuestion = async () => {
    try {
      const updatedQuiz = await nextQuestion(currentQuiz.id)
      setCurrentQuiz(updatedQuiz)
      await loadQuizData()
    } catch (err) {
      console.error('Failed to move to next question:', err)
    }
  }

  const handleBonusPoints = async (teamId, points) => {
    try {
      await addBonusPoints(currentQuiz.id, teamId, points)
      await loadQuizData() // Refresh to show updated scores
      setBonusPoints({ ...bonusPoints, [teamId]: '' })
    } catch (err) {
      console.error('Failed to add bonus points:', err)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'created': return 'bg-blue-100 text-blue-800'
      case 'active': return 'bg-green-100 text-green-800'
      case 'finished': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'created': return 'Ikke startet'
      case 'active': return 'Aktiv'
      case 'finished': return 'Avsluttet'
      default: return status
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button 
              onClick={onBack}
              variant="outline"
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tilbake
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">{currentQuiz.title}</h1>
            <p className="text-gray-600">{currentQuiz.description || 'Quiz Master Kontrollpanel'}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">#{currentQuiz.quiz_code}</div>
            <Badge className={getStatusColor(currentQuiz.status)}>
              {getStatusText(currentQuiz.status)}
            </Badge>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Quiz Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Quiz Kontroll
              {refreshing && <RefreshCw className="w-4 h-4 animate-spin" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              {currentQuiz.status === 'created' && (
                <Button 
                  onClick={handleStartQuiz}
                  disabled={loading || questions.length === 0}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Quiz
                </Button>
              )}
              
              {currentQuiz.status === 'active' && (
                <Button 
                  onClick={handleNextQuestion}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <SkipForward className="w-4 h-4 mr-2" />
                  Neste Spørsmål
                </Button>
              )}
              
              <Button 
                onClick={loadQuizData}
                variant="outline"
                disabled={refreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Oppdater
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
                <div className="text-sm text-gray-500">Spørsmål</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{teams.length}</div>
                <div className="text-sm text-gray-500">Lag</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {currentQuiz.current_question_index || 0}/{questions.length}
                </div>
                <div className="text-sm text-gray-500">Progresjon</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Question */}
        {currentQuestion && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Nåværende Spørsmål
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600 mb-2">
                  Spørsmål {currentQuestion.order || currentQuestion.current_index} av {currentQuestion.total_questions || questions.length}
                </div>
                <div className="text-lg font-medium">{currentQuestion.text}</div>
                <div className="text-sm text-gray-600 mt-2">
                  {currentQuestion.points} poeng
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Teams and Scoring */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Lag og Poeng
            </CardTitle>
            <CardDescription>
              Administrer lag og gi bonuspoeng
            </CardDescription>
          </CardHeader>
          <CardContent>
            {teams.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Ingen lag har meldt seg på ennå</p>
                <p className="text-sm">Lag kan melde seg på med quiz-kode #{currentQuiz.quiz_code}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {teams.map((team, index) => (
                  <div key={team.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-2xl font-bold text-gray-400">
                          #{index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-lg">{team.name}</div>
                          <div className="text-sm text-gray-600">
                            Poeng: {team.score || 0}
                            {team.bonus_points > 0 && (
                              <span className="text-green-600 ml-2">
                                (+{team.bonus_points} bonus)
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-medium text-blue-600">
                            Total: {(team.score || 0) + (team.bonus_points || 0)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          placeholder="Bonus"
                          value={bonusPoints[team.id] || ''}
                          onChange={(e) => setBonusPoints({
                            ...bonusPoints,
                            [team.id]: e.target.value
                          })}
                          className="w-20"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleBonusPoints(team.id, parseInt(bonusPoints[team.id]) || 0)}
                          disabled={!bonusPoints[team.id] || loading}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quiz Questions Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Spørsmål Oversikt</CardTitle>
          </CardHeader>
          <CardContent>
            {questions.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                <p>Ingen spørsmål lagt til ennå</p>
              </div>
            ) : (
              <div className="space-y-3">
                {questions.map((question, index) => (
                  <div 
                    key={question.id} 
                    className={`border rounded-lg p-3 ${
                      currentQuiz.current_question_index === index + 1 
                        ? 'border-blue-500 bg-blue-50' 
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {index + 1}. {question.text}
                          </span>
                          {currentQuiz.current_question_index === index + 1 && (
                            <Badge className="bg-blue-100 text-blue-800">
                              Aktiv
                            </Badge>
                          )}
                          {currentQuiz.current_question_index > index + 1 && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        {question.correct_answer && (
                          <div className="text-sm text-green-600 mt-1">
                            Svar: {question.correct_answer}
                          </div>
                        )}
                        <div className="text-sm text-gray-500">
                          {question.points} poeng
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

