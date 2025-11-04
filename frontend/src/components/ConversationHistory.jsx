import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, History, Plus } from 'lucide-react'
import ConversationItem from './ConversationItem'
import SearchBar from './SearchBar'
import Filters from './Filters'
import { useConversations } from '../hooks/useConversations'

function ConversationHistory({ 
  isOpen, 
  onClose, 
  currentConversationId,
  onSelectConversation,
  onNewConversation 
}) {
  const {
    conversations,
    loading,
    error,
    total,
    fetchConversations,
    deleteConversation
  } = useConversations()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [page, setPage] = useState(1)
  const limit = 20

  useEffect(() => {
    if (isOpen) {
      fetchConversations(searchQuery, selectedCategory, 0, limit)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, searchQuery, selectedCategory])

  const handleSearch = (query) => {
    setSearchQuery(query)
    setPage(1)
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    setPage(1)
  }

  const handleDelete = async (conversationId) => {
    const success = await deleteConversation(conversationId)
    if (success) {
      // Recargar lista
      fetchConversations(searchQuery, selectedCategory, 0, limit)
      // Si la conversación eliminada era la actual, crear nueva
      if (conversationId === currentConversationId) {
        onNewConversation()
      }
    }
  }

  const handleLoadMore = () => {
    const nextPage = page + 1
    fetchConversations(searchQuery, selectedCategory, (nextPage - 1) * limit, limit)
      .then((data) => {
        if (data) {
          setPage(nextPage)
        }
      })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-80 glass-strong border-r border-white/10 shadow-2xl z-50 flex flex-col md:relative md:z-auto"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 glass">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-green-400" />
                  <h2 className="text-lg font-bold text-white">Historial</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors md:hidden"
                  aria-label="Cerrar historial"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Botón Nueva Conversación */}
              <motion.button
                onClick={onNewConversation}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="ripple w-full mb-3 px-4 py-2 bg-gradient-to-br from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 transition-all duration-300 flex items-center justify-center gap-2 text-sm font-medium shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40"
              >
                <Plus className="w-4 h-4" />
                Nueva Conversación
              </motion.button>

              {/* Búsqueda */}
              <div className="mb-3">
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="Buscar en conversaciones..."
                />
              </div>

              {/* Filtros */}
              <Filters
                onCategoryChange={handleCategoryChange}
                selectedCategory={selectedCategory}
              />
            </div>

            {/* Lista de Conversaciones */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {loading && conversations.length === 0 ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-400"></div>
                  <p className="mt-2 text-sm text-slate-400">Cargando conversaciones...</p>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-sm text-red-400">Error: {error}</p>
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">
                    {searchQuery || selectedCategory
                      ? 'No se encontraron conversaciones'
                      : 'No hay conversaciones aún'}
                  </p>
                </div>
              ) : (
                <>
                  <AnimatePresence>
                    {conversations.map((conversation) => (
                      <ConversationItem
                        key={conversation.id}
                        conversation={conversation}
                        isActive={conversation.id === currentConversationId}
                        onClick={() => onSelectConversation(conversation.id)}
                        onDelete={handleDelete}
                      />
                    ))}
                  </AnimatePresence>

                  {/* Load More */}
                  {total > conversations.length && (
                    <motion.button
                      onClick={handleLoadMore}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="ripple w-full mt-4 px-4 py-2 glass text-slate-300 rounded-lg hover:text-white transition-all duration-300 text-sm font-medium shadow-md hover:shadow-lg"
                    >
                      Cargar más ({total - conversations.length} restantes)
                    </motion.button>
                  )}

                  <div className="text-center mt-4 text-xs text-slate-500">
                    {total} conversación{total !== 1 ? 'es' : ''} total{total !== 1 ? 'es' : ''}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default ConversationHistory

