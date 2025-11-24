const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

/**
 * @route POST /api/upload/evidencia
 * @desc Sube un archivo de evidencia (imagen) a Supabase Storage.
 * @access Private (Guardia, Supervisor)
 *
 * El cliente debe enviar el archivo como 'multipart/form-data' con el campo 'evidencia'.
 */
router.post(
  '/evidencia',
  authMiddleware,
  roleMiddleware(['GUARDIA', 'SUPERVISOR']),
  uploadController.uploadMiddleware, // Middleware de Multer para procesar el archivo
  uploadController.uploadEvidencia   // Controlador para subir a Supabase y devolver URL
);

module.exports = router;
