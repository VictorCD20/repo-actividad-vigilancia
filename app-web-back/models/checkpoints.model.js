const db = require('../config/db');

class Checkpoint {
  /**
   * Crea un nuevo checkpoint en la base de datos.
   * @param {number} ronda_id - ID de la ronda a la que pertenece el checkpoint.
   * @param {string} nombre - Nombre del checkpoint.
   * @param {string} qr_nfc - Código QR o NFC del checkpoint.
   * @param {number} lat - Latitud del checkpoint.
   * @param {number} lng - Longitud del checkpoint.
   * @param {number} orden - Orden del checkpoint dentro de la ronda.
   * @returns {Promise<Object>} El objeto del checkpoint creado.
   */
  static async create(ronda_id, nombre, qr_nfc, lat, lng, orden) {
    const { rows } = await db.query(
      'INSERT INTO checkpoints (ronda_id, nombre, qr_nfc, lat, lng, orden) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, ronda_id, nombre, qr_nfc, lat, lng, orden',
      [ronda_id, nombre, qr_nfc, lat, lng, orden]
    );
    return rows[0];
  }

  /**
   * Encuentra un checkpoint por su ID.
   * @param {number} id - ID del checkpoint.
   * @returns {Promise<Object|null>} El objeto del checkpoint o null si no se encuentra.
   */
  static async findById(id) {
    const { rows } = await db.query(
      'SELECT c.*, r.nombre as ronda_nombre FROM checkpoints c JOIN rondas r ON c.ronda_id = r.id WHERE c.id = $1',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Encuentra un checkpoint por su código QR/NFC.
   * @param {string} qr_nfc - Código QR o NFC del checkpoint.
   * @returns {Promise<Object|null>} El objeto del checkpoint o null si no se encuentra.
   */
  static async findByQrNfc(qr_nfc) {
    const { rows } = await db.query('SELECT * FROM checkpoints WHERE qr_nfc = $1', [qr_nfc]);
    return rows[0] || null;
  }

  /**
   * Obtiene todos los checkpoints, opcionalmente filtrados por ronda_id.
   * @param {number|null} ronda_id - ID de la ronda para filtrar, o null para todos.
   * @returns {Promise<Array<Object>>} Un array de objetos de checkpoints.
   */
  static async findAll(ronda_id = null) {
    let query = 'SELECT c.*, r.nombre as ronda_nombre FROM checkpoints c JOIN rondas r ON c.ronda_id = r.id';
    const params = [];
    if (ronda_id) {
      query += ' WHERE c.ronda_id = $1';
      params.push(ronda_id);
    }
    query += ' ORDER BY c.orden';
    const { rows } = await db.query(query, params);
    return rows;
  }

  /**
   * Actualiza los datos de un checkpoint.
   * @param {number} id - ID del checkpoint a actualizar.
   * @param {number} ronda_id - Nuevo ID de la ronda.
   * @param {string} nombre - Nuevo nombre del checkpoint.
   * @param {string} qr_nfc - Nuevo código QR o NFC.
   * @param {number} lat - Nueva latitud.
   * @param {number} lng - Nueva longitud.
   * @param {number} orden - Nuevo orden.
   * @returns {Promise<Object|null>} El objeto del checkpoint actualizado o null si no se encuentra.
   */
  static async update(id, ronda_id, nombre, qr_nfc, lat, lng, orden) {
    const { rows } = await db.query(
      'UPDATE checkpoints SET ronda_id = $1, nombre = $2, qr_nfc = $3, lat = $4, lng = $5, orden = $6 WHERE id = $7 RETURNING id, ronda_id, nombre, qr_nfc, lat, lng, orden',
      [ronda_id, nombre, qr_nfc, lat, lng, orden, id]
    );
    return rows[0] || null;
  }

  /**
   * Elimina un checkpoint por su ID.
   * @param {number} id - ID del checkpoint a eliminar.
   * @returns {Promise<boolean>} True si se eliminó, false si no se encontró.
   */
  static async delete(id) {
    const { rowCount } = await db.query('DELETE FROM checkpoints WHERE id = $1', [id]);
    return rowCount > 0;
  }
}

module.exports = Checkpoint;
