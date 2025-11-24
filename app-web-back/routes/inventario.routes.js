const express = require('express');
const router = express.Router();
const inventarioController = require('../controllers/inventario.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de inventario (accesible por Admin y Supervisor)
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN', 'SUPERVISOR']));

/**
 * @route GET /api/inventario
 * @desc Obtiene todos los elementos de inventario, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
router.get('/', inventarioController.getInventario);

/**
 * @route GET /api/inventario/:id
 * @desc Obtiene un elemento de inventario por su ID.
 * @access Private (Admin, Supervisor)
 */
router.get('/:id', inventarioController.getInventarioById);

/**
 * @route POST /api/inventario
 * @desc Crea un nuevo elemento de inventario.
 * @access Private (Admin, Supervisor)
 */
router.post('/', inventarioController.crearInventario);

/**
 * @route PUT /api/inventario/:id
 * @desc Actualiza un elemento de inventario existente.
 * @access Private (Admin, Supervisor)
 */
router.put('/:id', inventarioController.actualizarInventario);

/**
 * @route DELETE /api/inventario/:id
 * @desc Elimina un elemento de inventario.
 * @access Private (Admin, Supervisor)
 */
router.delete('/:id', inventarioController.eliminarInventario);

/**
 * @route GET /api/inventario/asignaciones
 * @desc Obtiene todas las asignaciones de inventario, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
router.get('/asignaciones', inventarioController.getAsignaciones);

/**
 * @route GET /api/inventario/asignaciones/:id
 * @desc Obtiene una asignación de inventario por su ID.
 * @access Private (Admin, Supervisor)
 */
router.get('/asignaciones/:id', inventarioController.getAsignacionById);

/**
 * @route POST /api/inventario/asignar
 * @desc Asigna un equipo de inventario a un guardia.
 * @access Private (Admin, Supervisor)
 */
router.post('/asignar', inventarioController.asignarInventario);

/**
 * @route PUT /api/inventario/devolver/:asignacion_id
 * @desc Marca un equipo de inventario como devuelto.
 * @access Private (Admin, Supervisor)
 */
router.put('/devolver/:asignacion_id', inventarioController.devolverInventario);


module.exports = router;
