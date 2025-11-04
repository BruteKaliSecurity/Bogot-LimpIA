import { motion } from 'framer-motion'
import { MessageCircle, Trash2, Calendar } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'

function ConversationItem({ conversation, isActive, onClick, onDelete }) {
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffInHours = (now - date) / (1000 * 60 * 60)
      
      if (diffInHours < 24) {
        // Usar formato simple sin locale para evitar problemas
        const hours = Math.floor(diffInHours)
        const minutes = Math.floor((diffInHours - hours) * 60)
        if (hours < 1) {
          return `hace ${minutes} minuto${minutes !== 1 ? 's' : ''}`
        }
        return `hace ${hours} hora${hours !== 1 ? 's' : ''}`
      } else {
        return format(date, "dd/MM/yyyy")
      }
    } catch {
      return 'Fecha desconocida'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25
      }}
      className={`relative group cursor-pointer p-3 rounded-lg transition-all duration-300 ${
        isActive
          ? 'glass-strong border border-green-500/50 shadow-lg shadow-green-500/20'
          : 'glass hover:shadow-lg hover:shadow-slate-500/10'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <MessageCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
            <h4 className="text-sm font-semibold text-white truncate">
              {conversation.title || 'Conversación sin título'}
            </h4>
          </div>
          
          {conversation.last_message_preview && (
            <p className="text-xs text-slate-400 truncate mb-2">
              {conversation.last_message_preview}
            </p>
          )}
          
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(conversation.updated_at || conversation.created_at)}</span>
            </div>
            <span>•</span>
            <span>{conversation.message_count} mensajes</span>
          </div>
        </div>

        <motion.button
          onClick={(e) => {
            e.stopPropagation()
            if (window.confirm('¿Estás seguro de eliminar esta conversación?')) {
              onDelete(conversation.id)
            }
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="opacity-0 group-hover:opacity-100 transition-all duration-300 p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 hover:shadow-md"
          aria-label="Eliminar conversación"
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  )
}

export default ConversationItem

