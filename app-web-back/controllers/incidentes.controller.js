const Incidente = require('../models/incidentes.model');
const Evidencia = require('../models/evidencia.model');
const Guardia = require('../models/guardias.model');
const Supervisor = require('../models/supervisores.model');
const Sitio = require('../models/sitios.model');

/**
 * @route GET /api/incidentes
 * @desc Obtiene todos los incidentes, con filtros opcionales.
 * @access Private (Admin, Supervisor)
 */
exports.getIncidentes = async (req, res) => {
  const { guardia_id, sitio_id, tipo, prioridad, estado, es_ia } = req.query;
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
        filters.sitio_id_in = sitioIdsEmpresa; // Esto requeriría que el modelo soporte un filtro IN
      }
    } else if (sitio_id) {
      filters.sitio_id = parseInt(sitio_id);
    }

    if (guardia_id) filters.guardia_id = parseInt(guardia_id);
    if (tipo) filters.tipo = tipo;
    if (prioridad) filters.prioridad = prioridad;
    if (estado) filters.estado = estado;
    if (es_ia !== undefined) filters.es_ia = es_ia === 'true';

    // Para el caso de supervisor sin sitio_id específico, iteramos o ajustamos la consulta del modelo
    let incidentes;
    if (user_role_name === 'SUPERVISOR' && !filters.sitio_id) {
      const incidentesPromises = filters.sitio_id_in.map(id => Incidente.findAll({ ...filters, sitio_id: id }));
      const incidentesArrays = await Promise.all(incidentesPromises);
      incidentes = incidentesArrays.flat();
    } else {
      incidentes = await Incidente.findAll(filters);
    }

    res.json(incidentes);
  } catch (error) {
    console.error('Error al obtener incidentes:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener incidentes.' });
  }
};

/**
 * @route GET /api/incidentes/:id
 * @desc Obtiene un incidente específico por ID.
 * @access Private (Admin, Supervisor)
 */
exports.getIncidenteById = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const incidente = await Incidente.findById(id);
    if (!incidente) {
      return res.status(404).json({ message: 'Incidente no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(incidente.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: El incidente no pertenece a un sitio de su empresa.' });
      }
    }

    // Opcional: Cargar evidencias asociadas al incidente
    incidente.evidencias = await Evidencia.findByIncidenteId(id);

    res.json(incidente);
  } catch (error) {
    console.error('Error al obtener incidente por ID:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener incidente.' });
  }
};

/**
 * @route PUT /api/incidentes/:id
 * @desc Actualiza el estado o detalles de un incidente.
 * @access Private (Admin, Supervisor)
 */
exports.actualizarIncidente = async (req, res) => {
  const { id } = req.params;
  const { tipo, prioridad, descripcion, es_ia, estado } = req.body;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingIncidente = await Incidente.findById(id);
    if (!existingIncidente) {
      return res.status(404).json({ message: 'Incidente no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingIncidente.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para modificar este incidente.' });
      }
    }

    const updatedIncidente = await Incidente.update(
      id,
      tipo || existingIncidente.tipo,
      prioridad || existingIncidente.prioridad,
      descripcion || existingIncidente.descripcion,
      es_ia !== undefined ? es_ia : existingIncidente.es_ia,
      estado || existingIncidente.estado
    );

    res.json(updatedIncidente);
  } catch (error) {
    console.error('Error al actualizar incidente:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar incidente.' });
  }
};

/**
 * @route DELETE /api/incidentes/:id
 * @desc Elimina un incidente y sus evidencias asociadas.
 * @access Private (Admin, Supervisor)
 */
exports.eliminarIncidente = async (req, res) => {
  const { id } = req.params;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const existingIncidente = await Incidente.findById(id);
    if (!existingIncidente) {
      return res.status(404).json({ message: 'Incidente no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const empresa_id = supervisor.empresa_id;
      const sitio = await Sitio.findById(existingIncidente.sitio_id);
      if (!sitio || sitio.empresa_id !== empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para eliminar este incidente.' });
      }
    }

    // Primero eliminar evidencias asociadas
    const evidencias = await Evidencia.findByIncidenteId(id);
    await Promise.all(evidencias.map(e => Evidencia.delete(e.id)));

    const deleted = await Incidente.delete(id);
    if (deleted) {
      res.status(204).send(); // No Content
    } else {
      res.status(404).json({ message: 'Incidente no encontrado.' });
    }
  } catch (error) {
    console.error('Error al eliminar incidente:', error);
    res.status(500).json({ message: 'Error interno del servidor al eliminar incidente.' });
  }
};
