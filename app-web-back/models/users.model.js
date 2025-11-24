const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  /**
   * Crea un nuevo usuario en la base de datos.
   * @param {string} full_name - Nombre completo del usuario.
   * @param {string} email - Correo electrónico del usuario (debe ser único).
   * @param {string} password - Contraseña del usuario.
   * @param {number} role_id - ID del rol del usuario.
   * @returns {Promise<Object>} El objeto del usuario creado.
   */
  static async create(full_name, email, password, role_id) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      'INSERT INTO users (role_id, full_name, email, password, is_active, created_at) VALUES ($1, $2, $3, $4, TRUE, NOW()) RETURNING id, full_name, email, role_id, is_active',
      [role_id, full_name, email, hashedPassword]
    );
    return rows[0];
  }

  /**
   * Encuentra un usuario por su correo electrónico.
   * Incluye la contraseña hasheada para la autenticación.
   * @param {string} email - Correo electrónico del usuario.
   * @returns {Promise<Object|null>} El objeto del usuario (incluyendo password) o null si no se encuentra.
   */
  static async findByEmail(email) {
    const { rows } = await db.query(
      'SELECT u.*, r.name as role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.email = $1',
      [email]
    );
    return rows[0] || null;
  }

  /**
   * Encuentra un usuario por su ID.
   * @param {number} id - ID del usuario.
   * @returns {Promise<Object|null>} El objeto del usuario o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      'SELECT u.*, r.name as role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = $1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Actualiza el estado de actividad de un usuario.
   * @param {number} id - ID del usuario.
   * @param {boolean} is_active - Nuevo estado de actividad.
   * @returns {Promise<Object|null>} El objeto del usuario actualizado o null si no se encuentra.
   */
  static async updateIsActive(id, is_active) {
    const { rows } = await db.query(
      'UPDATE users SET is_active = $1 WHERE id = $2 RETURNING id, full_name, email, is_active',
      [is_active, id]
    );
    return rows[0] || null;
  }

  /**
   * Obtiene todos los usuarios, con sus roles.
   * @returns {Promise<Array<Object>>} Un array de objetos de usuarios.
   */
  static async findAll() {
    const { rows } = await db.query(
      'SELECT u.id, u.full_name, u.email, u.is_active, r.name as role_name, u.created_at FROM users u JOIN roles r ON u.role_id = r.id ORDER BY u.id'
    );
    return rows;
  }
}

module.exports = User;
