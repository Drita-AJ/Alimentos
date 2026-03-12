import { useState } from 'react';
import { Search, LogIn, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold">BioAlimentos</h1>
          </div>

          {/* Buscador (visible en desktop) */}
          <div className="hidden md:block flex-1 max-w-md mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar microorganismos..."
                className="w-full px-4 py-2 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-300"
              />
              <Search className="absolute right-3 top-2.5 text-gray-400" size={20} />
            </div>
          </div>

          {/* Login (visible en desktop) */}
          <div className="hidden md:flex items-center space-x-4">
            <button className="flex items-center space-x-2 bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition">
              <LogIn size={20} />
              <span>Iniciar Sesión</span>
            </button>
          </div>

          {/* Botón menú móvil */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        {isOpen && (
          <div className="md:hidden pb-4">
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Buscar..."
                className="w-full px-4 py-2 rounded-lg text-gray-900"
              />
              <Search className="absolute right-3 top-2.5 text-gray-400" size={20} />
            </div>
            <button className="w-full bg-white text-green-600 px-4 py-2 rounded-lg flex items-center justify-center space-x-2">
              <LogIn size={20} />
              <span>Iniciar Sesión</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}