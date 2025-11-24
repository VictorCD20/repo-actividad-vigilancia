const db = require('../config/db');

class Sitio {
  /**
   * Crea un nuevo sitio en la base de datos.
   * @param {number} empresa_id - ID de la empresa a la que pertenece el sitio.
   * @param {string} nombre - Nombre del sitio.
   * @param {string} direccion - Dirección del sitio.
   * @param {number} lat - Latitud del sitio.
   * @param {number} lng - Longitud del sitio.
   * @returns {Promise<Object>} El objeto del sitio creado.
   */
  static async create(empresa_id, nombre, direccion, lat, lng) {
    const { rows } = await db.query(
      'INSERT INTO sitios (empresa_id, nombre, direccion, lat, lng, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, empresa_id, nombre, direccion, lat, lng, created_at',
      [empresa_id, nombre, direccion, lat, lng]
    );
    return rows[0];
  }

  /**
   * Encuentra un sitio por su ID.
   * @param {number} id - ID del sitio.
   * @returns {Promise<Object|null>} El objeto del sitio o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query('SELECT * FROM sitios WHERE id = $1', [id]);
    return rows[0] || null;
  }

  /**
   * Obtiene todos los sitios, opcionalmente filtrados por empresa_id.
   * @param {number|null} empresa_id - ID de la empresa para filtrar, o null para todos.
   * @returns {Promise<Array<Object>>} Un array de objetos de sitios.
   */
  static async findAll(empresa_id = null) {
    let query = 'SELECT s.*, e.nombre as empresa_nombre FROM sitios s JOIN empresas e ON s.empresa_id = e.id';
    const params = [];
    if (empresa_id) {
      query += ' WHERE s.empresa_id = $1';
      params.push(empresa_id);
    }
    query += ' ORDER BY s.nombre';
    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un sitio.
   * @param {number} id - ID del sitio a actualizar.
   * @param {number} empresa_id - Nuevo ID de la empresa.
   * @param {string} nombre - Nuevo nombre del sitio.
   * @param {string} direccion - Nueva dirección del sitio.
   * @param {number} lat - Nueva latitud del sitio.
   * @param {number} lng - Nueva longitud del sitio.
   * @returns {Promise<Object|null>} El objeto del sitio actualizado o null si no se encuentra.
   */
  static async update(id, empresa_id, nombre, direccion, lat, lng) {
    const { rows } = await db.query(
      'UPDATE sitios SET empresa_id = $1, nombre = $2, direccion = $3, lat = $4, lng = $5 WHERE id = $6 RETURNING id, empresa_id, nombre, direccion, lat, lng, created_at',
      [empresa_id, nombre, direccion, lat, lng, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un sitio por su ID.
   * @param {number} id - ID del sitio a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM sitios WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Sitio;
