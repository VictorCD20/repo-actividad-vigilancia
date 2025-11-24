const db = require('../config/db');

class Ronda {
  /**
   * Crea una nueva ronda en la base de datos.
   * @param {number} sitio_id - ID del sitio al que pertenece la ronda.
   * @param {string} nombre - Nombre de la ronda.
   * @param {string} descripcion - Descripción de la ronda.
   * @returns {Promise<Object>} El objeto de la ronda creada.
   */
  static async create(sitio_id, nombre, descripcion) {
    const { rows } = await db.query(
      'INSERT INTO rondas (sitio_id, nombre, descripcion, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, sitio_id, nombre, descripcion, created_at',
      [sitio_id, nombre, descripcion]
    );
    return rows[0];
  }

  /**
   * Encuentra una ronda por su ID.
   * @param {number} id - ID de la ronda.
   * @returns {Promise<Object|null>} El objeto de la ronda o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      'SELECT r.*, s.nombre as sitio_nombre FROM rondas r JOIN sitios s ON r.sitio_id = s.id WHERE r.id = $1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todas las rondas, opcionalmente filtradas por sitio_id.
   * @param {number|null} sitio_id - ID del sitio para filtrar, o null para todas.
   * @returns {Promise<Array<Object>>} Un array de objetos de rondas.
   */
  static async findAll(sitio_id = null) {
    let query = 'SELECT r.*, s.nombre as sitio_nombre FROM rondas r JOIN sitios s ON r.sitio_id = s.id';
    const params = [];
    if (sitio_id) {
      query += ' WHERE r.sitio_id = $1';
      params.push(sitio_id);
    }
    query += ' ORDER BY r.nombre';
    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de una ronda.
   * @param {number} id - ID de la ronda a actualizar.
   * @param {number} sitio_id - Nuevo ID del sitio.
   * @param {string} nombre - Nuevo nombre de la ronda.
   * @param {string} descripcion - Nueva descripción de la ronda.
   * @returns {Promise<Object|null>} El objeto de la ronda actualizada o null si no se encuentra.
   */
  static async update(id, sitio_id, nombre, descripcion) {
    const { rows } = await db.query(
      'UPDATE rondas SET sitio_id = $1, nombre = $2, descripcion = $3 WHERE id = $4 RETURNING id, sitio_id, nombre, descripcion, created_at',
      [sitio_id, nombre, descripcion, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina una ronda por su ID.
   * @param {number} id - ID de la ronda a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM rondas WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Ronda;
