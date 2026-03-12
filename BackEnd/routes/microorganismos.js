const express = require('express');
const router = express.Router();
const db = require('../config/db');
const upload = require('../middlewares/upload');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');

// Middleware para verificar token y rol de admin
const verificarAdmin = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ error: 'No autorizado' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta_temporal');
        
        if (decoded.rol !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de administrador' });
        }

        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido' });
    }
};

// OBTENER todos los microorganismos (público)
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.*, 
                   GROUP_CONCAT(DISTINCT mi.imagen_url) as otras_imagenes
            FROM microorganismos m
            LEFT JOIN microorganismo_imagenes mi ON m.id = mi.microorganismo_id
            GROUP BY m.id
            ORDER BY m.created_at DESC
        `);
        
        // Procesar el resultado para tener un array de imágenes
        const resultado = rows.map(row => ({
            ...row,
            otras_imagenes: row.otras_imagenes ? row.otras_imagenes.split(',') : []
        }));
        
        res.json(resultado);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener microorganismos' });
    }
});

// OBTENER un microorganismo por ID con todas sus imágenes (público)
router.get('/:id', async (req, res) => {
    try {
        const [microorganismo] = await db.query('SELECT * FROM microorganismos WHERE id = ?', [req.params.id]);
        
        if (microorganismo.length === 0) {
            return res.status(404).json({ error: 'Microorganismo no encontrado' });
        }

        // Obtener imágenes adicionales
        const [imagenes] = await db.query(
            'SELECT * FROM microorganismo_imagenes WHERE microorganismo_id = ? ORDER BY es_principal DESC',
            [req.params.id]
        );

        res.json({
            ...microorganismo[0],
            imagenes: imagenes
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener microorganismo' });
    }
});

// BUSCAR microorganismos (público)
// BUSCAR microorganismos (público) - CORREGIDO
router.get('/buscar', async (req, res) => {
    try {
        const termino = req.query.q || '';
        
        if (termino === '') {
            const [rows] = await db.query('SELECT * FROM microorganismos ORDER BY created_at DESC');
            return res.json(rows);
        }
        
        const searchTerm = `%${termino}%`;
        const [rows] = await db.query(
            'SELECT * FROM microorganismos WHERE nombre_cientifico LIKE ? OR nombre_comun LIKE ? OR descripcion LIKE ?',
            [searchTerm, searchTerm, searchTerm]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al buscar' });
    }
});

// CREAR microorganismo (solo admin)
router.post('/', verificarAdmin, upload.array('imagenes', 10), async (req, res) => {
    try {
        const { 
            nombre_cientifico, 
            nombre_comun, 
            descripcion,
            descripcion_detallada, 
            aplicacion_bio, 
            aplicacion_alimentos 
        } = req.body;
        
        // Validar campos requeridos
        if (!nombre_cientifico) {
            return res.status(400).json({ error: 'El nombre científico es requerido' });
        }

        // Insertar microorganismo
        const sql = `INSERT INTO microorganismos 
                     (nombre_cientifico, nombre_comun, descripcion, descripcion_detallada, aplicacion_bio, aplicacion_alimentos) 
                     VALUES (?, ?, ?, ?, ?, ?)`;
        
        const [result] = await db.query(sql, [
            nombre_cientifico, 
            nombre_comun || null, 
            descripcion || null,
            descripcion_detallada || null,
            aplicacion_bio || null, 
            aplicacion_alimentos || null
        ]);

        const microorganismoId = result.insertId;

        // Guardar imágenes si se subieron
        if (req.files && req.files.length > 0) {
            for (let i = 0; i < req.files.length; i++) {
                const file = req.files[i];
                const imagen_url = `/uploads/microorganismos/${file.filename}`;
                const esPrincipal = i === 0; // La primera imagen es la principal
                
                await db.query(
                    'INSERT INTO microorganismo_imagenes (microorganismo_id, imagen_url, es_principal) VALUES (?, ?, ?)',
                    [microorganismoId, imagen_url, esPrincipal]
                );
            }
        }

        res.status(201).json({ 
            message: '✅ Microorganismo creado exitosamente', 
            id: microorganismoId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear microorganismo' });
    }
});

// ACTUALIZAR microorganismo (solo admin)
router.put('/:id', verificarAdmin, upload.array('nuevas_imagenes', 10), async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            nombre_cientifico, 
            nombre_comun, 
            descripcion,
            descripcion_detallada, 
            aplicacion_bio, 
            aplicacion_alimentos,
            imagenes_eliminar // IDs de imágenes a eliminar (enviar como JSON string)
        } = req.body;

        // Actualizar microorganismo
        const sql = `UPDATE microorganismos 
                     SET nombre_cientifico = ?, nombre_comun = ?, descripcion = ?,
                         descripcion_detallada = ?, aplicacion_bio = ?, aplicacion_alimentos = ?
                     WHERE id = ?`;
        
        await db.query(sql, [
            nombre_cientifico, 
            nombre_comun, 
            descripcion,
            descripcion_detallada, 
            aplicacion_bio, 
            aplicacion_alimentos,
            id
        ]);

        // Eliminar imágenes marcadas para eliminar
        if (imagenes_eliminar) {
            const idsEliminar = JSON.parse(imagenes_eliminar);
            for (const imagenId of idsEliminar) {
                // Obtener la ruta de la imagen antes de eliminarla
                const [imagen] = await db.query('SELECT imagen_url FROM microorganismo_imagenes WHERE id = ?', [imagenId]);
                if (imagen.length > 0) {
                    const imagePath = path.join(__dirname, '..', imagen[0].imagen_url);
                    if (fs.existsSync(imagePath)) {
                        fs.unlinkSync(imagePath);
                    }
                }
                await db.query('DELETE FROM microorganismo_imagenes WHERE id = ?', [imagenId]);
            }
        }

        // Agregar nuevas imágenes
        if (req.files && req.files.length > 0) {
            for (const file of req.files) {
                const imagen_url = `/uploads/microorganismos/${file.filename}`;
                await db.query(
                    'INSERT INTO microorganismo_imagenes (microorganismo_id, imagen_url, es_principal) VALUES (?, ?, ?)',
                    [id, imagen_url, false]
                );
            }
        }

        res.json({ message: '✅ Microorganismo actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
});

// ELIMINAR microorganismo (solo admin)
router.delete('/:id', verificarAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Obtener todas las imágenes para eliminarlas
        const [imagenes] = await db.query('SELECT imagen_url FROM microorganismo_imagenes WHERE microorganismo_id = ?', [id]);
        
        // Eliminar archivos de imágenes
        for (const img of imagenes) {
            const imagePath = path.join(__dirname, '..', img.imagen_url);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        // Eliminar microorganismo (las imágenes se eliminan en cascada por la FK)
        await db.query('DELETE FROM microorganismos WHERE id = ?', [id]);
        
        res.json({ message: '✅ Microorganismo eliminado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar' });
    }
});

// AGREGAR imágenes adicionales a un microorganismo existente (solo admin)
router.post('/:id/imagenes', verificarAdmin, upload.array('imagenes', 10), async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No se subieron imágenes' });
        }

        for (const file of req.files) {
            const imagen_url = `/uploads/microorganismos/${file.filename}`;
            await db.query(
                'INSERT INTO microorganismo_imagenes (microorganismo_id, imagen_url, es_principal) VALUES (?, ?, ?)',
                [id, imagen_url, false]
            );
        }

        res.json({ message: '✅ Imágenes agregadas exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al agregar imágenes' });
    }
});

// ELIMINAR una imagen específica (solo admin)
router.delete('/imagenes/:imagenId', verificarAdmin, async (req, res) => {
    try {
        const { imagenId } = req.params;

        // Obtener la ruta de la imagen
        const [imagen] = await db.query('SELECT imagen_url FROM microorganismo_imagenes WHERE id = ?', [imagenId]);
        
        if (imagen.length === 0) {
            return res.status(404).json({ error: 'Imagen no encontrada' });
        }

        // Eliminar archivo
        const imagePath = path.join(__dirname, '..', imagen[0].imagen_url);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        // Eliminar registro
        await db.query('DELETE FROM microorganismo_imagenes WHERE id = ?', [imagenId]);

        res.json({ message: ' Imagen eliminada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar imagen' });
    }
});

module.exports = router;