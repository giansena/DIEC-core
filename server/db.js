const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  port: 1433,
  options: {
    encrypt: true, // Obligatorio para Azure SQL
    trustServerCertificate: false
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise = null;

function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then((pool) => {
        console.log('Conectado a Azure SQL Database:', process.env.DB_NAME);
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        console.error('Error conectando a Azure SQL:', err.message);
        throw err;
      });
  }
  return poolPromise;
}

module.exports = { sql, getPool };