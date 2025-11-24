const db = require('../config/db');

class Evidencia {
  /**
   * Registra una nueva evidencia para un incidente.
   * @param {number} incidente_id - ID del incidente al que pertenece la evidencia.
   * @param {string} url - URL del archivo de evidencia (imagen, video, etc.).
   * @param {string} tipo - Tipo de evidencia (ej. 'imagen', 'video', 'audio').
   * @returns {Promise<Object>} El objeto de la evidencia creada.
   */
  static async create(incidente_id, url, tipo) {
    const { rows } = await db.query(
      'INSERT INTO evidencia (incidente_id, url, tipo, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, incidente_id, url, tipo, created_at',
      [incidente_id, url, tipo]
    );
    return rows[0];
  }

  /**
   * Encuentra una evidencia por su ID.
   * @param {number} id - ID de la evidencia.
   * @returns {Promise<Object|null>} El objeto de la evidencia o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query('SELECT * FROM evidencia WHERE id = $1', [id]);
    return rows[0] || null;
  }

  /**
   * Obtiene todas las evidencias para un incidente específico.
   * @param {number} incidente_id - ID del incidente.
   * @returns {Promise<Array<Object>>} Un array de objetos de evidencia.
   */
  static async findByIncidenteId(incidente_id) {
    const { rows } = await db.query('SELECT * FROM evidencia WHERE incidente_id = $1 ORDER BY created_at DESC', [incidente_id]);
    return rows;
  }

  /**
   * Elimina una evidencia por su ID.
   * @param {number} id - ID de la evidencia a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM evidencia WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Evidencia;
