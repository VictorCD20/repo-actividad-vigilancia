const express = require('express');
const router = express.Router();
const supervisorController = require('../controllers/supervisor.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de supervisor
router.use(authMiddleware);
router.use(roleMiddleware(['SUPERVISOR']));

/**
 * @route POST /api/supervisor/guardia
 * @desc Crea un nuevo guardia y su usuario asociado.
 * @access Private (Supervisor)
 */
router.post('/guardia', supervisorController.crearGuardia);

/**
 * @route POST /api/supervisor/turno
 * @desc Crea un nuevo turno.
 * @access Private (Supervisor)
 */
router.post('/turno', supervisorController.crearTurno);

/**
 * @route POST /api/supervisor/ronda
 * @desc Crea una nueva ronda.
 * @access Private (Supervisor)
 */
router.post('/ronda', supervisorController.crearRonda);

/**
 * @route POST /api/supervisor/checkpoint
 * @desc Crea un nuevo checkpoint para una ronda.
 * @access Private (Supervisor)
 */
router.post('/checkpoint', supervisorController.crearCheckpoint);

/**
 * @route GET /api/supervisor/gps/:guardia_id
 * @desc Obtiene la última posición GPS de un guardia o un historial.
 * @access Private (Supervisor)
 */
router.get('/gps/:guardia_id', supervisorController.getGpsTracking);

/**
 * @route GET /api/supervisor/incidentes
 * @desc Obtiene todos los incidentes relevantes para el supervisor (de su empresa/sitios).
 * @access Private (Supervisor)
 */
router.get('/incidentes', supervisorController.getIncidentes);

/**
 * @route POST /api/supervisor/inventario
 * @desc Crea un nuevo elemento de inventario.
 * @access Private (Supervisor)
 */
router.post('/inventario', supervisorController.crearInventario);

/**
 * @route POST /api/supervisor/inventario/asignar
 * @desc Asigna un equipo de inventario a un guardia.
 * @access Private (Supervisor)
 */
router.post('/inventario/asignar', supervisorController.asignarInventario);

/**
 * @route PUT /api/supervisor/inventario/devolver/:asignacion_id
 * @desc Marca un equipo de inventario como devuelto.
 * @access Private (Supervisor)
 */
router.put('/inventario/devolver/:asignacion_id', supervisorController.devolverInventario);

/**
 * @route GET /api/supervisor/chat/canales
 * @desc Obtiene los canales de chat disponibles para los sitios de la empresa del supervisor.
 * @access Private (Supervisor)
 */
router.get('/chat/canales', supervisorController.getChatCanales);

/**
 * @route GET /api/supervisor/guardias
 * @desc Obtiene todos los guardias bajo el supervisor.
 * @access Private (Supervisor)
 */
router.get('/guardias', supervisorController.getGuardias);

/**
 * @route GET /api/supervisor/rondas
 * @desc Obtiene todas las rondas de los sitios de la empresa del supervisor.
 * @access Private (Supervisor)
 */
router.get('/rondas', supervisorController.getRondas);

/**
 * @route GET /api/supervisor/checkpoints/:ronda_id
 * @desc Obtiene los checkpoints de una ronda específica.
 * @access Private (Supervisor)
 */
router.get('/checkpoints/:ronda_id', supervisorController.getCheckpointsByRonda);

/**
 * @route GET /api/supervisor/inventario/sitio/:sitio_id
 * @desc Obtiene el inventario de un sitio específico.
 * @access Private (Supervisor)
 */
router.get('/inventario/sitio/:sitio_id', supervisorController.getInventarioBySitio);

/**
 * @route GET /api/supervisor/inventario/asignaciones
 * @desc Obtiene todas las asignaciones de inventario para la empresa del supervisor.
 * @access Private (Supervisor)
 */
router.get('/inventario/asignaciones', supervisorController.getInventarioAsignaciones);


module.exports = router;
