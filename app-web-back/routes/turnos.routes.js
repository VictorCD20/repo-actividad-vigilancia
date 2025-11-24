const express = require('express');
const router = express.Router();
const turnosController = require('../controllers/turnos.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de turnos (accesible por Admin y Supervisor)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN', 'SUPERVISOR']));

/**
 * @route GET /api/turnos
 * @desc Obtiene todos los turnos, con filtros opcionales por guardia_id, sitio_id, estado.
 * @access Private (Admin, Supervisor)
 */
router.get('/', turnosController.getTurnos);

/**
 * @route PUT /api/turnos/:id
 * @desc Actualiza un turno existente.
 * @access Private (Admin, Supervisor)
 */
router.put('/:id', turnosController.actualizarTurno);

/**
 * @route DELETE /api/turnos/:id
 * @desc Elimina un turno.
 * @access Private (Admin, Supervisor)
 */
router.delete('/:id', turnosController.eliminarTurno);

module.exports = router;
