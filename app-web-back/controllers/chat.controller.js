const ChatCanal = require('../models/chat_canales.model');
const ChatMensaje = require('../models/chat_mensajes.model');
const Supervisor = require('../models/supervisores.model');
const Guardia = require('../models/guardias.model');
const Sitio = require('../models/sitios.model');

/**
 * Helper para verificar si un usuario (supervisor o guardia) tiene acceso a un canal de chat.
 * Un supervisor tiene acceso si el canal pertenece a un sitio de su empresa.
 * Un guardia tiene acceso si el canal pertenece a su sitio asignado.
 */
const checkChatChannelAccess = async (user_id, user_role_name, canal_id) => {
  const canal = await ChatCanal.findById(canal_id);
  if (!canal) {
    throw new Error('Canal de chat no encontrado.');
  }
  const sitioCanal = await Sitio.findById(canal.sitio_id);

  if (user_role_name === 'SUPERVISOR') {
    const supervisor = await Supervisor.findByUserId(user_id);
    if (!supervisor) throw new Error('Supervisor no encontrado.');
    return sitioCanal.empresa_id === supervisor.empresa_id;
  } else if (user_role_name === 'GUARDIA') {
    const guardia = await Guardia.findByUserId(user_id);
    if (!guardia) throw new Error('Guardia no encontrado.');
    return sitioCanal.id === guardia.sitio_id;
  }
  return false; // Admin no gestiona canales directamente aquí, acceso total.
};


/**
 * @route GET /api/chat/canales
 * @desc Obtiene los canales de chat relevantes para el usuario autenticado.
 * @access Private (Admin, Supervisor, Guardia)
 */
exports.getCanales = async (req, res) => {
  const user_id = req.user.user.id;
  const user_role_name = req.user.user.role_name;

  try {
    let canales;
    if (user_role_name === 'ADMIN') {
      canales = await ChatCanal.findAll();
    } else if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const sitios = await Sitio.findAll(supervisor.empresa_id);
      const sitioIds = sitios.map(s => s.id);
      const canalesPromises = sitioIds.map(sitio_id => ChatCanal.findAll(sitio_id));
      const canalesArrays = await Promise.all(canalesPromises);
      canales = canalesArrays.flat();
    } else if (user_role_name === 'GUARDIA') {
      const guardia = await Guardia.findByUserId(user_id);
      if (!guardia) {
        return res.status(403).json({ message: 'Guardia no encontrado.' });
      }
      canales = await ChatCanal.findAll(guardia.sitio_id);
    } else {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }
    res.json(canales);
  } catch (error) {
    console.error('Error al obtener canales de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener canales de chat.' });
  }
};

/**
 * @route POST /api/chat/canales
 * @desc Crea un nuevo canal de chat.
 * @access Private (Admin, Supervisor)
 */
exports.crearCanal = async (req, res) => {
  const { sitio_id, nombre } = req.body;
  const user_id = req.user.user.id;
  const user_role_name = req.user.user.role_name;

  try {
    if (user_role_name === 'SUPERVISOR') {
      const supervisor = await Supervisor.findByUserId(user_id);
      if (!supervisor) {
        return res.status(403).json({ message: 'Supervisor no encontrado.' });
      }
      const sitio = await Sitio.findById(sitio_id);
      if (!sitio || sitio.empresa_id !== supervisor.empresa_id) {
        return res.status(403).json({ message: 'Acceso denegado: El sitio no pertenece a su empresa.' });
      }
    }

    const newCanal = await ChatCanal.create(sitio_id, nombre);
    res.status(201).json(newCanal);
  } catch (error) {
    console.error('Error al crear canal de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear canal de chat.' });
  }
};

/**
 * @route GET /api/chat/canales/:canal_id/mensajes
 * @desc Obtiene los mensajes de un canal específico.
 * @access Private (Admin, Supervisor, Guardia)
 */
exports.getMensajesByCanal = async (req, res) => {
  const { canal_id } = req.params;
  const { limit = 50, offset = 0 } = req.query;
  const user_id = req.user.user.id;
  const user_role_name = req.user.user.role_name;

  try {
    if (user_role_name !== 'ADMIN') { // Admin tiene acceso total
      const hasAccess = await checkChatChannelAccess(user_id, user_role_name, canal_id);
      if (!hasAccess) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para ver este canal.' });
      }
    }

    const mensajes = await ChatMensaje.findByCanalId(canal_id, parseInt(limit), parseInt(offset));
    res.json(mensajes);
  } catch (error) {
    console.error('Error al obtener mensajes de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener mensajes de chat.' });
  }
};

/**
 * @route POST /api/chat/canales/:canal_id/mensajes
 * @desc Envía un mensaje en un canal de chat.
 * @access Private (Admin, Supervisor, Guardia)
 */
exports.enviarMensaje = async (req, res) => {
  const { canal_id } = req.params;
  const { contenido, media_url = null } = req.body;
  const user_id = req.user.user.id;
  const user_role_name = req.user.user.role_name;

  try {
    if (user_role_name !== 'ADMIN') { // Admin tiene acceso total
      const hasAccess = await checkChatChannelAccess(user_id, user_role_name, canal_id);
      if (!hasAccess) {
        return res.status(403).json({ message: 'Acceso denegado: No tiene permisos para enviar mensajes a este canal.' });
      }
    }

    const newMensaje = await ChatMensaje.create(canal_id, user_id, contenido, media_url);
    res.status(201).json(newMensaje);
  } catch (error) {
    console.error('Error al enviar mensaje de chat:', error);
    res.status(500).json({ message: 'Error interno del servidor al enviar mensaje de chat.' });
  }
};
