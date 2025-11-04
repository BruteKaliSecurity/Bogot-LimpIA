import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const useConversations = () => {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)

  const fetchConversations = async (search = '', category = '', skip = 0, limit = 20) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (category) params.append('category', category)
      params.append('skip', skip.toString())
      params.append('limit', limit.toString())

      const response = await axios.get(`${API_URL}/api/conversations?${params.toString()}`)
      setConversations(response.data.conversations)
      setTotal(response.data.total)
      setPage(response.data.page)
      return response.data
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
      console.error('Error fetching conversations:', err)
      return null
    } finally {
      setLoading(false)
    }
  }

  const fetchConversation = async (conversationId) => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`${API_URL}/api/conversations/${conversationId}`)
      return response.data
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
      console.error('Error fetching conversation:', err)
      return null
    } finally {
      setLoading(false)
    }
  }

  const deleteConversation = async (conversationId) => {
    try {
      await axios.delete(`${API_URL}/api/conversations/${conversationId}`)
      setConversations(prev => prev.filter(conv => conv.id !== conversationId))
      return true
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
      console.error('Error deleting conversation:', err)
      return false
    }
  }

  return {
    conversations,
    loading,
    error,
    total,
    page,
    fetchConversations,
    fetchConversation,
    deleteConversation,
    setConversations
  }
}

