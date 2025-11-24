const db = require('../config/db');

class InventarioAsignacion {
  /**
   * Asigna un equipo a un guardia.
   * @param {number} equipo_id - ID del equipo a asignar.
   * @param {number} guardia_id - ID del guardia al que se asigna el equipo.
   * @param {Date} asignado - Fecha y hora de asignación.
   * @param {Date|null} devuelto - Fecha y hora de devolución (opcional).
   * @param {boolean} recibido - Indica si el equipo fue recibido por el guardia.
   * @returns {Promise<Object>} El objeto de la asignación creada.
   */
  static async create(equipo_id, guardia_id, asignado, devuelto = null, recibido = false) {
    const { rows } = await db.query(
      'INSERT INTO inventario_asignacion (equipo_id, guardia_id, asignado, devuelto, recibido) VALUES ($1, $2, $3, $4, $5) RETURNING id, equipo_id, guardia_id, asignado, devuelto, recibido',
      [equipo_id, guardia_id, asignado, devuelto, recibido]
    );
    return rows[0];
  }

  /**
   * Encuentra una asignación de inventario por su ID.
   * @param {number} id - ID de la asignación.
   * @returns {Promise<Object|null>} El objeto de la asignación o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT ia.*, i.nombre as equipo_nombre, i.tipo as equipo_tipo, i.serie as equipo_serie,
              u.full_name as guardia_nombre
       FROM inventario_asignacion ia
       JOIN inventario i ON ia.equipo_id = i.id
       JOIN guardias g ON ia.guardia_id = g.id
       JOIN users u ON g.user_id = u.id
       WHERE ia.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todas las asignaciones de inventario, opcionalmente filtradas por guardia_id o equipo_id.
   * @param {object} filters - Objeto con filtros opcionales (guardia_id, equipo_id, activo).
   * @returns {Promise<Array<Object>>} Un array de objetos de asignaciones.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT ia.*, i.nombre as equipo_nombre, i.tipo as equipo_tipo, i.serie as equipo_serie,
             u.full_name as guardia_nombre
      FROM inventario_asignacion ia
      JOIN inventario i ON ia.equipo_id = i.id
      JOIN guardias g ON ia.guardia_id = g.id
      JOIN users u ON g.user_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.guardia_id) {
      conditions.push(`ia.guardia_id = $${params.length + 1}`);
      params.push(filters.guardia_id);
    }
    if (filters.equipo_id) {
      conditions.push(`ia.equipo_id = $${params.length + 1}`);
      params.push(filters.equipo_id);
    }
    if (typeof filters.activo === 'boolean') {
      if (filters.activo) {
        conditions.push(`ia.devuelto IS NULL`);
      } else {
        conditions.push(`ia.devuelto IS NOT NULL`);
      }
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY ia.asignado DESC';

    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Marca un equipo como devuelto y recibido.
   * @param {number} id - ID de la asignación.
   * @returns {Promise<Object|null>} La asignación actualizada o null si no se encuentra.
   */
  static async markAsReturned(id) {
    const { rows } = await db.query(
      'UPDATE inventario_asignacion SET devuelto = NOW(), recibido = TRUE WHERE id = $1 RETURNING id, equipo_id, guardia_id, asignado, devuelto, recibido',
      [id]
    );
    return rows[0] || null;
  }
}

module.exports = InventarioAsignacion;
