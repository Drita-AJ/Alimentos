const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Importar rutas
const microorganismosRoutes = require('./routes/microorganismos');
const authRoutes = require('./routes/auth');

// Middlewares
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas
app.use('/api/microorganismos', microorganismosRoutes);
app.use('/api/auth', authRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '🚀 API de Microorganismos funcionando',
        version: '1.0.0',
        endpoints: {
            auth: {
                login: 'POST /api/auth/login',
                register: 'POST /api/auth/register',
                perfil: 'GET /api/auth/perfil'
            },
            microorganismos: {
                listar: 'GET /api/microorganismos',
                buscar: 'GET /api/microorganismos/buscar/:termino',
                obtener: 'GET /api/microorganismos/:id',
                crear: 'POST /api/microorganismos (multipart/form-data)',
                actualizar: 'PUT /api/microorganismos/:id (multipart/form-data)',
                eliminar: 'DELETE /api/microorganismos/:id',
                imagenes: {
                    agregar: 'POST /api/microorganismos/:id/imagenes',
                    eliminar: 'DELETE /api/microorganismos/imagenes/:imagenId'
                }
            }
        }
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Ruta no encontrada',
        message: `La ruta ${req.method} ${req.url} no existe`
    });
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        error: 'Error interno del servidor',
        message: err.message 
    });
});

app.listen(PORT, () => {
    console.log('\n┌─────────────────────────────────────────────┐');
    console.log('│   ✨✨ SERVIDOR INICIADO CORRECTAMENTE ✨✨    │');
    console.log('├─────────────────────────────────────────────┤');
    console.log(`│   🚀 URL: http://localhost:${PORT}              │`);
    console.log(`│   📝 API: http://localhost:${PORT}/api          │`);
    console.log(`│   🖼️  Imágenes: http://localhost:${PORT}/uploads │`);
    console.log('└─────────────────────────────────────────────┘\n');
});