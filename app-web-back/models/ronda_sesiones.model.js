const db = require('../config/db');

class RondaSesion {
  /**
   * Inicia una nueva sesión de ronda.
   * @param {number} ronda_id - ID de la ronda.
   * @param {number} guardia_id - ID del guardia que inicia la sesión.
   * @returns {Promise<Object>} El objeto de la sesión de ronda creada.
   */
  static async create(ronda_id, guardia_id) {
    const { rows } = await db.query(
      'INSERT INTO ronda_sesiones (ronda_id, guardia_id, inicio, estado) VALUES ($1, $2, NOW(), $3) RETURNING id, ronda_id, guardia_id, inicio, estado',
      [ronda_id, guardia_id, 'en curso']
    );
    return rows[0];
  }

  /**
   * Encuentra una sesión de ronda por su ID.
   * @param {number} id - ID de la sesión de ronda.
   * @returns {Promise<Object|null>} El objeto de la sesión de ronda o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT rs.*, r.nombre as ronda_nombre, u.full_name as guardia_nombre
       FROM ronda_sesiones rs
       JOIN rondas r ON rs.ronda_id = r.id
       JOIN guardias g ON rs.guardia_id = g.id
       JOIN users u ON g.user_id = u.id
       WHERE rs.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene la sesión de ronda activa para un guardia.
   * @param {number} guardia_id - ID del guardia.
   * @returns {Promise<Object|null>} La sesión de ronda activa o null.
   */
  static async findActiveByGuardiaId(guardia_id) {
    const { rows } = await db.query(
      `SELECT rs.*, r.nombre as ronda_nombre
       FROM ronda_sesiones rs
       JOIN rondas r ON rs.ronda_id = r.id
       WHERE rs.guardia_id = $1 AND rs.estado = 'en curso'`,
      [guardia_id]
    );
    return rows[0] || null;
  }

  /**
   * Finaliza una sesión de ronda.
   * @param {number} id - ID de la sesión de ronda a finalizar.
   * @returns {Promise<Object|null>} El objeto de la sesión de ronda actualizada o null si no se encuentra.
   */
  static async end(id) {
    const { rows } = await db.query(
      'UPDATE ronda_sesiones SET fin = NOW(), estado = $1 WHERE id = $2 RETURNING id, ronda_id, guardia_id, inicio, fin, estado',
      ['finalizado', id]
    );
    return rows[0] || null;
  }

  /**
   * Actualiza el estado de una sesión de ronda.
   * @param {number} id - ID de la sesión de ronda.
   * @param {string} estado - Nuevo estado de la sesión de ronda.
   * @returns {Promise<Object|null>} El objeto de la sesión de ronda actualizada o null si no se encuentra.
   */
  static async updateStatus(id, estado) {
    const { rows } = await db.query(
      'UPDATE ronda_sesiones SET estado = $1 WHERE id = $2 RETURNING id, ronda_id, guardia_id, inicio, fin, estado',
      [estado, id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todas las sesiones de ronda, opcionalmente filtradas.
   * @param {object} filters - Filtros opcionales (ronda_id, guardia_id, estado).
   * @returns {Promise<Array<Object>>} Un array de objetos de sesiones de ronda.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT rs.*, r.nombre as ronda_nombre, u.full_name as guardia_nombre
      FROM ronda_sesiones rs
      JOIN rondas r ON rs.ronda_id = r.id
      JOIN guardias g ON rs.guardia_id = g.id
      JOIN users u ON g.user_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.ronda_id) {
      conditions.push(`rs.ronda_id = $${params.length + 1}`);
      params.push(filters.ronda_id);
    }
    if (filters.guardia_id) {
      conditions.push(`rs.guardia_id = $${params.length + 1}`);
      params.push(filters.guardia_id);
    }
    if (filters.estado) {
      conditions.push(`rs.estado = $${params.length + 1}`);
      params.push(filters.estado);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY rs.inicio DESC';

    const { rows } = await db.query(query, params);
    return rows;
  }
}

module.exports = RondaSesion;
