const Empresa = require('../models/empresas.model');
const Sitio = require('../models/sitios.model');
const Supervisor = require('../models/supervisores.model');
const User = require('../models/users.model');
const Role = require('../models/roles.model');

/**
 * @route POST /api/admin/empresa
 * @desc Crea una nueva empresa.
 * @access Private (Admin)
 */
exports.crearEmpresa = async (req, res) => {
  const { nombre, email, telefono } = req.body;
  try {
    const newEmpresa = await Empresa.create(nombre, email, telefono);
    res.status(201).json(newEmpresa);
  } catch (error) {
    console.error('Error al crear empresa:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear empresa.' });
  }
};

/**
 * @route POST /api/admin/sitio
 * @desc Crea un nuevo sitio.
 * @access Private (Admin)
 */
exports.crearSitio = async (req, res) => {
  const { empresa_id, nombre, direccion, lat, lng } = req.body;
  try {
    const newSitio = await Sitio.create(empresa_id, nombre, direccion, lat, lng);
    res.status(201).json(newSitio);
  } catch (error) {
    console.error('Error al crear sitio:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear sitio.' });
  }
};

/**
 * @route POST /api/admin/supervisor
 * @desc Crea un nuevo supervisor y su usuario asociado.
 * @access Private (Admin)
 */
exports.crearSupervisor = async (req, res) => {
  const { full_name, email, password, empresa_id } = req.body;
  try {
    // Verificar si el email ya está en uso
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'El correo electrónico ya está registrado.' });
    }

    // Obtener el ID del rol 'SUPERVISOR'
    const supervisorRole = await Role.findByName('SUPERVISOR');
    if (!supervisorRole) {
      return res.status(500).json({ message: 'Rol SUPERVISOR no encontrado en la base de datos.' });
    }

    // Crear el usuario
    const newUser = await User.create(full_name, email, password, supervisorRole.id);

    // Crear el supervisor
    const newSupervisor = await Supervisor.create(newUser.id, empresa_id);

    res.status(201).json({ user: newUser, supervisor: newSupervisor });
  } catch (error) {
    console.error('Error al crear supervisor:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear supervisor.' });
  }
};

/**
 * @route PUT /api/admin/usuario/:id/estado
 * @desc Activa/desactiva un usuario.
 * @access Private (Admin)
 */
exports.cambiarEstadoUsuario = async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body; // is_active debe ser un booleano
  try {
    const updatedUser = await User.updateIsActive(id, is_active);
    if (!updatedUser) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json(updatedUser);
  } catch (error) {
    console.error('Error al cambiar estado de usuario:', error);
    res.status(500).json({ message: 'Error interno del servidor al cambiar estado de usuario.' });
  }
};

/**
 * @route GET /api/admin/reportes
 * @desc Obtiene reportes globales (ej. conteo de entidades).
 * @access Private (Admin)
 * Nota: Este es un reporte de ejemplo. Los reportes reales pueden ser más complejos.
 */
exports.obtenerReportesGlobales = async (req, res) => {
  try {
    const totalUsers = (await User.findAll()).length;
    const totalEmpresas = (await Empresa.findAll()).length;
    const totalSitios = (await Sitio.findAll()).length;
    const totalSupervisores = (await Supervisor.findAll()).length;

    // Aquí podrías añadir más lógica para obtener datos de incidentes, rondas, etc.

    res.json({
      totalUsers,
      totalEmpresas,
      totalSitios,
      totalSupervisores,
      // ... otros datos de reportes
    });
  } catch (error) {
    console.error('Error al obtener reportes globales:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener reportes.' });
  }
};

/**
 * @route GET /api/admin/roles
 * @desc Obtiene todos los roles disponibles.
 * @access Private (Admin)
 */
exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (error) {
    console.error('Error al obtener roles:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener roles.' });
  }
};

/**
 * @route GET /api/admin/empresas
 * @desc Obtiene todas las empresas.
 * @access Private (Admin)
 */
exports.getEmpresas = async (req, res) => {
  try {
    const empresas = await Empresa.findAll();
    res.json(empresas);
  } catch (error) {
    console.error('Error al obtener empresas:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener empresas.' });
  }
};

/**
 * @route GET /api/admin/sitios
 * @desc Obtiene todos los sitios.
 * @access Private (Admin)
 */
exports.getSitios = async (req, res) => {
  try {
    const sitios = await Sitio.findAll();
    res.json(sitios);
  } catch (error) {
    console.error('Error al obtener sitios:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener sitios.' });
  }
};

/**
 * @route GET /api/admin/supervisores
 * @desc Obtiene todos los supervisores.
 * @access Private (Admin)
 */
exports.getSupervisores = async (req, res) => {
  try {
    const supervisores = await Supervisor.findAll();
    res.json(supervisores);
  } catch (error) {
    console.error('Error al obtener supervisores:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener supervisores.' });
  }
};

/**
 * @route GET /api/admin/usuarios
 * @desc Obtiene todos los usuarios.
 * @access Private (Admin)
 */
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener usuarios.' });
  }
};
