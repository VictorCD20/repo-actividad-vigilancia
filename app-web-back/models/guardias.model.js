const db = require('../config/db');

class Guardia {
  /**
   * Crea un nuevo guardia en la base de datos.
   * @param {number} user_id - ID del usuario asociado al guardia.
   * @param {number} supervisor_id - ID del supervisor a cargo del guardia.
   * @param {number} sitio_id - ID del sitio donde el guardia está asignado.
   * @param {string} estado - Estado actual del guardia (ej. 'activo', 'inactivo', 'descanso').
   * @returns {Promise<Object>} El objeto del guardia creado.
   */
  static async create(user_id, supervisor_id, sitio_id, estado) {
    const { rows } = await db.query(
      'INSERT INTO guardias (user_id, supervisor_id, sitio_id, estado, created_at) VALUES ($1, $2, $3, $4, NOW()) RETURNING id, user_id, supervisor_id, sitio_id, estado, created_at',
      [user_id, supervisor_id, sitio_id, estado]
    );
    return rows[0];
  }

  /**
   * Encuentra un guardia por su ID.
   * @param {number} id - ID del guardia.
   * @returns {Promise<Object|null>} El objeto del guardia o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT g.*, u.full_name, u.email, s.nombre as sitio_nombre, sup.full_name as supervisor_name
       FROM guardias g
       JOIN users u ON g.user_id = u.id
       LEFT JOIN sitios s ON g.sitio_id = s.id
       LEFT JOIN supervisores su ON g.supervisor_id = su.id
       LEFT JOIN users sup ON su.user_id = sup.id
       WHERE g.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Encuentra un guardia por su user_id.
   * @param {number} user_id - ID del usuario.
   * @returns {Promise<Object|null>} El objeto del guardia o null si no se encuentra.
   */
  static async findByUserId(user_id) {
    const { rows } = await db.query(
      `SELECT g.*, u.full_name, u.email, s.nombre as sitio_nombre, sup.full_name as supervisor_name
       FROM guardias g
       JOIN users u ON g.user_id = u.id
       LEFT JOIN sitios s ON g.sitio_id = s.id
       LEFT JOIN supervisores su ON g.supervisor_id = su.id
       LEFT JOIN users sup ON su.user_id = sup.id
       WHERE g.user_id = $1`,
      [user_id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los guardias, opcionalmente filtrados por supervisor_id o sitio_id.
   * @param {object} filters - Objeto con filtros opcionales (supervisor_id, sitio_id).
   * @returns {Promise<Array<Object>>} Un array de objetos de guardias.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT g.id, g.user_id, g.supervisor_id, g.sitio_id, g.estado, g.created_at,
             u.full_name, u.email, s.nombre as sitio_nombre, sup.full_name as supervisor_name
      FROM guardias g
      JOIN users u ON g.user_id = u.id
      LEFT JOIN sitios s ON g.sitio_id = s.id
      LEFT JOIN supervisores su ON g.supervisor_id = su.id
      LEFT JOIN users sup ON su.user_id = sup.id
    `;
    const params = [];
    const conditions = [];

    if (filters.supervisor_id) {
      conditions.push(`g.supervisor_id = $${params.length + 1}`);
      params.push(filters.supervisor_id);
    }
    if (filters.sitio_id) {
      conditions.push(`g.sitio_id = $${params.length + 1}`);
      params.push(filters.sitio_id);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY u.full_name';

    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un guardia.
   * @param {number} id - ID del guardia a actualizar.
   * @param {number} supervisor_id - Nuevo ID del supervisor.
   * @param {number} sitio_id - Nuevo ID del sitio.
   * @param {string} estado - Nuevo estado del guardia.
   * @returns {Promise<Object|null>} El objeto del guardia actualizado o null si no se encuentra.
   */
  static async update(id, supervisor_id, sitio_id, estado) {
    const { rows } = await db.query(
      'UPDATE guardias SET supervisor_id = $1, sitio_id = $2, estado = $3 WHERE id = $4 RETURNING id, user_id, supervisor_id, sitio_id, estado, created_at',
      [supervisor_id, sitio_id, estado, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un guardia por su ID.
   * @param {number} id - ID del guardia a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM guardias WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Guardia;
