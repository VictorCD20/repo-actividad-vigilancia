const express = require('express');
const router = express.Router();
const trackingController = require('../controllers/tracking.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de tracking (accesible por Admin y Supervisor)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN', 'SUPERVISOR']));

/**
 * @route GET /api/tracking/gps/:guardia_id
 * @desc Obtiene la última posición GPS de un guardia o un historial.
 * @access Private (Admin, Supervisor)
 */
router.get('/gps/:guardia_id', trackingController.getGpsTracking);

/**
 * @route GET /api/tracking/gps/guardias
 * @desc Obtiene la última posición GPS para todos los guardias relevantes (Admin: todos, Supervisor: los suyos).
 * @access Private (Admin, Supervisor)
 */
router.get('/gps/guardias', trackingController.getAllGuardiasLatestGps);


module.exports = router;
