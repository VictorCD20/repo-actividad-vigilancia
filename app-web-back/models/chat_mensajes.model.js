const db = require('../config/db');

class ChatMensaje {
  /**
   * Envía un nuevo mensaje en un canal de chat.
   * @param {number} canal_id - ID del canal al que pertenece el mensaje.
   * @param {number} user_id - ID del usuario que envía el mensaje.
   * @param {string} contenido - Contenido del mensaje (texto).
   * @param {string|null} media_url - URL de contenido multimedia adjunto (opcional).
   * @returns {Promise<Object>} El objeto del mensaje de chat creado.
   */
  static async create(canal_id, user_id, contenido, media_url = null) {
    const { rows } = await db.query(
      'INSERT INTO chat_mensajes (canal_id, user_id, contenido, media_url, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING id, canal_id, user_id, contenido, media_url, created_at',
      [canal_id, user_id, contenido, media_url]
    );
    return rows[0];
  }

  /**
   * Encuentra un mensaje de chat por su ID.
   * @param {number} id - ID del mensaje de chat.
   * @returns {Promise<Object|null>} El objeto del mensaje o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT cm.*, u.full_name as user_name
       FROM chat_mensajes cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene los mensajes de un canal específico.
   * @param {number} canal_id - ID del canal.
   * @param {number} limit - Límite de mensajes a devolver.
   * @param {number} offset - Offset para paginación.
   * @returns {Promise<Array<Object>>} Un array de objetos de mensajes de chat.
   */
  static async findByCanalId(canal_id, limit = 50, offset = 0) {
    const { rows } = await db.query(
      `SELECT cm.*, u.full_name as user_name
       FROM chat_mensajes cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.canal_id = $1
       ORDER BY cm.created_at DESC
       LIMIT $2 OFFSET $3`,
      [canal_id, limit, offset]
    );
    return rows;
  }

  /**
   * Elimina un mensaje de chat por su ID.
   * @param {number} id - ID del mensaje de chat a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM chat_mensajes WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = ChatMensaje;
