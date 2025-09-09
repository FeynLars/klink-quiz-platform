import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Users, Trophy, Play, Plus, Upload } from 'lucide-react'
import { QuizCreator } from '@/components/QuizCreator.jsx'
import { QuizList } from '@/components/QuizList.jsx'
import { QuizMaster } from '@/components/QuizMaster.jsx'
import { TeamInterface } from '@/components/TeamInterface.jsx'
import { ExcelUpload } from '@/components/ExcelUpload.jsx'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('home') // home, quizmaster, team, create-quiz, quiz-master
  const [selectedQuiz, setSelectedQuiz] = useState(null)

  const HomeView = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4">
            Klink
          </h1>
          <p className="text-xl text-blue-100 mb-8">
            Live Quiz Platform - Enkelt, Raskt, Morsomt
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
                <Play className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-800">Quizmaster</CardTitle>
              <CardDescription className="text-gray-600">
                Opprett og administrer quiz-konkurranser
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="text-sm text-gray-600 mb-6 space-y-2">
                <li>• Opprett quiz med spørsmål</li>
                <li>• Kontroller quiz live</li>
                <li>• Se scores og gi bonuspoeng</li>
                <li>• Generer quiz-koder</li>
              </ul>
              <Button 
                onClick={() => setCurrentView('quizmaster')}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg transition-all duration-300"
              >
                Start som Quizmaster
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-800">Lag</CardTitle>
              <CardDescription className="text-gray-600">
                Bli med i en quiz-konkurranse
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="text-sm text-gray-600 mb-6 space-y-2">
                <li>• Skriv inn quiz-kode</li>
                <li>• Svar på spørsmål live</li>
                <li>• Se live scoreboard</li>
                <li>• Konkurrér med andre lag</li>
              </ul>
              <Button 
                onClick={() => setCurrentView('team')}
                className="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-semibold py-3 rounded-lg transition-all duration-300"
              >
                Bli med som Lag
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <p className="text-blue-100 text-sm">
            Klink MVP - Enkel live quiz-plattform for alle
          </p>
        </div>
      </div>
    </div>
  )

  const QuizmasterView = () => (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quizmaster Dashboard</h1>
            <p className="text-gray-600">Opprett og administrer dine quiz-konkurranser</p>
          </div>
          <Button 
            onClick={() => setCurrentView('home')}
            variant="outline"
          >
            Tilbake til hjem
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Opprett Quiz Manuelt
              </CardTitle>
              <CardDescription>
                Lag en quiz ved å skrive inn spørsmål direkte
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setCurrentView('create-quiz')}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Opprett Quiz
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Last opp Excel/CSV
              </CardTitle>
              <CardDescription>
                Opprett quiz ved å laste opp Excel- eller CSV-fil
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => setCurrentView('excel-upload')}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Last opp fil
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Mine Quizer</CardTitle>
            <CardDescription>
              Administrer eksisterende quizer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuizList 
              onManageQuiz={(quiz, action) => {
                console.log('Managing quiz:', quiz, action)
                setSelectedQuiz(quiz)
                if (action === 'edit') {
                  // TODO: Navigate to edit quiz
                  console.log('Edit quiz not implemented yet')
                } else if (action === 'manage') {
                  setCurrentView('quiz-master')
                }
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )

  return (
    <>
      {currentView === 'home' && <HomeView />}
      {currentView === 'quizmaster' && <QuizmasterView />}
      {currentView === 'team' && <TeamInterface onBack={() => setCurrentView('home')} />}
      {currentView === 'create-quiz' && (
        <div className="min-h-screen bg-gray-50 p-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Opprett Quiz</h1>
              <p className="text-gray-600">Lag en ny quiz-konkurranse med spørsmål</p>
            </div>
            <QuizCreator 
              onBack={() => setCurrentView('quizmaster')}
              onQuizCreated={(quiz) => {
                console.log('Quiz created:', quiz)
                // Could redirect to quiz management view here
              }}
            />
          </div>
        </div>
      )}
      {currentView === 'excel-upload' && (
        <div className="min-h-screen bg-gray-50 p-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Last opp Quiz</h1>
              <p className="text-gray-600">Opprett quiz fra Excel eller CSV-fil</p>
            </div>
            <ExcelUpload 
              onBack={() => setCurrentView('quizmaster')}
              onQuizCreated={(quiz) => {
                console.log('Quiz created from Excel:', quiz)
                // Could redirect to quiz management view here
              }}
            />
          </div>
        </div>
      )}
      {currentView === 'quiz-master' && selectedQuiz && (
        <QuizMaster 
          quiz={selectedQuiz}
          onBack={() => {
            setCurrentView('quizmaster')
            setSelectedQuiz(null)
          }}
        />
      )}
    </>
  )
}

export default App

