const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Middleware para todas las rutas de admin
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

/**
 * @route POST /api/admin/empresa
 * @desc Crea una nueva empresa.
 * @access Private (Admin)
 */
router.post('/empresa', adminController.crearEmpresa);

/**
 * @route POST /api/admin/sitio
 * @desc Crea un nuevo sitio.
 * @access Private (Admin)
 */
router.post('/sitio', adminController.crearSitio);

/**
 * @route POST /api/admin/supervisor
 * @desc Crea un nuevo supervisor y su usuario asociado.
 * @access Private (Admin)
 */
router.post('/supervisor', adminController.crearSupervisor);

/**
 * @route PUT /api/admin/usuario/:id/estado
 * @desc Activa/desactiva un usuario.
 * @access Private (Admin)
 */
router.put('/usuario/:id/estado', adminController.cambiarEstadoUsuario);

/**
 * @route GET /api/admin/reportes
 * @desc Obtiene reportes globales (ej. conteo de entidades).
 * @access Private (Admin)
 */
router.get('/reportes', adminController.obtenerReportesGlobales);

/**
 * @route GET /api/admin/roles
 * @desc Obtiene todos los roles disponibles.
 * @access Private (Admin)
 */
router.get('/roles', adminController.getRoles);

/**
 * @route GET /api/admin/empresas
 * @desc Obtiene todas las empresas.
 * @access Private (Admin)
 */
router.get('/empresas', adminController.getEmpresas);

/**
 * @route GET /api/admin/sitios
 * @desc Obtiene todos los sitios.
 * @access Private (Admin)
 */
router.get('/sitios', adminController.getSitios);

/**
 * @route GET /api/admin/supervisores
 * @desc Obtiene todos los supervisores.
 * @access Private (Admin)
 */
router.get('/supervisores', adminController.getSupervisores);

/**
 * @route GET /api/admin/usuarios
 * @desc Obtiene todos los usuarios.
 * @access Private (Admin)
 */
router.get('/usuarios', adminController.getUsers);


module.exports = router;
