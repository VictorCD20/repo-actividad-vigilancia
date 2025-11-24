const express = require('express');
const router = express.Router();
const rondasController = require('../controllers/rondas.controller'); // La lógica de checkpoints está en el controlador de rondas
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de checkpoints (accesible por Admin y Supervisor)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN', 'SUPERVISOR']));

/**
 * @route POST /api/checkpoints/ronda/:ronda_id
 * @desc Crea un nuevo checkpoint para una ronda específica.
 * @access Private (Admin, Supervisor)
 */
router.post('/ronda/:ronda_id', rondasController.crearCheckpoint);

/**
 * @route PUT /api/checkpoints/:id
 * @desc Actualiza un checkpoint existente.
 * @access Private (Admin, Supervisor)
 */
router.put('/:id', rondasController.actualizarCheckpoint);

/**
 * @route DELETE /api/checkpoints/:id
 * @desc Elimina un checkpoint.
 * @access Private (Admin, Supervisor)
 */
router.delete('/:id', rondasController.eliminarCheckpoint);

module.exports = router;
