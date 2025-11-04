import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Sparkles, BarChart3, Lightbulb, MessageCircle, ChevronDown, ChevronUp, History, MapPin } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import ConversationHistory from './components/ConversationHistory'
import QuickTemplates from './components/QuickTemplates'
import MapView from './components/MapView'
import DashboardMetrics from './components/DashboardMetrics'
import { useConversations } from './hooks/useConversations'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Soy tu asistente especializado en gestión de residuos y experiencia ciudadana para la Línea 110 de Bogotá. Puedo ayudarte a analizar experiencias, identificar mejoras y proponer soluciones para el canal de WhatsApp. ¿En qué puedo ayudarte?'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysisData, setAnalysisData] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [showMetrics, setShowMetrics] = useState(false)
  const [currentConversationId, setCurrentConversationId] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const { fetchConversation } = useConversations()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = {
      role: 'user',
      content: input.trim()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await axios.post(`${API_URL}/api/chat`, {
        messages: [...messages, userMessage].map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        model: 'gemini-2.5-flash',
        analyze_mode: false,
        conversation_id: currentConversationId
      })

      const assistantMessage = {
        role: 'assistant',
        content: response.data.message
      }

      setMessages(prev => [...prev, assistantMessage])
      
      // Actualizar conversation_id si es una nueva conversación
      if (response.data.conversation_id && !currentConversationId) {
        setCurrentConversationId(response.data.conversation_id)
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = {
        role: 'assistant',
        content: `Lo siento, ocurrió un error: ${error.response?.data?.detail || error.message}. Por favor, verifica que la API key esté configurada correctamente.`
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleLoadConversation = async (conversationId) => {
    setIsLoading(true)
    try {
      const conversation = await fetchConversation(conversationId)
      if (conversation) {
        // Convertir mensajes de la BD al formato del componente
        const loadedMessages = conversation.messages.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
        setMessages(loadedMessages)
        setCurrentConversationId(conversationId)
        setShowHistory(false)
        
        // Cargar análisis si existe
        try {
          const analysisResponse = await axios.get(`${API_URL}/api/conversations/${conversationId}/analysis`)
          setAnalysisData(analysisResponse.data)
          setShowAnalysis(true)
        } catch {
          // No hay análisis, está bien
          setAnalysisData(null)
          setShowAnalysis(false)
        }
      }
    } catch (error) {
      console.error('Error loading conversation:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewConversation = () => {
    setMessages([
      {
        role: 'assistant',
        content: '¡Hola! Soy tu asistente especializado en gestión de residuos y experiencia ciudadana para la Línea 110 de Bogotá. Puedo ayudarte a analizar experiencias, identificar mejoras y proponer soluciones para el canal de WhatsApp. ¿En qué puedo ayudarte?'
      }
    ])
    setCurrentConversationId(null)
    setAnalysisData(null)
    setShowAnalysis(false)
    setShowHistory(false)
  }

  const handleAnalyze = async () => {
    if (messages.length < 2 || isAnalyzing) return

    setIsAnalyzing(true)
    setShowAnalysis(false)

    try {
      const response = await axios.post(`${API_URL}/api/analyze`, {
        conversation: messages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        conversation_id: currentConversationId
      })

      setAnalysisData(response.data)
      setShowAnalysis(true)
    } catch (error) {
      console.error('Error al analizar:', error)
      const errorMessage = {
        role: 'assistant',
        content: `Error al analizar la conversación: ${error.response?.data?.detail || error.message}`
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Efectos decorativos sutiles en el fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 glass-strong border-b border-white/10 shadow-lg px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="p-2 glass rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-green-500/20 active:scale-95"
                aria-label="Mostrar historial"
              >
                <History className="w-5 h-5 text-white" />
              </button>
              <motion.div 
                className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-lg shadow-green-500/50"
                animate={{ 
                  boxShadow: [
                    "0 0 20px rgba(16, 185, 129, 0.3)",
                    "0 0 30px rgba(16, 185, 129, 0.5)",
                    "0 0 20px rgba(16, 185, 129, 0.3)"
                  ]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-white">Línea 110 - BogotáLimpIA</h1>
                <p className="text-sm text-slate-400">Análisis de Experiencia Ciudadana</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMap(!showMap)}
                className="p-2 glass rounded-lg hover:scale-110 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20"
                aria-label="Ver mapa"
                title="Mapa de puntos de recolección"
              >
                <MapPin className="w-5 h-5 text-blue-400" />
              </button>
              <button
                onClick={() => setShowMetrics(!showMetrics)}
                className="p-2 glass rounded-lg hover:scale-110 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20"
                aria-label="Ver métricas"
                title="Dashboard de métricas"
              >
                <BarChart3 className="w-5 h-5 text-purple-400" />
              </button>
              {messages.length > 1 && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="ripple px-4 py-2 bg-gradient-to-br from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2 text-sm font-medium shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 hover:scale-105 active:scale-95"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analizando...
                    </>
                  ) : (
                    <>
                      <Lightbulb className="w-4 h-4" />
                      Analizar Experiencia
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
          
          {/* Redes Sociales */}
          <div className="flex items-center gap-2 justify-center">
            <a 
              href="#" 
              className="w-10 h-10 bg-slate-700/50 hover:bg-gradient-to-br hover:from-pink-500 hover:to-pink-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group"
              aria-label="Instagram"
            >
              <svg className="w-5 h-5 text-white group-hover:animate-pulse" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z" />
              </svg>
            </a>
            
            <a 
              href="#" 
              className="w-10 h-10 bg-slate-700/50 hover:bg-gradient-to-br hover:from-blue-400 hover:to-blue-500 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group"
              aria-label="Twitter"
            >
              <svg className="w-5 h-5 text-white group-hover:animate-pulse" viewBox="0 0 16 16" fill="currentColor">
                <path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0 0 16 3.542a6.658 6.658 0 0 1-1.889.518 3.301 3.301 0 0 0 1.447-1.817 6.533 6.533 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.325 9.325 0 0 1-6.767-3.429 3.289 3.289 0 0 0 1.018 4.382A3.323 3.323 0 0 1 .64 6.575v.045a3.288 3.288 0 0 0 2.632 3.218 3.203 3.203 0 0 1-.865.115 3.23 3.23 0 0 1-.614-.057 3.283 3.283 0 0 0 3.067 2.277A6.588 6.588 0 0 1 .78 13.58a6.32 6.32 0 0 1-.78-.045A9.344 9.344 0 0 0 5.026 15z" />
              </svg>
            </a>
            
            <a 
              href="#" 
              className="w-10 h-10 bg-slate-700/50 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group"
              aria-label="LinkedIn"
            >
              <svg className="w-5 h-5 text-white group-hover:animate-pulse" viewBox="0 0 448 512" fill="currentColor">
                <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
              </svg>
            </a>
            
            <a 
              href="#" 
              className="w-10 h-10 bg-slate-700/50 hover:bg-gradient-to-br hover:from-green-500 hover:to-emerald-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 group"
              aria-label="WhatsApp"
            >
              <svg className="w-5 h-5 text-white group-hover:animate-pulse" viewBox="0 0 16 16" fill="currentColor">
                <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Layout con historial y chat */}
      <div className="flex flex-1 overflow-hidden">
        {/* Historial de Conversaciones */}
        <ConversationHistory
          isOpen={showHistory}
          onClose={() => setShowHistory(false)}
          currentConversationId={currentConversationId}
          onSelectConversation={handleLoadConversation}
          onNewConversation={handleNewConversation}
        />

        {/* Messages Container */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence mode="popLayout">
            {messages.map((message, index) => (
              <motion.div
                key={`${message.role}-${index}`}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                  mass: 0.8
                }}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <motion.div 
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/50"
                    animate={{ 
                      boxShadow: [
                        "0 0 20px rgba(16, 185, 129, 0.3)",
                        "0 0 30px rgba(16, 185, 129, 0.5)",
                        "0 0 20px rgba(16, 185, 129, 0.3)"
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Bot className="w-5 h-5 text-white" />
                  </motion.div>
                )}
                <motion.div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-xl shadow-blue-500/30'
                      : 'glass text-slate-100 shadow-lg hover:shadow-xl transition-shadow duration-300'
                  }`}
                  whileHover={{ 
                    y: -2,
                    transition: { duration: 0.2 }
                  }}
                >
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                </motion.div>
                {message.role === 'user' && (
                  <div className="flex-shrink-0 w-10 h-10 rounded-full glass flex items-center justify-center shadow-md">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 justify-start"
            >
              <motion.div 
                className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/50"
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity
                }}
              >
                <Bot className="w-5 h-5 text-white" />
              </motion.div>
              <motion.div 
                className="glass rounded-2xl px-4 py-3 shadow-lg"
                animate={{ 
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity
                }}
              >
                <Loader2 className="w-5 h-5 text-green-400 animate-spin" />
              </motion.div>
            </motion.div>
          )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Analysis Panel */}
      <AnimatePresence>
        {showAnalysis && analysisData && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="relative z-10 glass-strong border-t border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="max-w-4xl mx-auto px-4 py-6">
              <div className="flex items-center justify-between mb-6">
                <motion.h3 
                  className="text-xl font-bold text-white flex items-center gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <BarChart3 className="w-6 h-6 text-green-400" />
                  </motion.div>
                  Análisis de Experiencia
                </motion.h3>
                <button
                  onClick={() => setShowAnalysis(false)}
                  className="p-2 glass rounded-lg text-slate-400 hover:text-white hover:scale-110 transition-all duration-300"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Categoría */}
                <motion.div 
                  className="glass rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                      <MessageCircle className="w-5 h-5 text-blue-400" />
                    </div>
                    <h4 className="font-semibold text-white">Categoría</h4>
                  </div>
                  <p className="text-slate-300 capitalize bg-slate-700/30 rounded-lg px-3 py-2 inline-block">
                    {analysisData.category.replace('_', ' ')}
                  </p>
                </motion.div>

                {/* Insights */}
                <motion.div 
                  className="glass rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                      <Lightbulb className="w-5 h-5 text-yellow-400" />
                    </div>
                    <h4 className="font-semibold text-white">Insights Clave</h4>
                  </div>
                  <ul className="space-y-2">
                    {analysisData.insights.map((insight, idx) => (
                      <motion.li 
                        key={idx} 
                        className="text-slate-300 text-sm flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + idx * 0.1 }}
                      >
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>{insight}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>

                {/* Mejoras */}
                <motion.div 
                  className="glass rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <Sparkles className="w-5 h-5 text-green-400" />
                    </div>
                    <h4 className="font-semibold text-white">Mejoras Propuestas</h4>
                  </div>
                  <ul className="space-y-2">
                    {analysisData.improvements.map((improvement, idx) => (
                      <motion.li 
                        key={idx} 
                        className="text-slate-300 text-sm flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + idx * 0.1 }}
                      >
                        <span className="text-green-400 mt-1">•</span>
                        <span>{improvement}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>

                {/* Recomendaciones */}
                <motion.div 
                  className="glass rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                      <BarChart3 className="w-5 h-5 text-purple-400" />
                    </div>
                    <h4 className="font-semibold text-white">Recomendaciones WhatsApp</h4>
                  </div>
                  <ul className="space-y-2">
                    {analysisData.recommendations.map((rec, idx) => (
                      <motion.li 
                        key={idx} 
                        className="text-slate-300 text-sm flex items-start gap-2"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + idx * 0.1 }}
                      >
                        <span className="text-purple-400 mt-1">•</span>
                        <span>{rec}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map View */}
      <MapView
        isOpen={showMap}
        onClose={() => setShowMap(false)}
        onLocationSelect={(location) => {
          setInput(prev => prev + `\n📍 Ubicación: ${location.name} (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`)
          setShowMap(false)
        }}
      />

      {/* Dashboard Metrics */}
      <DashboardMetrics
        isOpen={showMetrics}
        onClose={() => setShowMetrics(false)}
      />

      {/* Input Container */}
      <div className="relative z-10 glass-strong border-t border-white/10 px-4 py-4 shadow-2xl">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3 items-end">
            <div className="relative flex-1 flex items-end gap-2">
              <QuickTemplates 
                onSelectTemplate={(content) => setInput(content)}
                currentMessage={input}
              />
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe una experiencia con la Línea 110, solicita información sobre residuos, o propón mejoras..."
                className="flex-1 glass text-white placeholder-slate-400 rounded-xl px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                rows="1"
                disabled={isLoading}
                style={{
                  minHeight: '48px',
                  maxHeight: '120px'
                }}
              />
            </div>
            <motion.button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="ripple group relative flex items-center justify-start w-[45px] h-[45px] border-none rounded-full cursor-pointer overflow-hidden transition-all duration-300 shadow-xl shadow-green-500/50 bg-[#00d757] hover:w-[150px] hover:rounded-[40px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:w-[45px] hover:shadow-2xl hover:shadow-green-500/60"
            >
              <div className="w-full transition-all duration-300 flex items-center justify-center group-hover:w-[30%] group-hover:pl-[10px]">
                {isLoading ? (
                  <Loader2 className="w-[25px] h-[25px] text-white animate-spin" />
                ) : (
                  <svg className="w-[25px] h-[25px]" viewBox="0 0 16 16" fill="white">
                    <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
                  </svg>
                )}
              </div>
              <div className="absolute right-0 w-0 opacity-0 text-white text-[1.2em] font-semibold transition-all duration-300 group-hover:opacity-100 group-hover:w-[70%] group-hover:pr-[10px] whitespace-nowrap">
                WhatsApp
              </div>
            </motion.button>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Presiona Enter para enviar, Shift+Enter para nueva línea
          </p>
        </div>
      </div>
    </div>
  )
}

export default App

