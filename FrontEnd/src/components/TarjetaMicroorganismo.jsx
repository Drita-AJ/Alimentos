import { useState } from 'react';

export default function TarjetaMicroorganismo({ microorganismo }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      {/* Imagen */}
      <div className="h-48 overflow-hidden bg-gray-100">
        {microorganismo.imagen_url && !imgError ? (
          <img
            src={`http://localhost:3000${microorganismo.imagen_url}`}
            alt={microorganismo.nombre_cientifico}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-100 to-teal-100">
            <span className="text-gray-400 text-4xl">🦠</span>
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-800">
          {microorganismo.nombre_cientifico}
        </h3>
        {microorganismo.nombre_comun && (
          <p className="text-sm text-gray-500 italic">
            {microorganismo.nombre_comun}
          </p>
        )}
        
        {/* Badges de aplicaciones */}
        <div className="mt-3 flex flex-wrap gap-2">
          {microorganismo.aplicacion_bio && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Biorremediación
            </span>
          )}
          {microorganismo.aplicacion_alimentos && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              Alimentos
            </span>
          )}
        </div>
      </div>
    </div>
  );
}