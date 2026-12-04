import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sql from 'mssql';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Configuración SQL Server
const sqlConfig = {
  server: process.env.DB_HOST || 'diec-sql-8000.database.windows.net',
  database: process.env.DB_NAME || 'diec_db',
  user: process.env.DB_USER || 'diecadmin',
  password: process.env.DB_PASSWORD,
  pool: {
    max: 10,
    min: 2,
    idleTimeoutMillis: 30000
  },
  options: {
    encrypt: true,
    trustServerCertificate: false,
    connectionTimeout: 15000,
    requestTimeout: 15000
  }
};

let pool;

async function initDb() {
  try {
    pool = new sql.ConnectionPool(sqlConfig);
    await pool.connect();
    console.log('✅ Conexión a SQL Server establecida');
    
    await createTables();
  } catch (err) {
    console.error('❌ Error conectando a SQL Server:', err);
    process.exit(1);
  }
}

async function createTables() {
  try {
    const request = pool.request();
    
    await request.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' and xtype='U')
      CREATE TABLE users (
        id INT PRIMARY KEY IDENTITY(1,1),
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) UNIQUE NOT NULL,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
      )
    `);
    
    await request.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='logs' and xtype='U')
      CREATE TABLE logs (
        id INT PRIMARY KEY IDENTITY(1,1),
        message NVARCHAR(MAX),
        level NVARCHAR(50),
        created_at DATETIME DEFAULT GETDATE()
      )
    `);
    
    console.log('✅ Tablas creadas/verificadas');
  } catch (err) {
    console.error('⚠️  Error al crear tablas:', err.message);
  }
}

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

app.get('/users', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'Database not connected' });
    
    const request = pool.request();
    const result = await request.query('SELECT * FROM users ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/users', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'Database not connected' });

    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const request = pool.request();
    request.input('name', sql.NVarChar, name);
    request.input('email', sql.NVarChar, email);
    
    const result = await request.query(
      'INSERT INTO users (name, email) OUTPUT INSERTED.id VALUES (@name, @email)'
    );
    
    res.status(201).json({ ...result.recordset[0], name, email });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'Database not connected' });

    const request = pool.request();
    request.input('id', sql.Int, req.params.id);
    
    const result = await request.query('SELECT * FROM users WHERE id = @id');
    if (!result.recordset[0]) return res.status(404).json({ error: 'User not found' });
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'Database not connected' });

    const { name, email } = req.body;
    const request = pool.request();
    
    request.input('id', sql.Int, req.params.id);
    request.input('name', sql.NVarChar, name);
    request.input('email', sql.NVarChar, email);
    
    await request.query(
      'UPDATE users SET name = @name, email = @email, updated_at = GETDATE() WHERE id = @id'
    );
    
    res.json({ id: req.params.id, name, email, updated_at: new Date() });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/users/:id', async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: 'Database not connected' });

    const request = pool.request();
    request.input('id', sql.Int, req.params.id);
    
    await request.query('DELETE FROM users WHERE id = @id');
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.use((err, req, res) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});

export default app;
