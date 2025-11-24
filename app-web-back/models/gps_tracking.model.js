const db = require('../config/db');

class GpsTracking {
  /**
   * Registra una nueva posición GPS para un guardia.
   * @param {number} guardia_id - ID del guardia.
   * @param {number} lat - Latitud de la posición.
   * @param {number} lng - Longitud de la posición.
   * @param {number} bateria - Nivel de batería del dispositivo.
   * @param {number} velocidad - Velocidad del guardia.
   * @returns {Promise<Object>} El objeto de tracking GPS creado.
   */
  static async create(guardia_id, lat, lng, bateria, velocidad) {
    const { rows } = await db.query(
      'INSERT INTO gps_tracking (guardia_id, lat, lng, bateria, velocidad, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, guardia_id, lat, lng, bateria, velocidad, created_at',
      [guardia_id, lat, lng, bateria, velocidad]
    );
    return rows[0];
  }

  /**
   * Obtiene los últimos registros de GPS para un guardia.
   * @param {number} guardia_id - ID del guardia.
   * @param {number} limit - Número máximo de registros a devolver.
   * @returns {Promise<Array<Object>>} Un array de objetos de tracking GPS.
   */
  static async findLatestByGuardiaId(guardia_id, limit = 1) {
    const { rows } = await db.query(
      'SELECT * FROM gps_tracking WHERE guardia_id = $1 ORDER BY created_at DESC LIMIT $2',
      [guardia_id, limit]
    );
    return rows;
  }

  /**
   * Obtiene todos los registros de GPS para un guardia en un rango de tiempo.
   * @param {number} guardia_id - ID del guardia.
   * @param {Date} start_time - Inicio del rango de tiempo.
   * @param {Date} end_time - Fin del rango de tiempo.
   * @returns {Promise<Array<Object>>} Un array de objetos de tracking GPS.
   */
  static async findByGuardiaIdAndRange(guardia_id, start_time, end_time) {
    const { rows } = await db.query(
      'SELECT * FROM gps_tracking WHERE guardia_id = $1 AND created_at BETWEEN $2 AND $3 ORDER BY created_at ASC',
      [guardia_id, start_time, end_time]
    );
    return rows;
  }
}

module.exports = GpsTracking;
