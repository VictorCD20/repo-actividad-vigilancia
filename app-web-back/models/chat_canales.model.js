const db = require('../config/db');

class ChatCanal {
  /**
   * Crea un nuevo canal de chat.
   * @param {number} sitio_id - ID del sitio al que pertenece el canal.
   * @param {string} nombre - Nombre del canal de chat.
   * @returns {Promise<Object>} El objeto del canal de chat creado.
   */
  static async create(sitio_id, nombre) {
    const { rows } = await db.query(
      'INSERT INTO chat_canales (sitio_id, nombre, created_at) VALUES ($1, $2, NOW()) RETURNING id, sitio_id, nombre, created_at',
      [sitio_id, nombre]
    );
    return rows[0];
  }

  /**
   * Encuentra un canal de chat por su ID.
   * @param {number} id - ID del canal de chat.
   * @returns {Promise<Object|null>} El objeto del canal o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      'SELECT cc.*, s.nombre as sitio_nombre FROM chat_canales cc JOIN sitios s ON cc.sitio_id = s.id WHERE cc.id = $1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los canales de chat, opcionalmente filtrados por sitio_id.
   * @param {number|null} sitio_id - ID del sitio para filtrar, o null para todos.
   * @returns {Promise<Array<Object>>} Un array de objetos de canales de chat.
   */
  static async findAll(sitio_id = null) {
    let query = 'SELECT cc.*, s.nombre as sitio_nombre FROM chat_canales cc JOIN sitios s ON cc.sitio_id = s.id';
    const params = [];
    if (sitio_id) {
      query += ' WHERE cc.sitio_id = $1';
      params.push(sitio_id);
    }
    query += ' ORDER BY cc.nombre';
    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un canal de chat.
   * @param {number} id - ID del canal a actualizar.
   * @param {string} nombre - Nuevo nombre del canal.
   * @returns {Promise<Object|null>} El objeto del canal actualizado o null si no se encuentra.
   */
  static async update(id, nombre) {
    const { rows } = await db.query(
      'UPDATE chat_canales SET nombre = $1 WHERE id = $2 RETURNING id, sitio_id, nombre, created_at',
      [nombre, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un canal de chat por su ID.
   * @param {number} id - ID del canal de chat a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM chat_canales WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = ChatCanal;
