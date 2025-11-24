const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Rutas para canales de chat (accesible por Admin, Supervisor, Guardia)
router.get('/canales', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR', 'GUARDIA']), chatController.getCanales);
router.post('/canales', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR']), chatController.crearCanal);

// Rutas para mensajes de chat (accesible por Admin, Supervisor, Guardia)
router.get('/canales/:canal_id/mensajes', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR', 'GUARDIA']), chatController.getMensajesByCanal);
router.post('/canales/:canal_id/mensajes', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR', 'GUARDIA']), chatController.enviarMensaje);


module.exports = router;
