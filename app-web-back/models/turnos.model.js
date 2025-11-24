const db = require('../config/db');

class Turno {
  /**
   * Crea un nuevo turno en la base de datos.
   * @param {number} guardia_id - ID del guardia asignado al turno.
   * @param {number} sitio_id - ID del sitio donde se realizará el turno.
   * @param {Date} inicio - Fecha y hora de inicio del turno.
   * @param {Date} fin - Fecha y hora de fin del turno.
   * @param {string} estado - Estado del turno (ej. 'programado', 'en curso', 'finalizado').
   * @returns {Promise<Object>} El objeto del turno creado.
   */
  static async create(guardia_id, sitio_id, inicio, fin, estado) {
    const { rows } = await db.query(
      'INSERT INTO turnos (guardia_id, sitio_id, inicio, fin, estado, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, guardia_id, sitio_id, inicio, fin, estado, created_at',
      [guardia_id, sitio_id, inicio, fin, estado]
    );
    return rows[0];
  }

  /**
   * Encuentra un turno por su ID.
   * @param {number} id - ID del turno.
   * @returns {Promise<Object|null>} El objeto del turno o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT t.*, u.full_name as guardia_nombre, s.nombre as sitio_nombre
       FROM turnos t
       JOIN guardias g ON t.guardia_id = g.id
       JOIN users u ON g.user_id = u.id
       JOIN sitios s ON t.sitio_id = s.id
       WHERE t.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los turnos, opcionalmente filtrados por guardia_id, sitio_id o estado.
   * @param {object} filters - Objeto con filtros opcionales (guardia_id, sitio_id, estado).
   * @returns {Promise<Array<Object>>} Un array de objetos de turnos.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT t.id, t.guardia_id, t.sitio_id, t.inicio, t.fin, t.estado, t.created_at,
             u.full_name as guardia_nombre, s.nombre as sitio_nombre
      FROM turnos t
      JOIN guardias g ON t.guardia_id = g.id
      JOIN users u ON g.user_id = u.id
      JOIN sitios s ON t.sitio_id = s.id
    `;
    const params = [];
    const conditions = [];

    if (filters.guardia_id) {
      conditions.push(`t.guardia_id = $${params.length + 1}`);
      params.push(filters.guardia_id);
    }
    if (filters.sitio_id) {
      conditions.push(`t.sitio_id = $${params.length + 1}`);
      params.push(filters.sitio_id);
    }
    if (filters.estado) {
      conditions.push(`t.estado = $${params.length + 1}`);
      params.push(filters.estado);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY t.inicio DESC';

    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un turno.
   * @param {number} id - ID del turno a actualizar.
   * @param {number} guardia_id - Nuevo ID del guardia.
   * @param {number} sitio_id - Nuevo ID del sitio.
   * @param {Date} inicio - Nueva fecha y hora de inicio.
   * @param {Date} fin - Nueva fecha y hora de fin.
   * @param {string} estado - Nuevo estado del turno.
   * @returns {Promise<Object|null>} El objeto del turno actualizado o null si no se encuentra.
   */
  static async update(id, guardia_id, sitio_id, inicio, fin, estado) {
    const { rows } = await db.query(
      'UPDATE turnos SET guardia_id = $1, sitio_id = $2, inicio = $3, fin = $4, estado = $5 WHERE id = $6 RETURNING id, guardia_id, sitio_id, inicio, fin, estado, created_at',
      [guardia_id, sitio_id, inicio, fin, estado, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un turno por su ID.
   * @param {number} id - ID del turno a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM turnos WHERE id = $1', [id]);
    return rowCount > 0;
  }

  /**
   * Obtiene el turno actual o próximo de un guardia.
   * @param {number} guardia_id - ID del guardia.
   * @returns {Promise<Object|null>} El turno actual/próximo o null.
   */
  static async getCurrentOrNextTurno(guardia_id) {
    const { rows } = await db.query(
      `SELECT t.*, u.full_name as guardia_nombre, s.nombre as sitio_nombre, s.direccion as sitio_direccion
       FROM turnos t
       JOIN guardias g ON t.guardia_id = g.id
       JOIN users u ON g.user_id = u.id
       JOIN sitios s ON t.sitio_id = s.id
       WHERE t.guardia_id = $1 AND t.fin >= NOW()
       ORDER BY t.inicio ASC
       LIMIT 1`,
      [guardia_id]
    );
    return rows[0] || null;
  }
}

module.exports = Turno;
