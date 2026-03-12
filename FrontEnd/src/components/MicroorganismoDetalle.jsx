import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, Edit, Trash2, Upload } from 'lucide-react'
import axios from 'axios'

export default function MicroorganismoDetalle({ microorganismo, onClose, user, onMicroorganismoUpdated }) {
  const [imagenActual, setImagenActual] = useState(0)
  const [imagenes, setImagenes] = useState([])
  const [showSubirImagenes, setShowSubirImagenes] = useState(false)
  const [archivosSubir, setArchivosSubir] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    cargarImagenes()
  }, [microorganismo.id])

  const cargarImagenes = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/microorganismos/${microorganismo.id}`)
      setImagenes(response.data.imagenes || [])
    } catch (error) {
      console.error('Error al cargar imágenes:', error)
    }
  }

  const handleSubirImagenes = async () => {
    if (archivosSubir.length === 0) return

    setLoading(true)
    const formData = new FormData()
    archivosSubir.forEach(file => {
      formData.append('imagenes', file)
    })

    try {
      const token = localStorage.getItem('token')
      await axios.post(
        `http://localhost:3000/api/microorganismos/${microorganismo.id}/imagenes`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        }
      )
      await cargarImagenes()
      setShowSubirImagenes(false)
      setArchivosSubir([])
      onMicroorganismoUpdated()
    } catch (error) {
      console.error('Error al subir imágenes:', error)
      alert('Error al subir imágenes')
    } finally {
      setLoading(false)
    }
  }

  const handleEliminarImagen = async (imagenId) => {
    if (!window.confirm('¿Eliminar esta imagen?')) return

    try {
      const token = localStorage.getItem('token')
      await axios.delete(`http://localhost:3000/api/microorganismos/imagenes/${imagenId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await cargarImagenes()
      if (imagenActual >= imagenes.length - 1) {
        setImagenActual(0)
      }
      onMicroorganismoUpdated()
    } catch (error) {
      console.error('Error al eliminar imagen:', error)
      alert('Error al eliminar imagen')
    }
  }

  const todasLasImagenes = [
    ...(microorganismo.imagen_url ? [{ imagen_url: microorganismo.imagen_url, es_principal: true }] : []),
    ...imagenes
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full relative animate-fadeIn">
        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white transition shadow-lg"
        >
          <X size={24} />
        </button>

        {/* Contenido */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Galería de imágenes */}
          <div className="relative h-96 md:h-auto bg-gray-100 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none overflow-hidden">
            {todasLasImagenes.length > 0 ? (
              <>
                <img
                  src={`http://localhost:3000${todasLasImagenes[imagenActual]?.imagen_url}`}
                  alt={microorganismo.nombre_cientifico}
                  className="w-full h-full object-cover"
                />
                
                {/* Controles de navegación */}
                {todasLasImagenes.length > 1 && (
                  <>
                    <button
                      onClick={() => setImagenActual((prev) => (prev === 0 ? todasLasImagenes.length - 1 : prev - 1))}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white transition shadow-lg"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={() => setImagenActual((prev) => (prev === todasLasImagenes.length - 1 ? 0 : prev + 1))}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white transition shadow-lg"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                {/* Indicadores */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {todasLasImagenes.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setImagenActual(index)}
                      className={`w-2 h-2 rounded-full transition ${
                        index === imagenActual ? 'bg-white w-4' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>

                {/* Botón eliminar imagen (solo admin) */}
                {user?.rol === 'admin' && todasLasImagenes[imagenActual]?.id && (
                  <button
                    onClick={() => handleEliminarImagen(todasLasImagenes[imagenActual].id)}
                    className="absolute top-4 left-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl">🦠</span>
              </div>
            )}
          </div>

          {/* Información */}
          <div className="p-8 overflow-y-auto max-h-[calc(90vh-2rem)]">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {microorganismo.nombre_cientifico}
            </h2>
            {microorganismo.nombre_comun && (
              <p className="text-lg text-gray-500 italic mb-4">
                {microorganismo.nombre_comun}
              </p>
            )}

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {microorganismo.aplicacion_bio && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                  Biorremediación
                </span>
              )}
              {microorganismo.aplicacion_alimentos && (
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                  Alimentos
                </span>
              )}
            </div>

            {/* Descripción */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Descripción</h3>
                <p className="text-gray-600">
                  {microorganismo.descripcion || 'Sin descripción'}
                </p>
              </div>

              {microorganismo.descripcion_detallada && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Detalles</h3>
                  <p className="text-gray-600">
                    {microorganismo.descripcion_detallada}
                  </p>
                </div>
              )}

              {microorganismo.aplicacion_bio && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Aplicación en Biorremediación</h3>
                  <p className="text-gray-600">{microorganismo.aplicacion_bio}</p>
                </div>
              )}

              {microorganismo.aplicacion_alimentos && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Aplicación en Alimentos</h3>
                  <p className="text-gray-600">{microorganismo.aplicacion_alimentos}</p>
                </div>
              )}
            </div>

            {/* Subir más imágenes (solo admin) */}
            {user?.rol === 'admin' && (
              <div className="mt-8">
                {!showSubirImagenes ? (
                  <button
                    onClick={() => setShowSubirImagenes(true)}
                    className="flex items-center space-x-2 text-green-600 hover:text-green-700"
                  >
                    <Upload size={18} />
                    <span>Agregar más imágenes</span>
                  </button>
                ) : (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Subir nuevas imágenes</h4>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => setArchivosSubir(Array.from(e.target.files))}
                      className="w-full mb-4"
                    />
                    {archivosSubir.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">
                          {archivosSubir.length} archivo(s) seleccionado(s)
                        </p>
                        <div className="flex space-x-2">
                          <button
                            onClick={handleSubirImagenes}
                            disabled={loading}
                            className={`px-4 py-2 rounded-lg text-white ${
                              loading 
                                ? 'bg-gray-400' 
                                : 'bg-green-600 hover:bg-green-700'
                            }`}
                          >
                            {loading ? 'Subiendo...' : 'Subir'}
                          </button>
                          <button
                            onClick={() => {
                              setShowSubirImagenes(false)
                              setArchivosSubir([])
                            }}
                            className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}