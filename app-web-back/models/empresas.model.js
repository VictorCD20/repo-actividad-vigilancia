const db = require('../config/db');

class Empresa {
  /**
   * Crea una nueva empresa en la base de datos.
   * @param {string} nombre - Nombre de la empresa.
   * @param {string} email - Correo electrónico de contacto de la empresa.
   * @param {string} telefono - Teléfono de contacto de la empresa.
   * @returns {Promise<Object>} El objeto de la empresa creada.
   */
  static async create(nombre, email, telefono) {
    const { rows } = await db.query(
      'INSERT INTO empresas (nombre, email, telefono, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, nombre, email, telefono, created_at',
      [nombre, email, telefono]
    );
    return rows[0];
  }

  /**
   * Encuentra una empresa por su ID.
   * @param {number} id - ID de la empresa.
   * @returns {Promise<Object|null>} El objeto de la empresa o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query('SELECT * FROM empresas WHERE id = $1', [id]);
    return rows[0] || null;
  }

  /**
   * Obtiene todas las empresas.
   * @returns {Promise<Array<Object>>} Un array de objetos de empresas.
   */
  static async findAll() {
    const { rows } = await db.query('SELECT * FROM empresas ORDER BY nombre');
    return rows;
  }

  /**
   * Actualiza los datos de una empresa.
   * @param {number} id - ID de la empresa a actualizar.
   * @param {string} nombre - Nuevo nombre de la empresa.
   * @param {string} email - Nuevo correo electrónico de contacto.
   * @param {string} telefono - Nuevo teléfono de contacto.
   * @returns {Promise<Object|null>} El objeto de la empresa actualizada o null si no se encuentra.
   */
  static async update(id, nombre, email, telefono) {
    const { rows } = await db.query(
      'UPDATE empresas SET nombre = $1, email = $2, telefono = $3 WHERE id = $4 RETURNING id, nombre, email, telefono, created_at',
      [nombre, email, telefono, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina una empresa por su ID.
   * @param {number} id - ID de la empresa a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM empresas WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Empresa;
