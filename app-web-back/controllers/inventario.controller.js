const Inventario = require('../models/inventario.model');
const InventarioAsignacion = require('../models/inventario_asignacion.model');
const Supervisor = require('../models/supervisores.model');
const Sitio = require('../models/sitios.model');
const Guardia = require('../models/guardias.model');

/**
 * @route GET /api/inventario
 * @desc Obtiene todos los elementos de inventario, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
exports.getInventario = async (req, res) => {
  const { sitio_id, estado } = req.query;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;
  const filters = {};

  try {
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;

      const sitiosEmpresa = await Sitio.findAll(empresa_id);
      const sitioIdsEmpresa = sitiosEmpresa.map(s => s.id);

      if (sitio_id && !sitioIdsEmpresa.includes(parseInt(sitio_id))) {
        return res.status(403).json({ message: 'Acceso denegado: El sitio no pertenece a su empresa.' });
      }

      if (sitio_id) {
        filters.sitio_id = parseInt(sitio_id);
      } else {
        // Si no se especifica sitio_id, obtener inventario de todos los sitios de la empresa del supervisor
        const inventarioPromises = sitioIdsEmpresa.map(id => Inventario.findAll({ ...filters, sitio_id: id }));
        const inventarioArrays = await Promise.all(inventarioPromises);
        const flattenedInventario = inventarioArrays.flat();
        return res.json(flattenedInventario);
      }
    } else if (sitio_id) {
      filters.sitio_id = parseInt(sitio_id);
    }

    if (estado) filters.estado = estado;

    const inventario = await Inventario.findAll(filters);
    res.json(inventario);
  } catch (error) {
    console.error('Error al obtener inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener inventario.' });
  }
};

/**
 * @route GET /api/inventario/:id
 * @desc Obtiene un elemento de inventario por su ID.
 * @access Private (Admin, Supervisor)
 */
exports.getInventarioById = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const item = await Inventario.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Elemento de inventario no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(item.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: El inventario no pertenece a un sitio de su empresa.' });
      }
    }

    res.json(item);
  } catch (error) {
    console.error('Error al obtener inventario por ID:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener inventario.' });
  }
};

/**
 * @route POST /api/inventario
 * @desc Crea un nuevo elemento de inventario.
 * @access Private (Admin, Supervisor)
 */
exports.crearInventario = async (req, res) => {
  const { sitio_id, nombre, tipo, serie, estado } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: El sitio no pertenece a su empresa.' });
      }
    }

    const newItem = await Inventario.create(sitio_id, nombre, tipo, serie, estado);
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error al crear inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear inventario.' });
  }
};

/**
 * @route PUT /api/inventario/:id
 * @desc Actualiza un elemento de inventario existente.
 * @access Private (Admin, Supervisor)
 */
exports.actualizarInventario = async (req, res) => {
  const { id } = req.params;
  const { sitio_id, nombre, tipo, serie, estado } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingItem = await Inventario.findById(id);
    if (!existingItem) {
      return res.status(404).json({ message: 'Elemento de inventario no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingItem.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para modificar este inventario.' });
      }
      // Si se intenta cambiar el sitio_id, validar que el nuevo sitio también sea de su empresa
      if (sitio_id && sitio_id !== existingItem.sitio_id) {
        const newSitio = await Sitio.findById(sitio_id);
        if (!newSitio || newSitio.empresa_id !== empresa_id) {
          return res.status(403).json({ message: 'Acceso denegado: El nuevo sitio no pertenece a su empresa.' });
        }
      }
    }

    const updatedItem = await Inventario.update(
      id,
      sitio_id || existingItem.sitio_id,
      nombre || existingItem.nombre,
      tipo || existingItem.tipo,
      serie || existingItem.serie,
      estado || existingItem.estado
    );

    res.json(updatedItem);
  } catch (error) {
    console.error('Error al actualizar inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar inventario.' });
  }
};

/**
 * @route DELETE /api/inventario/:id
 * @desc Elimina un elemento de inventario.
 * @access Private (Admin, Supervisor)
 */
exports.eliminarInventario = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingItem = await Inventario.findById(id);
    if (!existingItem) {
      return res.status(404).json({ message: 'Elemento de inventario no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingItem.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para eliminar este inventario.' });
      }
    }

    const deleted = await Inventario.delete(id);
    if (deleted) {
      res.status(204).send(); // No Content
    } else {
      res.status(404).json({ message: 'Elemento de inventario no encontrado.' });
    }
  } catch (error) {
    console.error('Error al eliminar inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al eliminar inventario.' });
  }
};

/**
 * @route GET /api/inventario/asignaciones
 * @desc Obtiene todas las asignaciones de inventario, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
exports.getAsignaciones = async (req, res) => {
  const { guardia_id, equipo_id, activo } = req.query;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;
  const filters = {};

  try {
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);

      if (guardia_id && !supervisedGuardiaIds.includes(parseInt(guardia_id))) {
        return res.status(403).json({ message: 'Acceso denegado: Guardia no está bajo su supervisión.' });
      }
      // If no guardia_id is specified, fetch all assignments for supervised guards
      if (!guardia_id) {
        const allSupervisedGuardiasAssignments = await Promise.all(
          supervisedGuardiaIds.map(gId => InventarioAsignacion.findAll({ guardia_id: gId, equipo_id, activo }))
        );
        const flattenedAssignments = allSupervisedGuardiasAssignments.flat();
        return res.json(flattenedAssignments);
      } else {
        filters.guardia_id = parseInt(guardia_id);
      }
    } else if (guardia_id) {
      filters.guardia_id = parseInt(guardia_id);
    }

    if (equipo_id) filters.equipo_id = parseInt(equipo_id);
    if (activo !== undefined) filters.activo = activo === 'true';

    const asignaciones = await InventarioAsignacion.findAll(filters);
    res.json(asignaciones);
  } catch (error) {
    console.error('Error al obtener asignaciones de inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener asignaciones de inventario.' });
  }
};

/**
 * @route GET /api/inventario/asignaciones/:id
 * @desc Obtiene una asignación de inventario por su ID.
 * @access Private (Admin, Supervisor)
 */
exports.getAsignacionById = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const asignacion = await InventarioAsignacion.findById(id);
    if (!asignacion) {
      return res.status(404).json({ message: 'Asignación de inventario no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);

      if (!supervisedGuardiaIds.includes(asignacion.guardia_id)) {
        return res.status(403).json({ message: 'Acceso denegado: La asignación no corresponde a un guardia bajo su supervisión.' });
      }
    }

    res.json(asignacion);
  } catch (error) {
    console.error('Error al obtener asignación de inventario por ID:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener asignación de inventario.' });
  }
};

/**
 * @route POST /api/inventario/asignar
 * @desc Asigna un equipo de inventario a un guardia.
 * @access Private (Admin, Supervisor)
 */
exports.asignarInventario = async (req, res) => {
  const { equipo_id, guardia_id } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    // Validar que el equipo exista y el guardia exista
    const item = await Inventario.findById(equipo_id);
    if (!item) return res.status(404).json({ message: 'Equipo no encontrado.' });
    const guardia = await Guardia.findById(guardia_id);
    if (!guardia) return res.status(404).json({ message: 'Guardia no encontrado.' });

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      // Validar que el equipo sea de un sitio de su empresa
      const sitioEquipo = await Sitio.findById(item.sitio_id);
      if (!sitioEquipo || sitioEquipo.empresa_id !== supervisor.empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: El equipo no pertenece a un sitio de su empresa.' });
      }
      // Validar que el guardia esté bajo su supervisión
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);
      if (!supervisedGuardiaIds.includes(guardia_id)) {
        return res.status(403).json({ message: 'Acceso denegado: El guardia no está bajo su supervisión.' });
      }
    }

    const asignado = new Date();
    const newAsignacion = await InventarioAsignacion.create(equipo_id, guardia_id, asignado);

    // Actualizar el estado del equipo
    await Inventario.update(equipo_id, item.sitio_id, item.nombre, item.tipo, item.serie, 'asignado');

    res.status(201).json(newAsignacion);
  } catch (error) {
    console.error('Error al asignar inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al asignar inventario.' });
  }
};

/**
 * @route PUT /api/inventario/devolver/:asignacion_id
 * @desc Marca un equipo de inventario como devuelto.
 * @access Private (Admin, Supervisor)
 */
exports.devolverInventario = async (req, res) => {
  const { asignacion_id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingAsignacion = await InventarioAsignacion.findById(asignacion_id);
    if (!existingAsignacion) {
      return res.status(404).json({ message: 'Asignación de inventario no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);

      if (!supervisedGuardiaIds.includes(existingAsignacion.guardia_id)) {
        return res.status(403).json({ message: 'Acceso denegado: La asignación no corresponde a un guardia bajo su supervisión.' });
      }
    }

    const updatedAsignacion = await InventarioAsignacion.markAsReturned(asignacion_id);
    if (!updatedAsignacion) {
      return res.status(404).json({ message: 'Asignación de inventario no encontrada o ya devuelta.' });
    }

    // Actualizar el estado del equipo a disponible
    const item = await Inventario.findById(updatedAsignacion.equipo_id);
    if (item) {
      await Inventario.update(item.id, item.sitio_id, item.nombre, item.tipo, item.serie, 'disponible');
    }

    res.json(updatedAsignacion);
  } catch (error) {
    console.error('Error al devolver inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al devolver inventario.' });
  }
};
