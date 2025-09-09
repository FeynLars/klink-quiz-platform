import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Users, Trophy, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { useApi } from '@/hooks/useApi.js'

export const TeamInterface = ({ onBack }) => {
  const [step, setStep] = useState('join') // join, waiting, question, finished
  const [joinForm, setJoinForm] = useState({ quizCode: '', teamName: '' })
  const [team, setTeam] = useState(null)
  const [quiz, setQuiz] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [answer, setAnswer] = useState('')
  const [hasAnswered, setHasAnswered] = useState(false)
  const [teams, setTeams] = useState([])
  
  const { loading, error, joinQuiz, submitAnswer, getQuizStatus, getCurrentQuestion, getTeams } = useApi()

  const handleJoinQuiz = async (e) => {
    e.preventDefault()
    if (!joinForm.quizCode.trim() || !joinForm.teamName.trim()) return

    try {
      const result = await joinQuiz(joinForm.quizCode, joinForm.teamName)
      setTeam(result)
      setQuiz(result.quiz)
      setStep('waiting')
      
      // Start polling for quiz updates
      startPolling(result.id)
    } catch (err) {
      console.error('Failed to join quiz:', err)
    }
  }

  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    if (!answer.trim() || !team) return

    try {
      const result = await submitAnswer(team.id, answer)
      setTeam(result.team)
      setHasAnswered(true)
      setAnswer('')
    } catch (err) {
      console.error('Failed to submit answer:', err)
    }
  }

  const startPolling = (teamId) => {
    const pollInterval = setInterval(async () => {
      try {
        const status = await getQuizStatus(teamId)
        setQuiz(status.quiz)
        setTeam(status.team)
        
        if (status.quiz.status === 'active' && status.current_question) {
          setCurrentQuestion(status.current_question)
          setHasAnswered(status.has_answered)
          setStep('question')
        } else if (status.quiz.status === 'finished') {
          setStep('finished')
          clearInterval(pollInterval)
        }
        
        // Update teams leaderboard
        const teamsData = await getTeams(status.quiz.id)
        setTeams(teamsData)
      } catch (err) {
        console.error('Polling error:', err)
      }
    }, 2000)

    return () => clearInterval(pollInterval)
  }

  if (step === 'join') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 via-teal-500 to-cyan-600 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-gray-800">Bli med i Quiz</CardTitle>
            <CardDescription className="text-gray-600">
              Skriv inn quiz-kode og lagnavn for å delta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoinQuiz} className="space-y-4">
              <div>
                <Label htmlFor="quiz-code">Quiz-kode *</Label>
                <Input
                  id="quiz-code"
                  value={joinForm.quizCode}
                  onChange={(e) => setJoinForm({ ...joinForm, quizCode: e.target.value })}
                  placeholder="6-sifret kode"
                  className="text-center text-lg font-mono"
                  maxLength={6}
                  required
                />
              </div>
              <div>
                <Label htmlFor="team-name">Lagnavn *</Label>
                <Input
                  id="team-name"
                  value={joinForm.teamName}
                  onChange={(e) => setJoinForm({ ...joinForm, teamName: e.target.value })}
                  placeholder="F.eks. Team Awesome"
                  required
                />
              </div>
              
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700">
                {loading ? 'Blir med...' : 'Bli med i Quiz'}
              </Button>
              <Button type="button" variant="outline" onClick={onBack} className="w-full">
                Tilbake
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-800">{quiz?.title}</CardTitle>
            <CardDescription>
              Velkommen, <strong>{team?.name}</strong>!
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="flex items-center justify-center">
              <Clock className="w-8 h-8 text-blue-500 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Venter på at quizen starter...</h3>
              <p className="text-gray-600">
                Quizmaster vil starte quizen snart. Hold deg klar!
              </p>
            </div>
            
            {teams.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Påmeldte lag ({teams.length})</h4>
                <div className="grid grid-cols-2 gap-2">
                  {teams.map((t) => (
                    <Badge key={t.id} variant="secondary" className="p-2">
                      {t.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === 'question') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{quiz?.title}</CardTitle>
                  <CardDescription>Lag: {team?.name}</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600">{team?.total_score}</div>
                  <div className="text-sm text-gray-500">poeng</div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Current Question */}
          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl">
                Spørsmål {(quiz?.current_question_index || 0) + 1}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-lg font-medium">
                  {currentQuestion?.text}
                </div>
                
                {!hasAnswered ? (
                  <form onSubmit={handleSubmitAnswer} className="space-y-4">
                    <div>
                      <Label htmlFor="answer">Ditt svar</Label>
                      <Textarea
                        id="answer"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Skriv inn svaret ditt..."
                        rows={3}
                        required
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700">
                      {loading ? 'Sender...' : 'Send inn svar'}
                    </Button>
                  </form>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-700">Svar innsendt!</h3>
                    <p className="text-gray-600">Venter på neste spørsmål...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard */}
          {teams.length > 0 && (
            <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Live Scoreboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {teams.map((t, index) => (
                    <div key={t.id} className={`flex items-center justify-between p-3 rounded-lg ${
                      t.id === team?.id ? 'bg-purple-100 border-2 border-purple-300' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-yellow-400 text-yellow-900' :
                          index === 1 ? 'bg-gray-300 text-gray-700' :
                          index === 2 ? 'bg-orange-400 text-orange-900' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium">{t.name}</span>
                      </div>
                      <span className="font-bold text-lg">{t.total_score}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    )
  }

  if (step === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <CardTitle className="text-3xl text-gray-800">Quiz Ferdig!</CardTitle>
            <CardDescription className="text-lg">
              Takk for at dere deltok, <strong>{team?.name}</strong>!
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">{team?.total_score}</div>
              <div className="text-gray-600">Totale poeng</div>
            </div>
            
            {teams.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Sluttresultat</h3>
                <div className="space-y-2">
                  {teams.map((t, index) => (
                    <div key={t.id} className={`flex items-center justify-between p-3 rounded-lg ${
                      t.id === team?.id ? 'bg-orange-100 border-2 border-orange-300' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-yellow-400 text-yellow-900' :
                          index === 1 ? 'bg-gray-300 text-gray-700' :
                          index === 2 ? 'bg-orange-400 text-orange-900' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium">{t.name}</span>
                      </div>
                      <span className="font-bold text-lg">{t.total_score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Button onClick={onBack} className="w-full bg-orange-600 hover:bg-orange-700">
              Tilbake til hjem
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}

