const express = require('express');
const router = express.Router();
const guardiaController = require('../controllers/guardia.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de guardia
router.use(authMiddleware);
router.use(roleMiddleware(['GUARDIA']));

/**
 * @route GET /api/guardia/turno
 * @desc Obtiene el turno actual o próximo asignado al guardia.
 * @access Private (Guardia)
 */
router.get('/turno', guardiaController.getTurnoAsignado);

/**
 * @route POST /api/guardia/incidente
 * @desc Registra un nuevo incidente.
 * @access Private (Guardia)
 */
router.post('/incidente', guardiaController.registrarIncidente);

/**
 * @route POST /api/guardia/panico
 * @desc Activa el botón de pánico (registra un incidente de tipo 'pánico').
 * @access Private (Guardia)
 */
router.post('/panico', guardiaController.activarPanico);

/**
 * @route POST /api/guardia/gps
 * @desc Envía la posición GPS actual del guardia.
 * @access Private (Guardia)
 */
router.post('/gps', guardiaController.enviarGps);

/**
 * @route POST /api/guardia/ronda/iniciar
 * @desc Inicia una nueva sesión de ronda.
 * @access Private (Guardia)
 */
router.post('/ronda/iniciar', guardiaController.iniciarRonda);

/**
 * @route POST /api/guardia/ronda/checkpoint
 * @desc Registra el paso por un checkpoint durante una sesión de ronda.
 * @access Private (Guardia)
 */
router.post('/ronda/checkpoint', guardiaController.registrarCheckpointRonda);

/**
 * @route POST /api/guardia/ronda/finalizar
 * @desc Finaliza una sesión de ronda activa.
 * @access Private (Guardia)
 */
router.post('/ronda/finalizar', guardiaController.finalizarRonda);

/**
 * @route GET /api/guardia/inventario
 * @desc Obtiene el inventario asignado al guardia.
 * @access Private (Guardia)
 */
router.get('/inventario', guardiaController.getInventarioAsignado);

/**
 * @route POST /api/guardia/chat
 * @desc Envía un mensaje en un canal de chat.
 * @access Private (Guardia)
 */
router.post('/chat', guardiaController.enviarMensajeChat);


module.exports = router;
