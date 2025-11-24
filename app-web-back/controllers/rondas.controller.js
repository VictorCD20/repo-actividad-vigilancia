const Ronda = require('../models/rondas.model');
const Checkpoint = require('../models/checkpoints.model');
const Supervisor = require('../models/supervisores.model');
const Sitio = require('../models/sitios.model');

/**
 * @route GET /api/rondas
 * @desc Obtiene todas las rondas, con filtros opcionales por sitio_id.
 * @access Private (Admin, Supervisor)
 */
exports.getRondas = async (req, res) => {
  const { sitio_id } = req.query;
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

      // Obtener todos los sitios de la empresa del supervisor
      const sitiosSupervisor = await Sitio.findAll(empresa_id);
      const sitioIdsSupervisor = sitiosSupervisor.map(s => s.id);

      if (sitio_id && !sitioIdsSupervisor.includes(parseInt(sitio_id))) {
        return res.status(403).json({ message: 'Acceso denegado: Sitio no pertenece a su empresa.' });
      }

      if (sitio_id) {
        filters.sitio_id = parseInt(sitio_id);
      } else {
        // Si no se especifica sitio_id, obtener rondas de todos los sitios de la empresa del supervisor
        const allEmpresaRondas = await Promise.all(
          sitioIdsSupervisor.map(sId => Ronda.findAll(sId))
        );
        const flattenedRondas = allEmpresaRondas.flat();
        return res.json(flattenedRondas);
      }
    } else if (sitio_id) {
      filters.sitio_id = parseInt(sitio_id);
    }

    const rondas = await Ronda.findAll(filters.sitio_id);
    res.json(rondas);
  } catch (error) {
    console.error('Error al obtener rondas:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener rondas.' });
  }
};

/**
 * @route GET /api/rondas/:id
 * @desc Obtiene una ronda por su ID.
 * @access Private (Admin, Supervisor)
 */
exports.getRondaById = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const ronda = await Ronda.findById(id);
    if (!ronda) {
      return res.status(404).json({ message: 'Ronda no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(ronda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: La ronda no pertenece a un sitio de su empresa.' });
      }
    }

    res.json(ronda);
  } catch (error) {
    console.error('Error al obtener ronda por ID:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener ronda.' });
  }
};

/**
 * @route PUT /api/rondas/:id
 * @desc Actualiza una ronda existente.
 * @access Private (Admin, Supervisor)
 */
exports.actualizarRonda = async (req, res) => {
  const { id } = req.params;
  const { sitio_id, nombre, descripcion } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingRonda = await Ronda.findById(id);
    if (!existingRonda) {
      return res.status(404).json({ message: 'Ronda no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingRonda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para modificar esta ronda.' });
      }
      // Si se intenta cambiar el sitio_id, validar que el nuevo sitio también sea de su empresa
      if (sitio_id && sitio_id !== existingRonda.sitio_id) {
        const newSitio = await Sitio.findById(sitio_id);
        if (!newSitio || newSitio.empresa_id !== empresa_id) {
          return res.status(403).json({ message: 'Acceso denegado: El nuevo sitio no pertenece a su empresa.' });
        }
      }
    }

    const updatedRonda = await Ronda.update(
      id,
      sitio_id || existingRonda.sitio_id,
      nombre || existingRonda.nombre,
      descripcion || existingRonda.descripcion
    );

    res.json(updatedRonda);
  } catch (error) {
    console.error('Error al actualizar ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar ronda.' });
  }
};

/**
 * @route DELETE /api/rondas/:id
 * @desc Elimina una ronda.
 * @access Private (Admin, Supervisor)
 */
exports.eliminarRonda = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingRonda = await Ronda.findById(id);
    if (!existingRonda) {
      return res.status(404).json({ message: 'Ronda no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingRonda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para eliminar esta ronda.' });
      }
    }

    const deleted = await Ronda.delete(id);
    if (deleted) {
      res.status(204).send(); // No Content
    } else {
      res.status(404).json({ message: 'Ronda no encontrada.' });
    }
  } catch (error) {
    console.error('Error al eliminar ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al eliminar ronda.' });
  }
};

/**
 * @route GET /api/rondas/:ronda_id/checkpoints
 * @desc Obtiene todos los checkpoints de una ronda específica.
 * @access Private (Admin, Supervisor, Guardia)
 */
exports.getCheckpointsByRonda = async (req, res) => {
  const { ronda_id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const ronda = await Ronda.findById(ronda_id);
    if (!ronda) {
      return res.status(404).json({ message: 'Ronda no encontrada.' });
    }

    // Validar acceso para Supervisor
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(ronda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: La ronda no pertenece a un sitio de su empresa.' });
      }
    }
    // Validar acceso para Guardia (podría necesitar un turno activo en el sitio de la ronda)
    if (user_role_name === 'GUARDIA') {
      const guardia = await Guardia.findByUserId(user_id);
      if (!guardia) {
        return res.status(403).json({ message: 'Guardia no encontrado.' });
      }
      if (guardia.sitio_id !== ronda.sitio_id) {
        return res.status(403).json({ message: 'Acceso denegado: La ronda no pertenece a su sitio asignado.' });
      }
    }


    const checkpoints = await Checkpoint.findAll(ronda_id);
    res.json(checkpoints);
  } catch (error) {
    console.error('Error al obtener checkpoints por ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener checkpoints por ronda.' });
  }
};

/**
 * @route POST /api/rondas/:ronda_id/checkpoints
 * @desc Crea un nuevo checkpoint.
 * @access Private (Admin, Supervisor)
 */
exports.crearCheckpoint = async (req, res) => {
  const { ronda_id } = req.params;
  const { nombre, qr_nfc, lat, lng, orden } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const ronda = await Ronda.findById(ronda_id);
    if (!ronda) {
      return res.status(404).json({ message: 'Ronda no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(ronda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para agregar checkpoints a esta ronda.' });
      }
    }

    const newCheckpoint = await Checkpoint.create(ronda_id, nombre, qr_nfc, lat, lng, orden);
    res.status(201).json(newCheckpoint);
  } catch (error) {
    console.error('Error al crear checkpoint:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear checkpoint.' });
  }
};

/**
 * @route PUT /api/rondas/checkpoints/:id
 * @desc Actualiza un checkpoint existente.
 * @access Private (Admin, Supervisor)
 */
exports.actualizarCheckpoint = async (req, res) => {
  const { id } = req.params;
  const { ronda_id, nombre, qr_nfc, lat, lng, orden } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingCheckpoint = await Checkpoint.findById(id);
    if (!existingCheckpoint) {
      return res.status(404).json({ message: 'Checkpoint no encontrado.' });
    }

    const ronda = await Ronda.findById(existingCheckpoint.ronda_id);
    if (!ronda) { // Esto no debería pasar si la FK está bien, pero para seguridad
      return res.status(500).json({ message: 'Ronda asociada al checkpoint no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(ronda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para modificar este checkpoint.' });
      }
      // Si se intenta cambiar la ronda_id, validar el nuevo sitio
      if (ronda_id && ronda_id !== existingCheckpoint.ronda_id) {
        const newRonda = await Ronda.findById(ronda_id);
        if (!newRonda) {
          return res.status(404).json({ message: 'Nueva ronda especificada no encontrada.' });
        }
        const newSitio = await Sitio.findById(newRonda.sitio_id);
        if (!newSitio || newSitio.empresa_id !== empresa_id) {
          return res.status(403).json({ message: 'Acceso denegado: La nueva ronda no pertenece a un sitio de su empresa.' });
        }
      }
    }

    const updatedCheckpoint = await Checkpoint.update(
      id,
      ronda_id || existingCheckpoint.ronda_id,
      nombre || existingCheckpoint.nombre,
      qr_nfc || existingCheckpoint.qr_nfc,
      lat || existingCheckpoint.lat,
      lng || existingCheckpoint.lng,
      orden || existingCheckpoint.orden
    );

    res.json(updatedCheckpoint);
  } catch (error) {
    console.error('Error al actualizar checkpoint:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar checkpoint.' });
  }
};

/**
 * @route DELETE /api/rondas/checkpoints/:id
 * @desc Elimina un checkpoint.
 * @access Private (Admin, Supervisor)
 */
exports.eliminarCheckpoint = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingCheckpoint = await Checkpoint.findById(id);
    if (!existingCheckpoint) {
      return res.status(404).json({ message: 'Checkpoint no encontrado.' });
    }

    const ronda = await Ronda.findById(existingCheckpoint.ronda_id);
    if (!ronda) {
      return res.status(500).json({ message: 'Ronda asociada al checkpoint no encontrada.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(ronda.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para eliminar este checkpoint.' });
      }
    }

    const deleted = await Checkpoint.delete(id);
    if (deleted) {
      res.status(204).send(); // No Content
    } else {
      res.status(404).json({ message: 'Checkpoint no encontrado.' });
    }
  } catch (error) {
    console.error('Error al eliminar checkpoint:', error);
    res.status(500).json({ message: 'Error interno del servidor al eliminar checkpoint.' });
  }
};
