const express = require('express');
const router = express.Router();
const incidentesController = require('../controllers/incidentes.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de incidentes (accesible por Admin y Supervisor)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN', 'SUPERVISOR']));

/**
 * @route GET /api/incidentes
 * @desc Obtiene todos los incidentes, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
router.get('/', incidentesController.getIncidentes);

/**
 * @route GET /api/incidentes/:id
 * @desc Obtiene un incidente específico por ID.
 * @access Private (Admin, Supervisor)
 */
router.get('/:id', incidentesController.getIncidenteById);

/**
 * @route PUT /api/incidentes/:id
 * @desc Actualiza el estado o detalles de un incidente.
 * @access Private (Admin, Supervisor)
 */
router.put('/:id', incidentesController.actualizarIncidente);

/**
 * @route DELETE /api/incidentes/:id
 * @desc Elimina un incidente y sus evidencias asociadas.
 * @access Private (Admin, Supervisor)
 */
router.delete('/:id', incidentesController.eliminarIncidente);

module.exports = router;
