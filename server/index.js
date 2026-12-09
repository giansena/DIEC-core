const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { sql, getPool } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// 1. Healthcheck
// ---------------------------------------------------------------------------
app.get('/api/health', async (_req, res) => {
  try {
    const pool = await getPool();
    await pool.request().query('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ---------------------------------------------------------------------------
// 2. Obtener todos los catálogos activos en una sola llamada
// ---------------------------------------------------------------------------
app.get('/api/catalogos', async (_req, res) => {
  try {
    const pool = await getPool();
    const [
      usuarios,
      clientes,
      obras,
      rubros,
      prestadores,
      entidades,
      mediosPago,
      origenesFondos
    ] = await Promise.all([
      pool.request().query('SELECT id, nombre FROM dbo.usuarios WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre FROM dbo.clientes WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, cliente_id, nombre FROM dbo.obras WHERE activa = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre FROM dbo.rubros_materiales WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre, tipo FROM dbo.prestadores WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre FROM dbo.entidades_internas WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre FROM dbo.medios_pago WHERE activo = 1 ORDER BY nombre'),
      pool.request().query('SELECT id, nombre FROM dbo.origenes_fondos WHERE activo = 1 ORDER BY nombre')
    ]);

    res.json({
      usuarios: usuarios.recordset,
      clientes: clientes.recordset,
      obras: obras.recordset,
      rubrosMateriales: rubros.recordset,
      prestadores: prestadores.recordset,
      entidadesInternas: entidades.recordset,
      mediosPago: mediosPago.recordset,
      origenesFondos: origenesFondos.recordset
    });
  } catch (error) {
    console.error('Error en GET /api/catalogos:', error);
    res.status(500).json({ error: 'No se pudieron cargar los catálogos.' });
  }
});

// ---------------------------------------------------------------------------
// 3. Listar últimos movimientos registrados
// ---------------------------------------------------------------------------
app.get('/api/movimientos', async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 25, 100);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('limit', sql.Int, limit)
      .query(`
        SELECT TOP (@limit) *
        FROM dbo.vw_movimientos_detalle
        ORDER BY fecha DESC, id DESC
      `);

    res.json(result.recordset);
  } catch (error) {
    console.error('Error en GET /api/movimientos:', error);
    res.status(500).json({ error: 'No se pudieron obtener los movimientos.' });
  }
});

// ---------------------------------------------------------------------------
// 4. Registrar nuevo movimiento (validando las 4 ramas)
// ---------------------------------------------------------------------------
app.post('/api/movimientos', async (req, res) => {
  const {
    fecha,
    usuario_id,
    tipo_movimiento,
    monto,
    cliente_id,
    obra_id,
    rubro_material_id,
    comercio,
    prestador_id,
    subcategoria_diec,
    entidad_interna_id,
    recibi_de,
    quien_entrego,
    concepto_ingreso,
    detalle,
    medio_pago_id,
    origen_fondos_id
  } = req.body;

  const montoEntero = parseInt(monto, 10);

  if (!fecha || !usuario_id || !tipo_movimiento || !medio_pago_id || !Number.isInteger(montoEntero) || montoEntero <= 0) {
    return res.status(400).json({ error: 'Faltan campos obligatorios de cabecera o el monto entero es inválido.' });
  }

  // Validaciones por rama
  if (tipo_movimiento === 'EGRESO_MATERIALES') {
    if (!cliente_id || !obra_id || !rubro_material_id || !origen_fondos_id) {
      return res.status(400).json({ error: 'EGRESO_MATERIALES requiere cliente, obra, rubro de materiales y origen de fondos.' });
    }
  } else if (tipo_movimiento === 'EGRESO_MANO_OBRA') {
    if (!cliente_id || !obra_id || !prestador_id || !origen_fondos_id) {
      return res.status(400).json({ error: 'EGRESO_MANO_OBRA requiere cliente, obra, prestador y origen de fondos.' });
    }
  } else if (tipo_movimiento === 'GASTO_MOVIMIENTO_DIEC') {
    if (!subcategoria_diec || !entidad_interna_id || !origen_fondos_id) {
      return res.status(400).json({ error: 'GASTO_MOVIMIENTO_DIEC requiere subcategoría, rubro/persona y origen de fondos.' });
    }
  } else if (tipo_movimiento === 'INGRESO') {
    if (!recibi_de || !concepto_ingreso) {
      return res.status(400).json({ error: 'INGRESO requiere "recibí de" y concepto.' });
    }
  } else {
    return res.status(400).json({ error: 'Tipo de movimiento no reconocido.' });
  }

  try {
    const pool = await getPool();
    const request = pool.request();

    request.input('fecha', sql.Date, fecha);
    request.input('usuario_id', sql.Int, Number(usuario_id));
    request.input('tipo_movimiento', sql.NVarChar(30), tipo_movimiento);
    request.input('monto', sql.Int, montoEntero);
    request.input('cliente_id', sql.Int, cliente_id ? Number(cliente_id) : null);
    request.input('obra_id', sql.Int, obra_id ? Number(obra_id) : null);
    request.input('rubro_material_id', sql.Int, rubro_material_id ? Number(rubro_material_id) : null);
    request.input('comercio', sql.NVarChar(150), comercio ? comercio.trim().toUpperCase() : null);
    request.input('prestador_id', sql.Int, prestador_id ? Number(prestador_id) : null);
    request.input('subcategoria_diec', sql.NVarChar(50), subcategoria_diec || null);
    request.input('entidad_interna_id', sql.Int, entidad_interna_id ? Number(entidad_interna_id) : null);
    request.input('recibi_de', sql.NVarChar(150), recibi_de ? recibi_de.trim().toUpperCase() : null);
    request.input('quien_entrego', sql.NVarChar(150), quien_entrego ? quien_entrego.trim().toUpperCase() : null);
    request.input('concepto_ingreso', sql.NVarChar(200), concepto_ingreso ? concepto_ingreso.trim() : null);
    request.input('detalle', sql.NVarChar(500), detalle ? detalle.trim() : null);
    request.input('medio_pago_id', sql.Int, Number(medio_pago_id));
    request.input('origen_fondos_id', sql.Int, origen_fondos_id ? Number(origen_fondos_id) : null);

    const insertResult = await request.query(`
      INSERT INTO dbo.movimientos (
        fecha, usuario_id, tipo_movimiento, monto,
        cliente_id, obra_id, rubro_material_id, comercio,
        prestador_id, subcategoria_diec, entidad_interna_id,
        recibi_de, quien_entrego, concepto_ingreso,
        detalle, medio_pago_id, origen_fondos_id
      )
      OUTPUT INSERTED.id
      VALUES (
        @fecha, @usuario_id, @tipo_movimiento, @monto,
        @cliente_id, @obra_id, @rubro_material_id, @comercio,
        @prestador_id, @subcategoria_diec, @entidad_interna_id,
        @recibi_de, @quien_entrego, @concepto_ingreso,
        @detalle, @medio_pago_id, @origen_fondos_id
      );
    `);

    res.status(201).json({
      id: insertResult.recordset[0].id,
      message: 'Movimiento registrado correctamente.'
    });
  } catch (error) {
    console.error('Error en POST /api/movimientos:', error);
    res.status(500).json({ error: 'Error al guardar el movimiento en Azure SQL.' });
  }
});

// ---------------------------------------------------------------------------
// 5. Servir frontend compilado (server/public) + Fallback SPA en producción
// ---------------------------------------------------------------------------
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor DIEC core corriendo en http://localhost:${PORT}`);
});