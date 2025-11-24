const Turno = require('../models/turnos.model');
const Guardia = require('../models/guardias.model');
const Supervisor = require('../models/supervisores.model');

/**
 * @route GET /api/turnos
 * @desc Obtiene todos los turnos, con filtros opcionales por guardia_id, sitio_id, estado.
 * @access Private (Admin, Supervisor)
 */
exports.getTurnos = async (req, res) => {
  const { guardia_id, sitio_id, estado } = req.query;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;
  const filters = {};

  try {
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      // Obtener los guardias asociados a este supervisor
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);

      if (guardia_id && !supervisedGuardiaIds.includes(parseInt(guardia_id))) {
        return res.status(403).json({ message: 'Acceso denegado: Guardia no está bajo su supervisión.' });
      }
      filters.guardia_id = guardia_id ? parseInt(guardia_id) : supervisedGuardiaIds; // Esto buscaría por múltiples guardias, el modelo tendría que soportarlo. Por ahora, solo filtrará si se especifica uno y es válido.
      // Mejor: Si no se especifica guardia_id, obtener todos los turnos de sus guardias.
      // Si se especifica guardia_id, que sea uno de sus guardias.
      if (!guardia_id) {
         // Si no se especifica guardia_id, obtenemos todos los turnos de los guardias del supervisor
         // Esto requiere una modificación en Turno.findAll para aceptar un array de guardia_ids
         // Por simplicidad ahora, haremos múltiples llamadas si es necesario o ajustaremos la query.
         // Para este escenario, simplemente devolveremos los turnos donde guardia_id esté en supervisedGuardiaIds
         const allSupervisedGuardiasTurns = await Promise.all(
          supervisedGuardiaIds.map(gId => Turno.findAll({ guardia_id: gId, sitio_id, estado }))
         );
         const flattenedTurns = allSupervisedGuardiasTurns.flat();
         return res.json(flattenedTurns);

      } else if (supervisedGuardiaIds.includes(parseInt(guardia_id))) {
          filters.guardia_id = parseInt(guardia_id);
      } else {
          return res.status(403).json({ message: 'Acceso denegado: Guardia no está bajo su supervisión.' });
      }

    } else if (guardia_id) {
      filters.guardia_id = parseInt(guardia_id);
    }

    if (sitio_id) {
      filters.sitio_id = parseInt(sitio_id);
    }
    if (estado) {
      filters.estado = estado;
    }

    const turnos = await Turno.findAll(filters);
    res.json(turnos);
  } catch (error) {
    console.error('Error al obtener turnos:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener turnos.' });
  }
};


/**
 * @route PUT /api/turnos/:id
 * @desc Actualiza un turno existente.
 * @access Private (Admin, Supervisor)
 */
exports.actualizarTurno = async (req, res) => {
  const { id } = req.params;
  const { guardia_id, sitio_id, inicio, fin, estado } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingTurno = await Turno.findById(id);
    if (!existingTurno) {
      return res.status(404).json({ message: 'Turno no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      // Verificar que el turno pertenece a un guardia de este supervisor
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);
      if (!supervisedGuardiaIds.includes(existingTurno.guardia_id)) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para modificar este turno.' });
      }
    }

    const updatedTurno = await Turno.update(
      id,
      guardia_id || existingTurno.guardia_id,
      sitio_id || existingTurno.sitio_id,
      inicio || existingTurno.inicio,
      fin || existingTurno.fin,
      estado || existingTurno.estado
    );

    res.json(updatedTurno);
  } catch (error) {
    console.error('Error al actualizar turno:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar turno.' });
  }
};

/**
 * @route DELETE /api/turnos/:id
 * @desc Elimina un turno.
 * @access Private (Admin, Supervisor)
 */
exports.eliminarTurno = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingTurno = await Turno.findById(id);
    if (!existingTurno) {
      return res.status(404).json({ message: 'Turno no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      // Verificar que el turno pertenece a un guardia de este supervisor
      const supervisedGuardias = await Guardia.findAll({ supervisor_id: supervisor.id });
      const supervisedGuardiaIds = supervisedGuardias.map(g => g.id);
      if (!supervisedGuardiaIds.includes(existingTurno.guardia_id)) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para eliminar este turno.' });
      }
    }

    const deleted = await Turno.delete(id);
    if (deleted) {
      res.status(204).send(); // No Content
    } else {
      res.status(404).json({ message: 'Turno no encontrado.' });
    }
  } catch (error) {
    console.error('Error al eliminar turno:', error);
    res.status(500).json({ message: 'Error interno del servidor al eliminar turno.' });
  }
};
