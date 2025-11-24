const GpsTracking = require('../models/gps_tracking.model');
const Guardia = require('../models/guardias.model');
const Supervisor = require('../models/supervisores.model');

/**
 * @route GET /api/tracking/gps/:guardia_id
 * @desc Obtiene la última posición GPS de un guardia o un historial.
 * @access Private (Admin, Supervisor)
 */
exports.getGpsTracking = async (req, res) => {
  const { guardia_id } = req.params;
  const { limit, start_time, end_time } = req.query;
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    const guardia = await Guardia.findById(guardia_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      // Verificar que el guardia esté bajo la supervisión de este supervisor
      if (guardia.supervisor_id !== supervisor.id) {
        return res.status(403).json({ message: 'Acceso denegado: El guardia no está bajo su supervisión.' });
      }
    }

    let trackingData;
    if (start_time && end_time) {
      trackingData = await GpsTracking.findByGuardiaIdAndRange(guardia_id, new Date(start_time), new Date(end_time));
    } else {
      trackingData = await GpsTracking.findLatestByGuardiaId(guardia_id, limit ? parseInt(limit) : 1);
      if (limit === '1' && trackingData.length > 0) trackingData = trackingData[0]; // Si piden solo 1, devolver directamente el objeto
    }

    if (!trackingData || trackingData.length === 0) {
      return res.status(404).json({ message: 'No se encontraron datos de GPS para este guardia.' });
    }
    res.json(trackingData);
  } catch (error) {
    console.error('Error al obtener tracking GPS:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener tracking GPS.' });
  }
};

/**
 * @route GET /api/tracking/gps/guardias
 * @desc Obtiene la última posición GPS para todos los guardias relevantes (Admin: todos, Supervisor: los suyos).
 * @access Private (Admin, Supervisor)
 */
exports.getAllGuardiasLatestGps = async (req, res) => {
  const user_role_name = req.user.user.role_name;
  const user_id = req.user.user.id;

  try {
    let guardiasToTrack;
    if (user_role_name === 'ADMIN') {
      guardiasToTrack = await Guardia.findAll(); // Obtener todos los guardias
    } else if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      guardiasToTrack = await Guardia.findAll({ supervisor_id: supervisor.id }); // Obtener guardias del supervisor
    } else {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }

    const latestGpsData = await Promise.all(
      guardiasToTrack.map(async (guardia) => {
        const latestPosition = await GpsTracking.findLatestByGuardiaId(guardia.id, 1);
        return {
          guardia_id: guardia.id,
          full_name: guardia.full_name,
          email: guardia.email,
          latest_gps: latestPosition[0] || null,
        };
      })
    );

    res.json(latestGpsData);
  } catch (error) {
    console.error('Error al obtener últimas posiciones GPS de guardias:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener posiciones GPS.' });
  }
};
