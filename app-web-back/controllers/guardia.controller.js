const Guardia = require('../models/guardias.model');
const Turno = require('../models/turnos.model');
const Incidente = require('../models/incidentes.model');
const Evidencia = require('../models/evidencia.model');
const GpsTracking = require('../models/gps_tracking.model');
const RondaSesion = require('../models/ronda_sesiones.model');
const Checkpoint = require('../models/checkpoints.model');
const RondaVisita = require('../models/ronda_visitas.model');
const InventarioAsignacion = require('../models/inventario_asignacion.model');
const ChatMensaje = require('../models/chat_mensajes.model');

/**
 * @route GET /api/guardia/turno
 * @desc Obtiene el turno actual o próximo asignado al guardia.
 * @access Private (Guardia)
 */
exports.getTurnoAsignado = async (req, res) => {
  const user_id = req.user.user.id;
  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const turno = await Turno.getCurrentOrNextTurno(guardia.id);
    if (!turno) {
      return res.status(404).json({ message: 'No hay turno asignado o próximo.' });
    }
    res.json(turno);
  } catch (error) {
    console.error('Error al obtener turno asignado:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener turno asignado.' });
  }
};

/**
 * @route POST /api/guardia/incidente
 * @desc Registra un nuevo incidente.
 * @access Private (Guardia)
 */
exports.registrarIncidente = async (req, res) => {
  const user_id = req.user.user.id;
  const { sitio_id, tipo, prioridad, descripcion, es_ia = false, estado = 'reportado', evidencias = [] } = req.body; // evidencias es un array de {url, tipo}

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const newIncidente = await Incidente.create(guardia.id, sitio_id, tipo, prioridad, descripcion, es_ia, estado);

    if (evidencias && evidencias.length > 0) {
      const evidenciasCreadas = await Promise.all(
        evidencias.map(e => Evidencia.create(newIncidente.id, e.url, e.tipo))
      );
      newIncidente.evidencias = evidenciasCreadas;
    }

    res.status(201).json(newIncidente);
  } catch (error) {
    console.error('Error al registrar incidente:', error);
    res.status(500).json({ message: 'Error interno del servidor al registrar incidente.' });
  }
};

/**
 * @route POST /api/guardia/panico
 * @desc Activa el botón de pánico (registra un incidente de tipo 'pánico').
 * @access Private (Guardia)
 */
exports.activarPanico = async (req, res) => {
  const user_id = req.user.user.id;
  const { sitio_id, lat, lng } = req.body; // Para ubicar el pánico

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    // Registrar incidente de pánico
    const newIncidente = await Incidente.create(
      guardia.id,
      sitio_id,
      'pánico',
      'critica',
      `Botón de pánico activado por ${req.user.user.full_name} en lat: ${lat}, lng: ${lng}`,
      false,
      'reportado'
    );

    // Opcional: Registrar la posición GPS actual
    await GpsTracking.create(guardia.id, lat, lng, 0, 0); // Batería y velocidad 0 por defecto

    res.status(201).json({ message: 'Alerta de pánico activada.', incidente: newIncidente });
  } catch (error) {
    console.error('Error al activar pánico:', error);
    res.status(500).json({ message: 'Error interno del servidor al activar pánico.' });
  }
};

/**
 * @route POST /api/guardia/gps
 * @desc Envía la posición GPS actual del guardia.
 * @access Private (Guardia)
 */
exports.enviarGps = async (req, res) => {
  const user_id = req.user.user.id;
  const { lat, lng, bateria, velocidad } = req.body;

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const newGps = await GpsTracking.create(guardia.id, lat, lng, bateria, velocidad);
    res.status(201).json(newGps);
  } catch (error) {
    console.error('Error al enviar GPS:', error);
    res.status(500).json({ message: 'Error interno del servidor al enviar GPS.' });
  }
};

/**
 * @route POST /api/guardia/ronda/iniciar
 * @desc Inicia una nueva sesión de ronda.
 * @access Private (Guardia)
 */
exports.iniciarRonda = async (req, res) => {
  const user_id = req.user.user.id;
  const { ronda_id } = req.body;

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    // Verificar si ya tiene una ronda activa
    const activeSession = await RondaSesion.findActiveByGuardiaId(guardia.id);
    if (activeSession) {
      return res.status(400).json({ message: 'Ya tienes una sesión de ronda activa. Finalízala antes de iniciar otra.' });
    }

    const newSession = await RondaSesion.create(ronda_id, guardia.id);
    res.status(201).json(newSession);
  } catch (error) {
    console.error('Error al iniciar ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al iniciar ronda.' });
  }
};

/**
 * @route POST /api/guardia/ronda/checkpoint
 * @desc Registra el paso por un checkpoint durante una sesión de ronda.
 * @access Private (Guardia)
 */
exports.registrarCheckpointRonda = async (req, res) => {
  const user_id = req.user.user.id;
  const { sesion_id, qr_nfc, lat, lng } = req.body;

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const session = await RondaSesion.findById(sesion_id);
    if (!session || session.guardia_id !== guardia.id || session.estado !== 'en curso') {
      return res.status(403).json({ message: 'Sesión de ronda inválida o no activa para este guardia.' });
    }

    const checkpoint = await Checkpoint.findByQrNfc(qr_nfc);
    if (!checkpoint) {
      return res.status(404).json({ message: 'Checkpoint no encontrado.' });
    }

    // TODO: Implementar lógica de validación de cercanía (lat/lng) si es necesaria
    const valido = true; // Por ahora, asumimos que siempre es válido si se escanea el QR/NFC

    const newVisita = await RondaVisita.create(sesion_id, checkpoint.id, new Date(), lat, lng, valido);
    res.status(201).json(newVisita);
  } catch (error) {
    console.error('Error al registrar checkpoint de ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al registrar checkpoint de ronda.' });
  }
};

/**
 * @route POST /api/guardia/ronda/finalizar
 * @desc Finaliza una sesión de ronda activa.
 * @access Private (Guardia)
 */
exports.finalizarRonda = async (req, res) => {
  const user_id = req.user.user.id;
  const { sesion_id } = req.body;

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const session = await RondaSesion.findById(sesion_id);
    if (!session || session.guardia_id !== guardia.id || session.estado !== 'en curso') {
      return res.status(403).json({ message: 'Sesión de ronda inválida o no activa para este guardia.' });
    }

    const finishedSession = await RondaSesion.end(sesion_id);
    res.json(finishedSession);
  } catch (error) {
    console.error('Error al finalizar ronda:', error);
    res.status(500).json({ message: 'Error interno del servidor al finalizar ronda.' });
  }
};

/**
 * @route GET /api/guardia/inventario
 * @desc Obtiene el inventario asignado al guardia.
 * @access Private (Guardia)
 */
exports.getInventarioAsignado = async (req, res) => {
  const user_id = req.user.user.id;
  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }

    const asignaciones = await InventarioAsignacion.findAll({ guardia_id: guardia.id, activo: true });
    res.json(asignaciones);
  } catch (error) {
    console.error('Error al obtener inventario asignado:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener inventario asignado.' });
  }
};

/**
 * @route POST /api/guardia/chat
 * @desc Envía un mensaje en un canal de chat.
 * @access Private (Guardia)
 */
exports.enviarMensajeChat = async (req, res) => {
  const user_id = req.user.user.id;
  const { canal_id, contenido, media_url = null } = req.body;

  try {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) {
      return res.status(404).json({ message: 'Guardia no encontrado.' });
    }
    // TODO: Validar que el guardia tiene acceso a este canal (ej. a través de su sitio_id)

    const newMensaje = await ChatMensaje.create(canal_id, user_id, contenido, media_url);
    res.status(201).json(newMensaje);
  } catch (error) {
    console.error('Error al enviar mensaje de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al enviar mensaje de chat.' });
  }
};
