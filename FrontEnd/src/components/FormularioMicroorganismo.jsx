import { useState } from 'react'
import { Upload, X } from 'lucide-react'
import axios from 'axios'

export default function FormularioMicroorganismo({ onMicroorganismoCreado, onCancel, microorganismoExistente }) {
  const [formData, setFormData] = useState({
    nombre_cientifico: microorganismoExistente?.nombre_cientifico || '',
    nombre_comun: microorganismoExistente?.nombre_comun || '',
    descripcion: microorganismoExistente?.descripcion || '',
    descripcion_detallada: microorganismoExistente?.descripcion_detallada || '',
    aplicacion_bio: microorganismoExistente?.aplicacion_bio || '',
    aplicacion_alimentos: microorganismoExistente?.aplicacion_alimentos || ''
  })
  const [imagenes, setImagenes] = useState([])
  const [previews, setPreviews] = useState([])
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImagenes(files)
    
    // Crear previews
    const newPreviews = []
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        newPreviews.push(reader.result)
        if (newPreviews.length === files.length) {
          setPreviews(newPreviews)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index) => {
    const newImagenes = imagenes.filter((_, i) => i !== index)
    const newPreviews = previews.filter((_, i) => i !== index)
    setImagenes(newImagenes)
    setPreviews(newPreviews)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const data = new FormData()
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key])
    })
    
    imagenes.forEach(file => {
      data.append('imagenes', file)
    })

    try {
      const token = localStorage.getItem('token')
      const url = microorganismoExistente 
        ? `http://localhost:3000/api/microorganismos/${microorganismoExistente.id}`
        : 'http://localhost:3000/api/microorganismos'
      
      const method = microorganismoExistente ? 'put' : 'post'
      
      await axios[method](url, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      })

      alert(microorganismoExistente 
        ? '✅ Microorganismo actualizado exitosamente' 
        : '✅ Microorganismo creado exitosamente'
      )
      onMicroorganismoCreado()
    } catch (error) {
      console.error(error)
      alert('Error al guardar el microorganismo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {microorganismoExistente ? 'Editar Microorganismo' : 'Agregar Nuevo Microorganismo'}
      </h2>
      
      <div className="space-y-6">
        {/* Nombre Científico */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre Científico *
          </label>
          <input
            type="text"
            name="nombre_cientifico"
            value={formData.nombre_cientifico}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Ej: Saccharomyces cerevisiae"
          />
        </div>

        {/* Nombre Común */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre Común
          </label>
          <input
            type="text"
            name="nombre_comun"
            value={formData.nombre_comun}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Ej: Levadura de cerveza"
          />
        </div>

        {/* Subir imágenes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Imágenes del Microorganismo
          </label>
          <div className="mt-1">
            {previews.length > 0 ? (
              <div className="grid grid-cols-3 gap-4 mb-4">
                {previews.map((preview, index) => (
                  <div key={index} className="relative">
                    <img 
                      src={preview} 
                      alt={`Preview ${index + 1}`} 
                      className="h-24 w-full object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-green-500 transition">
                <div className="space-y-2 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                      <span>Sube imágenes</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={handleImageChange}
                        multiple
                      />
                    </label>
                    <p className="pl-1">o arrastra y suelta</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF hasta 5MB cada una</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Descripción corta */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción Corta
          </label>
          <textarea
            name="descripcion"
            value={formData.descripcion}
            onChange={handleInputChange}
            rows="3"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Breve descripción del microorganismo..."
          />
        </div>

        {/* Descripción detallada */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción Detallada
          </label>
          <textarea
            name="descripcion_detallada"
            value={formData.descripcion_detallada}
            onChange={handleInputChange}
            rows="4"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Información más detallada sobre el microorganismo..."
          />
        </div>

        {/* Aplicación Biorremediación */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Aplicación en Biorremediación
          </label>
          <textarea
            name="aplicacion_bio"
            value={formData.aplicacion_bio}
            onChange={handleInputChange}
            rows="3"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Describe su potencial en biorremediación..."
          />
        </div>

        {/* Aplicación Alimentos */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Aplicación en Alimentos
          </label>
          <textarea
            name="aplicacion_alimentos"
            value={formData.aplicacion_alimentos}
            onChange={handleInputChange}
            rows="3"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Describe su potencial en procesos alimentarios..."
          />
        </div>

        {/* Botones */}
        <div className="flex space-x-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 py-3 px-4 rounded-lg text-white font-medium transition transform hover:scale-105 ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-green-600 to-teal-600 hover:shadow-lg'
            }`}
          >
            {loading ? 'Guardando...' : (microorganismoExistente ? 'Actualizar' : 'Guardar')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 px-4 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  )
}