import { useState } from 'react'

const API_BASE = 'http://localhost:5001/api'

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const apiCall = async (endpoint, options = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }
      
      const data = await response.json()
      setLoading(false)
      return data
    } catch (err) {
      setError(err.message)
      setLoading(false)
      throw err
    }
  }

  const getQuizzes = async (page = 1, per_page = 10, status = null) => {
    const params = new URLSearchParams({ page, per_page })
    if (status) params.append('status', status)
    return apiCall(`/quizzes?${params}`)
  }

  const createQuiz = async (title, description = '') => {
    return apiCall('/quizzes', {
      method: 'POST',
      body: JSON.stringify({ title, description })
    })
  }

  const addQuestion = async (quizId, questionData) => {
    return apiCall(`/quizzes/${quizId}/questions`, {
      method: 'POST',
      body: JSON.stringify(questionData)
    })
  }

  const startQuiz = async (quizId) => {
    return apiCall(`/quizzes/${quizId}/start`, {
      method: 'POST'
    })
  }

  const nextQuestion = async (quizId) => {
    return apiCall(`/quizzes/${quizId}/next`, {
      method: 'POST'
    })
  }

  const getQuiz = async (quizId) => {
    return apiCall(`/quizzes/${quizId}`)
  }

  const getQuestions = async (quizId) => {
    return apiCall(`/quizzes/${quizId}/questions`)
  }

  const getTeams = async (quizId) => {
    return apiCall(`/quizzes/${quizId}/teams`)
  }

  const addBonusPoints = async (quizId, teamId, points) => {
    return apiCall(`/quizzes/${quizId}/teams/${teamId}/bonus`, {
      method: 'POST',
      body: JSON.stringify({ points })
    })
  }

  const joinQuiz = async (quizCode, teamName) => {
    return apiCall('/join', {
      method: 'POST',
      body: JSON.stringify({ quiz_code: quizCode, team_name: teamName })
    })
  }

  const submitAnswer = async (teamId, answer) => {
    return apiCall(`/teams/${teamId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ answer })
    })
  }

  const getQuizStatus = async (teamId) => {
    return apiCall(`/teams/${teamId}/quiz-status`)
  }

  const getCurrentQuestion = async (quizId) => {
    return apiCall(`/quizzes/${quizId}/current-question`)
  }

  return {
    loading,
    error,
    getQuizzes,
    createQuiz,
    addQuestion,
    startQuiz,
    nextQuestion,
    getQuiz,
    getQuestions,
    getTeams,
    addBonusPoints,
    joinQuiz,
    submitAnswer,
    getQuizStatus,
    getCurrentQuestion
  }
}

