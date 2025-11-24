const db = require('../config/db');

class Supervisor {
  /**
   * Crea un nuevo supervisor en la base de datos.
   * @param {number} user_id - ID del usuario asociado al supervisor.
   * @param {number} empresa_id - ID de la empresa a la que pertenece el supervisor.
   * @returns {Promise<Object>} El objeto del supervisor creado.
   */
  static async create(user_id, empresa_id) {
    const { rows } = await db.query(
      'INSERT INTO supervisores (user_id, empresa_id, created_at) VALUES ($1, $2, NOW()) RETURNING id, user_id, empresa_id, created_at',
      [user_id, empresa_id]
    );
    return rows[0];
  }

  /**
   * Encuentra un supervisor por su ID.
   * @param {number} id - ID del supervisor.
   * @returns {Promise<Object|null>} El objeto del supervisor o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      'SELECT s.*, u.full_name, u.email, e.nombre as empresa_nombre FROM supervisores s JOIN users u ON s.user_id = u.id JOIN empresas e ON s.empresa_id = e.id WHERE s.id = $1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Encuentra un supervisor por su user_id.
   * @param {number} user_id - ID del usuario.
   * @returns {Promise<Object|null>} El objeto del supervisor o null si no se encuentra.
   */
  static async findByUserId(user_id) {
    const { rows } = await db.query(
      'SELECT s.*, u.full_name, u.email, e.nombre as empresa_nombre FROM supervisores s JOIN users u ON s.user_id = u.id JOIN empresas e ON s.empresa_id = e.id WHERE s.user_id = $1',
      [user_id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los supervisores.
   * @param {number|null} empresa_id - Opcional: Filtra por el ID de la empresa.
   * @returns {Promise<Array<Object>>} Un array de objetos de supervisores.
   */
  static async findAll(empresa_id = null) {
    let query = `
      SELECT s.id, s.user_id, s.empresa_id, s.created_at, u.full_name, u.email, e.nombre as empresa_nombre
      FROM supervisores s
      JOIN users u ON s.user_id = u.id
      JOIN empresas e ON s.empresa_id = e.id
    `;
    const params = [];
    if (empresa_id) {
      query += ' WHERE s.empresa_id = $1';
      params.push(empresa_id);
    }
    query += ' ORDER BY u.full_name';
    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un supervisor (solo user_id y empresa_id).
   * @param {number} id - ID del supervisor a actualizar.
   * @param {number} user_id - Nuevo ID de usuario.
   * @param {number} empresa_id - Nuevo ID de empresa.
   * @returns {Promise<Object|null>} El objeto del supervisor actualizado o null si no se encuentra.
   */
  static async update(id, user_id, empresa_id) {
    const { rows } = await db.query(
      'UPDATE supervisores SET user_id = $1, empresa_id = $2 WHERE id = $3 RETURNING id, user_id, empresa_id, created_at',
      [user_id, empresa_id, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un supervisor por su ID.
   * @param {number} id - ID del supervisor a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM supervisores WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Supervisor;
