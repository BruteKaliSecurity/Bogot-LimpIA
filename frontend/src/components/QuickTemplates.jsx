import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Sparkles, X, Zap } from 'lucide-react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function QuickTemplates({ onSelectTemplate, currentMessage = '' }) {
  const [templates, setTemplates] = useState([])
  const [suggestedTemplates, setSuggestedTemplates] = useState([])
  const [showTemplates, setShowTemplates] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    if (showTemplates) {
      fetchTemplates()
    }
  }, [showTemplates, selectedCategory])

  useEffect(() => {
    // Sugerir plantillas automáticamente cuando el usuario escribe
    if (currentMessage && currentMessage.length > 3) {
      fetchSuggestedTemplates(currentMessage)
    } else {
      setSuggestedTemplates([])
    }
  }, [currentMessage])

  const fetchTemplates = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory)
      }
      const response = await axios.get(`${API_URL}/api/templates?${params.toString()}`)
      setTemplates(response.data)
    } catch (error) {
      console.error('Error fetching templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSuggestedTemplates = async (message) => {
    try {
      const response = await axios.get(`${API_URL}/api/templates/suggest?message=${encodeURIComponent(message)}`)
      setSuggestedTemplates(response.data)
    } catch (error) {
      console.error('Error fetching suggested templates:', error)
    }
  }

  const handleTemplateSelect = async (template) => {
    onSelectTemplate(template.content)
    setShowTemplates(false)
    
    // Marcar como usada
    try {
      await axios.post(`${API_URL}/api/templates/${template.id}/use`)
    } catch (error) {
      console.error('Error marking template as used:', error)
    }
  }

  const categories = [
    { id: 'all', name: 'Todas' },
    { id: 'solicitud_recogida', name: 'Solicitud Recogida' },
    { id: 'informacion', name: 'Información' },
    { id: 'reclamo', name: 'Reclamo' },
    { id: 'sugerencia', name: 'Sugerencia' }
  ]

  return (
    <div className="relative">
      {/* Botón para abrir plantillas */}
      <button
        onClick={() => setShowTemplates(!showTemplates)}
        className="p-2 glass rounded-lg hover:scale-110 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20"
        aria-label="Ver plantillas"
        title="Plantillas rápidas"
      >
        <FileText className="w-5 h-5 text-green-400" />
      </button>

      {/* Plantillas sugeridas automáticas (aparecen mientras escribes) */}
      <AnimatePresence>
        {suggestedTemplates.length > 0 && currentMessage && !showTemplates && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute bottom-full left-0 mb-2 w-full max-w-md glass-strong rounded-xl p-3 shadow-2xl z-50"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-semibold text-white">Sugerencias</span>
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {suggestedTemplates.map((template) => (
                <motion.button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full text-left p-2 rounded-lg glass hover:bg-slate-700/50 transition-all duration-200 text-xs text-slate-300 hover:text-white"
                >
                  <div className="font-medium">{template.title}</div>
                  <div className="text-slate-400 truncate">{template.content.substring(0, 50)}...</div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel de plantillas completo */}
      <AnimatePresence>
        {showTemplates && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTemplates(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-96 glass-strong border-l border-white/10 shadow-2xl z-50 flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-green-400" />
                    <h2 className="text-lg font-bold text-white">Plantillas Rápidas</h2>
                  </div>
                  <button
                    onClick={() => setShowTemplates(false)}
                    className="p-1.5 glass rounded-lg hover:scale-110 transition-all"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>

                {/* Filtros por categoría */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                          : 'glass text-slate-300 hover:text-white hover:shadow-md'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lista de plantillas */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-400"></div>
                    <p className="mt-2 text-sm text-slate-400">Cargando plantillas...</p>
                  </div>
                ) : templates.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">No hay plantillas disponibles</p>
                  </div>
                ) : (
                  templates.map((template) => (
                    <motion.div
                      key={template.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      className="glass rounded-xl p-4 cursor-pointer hover:shadow-xl transition-all duration-300"
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-white text-sm flex-1">{template.title}</h3>
                        {template.usage_count > 0 && (
                          <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-1 rounded">
                            {template.usage_count} usos
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{template.content}</p>
                      <div className="mt-2">
                        <span className="text-xs text-slate-500 bg-slate-700/30 px-2 py-1 rounded">
                          {template.category.replace('_', ' ')}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default QuickTemplates

