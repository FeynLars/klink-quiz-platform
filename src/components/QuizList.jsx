import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Trophy, Users, Play, Settings, Calendar, Clock } from 'lucide-react'
import { useApi } from '@/hooks/useApi.js'

export const QuizList = ({ onManageQuiz }) => {
  const [quizzes, setQuizzes] = useState([])
  const [pagination, setPagination] = useState(null)
  const { loading, error, getQuizzes } = useApi()

  useEffect(() => {
    loadQuizzes()
  }, [])

  const loadQuizzes = async () => {
    try {
      const response = await getQuizzes(1, 20) // Get first 20 quizzes
      setQuizzes(response.quizzes || [])
      setPagination(response.pagination)
    } catch (err) {
      console.error('Failed to load quizzes:', err)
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

  const formatDate = (dateString) => {
    if (!dateString) return 'Ukjent dato'
    const date = new Date(dateString)
    return date.toLocaleDateString('no-NO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading && quizzes.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Laster quizer...</p>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Feil ved lasting av quizer: {error}
        </AlertDescription>
      </Alert>
    )
  }

  if (quizzes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">Ingen quizer opprettet ennå</p>
        <p className="text-sm">Opprett din første quiz for å komme i gang</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Mine Quizer ({pagination?.total || quizzes.length})
        </h3>
        <Button 
          onClick={loadQuizzes} 
          variant="outline" 
          size="sm"
          disabled={loading}
        >
          Oppdater
        </Button>
      </div>

      <div className="grid gap-4">
        {quizzes.map((quiz) => (
          <Card key={quiz.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{quiz.title}</CardTitle>
                  {quiz.description && (
                    <CardDescription className="mt-1">
                      {quiz.description}
                    </CardDescription>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(quiz.status)}>
                    {getStatusText(quiz.status)}
                  </Badge>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600">
                      #{quiz.quiz_code}
                    </div>
                    <div className="text-xs text-gray-500">Quiz-kode</div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {quiz.question_count} spørsmål
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {quiz.team_count} lag
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(quiz.created_at)}
                  </div>
                  {quiz.status === 'active' && quiz.current_question_index && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Spørsmål {quiz.current_question_index}/{quiz.question_count}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {quiz.status === 'created' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onManageQuiz && onManageQuiz(quiz, 'edit')}
                    >
                      Rediger
                    </Button>
                  )}
                  <Button
                    size="sm"
                    onClick={() => onManageQuiz && onManageQuiz(quiz, 'manage')}
                    className={quiz.status === 'active' ? 'bg-green-600 hover:bg-green-700' : ''}
                  >
                    {quiz.status === 'active' ? (
                      <>
                        <Play className="w-4 h-4 mr-1" />
                        Administrer
                      </>
                    ) : (
                      <>
                        <Settings className="w-4 h-4 mr-1" />
                        Administrer
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.has_prev}
            onClick={() => {
              // TODO: Implement pagination
            }}
          >
            Forrige
          </Button>
          <span className="flex items-center px-3 text-sm text-gray-600">
            Side {pagination.page} av {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.has_next}
            onClick={() => {
              // TODO: Implement pagination
            }}
          >
            Neste
          </Button>
        </div>
      )}
    </div>
  )
}

