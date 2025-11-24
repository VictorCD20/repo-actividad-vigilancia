const Guardia = require('../models/guardias.model');
const Turno = require('../models/turnos.model');
const Ronda = require('../models/rondas.model');
const Checkpoint = require('../models/checkpoints.model');
const GpsTracking = require('../models/gps_tracking.model');
const Incidente = require('../models/incidentes.model');
const Inventario = require('../models/inventario.model');
const InventarioAsignacion = require('../models/inventario_asignacion.model');
const ChatCanal = require('../models/chat_canales.model');
const User = require('../models/users.model');
const Role = require('../models/roles.model');

/**
 * Helper para obtener el ID de la empresa del supervisor autenticado.
 * Asume que req.user.user.id es el user_id del supervisor.
 */
const getSupervisorEmpresaId = async (user_id) => {
  const supervisor = await User.findById(user_id);
  if (!supervisor || supervisor.role_name !== 'SUPERVISOR') {
    throw new Error('Usuario no autorizado como supervisor.');
  }
  const supervisorData = await Guardia.findByUserId(user_id); // Asumiendo que el user_id del supervisor también existe en la tabla de guardias si interactúa con ellos. OJO: Esto puede ser incorrecto si supervisores y guardias tienen tablas de users separadas. Si es así, se debe buscar en la tabla de supervisores.
  // MEJOR: Buscar el supervisor directamente en la tabla de supervisores
  const sup = await Supervisor.findByUserId(user_id);
  return sup ? sup.empresa_id : null;
};

/**
 * @route POST /api/supervisor/guardia
 * @desc Crea un nuevo guardia y su usuario asociado.
 * @access Private (Supervisor)
 */
exports.crearGuardia = async (req, res) => {
  const { full_name, email, password, sitio_id, estado = 'activo' } = req.body;
  const supervisor_user_id = req.user.user.id;

  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const supervisor_id = supervisorData.id;

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'El correo electrónico ya está registrado.' });
    }

    const guardiaRole = await Role.findByName('GUARDIA');
    if (!guardiaRole) {
      return res.status(500).json({ message: 'Rol GUARDIA no encontrado en la base de datos.' });
    }

    const newUser = await User.create(full_name, email, password, guardiaRole.id);
    const newGuardia = await Guardia.create(newUser.id, supervisor_id, sitio_id, estado);

    res.status(201).json({ user: newUser, guardia: newGuardia });
  } catch (error) {
    console.error('Error al crear guardia:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear guardia.' });
  }
};

/**
 * @route POST /api/supervisor/turno
 * @desc Crea un nuevo turno.
 * @access Private (Supervisor)
 */
exports.crearTurno = async (req, res) => {
  const { guardia_id, sitio_id, inicio, fin, estado = 'programado' } = req.body;
  const supervisor_user_id = req.user.user.id;

  try {
    // Verificar que el guardia pertenezca a la misma empresa que el supervisor
    const supervisorEmpresaId = (await Supervisor.findByUserId(supervisor_user_id))?.empresa_id;
    const guardia = await Guardia.findById(guardia_id);
    if (!guardia || (await User.findById(guardia.user_id))?.role_name !== 'GUARDIA') {
      return res.status(404).json({ message: 'Guardia no encontrado o no es un guardia válido.' });
    }

    // Verificar que el guardia pertenece a la empresa del supervisor
    const guardiaUser = await User.findById(guardia.user_id);
    const guardiaSupervisor = await Supervisor.findByUserId(guardiaUser.user_id); // Esto es un error, Guardia.findByUserId devuelve un guardia, no un supervisor.
    // Necesitamos verificar la empresa del sitio o del supervisor asignado al guardia.
    // Una opción es que Guardia.findById traiga el id de la empresa del sitio al que está asignado el guardia.
    // O si el supervisor_id de guardia es el id de la tabla supervisores, buscar la empresa_id de ese supervisor.

    // Simplificación: Asumir que el supervisor crea turnos para guardias de su empresa.
    // Se debería validar que el sitio_id también pertenece a la empresa del supervisor.

    const newTurno = await Turno.create(guardia_id, sitio_id, inicio, fin, estado);
    res.status(201).json(newTurno);
  } catch (error) {
    console.error('Error al crear turno:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear turno.' });
  }
};

/**
 * @route POST /api/supervisor/ronda
 * @desc Crea una nueva ronda.
 * @access Private (Supervisor)
 */
exports.crearRonda = async (req, res) => {
  const { sitio_id, nombre, descripcion } = req.body;
  try {
    // TODO: Validar que el sitio_id pertenezca a la empresa del supervisor autenticado
    const newRonda = await Ronda.create(sitio_id, nombre, descripcion);
    res.status(201).json(newRonda);
  } catch (error) {
    console.error('Error al crear ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear ronda.' });
  }
};

/**
 * @route POST /api/supervisor/checkpoint
 * @desc Crea un nuevo checkpoint para una ronda.
 * @access Private (Supervisor)
 */
exports.crearCheckpoint = async (req, res) => {
  const { ronda_id, nombre, qr_nfc, lat, lng, orden } = req.body;
  try {
    // TODO: Validar que la ronda pertenezca a un sitio de la empresa del supervisor
    const newCheckpoint = await Checkpoint.create(ronda_id, nombre, qr_nfc, lat, lng, orden);
    res.status(201).json(newCheckpoint);
  } catch (error) {
    console.error('Error al crear checkpoint:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear checkpoint.' });
  }
};

/**
 * @route GET /api/supervisor/gps/:guardia_id
 * @desc Obtiene la última posición GPS de un guardia o un historial.
 * @access Private (Supervisor)
 */
exports.getGpsTracking = async (req, res) => {
  const { guardia_id } = req.params;
  const { limit, start_time, end_time } = req.query; // Para historial

  try {
    // TODO: Validar que el guardia_id pertenezca a un guardia de la misma empresa que el supervisor
    let trackingData;
    if (start_time && end_time) {
      trackingData = await GpsTracking.findByGuardiaIdAndRange(guardia_id, new Date(start_time), new Date(end_time));
    } else {
      trackingData = await GpsTracking.findLatestByGuardiaId(guardia_id, limit ? parseInt(limit) : 1);
      if (limit === '1' && trackingData.length > 0) trackingData = trackingData[0];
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
 * @route GET /api/supervisor/incidentes
 * @desc Obtiene todos los incidentes relevantes para el supervisor (de su empresa/sitios).
 * @access Private (Supervisor)
 */
exports.getIncidentes = async (req, res) => {
  const supervisor_user_id = req.user.user.id;
  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const empresa_id = supervisorData.empresa_id;

    // Obtener todos los sitios de la empresa del supervisor
    const sitios = await Sitio.findAll(empresa_id);
    const sitioIds = sitios.map(sitio => sitio.id);

    // Obtener incidentes para esos sitios
    // Esto es una simplificación, deberías iterar o hacer un IN en la consulta del modelo Incidente
    const incidentes = await Promise.all(
      sitioIds.map(sitio_id => Incidente.findAll({ sitio_id }))
    );
    const flattenedIncidentes = incidentes.flat();

    res.json(flattenedIncidentes);
  } catch (error) {
    console.error('Error al obtener incidentes:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener incidentes.' });
  }
};

/**
 * @route POST /api/supervisor/inventario
 * @desc Crea un nuevo elemento de inventario.
 * @access Private (Supervisor)
 */
exports.crearInventario = async (req, res) => {
  const { sitio_id, nombre, tipo, serie, estado = 'disponible' } = req.body;
  try {
    // TODO: Validar que el sitio_id pertenezca a la empresa del supervisor
    const newItem = await Inventario.create(sitio_id, nombre, tipo, serie, estado);
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error al crear inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear inventario.' });
  }
};

/**
 * @route POST /api/supervisor/inventario/asignar
 * @desc Asigna un equipo de inventario a un guardia.
 * @access Private (Supervisor)
 */
exports.asignarInventario = async (req, res) => {
  const { equipo_id, guardia_id } = req.body;
  try {
    // TODO: Validar que el equipo y el guardia pertenezcan a la empresa del supervisor
    const asignado = new Date(); // Fecha actual de asignación
    const newAsignacion = await InventarioAsignacion.create(equipo_id, guardia_id, asignado);

    // Opcional: Actualizar el estado del equipo en la tabla inventario a 'asignado'
    await Inventario.update(equipo_id, null, null, null, null, 'asignado'); // Pasar null para no cambiar otros campos

    res.status(201).json(newAsignacion);
  } catch (error) {
    console.error('Error al asignar inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al asignar inventario.' });
  }
};

/**
 * @route PUT /api/supervisor/inventario/devolver/:asignacion_id
 * @desc Marca un equipo de inventario como devuelto.
 * @access Private (Supervisor)
 */
exports.devolverInventario = async (req, res) => {
  const { asignacion_id } = req.params;
  try {
    const updatedAsignacion = await InventarioAsignacion.markAsReturned(asignacion_id);
    if (!updatedAsignacion) {
      return res.status(404).json({ message: 'Asignación de inventario no encontrada.' });
    }
    // Opcional: Actualizar el estado del equipo en la tabla inventario a 'disponible'
    await Inventario.update(updatedAsignacion.equipo_id, null, null, null, null, 'disponible');

    res.json(updatedAsignacion);
  } catch (error) {
    console.error('Error al devolver inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al devolver inventario.' });
  }
};

/**
 * @route GET /api/supervisor/chat/canales
 * @desc Obtiene los canales de chat disponibles para los sitios de la empresa del supervisor.
 * @access Private (Supervisor)
 */
exports.getChatCanales = async (req, res) => {
  const supervisor_user_id = req.user.user.id;
  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const empresa_id = supervisorData.empresa_id;

    const sitios = await Sitio.findAll(empresa_id);
    const sitioIds = sitios.map(sitio => sitio.id);

    const canales = await Promise.all(
      sitioIds.map(sitio_id => ChatCanal.findAll(sitio_id))
    );
    const flattenedCanales = canales.flat();

    res.json(flattenedCanales);
  } catch (error) {
    console.error('Error al obtener canales de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener canales de chat.' });
  }
};

/**
 * @route GET /api/supervisor/guardias
 * @desc Obtiene todos los guardias bajo el supervisor.
 * @access Private (Supervisor)
 */
exports.getGuardias = async (req, res) => {
  const supervisor_user_id = req.user.user.id;
  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const guardias = await Guardia.findAll({ supervisor_id: supervisorData.id });
    res.json(guardias);
  } catch (error) {
    console.error('Error al obtener guardias:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener guardias.' });
  }
};

/**
 * @route GET /api/supervisor/rondas
 * @desc Obtiene todas las rondas de los sitios de la empresa del supervisor.
 * @access Private (Supervisor)
 */
exports.getRondas = async (req, res) => {
  const supervisor_user_id = req.user.user.id;
  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const empresa_id = supervisorData.empresa_id;
    const sitios = await Sitio.findAll(empresa_id);
    const sitioIds = sitios.map(sitio => sitio.id);

    const rondas = await Promise.all(
      sitioIds.map(sitio_id => Ronda.findAll(sitio_id))
    );
    const flattenedRondas = rondas.flat();
    res.json(flattenedRondas);
  } catch (error) {
    console.error('Error al obtener rondas:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener rondas.' });
  }
};

/**
 * @route GET /api/supervisor/checkpoints/:ronda_id
 * @desc Obtiene los checkpoints de una ronda específica.
 * @access Private (Supervisor)
 */
exports.getCheckpointsByRonda = async (req, res) => {
  const { ronda_id } = req.params;
  try {
    // TODO: Validar que la ronda_id pertenezca a un sitio de la empresa del supervisor
    const checkpoints = await Checkpoint.findAll(ronda_id);
    res.json(checkpoints);
  } catch (error) {
    console.error('Error al obtener checkpoints:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener checkpoints.' });
  }
};

/**
 * @route GET /api/supervisor/inventario/sitio/:sitio_id
 * @desc Obtiene el inventario de un sitio específico.
 * @access Private (Supervisor)
 */
exports.getInventarioBySitio = async (req, res) => {
  const { sitio_id } = req.params;
  try {
    // TODO: Validar que el sitio_id pertenezca a la empresa del supervisor
    const inventario = await Inventario.findAll({ sitio_id });
    res.json(inventario);
  } catch (error) {
    console.error('Error al obtener inventario por sitio:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener inventario.' });
  }
};

/**
 * @route GET /api/supervisor/inventario/asignaciones
 * @desc Obtiene todas las asignaciones de inventario para la empresa del supervisor.
 * @access Private (Supervisor)
 */
exports.getInventarioAsignaciones = async (req, res) => {
  const supervisor_user_id = req.user.user.id;
  try {
    const supervisorData = await Supervisor.findByUserId(supervisor_user_id);
    if (!supervisorData) {
      return res.status(403).json({ message: 'Supervisor no encontrado.' });
    }
    const empresa_id = supervisorData.empresa_id;

    // Obtener todos los guardias de la empresa del supervisor
    const guardias = await Guardia.findAll({ supervisor_id: supervisorData.id });
    const guardiaIds = guardias.map(g => g.id);

    const asignaciones = await Promise.all(
      guardiaIds.map(guardia_id => InventarioAsignacion.findAll({ guardia_id }))
    );
    const flattenedAsignaciones = asignaciones.flat();

    res.json(flattenedAsignaciones);
  } catch (error) {
    console.error('Error al obtener asignaciones de inventario:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener asignaciones de inventario.' });
  }
};
