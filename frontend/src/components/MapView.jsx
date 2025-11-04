import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Search, X, Navigation, Share2 } from 'lucide-react'
import { Loader } from '@googlemaps/js-api-loader'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

function MapView({ isOpen, onClose, onLocationSelect }) {
  const mapRef = useRef(null)
  const [map, setMap] = useState(null)
  const [markers, setMarkers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const loaderRef = useRef(null)

  // Puntos de recolección de ejemplo (en producción vendrían del backend)
  const collectionPoints = [
    { id: 1, name: 'Punto de Recolección Centro', lat: 4.6097, lng: -74.0817, type: 'ordinarios' },
    { id: 2, name: 'Punto de Recolección Norte', lat: 4.7000, lng: -74.0500, type: 'especiales' },
    { id: 3, name: 'Punto de Recolección Sur', lat: 4.5500, lng: -74.1000, type: 'reciclables' },
    { id: 4, name: 'Punto de Recolección Occidente', lat: 4.6500, lng: -74.1200, type: 'ordinarios' },
  ]

  useEffect(() => {
    if (isOpen && !map && GOOGLE_MAPS_API_KEY) {
      if (!loaderRef.current) {
        loaderRef.current = new Loader({
          apiKey: GOOGLE_MAPS_API_KEY,
          version: 'weekly',
          libraries: ['places', 'geocoding']
        })
      }
      initializeMap()
    } else if (!GOOGLE_MAPS_API_KEY) {
      setError('Google Maps API Key no configurada')
      setLoading(false)
    }

    return () => {
      if (markers.length > 0) {
        markers.forEach(marker => marker.setMap(null))
      }
    }
  }, [isOpen, map])

  const initializeMap = async () => {
    if (!loaderRef.current) return
    
    try {
      setLoading(true)
      const { Map } = await loaderRef.current.importLibrary('maps')
      const { AdvancedMarkerElement } = await loaderRef.current.importLibrary('marker')

      // Ubicación por defecto: Bogotá
      const defaultLocation = { lat: 4.6097, lng: -74.0817 }

      const mapInstance = new Map(mapRef.current, {
        center: defaultLocation,
        zoom: 12,
        mapId: 'BOGOTA_LIMPIA_MAP',
        styles: [
          {
            featureType: 'all',
            elementType: 'geometry',
            stylers: [{ color: '#1e293b' }]
          },
          {
            featureType: 'all',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#94a3b8' }]
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#0f172a' }]
          }
        ]
      })

      setMap(mapInstance)

      // Obtener ubicación del usuario
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const userLoc = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
            setUserLocation(userLoc)
            mapInstance.setCenter(userLoc)
            mapInstance.setZoom(15)

            // Marcador de usuario
            new AdvancedMarkerElement({
              map: mapInstance,
              position: userLoc,
              title: 'Tu ubicación'
            })
          },
          () => {
            console.log('No se pudo obtener la ubicación')
          }
        )
      }

      // Agregar marcadores de puntos de recolección
      const newMarkers = collectionPoints.map(point => {
        const marker = new AdvancedMarkerElement({
          map: mapInstance,
          position: { lat: point.lat, lng: point.lng },
          title: point.name
        })

        marker.addListener('click', () => {
          if (onLocationSelect) {
            onLocationSelect(point)
          }
        })

        return marker
      })

      setMarkers(newMarkers)
      setLoading(false)
    } catch (err) {
      console.error('Error initializing map:', err)
      setError('Error al cargar el mapa')
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!map || !searchQuery || !loaderRef.current) return

    try {
      const { Geocoder } = await loaderRef.current.importLibrary('geocoding')
      const geocoder = new Geocoder()
      geocoder.geocode({ address: searchQuery + ', Bogotá, Colombia' }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const location = results[0].geometry.location
          map.setCenter({ lat: location.lat(), lng: location.lng() })
          map.setZoom(15)
        }
      })
    } catch (error) {
      console.error('Error searching location:', error)
    }
  }

  const handleShareLocation = () => {
    if (userLocation && onLocationSelect) {
      onLocationSelect({
        lat: userLocation.lat,
        lng: userLocation.lng,
        name: 'Mi ubicación'
      })
    }
  }

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-xl p-6 max-w-md"
            >
              <p className="text-white text-center">
                Para usar Google Maps, configura VITE_GOOGLE_MAPS_API_KEY en tu archivo .env
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    )
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full md:w-1/2 lg:w-2/5 glass-strong border-l border-white/10 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-green-400" />
                  <h2 className="text-lg font-bold text-white">Mapa de Puntos de Recolección</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 glass rounded-lg hover:scale-110 transition-all"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Búsqueda */}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Buscar ubicación..."
                    className="w-full pl-10 pr-4 py-2 glass text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Buscar
                </button>
              </div>

              {/* Botón compartir ubicación */}
              {userLocation && (
                <button
                  onClick={handleShareLocation}
                  className="mt-2 w-full px-4 py-2 glass hover:bg-slate-700/50 text-white rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Compartir mi ubicación
                </button>
              )}
            </div>

            {/* Mapa */}
            <div className="flex-1 relative">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 z-10">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-400"></div>
                    <p className="mt-2 text-sm text-slate-400">Cargando mapa...</p>
                  </div>
                </div>
              )}
              {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 z-10">
                  <p className="text-red-400">{error}</p>
                </div>
              )}
              <div ref={mapRef} className="w-full h-full" />
            </div>

            {/* Lista de puntos */}
            <div className="p-4 border-t border-white/10 max-h-48 overflow-y-auto">
              <h3 className="text-sm font-semibold text-white mb-2">Puntos de Recolección</h3>
              <div className="space-y-2">
                {collectionPoints.map((point) => (
                  <motion.button
                    key={point.id}
                    onClick={() => {
                      if (map) {
                        map.setCenter({ lat: point.lat, lng: point.lng })
                        map.setZoom(16)
                      }
                      if (onLocationSelect) {
                        onLocationSelect(point)
                      }
                    }}
                    whileHover={{ scale: 1.02 }}
                    className="w-full text-left p-3 glass rounded-lg hover:bg-slate-700/50 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-400" />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">{point.name}</div>
                        <div className="text-xs text-slate-400">{point.type}</div>
                      </div>
                      <Navigation className="w-4 h-4 text-slate-500" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default MapView

