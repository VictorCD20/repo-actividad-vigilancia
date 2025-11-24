const { Pool } = require('pg');
require('dotenv').config();

// Supabase usa un string de conexión que contiene toda la información.
// Asegúrate de que tu variable de entorno DATABASE_URL tenga el formato correcto:
// postgresql://[user]:[password]@[host]:[port]/[database]
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL no está definida en el archivo .env');
}

const pool = new Pool({
  connectionString,
  // Para producción, podrías querer añadir configuración SSL
  // ssl: {
  //   rejectUnauthorized: false
  // }
});

pool.on('connect', () => {
  console.log('Conectado a la base de datos PostgreSQL.');
});

pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de la base de datos', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
