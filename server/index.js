const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { sql, getPool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    const pool = await getPool();
    await pool.request().query('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.get('/api/catalogos', async (_req, res) => {
  try {
    const pool = await getPool();
    const [usuarios, destinos, obras, rubros, prestadores] = await Promise.all([
      pool.request().query('SELECT id, nombre FROM dbo.usuarios WHERE activo = 1 ORDER BY id'),
      pool.request().query('SELECT id, nombre FROM dbo.destinos_clientes WHERE activo = 1 ORDER BY id'),
      pool.request().query('SELECT id, destino_id, nombre FROM dbo.obras WHERE activa = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, rama, nombre FROM dbo.categorias_rubros WHERE activo = 1 ORDER BY id'),
      pool.request().query('SELECT id, nombre, especialidad FROM dbo.prestadores WHERE activo = 1 ORDER BY id')
    ]);

    res.json({
      usuarios: usuarios.recordset,
      destinos: destinos.recordset,
      obras: obras.recordset,
      rubros: rubros.recordset,
      prestadores: prestadores.recordset
    });
  } catch (error) {
    console.error('Error en GET /api/catalogos:', error);
    res.status(500).json({ error: 'No se pudieron cargar los catálogos.' });
  }
});

app.get('/api/movimientos', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('limit', sql.Int, limit)
      .query(`
        SELECT TOP (@limit) *
        FROM dbo.vw_resumen_movimientos
        ORDER BY fecha_operacion DESC, id DESC
      `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error en GET /api/movimientos:', error);
    res.status(500).json({ error: 'No se pudieron obtener los movimientos.' });
  }
});

app.post('/api/movimientos', async (req, res) => {
  const {
    fecha_operacion,
    usuario_id,
    tipo_movimiento,
    monto_entero,
    medio_pago,
    origen_destino_fondos,
    detalle,
    destino_id,
    obra_id,
    obra_texto_libre,
    rubro_id,
    comercio_nombre,
    prestador_id,
    operario_empresa_libre,
    subtipo_diec,
    entregado_a_usuario_id,
    recibido_de_tipo,
    recibido_de_usuario_id,
    quien_entrego_libre
  } = req.body;

  const monto = Number(monto_entero);

  if (!fecha_operacion || !usuario_id || !tipo_movimiento || !medio_pago || !origen_destino_fondos || !Number.isInteger(monto) || monto <= 0) {
    return res.status(400).json({ error: 'Faltan campos obligatorios o el monto entero es inválido.' });
  }

  try {
    const pool = await getPool();
    const request = pool.request();

    request.input('fecha_operacion', sql.Date, fecha_operacion);
    request.input('usuario_id', sql.Int, Number(usuario_id));
    request.input('tipo_movimiento', sql.NVarChar(30), tipo_movimiento);
    request.input('monto_entero', sql.BigInt, monto);
    request.input('medio_pago', sql.NVarChar(30), medio_pago);
    request.input('origen_destino_fondos', sql.NVarChar(30), origen_destino_fondos);
    request.input('detalle', sql.NVarChar(500), detalle ? detalle.trim() : null);

    request.input('destino_id', sql.Int, destino_id ? Number(destino_id) : null);
    request.input('obra_id', sql.Int, obra_id ? Number(obra_id) : null);
    request.input('obra_texto_libre', sql.NVarChar(150), obra_texto_libre ? obra_texto_libre.trim().toUpperCase() : null);
    request.input('rubro_id', sql.Int, rubro_id ? Number(rubro_id) : null);
    request.input('comercio_nombre', sql.NVarChar(150), comercio_nombre ? comercio_nombre.trim().toUpperCase() : null);
    request.input('prestador_id', sql.Int, prestador_id ? Number(prestador_id) : null);
    request.input('operario_empresa_libre', sql.NVarChar(150), operario_empresa_libre ? operario_empresa_libre.trim().toUpperCase() : null);
    request.input('subtipo_diec', sql.NVarChar(30), subtipo_diec || null);
    request.input('entregado_a_usuario_id', sql.Int, entregado_a_usuario_id ? Number(entregado_a_usuario_id) : null);
    request.input('recibido_de_tipo', sql.NVarChar(30), recibido_de_tipo || null);
    request.input('recibido_de_usuario_id', sql.Int, recibido_de_usuario_id ? Number(recibido_de_usuario_id) : null);
    request.input('quien_entrego_libre', sql.NVarChar(150), quien_entrego_libre ? quien_entrego_libre.trim().toUpperCase() : null);

    const result = await request.query(`
      INSERT INTO dbo.movimientos (
        fecha_operacion, usuario_id, tipo_movimiento, monto_entero,
        medio_pago, origen_destino_fondos, detalle,
        destino_id, obra_id, obra_texto_libre, rubro_id, comercio_nombre,
        prestador_id, operario_empresa_libre, subtipo_diec, entregado_a_usuario_id,
        recibido_de_tipo, recibido_de_usuario_id, quien_entrego_libre
      )
      OUTPUT INSERTED.id
      VALUES (
        @fecha_operacion, @usuario_id, @tipo_movimiento, @monto_entero,
        @medio_pago, @origen_destino_fondos, @detalle,
        @destino_id, @obra_id, @obra_texto_libre, @rubro_id, @comercio_nombre,
        @prestador_id, @operario_empresa_libre, @subtipo_diec, @entregado_a_usuario_id,
        @recibido_de_tipo, @recibido_de_usuario_id, @quien_entrego_libre
      );
    `);

    res.status(201).json({ id: result.recordset[0].id });
  } catch (error) {
    console.error('Error en POST /api/movimientos:', error);
    res.status(500).json({ error: 'Error al registrar el movimiento en Azure SQL.' });
  }
});

const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor DIEC core corriendo en http://localhost:${PORT}`);
});