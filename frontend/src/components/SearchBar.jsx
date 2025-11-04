import { useState } from 'react'
import { Search, X } from 'lucide-react'

function SearchBar({ onSearch, placeholder = "Buscar conversaciones..." }) {
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (value) => {
    setSearchQuery(value)
    onSearch(value)
  }

  const clearSearch = () => {
    setSearchQuery('')
    onSearch('')
  }

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2 glass text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300 text-sm"
      />
      {searchQuery && (
        <button
          onClick={clearSearch}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          aria-label="Limpiar búsqueda"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

export default SearchBar

