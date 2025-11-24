const db = require('../config/db');

class Inventario {
  /**
   * Crea un nuevo elemento de inventario.
   * @param {number} sitio_id - ID del sitio al que pertenece el elemento de inventario.
   * @param {string} nombre - Nombre del elemento de inventario.
   * @param {string} tipo - Tipo de elemento (ej. 'radio', 'arma', 'vehiculo').
   * @param {string} serie - Número de serie del elemento.
   * @param {string} estado - Estado actual del elemento (ej. 'disponible', 'asignado', 'en reparación').
   * @returns {Promise<Object>} El objeto del inventario creado.
   */
  static async create(sitio_id, nombre, tipo, serie, estado) {
    const { rows } = await db.query(
      'INSERT INTO inventario (sitio_id, nombre, tipo, serie, estado, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, sitio_id, nombre, tipo, serie, estado, created_at',
      [sitio_id, nombre, tipo, serie, estado]
    );
    return rows[0];
  }

  /**
   * Encuentra un elemento de inventario por su ID.
   * @param {number} id - ID del elemento de inventario.
   * @returns {Promise<Object|null>} El objeto del inventario o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      `SELECT i.*, s.nombre as sitio_nombre
       FROM inventario i
       JOIN sitios s ON i.sitio_id = s.id
       WHERE i.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los elementos de inventario, opcionalmente filtrados por sitio_id o estado.
   * @param {object} filters - Objeto con filtros opcionales (sitio_id, estado).
   * @returns {Promise<Array<Object>>} Un array de objetos de inventario.
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT i.*, s.nombre as sitio_nombre
      FROM inventario i
      JOIN sitios s ON i.sitio_id = s.id
    `;
    const params = [];
    const conditions = [];

    if (filters.sitio_id) {
      conditions.push(`i.sitio_id = $${params.length + 1}`);
      params.push(filters.sitio_id);
    }
    if (filters.estado) {
      conditions.push(`i.estado = $${params.length + 1}`);
      params.push(filters.estado);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY i.nombre';

    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un elemento de inventario.
   * @param {number} id - ID del elemento de inventario a actualizar.
   * @param {number} sitio_id - Nuevo ID del sitio.
   * @param {string} nombre - Nuevo nombre.
   * @param {string} tipo - Nuevo tipo.
   * @param {string} serie - Nuevo número de serie.
   * @param {string} estado - Nuevo estado.
   * @returns {Promise<Object|null>} El objeto del inventario actualizado o null si no se encuentra.
   */
  static async update(id, sitio_id, nombre, tipo, serie, estado) {
    const { rows } = await db.query(
      'UPDATE inventario SET sitio_id = $1, nombre = $2, tipo = $3, serie = $4, estado = $5 WHERE id = $6 RETURNING id, sitio_id, nombre, tipo, serie, estado, created_at',
      [sitio_id, nombre, tipo, serie, estado, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un elemento de inventario por su ID.
   * @param {number} id - ID del elemento de inventario a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM inventario WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Inventario;
