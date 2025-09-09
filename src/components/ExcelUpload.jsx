import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Upload, Download, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react'
import { useApi } from '@/hooks/useApi.js'

export function ExcelUpload({ onBack, onQuizCreated }) {
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'
  
  const { post } = useApi()

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      const validTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ]
      
      if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile)
        setMessage('')
      } else {
        setMessage('Vennligst velg en Excel (.xlsx, .xls) eller CSV (.csv) fil')
        setMessageType('error')
        setFile(null)
      }
    }
  }

  const downloadTemplate = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/excel/template')
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'klink_quiz_template.xlsx'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        setMessage('Kunne ikke laste ned mal')
        setMessageType('error')
      }
    } catch (error) {
      setMessage('Feil ved nedlasting av mal')
      setMessageType('error')
    }
  }

  const handleUpload = async () => {
    if (!file || !title.trim()) {
      setMessage('Vennligst fyll inn tittel og velg en fil')
      setMessageType('error')
      return
    }

    setUploading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title.trim())
      formData.append('description', description.trim())

      const response = await fetch('http://localhost:5001/api/excel/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`Quiz opprettet! ${data.message}`)
        setMessageType('success')
        
        // Reset form
        setFile(null)
        setTitle('')
        setDescription('')
        
        // Call callback if provided
        if (onQuizCreated) {
          onQuizCreated(data.quiz)
        }
      } else {
        setMessage(data.error || 'Feil ved opplasting')
        setMessageType('error')
      }
    } catch (error) {
      setMessage('Nettverksfeil ved opplasting')
      setMessageType('error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Last opp Excel/CSV Quiz
          </CardTitle>
          <CardDescription>
            Opprett en quiz ved å laste opp en Excel- eller CSV-fil med spørsmål og svar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Template Download */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Trenger du en mal?</h3>
            <p className="text-blue-700 text-sm mb-3">
              Last ned vår Excel-mal for å se riktig format for spørsmål og svar
            </p>
            <Button 
              onClick={downloadTemplate}
              variant="outline"
              size="sm"
              className="border-blue-300 text-blue-700 hover:bg-blue-100"
            >
              <Download className="w-4 h-4 mr-2" />
              Last ned mal
            </Button>
          </div>

          {/* Quiz Info */}
          <div className="grid gap-4">
            <div>
              <Label htmlFor="quiz-title">Quiz Tittel *</Label>
              <Input
                id="quiz-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="F.eks. Firmaquiz 2025"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="quiz-description">Beskrivelse</Label>
              <Textarea
                id="quiz-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kort beskrivelse av quizen..."
                className="mt-1"
                rows={3}
              />
            </div>
          </div>

          {/* File Upload */}
          <div>
            <Label htmlFor="file-upload">Excel/CSV Fil *</Label>
            <div className="mt-1">
              <Input
                id="file-upload"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
            {file && (
              <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                Valgt fil: {file.name}
              </p>
            )}
          </div>

          {/* Format Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Filformat:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• <strong>question:</strong> Spørsmålsteksten</li>
              <li>• <strong>answer:</strong> Riktig svar</li>
              <li>• <strong>points:</strong> Poeng (valgfritt, standard 10)</li>
            </ul>
          </div>

          {/* Message */}
          {message && (
            <div className={`p-4 rounded-lg flex items-center gap-2 ${
              messageType === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {messageType === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              {message}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button 
              onClick={handleUpload}
              disabled={uploading || !file || !title.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Laster opp...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Last opp og opprett quiz
                </>
              )}
            </Button>
            <Button 
              onClick={onBack}
              variant="outline"
              disabled={uploading}
            >
              Avbryt
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

