const { Pool } = require('pg');

// Render inyecta automaticamente la variable DATABASE_URL cuando conectas
// tu base de datos PostgreSQL con tu Web Service.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

// Crea la tabla "contactos" si no existe todavia
async function inicializarBD() {
  const query = `
    CREATE TABLE IF NOT EXISTS contactos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      telefono VARCHAR(30),
      correo VARCHAR(100)
    );
  `;
  await pool.query(query);
  console.log('Tabla "contactos" verificada/creada correctamente.');
}

module.exports = { pool, inicializarBD };
