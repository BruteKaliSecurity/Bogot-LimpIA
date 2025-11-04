import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Filter } from 'lucide-react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function Filters({ onCategoryChange, selectedCategory }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/categories`)
        setCategories(response.data.categories)
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Filter className="w-4 h-4" />
        <span>Cargando categorías...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Filter className="w-4 h-4" />
        <span>Filtrar:</span>
      </div>
      <motion.button
        onClick={() => onCategoryChange('')}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
          selectedCategory === ''
            ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
            : 'glass text-slate-300 hover:text-white hover:shadow-md'
        }`}
      >
        Todas
      </motion.button>
      {categories.map((category) => (
        <motion.button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            selectedCategory === category.id
              ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
              : 'glass text-slate-300 hover:text-white hover:shadow-md'
          }`}
        >
          {category.name}
        </motion.button>
      ))}
    </div>
  )
}

export default Filters

