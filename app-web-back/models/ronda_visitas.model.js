const db = require('../config/db');

class RondaVisita {
  /**
   * Registra una visita a un checkpoint durante una sesión de ronda.
   * @param {number} sesion_id - ID de la sesión de ronda.
   * @param {number} checkpoint_id - ID del checkpoint visitado.
   * @param {Date} timestamp - Marca de tiempo de la visita.
   * @param {number} lat - Latitud del guardia al momento de la visita.
   * @param {number} lng - Longitud del guardia al momento de la visita.
   * @param {boolean} valido - Indica si la visita fue validada (ej. por cercanía al checkpoint).
   * @returns {Promise<Object>} El objeto de la visita de ronda creada.
   */
  static async create(sesion_id, checkpoint_id, timestamp, lat, lng, valido) {
    const { rows } = await db.query(
      'INSERT INTO ronda_visitas (sesion_id, checkpoint_id, timestamp, lat, lng, valido) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, sesion_id, checkpoint_id, timestamp, lat, lng, valido',
      [sesion_id, checkpoint_id, timestamp, lat, lng, valido]
    );
    return rows[0];
  }

  /**
   * Encuentra una visita de ronda por su ID.
   * @param {number} id - ID de la visita de ronda.
   * @returns {Promise<Object|null>} El objeto de la visita o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT rv.*, rs.ronda_id, c.nombre as checkpoint_nombre, c.qr_nfc
       FROM ronda_visitas rv
       JOIN ronda_sesiones rs ON rv.sesion_id = rs.id
       JOIN checkpoints c ON rv.checkpoint_id = c.id
       WHERE rv.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todas las visitas de ronda, opcionalmente filtradas.
   * @param {object} filters - Filtros opcionales (sesion_id, checkpoint_id).
   * @returns {Promise<Array<Object>>} Un array de objetos de visitas de ronda.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT rv.*, rs.ronda_id, c.nombre as checkpoint_nombre, c.qr_nfc, u.full_name as guardia_nombre
      FROM ronda_visitas rv
      JOIN ronda_sesiones rs ON rv.sesion_id = rs.id
      JOIN checkpoints c ON rv.checkpoint_id = c.id
      JOIN guardias g ON rs.guardia_id = g.id
      JOIN users u ON g.user_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.sesion_id) {
      conditions.push(`rv.sesion_id = $${params.length + 1}`);
      params.push(filters.sesion_id);
    }
    if (filters.checkpoint_id) {
      conditions.push(`rv.checkpoint_id = $${params.length + 1}`);
      params.push(filters.checkpoint_id);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY rv.timestamp DESC';

    const { rows } = await db.query(query, params);
    return rows;
  }
}

module.exports = RondaVisita;
