import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, TrendingDown, MessageCircle, Activity, Calendar, X } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

function DashboardMetrics({ isOpen, onClose }) {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen) {
      fetchMetrics()
    }
  }, [isOpen])

  const fetchMetrics = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`${API_URL}/api/metrics`)
      setMetrics(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
      console.error('Error fetching metrics:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCategoryName = (category) => {
    return category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isOpen ? 1 : 0 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 bg-black/50 z-50 ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: isOpen ? 0 : '100%' }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        onClick={(e) => e.stopPropagation()}
        className="fixed right-0 top-0 h-full w-full md:w-3/4 lg:w-2/3 glass-strong border-l border-white/10 shadow-2xl z-50 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-green-400" />
              <div>
                <h2 className="text-xl font-bold text-white">Dashboard de Métricas</h2>
                <p className="text-sm text-slate-400">Análisis de conversaciones y experiencias</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 glass rounded-lg hover:scale-110 transition-all"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-400"></div>
                <p className="mt-4 text-slate-400">Cargando métricas...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-red-400">Error: {error}</p>
            </div>
          ) : metrics ? (
            <div className="space-y-6">
              {/* Métricas principales */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-xl p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <MessageCircle className="w-5 h-5 text-blue-400" />
                    <span className="text-2xl font-bold text-white">{metrics.total_conversations}</span>
                  </div>
                  <p className="text-sm text-slate-400">Conversaciones</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="glass rounded-xl p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-5 h-5 text-green-400" />
                    <span className="text-2xl font-bold text-white">{metrics.total_messages}</span>
                  </div>
                  <p className="text-sm text-slate-400">Mensajes</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass rounded-xl p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Calendar className="w-5 h-5 text-yellow-400" />
                    <span className="text-2xl font-bold text-white">{metrics.average_messages_per_conversation}</span>
                  </div>
                  <p className="text-sm text-slate-400">Promedio mensajes/conv</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass rounded-xl p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    {metrics.recent_trends.trend_direction === 'up' ? (
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    ) : metrics.recent_trends.trend_direction === 'down' ? (
                      <TrendingDown className="w-5 h-5 text-red-400" />
                    ) : (
                      <Activity className="w-5 h-5 text-slate-400" />
                    )}
                    <span className="text-2xl font-bold text-white">
                      {metrics.recent_trends.trend_change > 0 ? '+' : ''}
                      {metrics.recent_trends.trend_change.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-400">Tendencia (7 días)</p>
                </motion.div>
              </div>

              {/* Gráficos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Conversaciones por categoría */}
                {metrics.most_active_categories.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass rounded-xl p-6 shadow-lg"
                  >
                    <h3 className="text-lg font-semibold text-white mb-4">Conversaciones por Categoría</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={metrics.most_active_categories}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis 
                          dataKey="category" 
                          stroke="#94a3b8"
                          tick={{ fill: '#94a3b8', fontSize: 12 }}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                        <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </motion.div>
                )}

                {/* Distribución por categoría (Pie) */}
                {Object.keys(metrics.conversations_by_category).length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass rounded-xl p-6 shadow-lg"
                  >
                    <h3 className="text-lg font-semibold text-white mb-4">Distribución por Categoría</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={Object.entries(metrics.conversations_by_category).map(([category, count]) => ({
                            name: formatCategoryName(category),
                            value: count
                          }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {Object.keys(metrics.conversations_by_category).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>
                )}

                {/* Tendencias temporales */}
                {metrics.conversations_by_date.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="glass rounded-xl p-6 shadow-lg lg:col-span-2"
                  >
                    <h3 className="text-lg font-semibold text-white mb-4">Tendencias (Últimos 30 días)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={metrics.conversations_by_date}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#94a3b8"
                          tick={{ fill: '#94a3b8', fontSize: 12 }}
                        />
                        <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="count" 
                          stroke="#10b981" 
                          strokeWidth={2}
                          dot={{ fill: '#10b981', r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </motion.div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default DashboardMetrics

