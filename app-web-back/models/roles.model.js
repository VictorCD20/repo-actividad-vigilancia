const db = require('../config/db');

class Role {
  /**
   * Encuentra un rol por su ID.
   * @param {number} id - ID del rol.
   * @returns {Promise<Object|null>} El objeto del rol o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query('SELECT * FROM roles WHERE id = $1', [id]);
    return rows[0] || null;
  }

  /**
   * Encuentra un rol por su nombre.
   * @param {string} name - Nombre del rol.
   * @returns {Promise<Object|null>} El objeto del rol o null si no se encuentra.
   */
  static async findByName(name) {
    const { rows } = await db.query('SELECT * FROM roles WHERE name = $1', [name]);
    return rows[0] || null;
  }

  /**
   * Obtiene todos los roles.
   * @returns {Promise<Array<Object>>} Un array de objetos de roles.
   */
  static async findAll() {
    const { rows } = await db.query('SELECT * FROM roles ORDER BY id');
    return rows;
  }
}

module.exports = Role;
