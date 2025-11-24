const supabase = require('../config/supabase');
const multer = require('multer');
const path = require('path');

// Configuración de Multer para manejar la subida de archivos en memoria
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Aceptar solo imágenes
    const filetypes = /jpeg|jpg|png|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Error: Solo se permiten archivos de imagen (jpeg, jpg, png, gif)!'));
  }
});

const BUCKET_NAME = 'evidencia-imagenes';

/**
 * @route POST /api/upload/evidencia
 * @desc Sube un archivo de evidencia (imagen) a Supabase Storage.
 * @access Private (Guardia, Supervisor) - O quien necesite subir evidencia
 */
exports.uploadEvidencia = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No se ha subido ningún archivo.' });
  }

  const file = req.file;
  const fileName = `${Date.now()}_${file.originalname}`;

  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Error al subir a Supabase:', error);
      return res.status(500).json({ message: 'Error al subir el archivo a Supabase Storage.', error: error.message });
    }

    // Obtener la URL pública del archivo subido
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    if (!publicUrlData || !publicUrlData.publicUrl) {
        return res.status(500).json({ message: 'Archivo subido, pero no se pudo obtener la URL pública.' });
    }

    res.status(201).json({
      message: 'Archivo subido con éxito.',
      url: publicUrlData.publicUrl,
      path: data.path
    });

  } catch (err) {
    console.error('Error en el controlador de subida:', err);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// Exportar el middleware de multer para usarlo en la ruta
exports.uploadMiddleware = upload.single('evidencia');
