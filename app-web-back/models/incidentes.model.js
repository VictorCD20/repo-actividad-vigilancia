const db = require('../config/db');

class Incidente {
  /**
   * Crea un nuevo incidente en la base de datos.
   * @param {number} guardia_id - ID del guardia que reporta el incidente.
   * @param {number} sitio_id - ID del sitio donde ocurre el incidente.
   * @param {string} tipo - Tipo de incidente (ej. 'robo', 'agresión', 'salud').
   * @param {string} prioridad - Prioridad del incidente (ej. 'baja', 'media', 'alta', 'critica').
   * @param {string} descripcion - Descripción detallada del incidente.
   * @param {boolean} es_ia - Indica si el incidente fue detectado por IA.
   * @param {string} estado - Estado actual del incidente (ej. 'reportado', 'en progreso', 'resuelto').
   * @returns {Promise<Object>} El objeto del incidente creado.
   */
  static async create(guardia_id, sitio_id, tipo, prioridad, descripcion, es_ia, estado) {
    const { rows } = await db.query(
      'INSERT INTO incidentes (guardia_id, sitio_id, tipo, prioridad, descripcion, es_ia, estado, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING id, guardia_id, sitio_id, tipo, prioridad, descripcion, es_ia, estado, created_at',
      [guardia_id, sitio_id, tipo, prioridad, descripcion, es_ia, estado]
    );
    return rows[0];
  }

  /**
   * Encuentra un incidente por su ID.
   * @param {number} id - ID del incidente.
   * @returns {Promise<Object|null>} El objeto del incidente o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT i.*, u.full_name as guardia_nombre, s.nombre as sitio_nombre
       FROM incidentes i
       JOIN guardias g ON i.guardia_id = g.id
       JOIN users u ON g.user_id = u.id
       JOIN sitios s ON i.sitio_id = s.id
       WHERE i.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los incidentes, opcionalmente filtrados.
   * @param {object} filters - Filtros opcionales (guardia_id, sitio_id, tipo, prioridad, estado, es_ia).
   * @returns {Promise<Array<Object>>} Un array de objetos de incidentes.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT i.*, u.full_name as guardia_nombre, s.nombre as sitio_nombre
      FROM incidentes i
      JOIN guardias g ON i.guardia_id = g.id
      JOIN users u ON g.user_id = u.id
      JOIN sitios s ON i.sitio_id = s.id
    `;
    const params = [];
    const conditions = [];

    if (filters.guardia_id) {
      conditions.push(`i.guardia_id = $${params.length + 1}`);
      params.push(filters.guardia_id);
    }
    if (filters.sitio_id) {
      conditions.push(`i.sitio_id = $${params.length + 1}`);
      params.push(filters.sitio_id);
    }
    if (filters.tipo) {
      conditions.push(`i.tipo = $${params.length + 1}`);
      params.push(filters.tipo);
    }
    if (filters.prioridad) {
      conditions.push(`i.prioridad = $${params.length + 1}`);
      params.push(filters.prioridad);
    }
    if (filters.estado) {
      conditions.push(`i.estado = $${params.length + 1}`);
      params.push(filters.estado);
    }
    if (typeof filters.es_ia === 'boolean') {
      conditions.push(`i.es_ia = $${params.length + 1}`);
      params.push(filters.es_ia);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY i.created_at DESC';

    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un incidente.
   * @param {number} id - ID del incidente a actualizar.
   * @param {string} tipo - Nuevo tipo de incidente.
   * @param {string} prioridad - Nueva prioridad.
   * @param {string} descripcion - Nueva descripción.
   * @param {boolean} es_ia - Nuevo estado de IA.
   * @param {string} estado - Nuevo estado del incidente.
   * @returns {Promise<Object|null>} El objeto del incidente actualizado o null si no se encuentra.
   */
  static async update(id, tipo, prioridad, descripcion, es_ia, estado) {
    const { rows } = await db.query(
      'UPDATE incidentes SET tipo = $1, prioridad = $2, descripcion = $3, es_ia = $4, estado = $5 WHERE id = $6 RETURNING id, guardia_id, sitio_id, tipo, prioridad, descripcion, es_ia, estado, created_at',
      [tipo, prioridad, descripcion, es_ia, estado, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un incidente por su ID.
   * @param {number} id - ID del incidente a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM incidentes WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Incidente;
