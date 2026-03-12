import { useState, useEffect } from 'react'
import { Search, Leaf, Beaker, FlaskConical, Menu, X, LogIn, User, LogOut, Plus, Edit, Trash2, XCircle } from 'lucide-react'
import LoginModal from './components/LoginModal'
import MicroorganismoDetalle from './components/MicroorganismoDetalle'
import FormularioMicroorganismo from './components/FormularioMicroorganismo'
import axios from 'axios'

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [user, setUser] = useState(null)
  const [microorganismos, setMicroorganismos] = useState([])
  const [microorganismoSeleccionado, setMicroorganismoSeleccionado] = useState(null)
  const [showFormulario, setShowFormulario] = useState(false)
  const [loading, setLoading] = useState(true)

  // Cargar microorganismos al iniciar
  useEffect(() => {
    cargarMicroorganismos()
    
    // Verificar si hay sesión guardada
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const cargarMicroorganismos = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/microorganismos')
      setMicroorganismos(response.data)
    } catch (error) {
      console.error('Error al cargar microorganismos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = (userData, token) => {
    setUser(userData)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setShowLoginModal(false)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const handleMicroorganismoCreado = () => {
    cargarMicroorganismos()
    setShowFormulario(false)
  }

  const handleMicroorganismoEliminado = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este microorganismo?')) {
      try {
        const token = localStorage.getItem('token')
        await axios.delete(`http://localhost:3000/api/microorganismos/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        cargarMicroorganismos()
      } catch (error) {
        console.error('Error al eliminar:', error)
        alert('Error al eliminar el microorganismo')
      }
    }
  }

  // Filtrar microorganismos por búsqueda
  const microorganismosFiltrados = microorganismos.filter(m => 
    m.nombre_cientifico.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.nombre_comun && m.nombre_comun.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div 
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => setMicroorganismoSeleccionado(null)}
            >
              <FlaskConical className="h-8 w-8 text-green-600" />
              <span className="font-bold text-xl bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                BioAlimentos
              </span>
            </div>

            {/* Buscador - Desktop */}
            <div className="hidden md:block flex-1 max-w-md mx-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar microorganismos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pl-10 pr-4 rounded-full border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gray-50"
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
            </div>

            {/* User Info / Login Button - Desktop */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full">
                    <User size={18} className="text-green-600" />
                    <span className="text-sm font-medium text-gray-700">{user.nombre}</span>
                    {user.rol === 'admin' && (
                      <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">Admin</span>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-gray-600 hover:text-red-600 transition"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition transform hover:scale-105"
                >
                  <LogIn size={18} />
                  <span>Iniciar Sesión</span>
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t p-4">
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Buscar microorganismos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 pl-10 pr-4 rounded-full border border-gray-200"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <User size={18} className="text-green-600" />
                    <span className="font-medium">{user.nombre}</span>
                  </div>
                  {user.rol === 'admin' && (
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full">Admin</span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg"
                >
                  <LogOut size={18} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowLoginModal(true)
                  setIsMenuOpen(false)
                }}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-4 py-2 rounded-lg"
              >
                <LogIn size={18} />
                <span>Iniciar Sesión</span>
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Modal de Login */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />

      {/* Vista de Detalle */}
      {microorganismoSeleccionado ? (
        <MicroorganismoDetalle 
          microorganismo={microorganismoSeleccionado}
          onClose={() => setMicroorganismoSeleccionado(null)}
          user={user}
          onMicroorganismoUpdated={cargarMicroorganismos}
        />
      ) : (
        <>
          {/* Hero Section (solo cuando no hay detalle) */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 z-0">
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
              <div className="absolute top-40 left-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <div className="text-center">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                  Microorganismos con
                  <span className="block text-transparent bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text">
                    Potencial Bio-Alimentario
                  </span>
                </h1>
                <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
                  Descubre el fascinante mundo de los microorganismos con aplicaciones en 
                  <span className="font-semibold text-green-600"> biorremediación</span> y 
                  <span className="font-semibold text-teal-600"> procesos alimentarios</span>
                </p>
                
                {/* Botón para admin - Crear nuevo */}
                {user?.rol === 'admin' && (
                  <button
                    onClick={() => setShowFormulario(true)}
                    className="mb-8 inline-flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-full hover:bg-green-700 transition shadow-lg"
                  >
                    <Plus size={20} />
                    <span>Agregar Nuevo Microorganismo</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Formulario de creación (solo admin) */}
          {showFormulario && user?.rol === 'admin' && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setShowFormulario(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
                >
                  <XCircle size={24} />
                </button>
                <FormularioMicroorganismo 
                  onMicroorganismoCreado={handleMicroorganismoCreado}
                  onCancel={() => setShowFormulario(false)}
                />
              </div>
            </div>
          )}

          {/* Sección de Microorganismos */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              {searchTerm ? 'Resultados de búsqueda' : 'Microorganismos Destacados'}
            </h2>
            
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              </div>
            ) : microorganismosFiltrados.length === 0 ? (
              <p className="text-center text-gray-500">No se encontraron microorganismos</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {microorganismosFiltrados.map((m) => (
                  <div key={m.id} className="relative group">
                    {/* Tarjeta */}
                    <div 
                      onClick={() => setMicroorganismoSeleccionado(m)}
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition transform hover:scale-105 cursor-pointer"
                    >
                      <div className="h-48 bg-gradient-to-r from-green-400 to-teal-400 relative">
                        {m.imagen_url ? (
                          <img 
                            src={`http://localhost:3000${m.imagen_url}`}
                            alt={m.nombre_cientifico}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-6xl">🦠</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{m.nombre_cientifico}</h3>
                        {m.nombre_comun && (
                          <p className="text-gray-500 italic mb-4">{m.nombre_comun}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {m.aplicacion_bio && (
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">Biorremediación</span>
                          )}
                          {m.aplicacion_alimentos && (
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">Alimentos</span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {m.descripcion || 'Sin descripción'}
                        </p>
                      </div>
                    </div>

                    {/* Botones de admin (sobre la tarjeta) */}
                    {user?.rol === 'admin' && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            // Aquí iría la función de editar
                            alert('Función de editar próximamente')
                          }}
                          className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 shadow-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMicroorganismoEliminado(m.id)
                          }}
                          className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <FlaskConical className="h-6 w-6 text-green-400" />
                <span className="font-bold text-xl">BioAlimentos</span>
              </div>
              <p className="text-gray-400 text-sm">
                Explorando el potencial de los microorganismos para un futuro más sostenible.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Enlaces Rápidos</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-green-400 transition">Inicio</a></li>
                <li><a href="#" className="hover:text-green-400 transition">Biorremediación</a></li>
                <li><a href="#" className="hover:text-green-400 transition">Alimentos</a></li>
                <li><a href="#" className="hover:text-green-400 transition">Acerca de</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Contacto</h3>
              <ul className="space-y-2 text-gray-400">
                <li>info@bioalimentos.com</li>
                <li>@bioalimentos</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            © 2026 BioAlimentos. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}

export default App