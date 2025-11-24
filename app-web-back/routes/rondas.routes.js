const express = require('express');
const router = express.Router();
const rondasController = require('../controllers/rondas.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Rutas de Rondas (Administrador y Supervisor)
router.get('/', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR']), rondasController.getRondas);
router.get('/:id', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR']), rondasController.getRondaById);
router.put('/:id', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR']), rondasController.actualizarRonda);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR']), rondasController.eliminarRonda);

// Rutas de Checkpoints (Administrador, Supervisor y Guardia para visualizar)
// Nota: La creación de checkpoints ya está en supervisor.routes.js
router.get('/:ronda_id/checkpoints', authMiddleware, roleMiddleware(['ADMIN', 'SUPERVISOR', 'GUARDIA']), rondasController.getCheckpointsByRonda);
// Las rutas POST, PUT, DELETE de checkpoints las muevo al archivo checkpoints.routes.js
// para seguir la estructura solicitada, aunque la lógica esté en rondas.controller.js
module.exports = router;
