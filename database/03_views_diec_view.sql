-- ============================================================================
-- DIEC CORE - 03_views_diec_view.sql (Vistas analíticas para DIEC view)
-- ============================================================================

-- 1. Vista maestra de movimientos con nombres resueltos
CREATE OR ALTER VIEW dbo.vw_resumen_movimientos AS
SELECT
    m.id,
    m.fecha_operacion,
    YEAR(m.fecha_operacion) AS anio,
    MONTH(m.fecha_operacion) AS mes,
    m.created_at,
    u.nombre AS usuario_carga,
    m.tipo_movimiento,
    m.monto_entero,
    CASE
        WHEN m.tipo_movimiento = 'INGRESO' THEN m.monto_entero
        ELSE -m.monto_entero
    END AS impacto_neto,
    m.medio_pago,
    m.origen_destino_fondos,
    dc.nombre AS destino_cliente,
    COALESCE(o.nombre, m.obra_texto_libre) AS obra,
    cr.rama AS rama_rubro,
    cr.nombre AS rubro,
    m.comercio_nombre,
    COALESCE(p.nombre, m.operario_empresa_libre) AS prestador,
    m.subtipo_diec,
    ue.nombre AS entregado_a_usuario,
    m.recibido_de_tipo,
    ur.nombre AS recibido_de_usuario,
    m.quien_entrego_libre,
    m.detalle
FROM dbo.movimientos m
INNER JOIN dbo.usuarios u ON m.usuario_id = u.id
LEFT JOIN dbo.destinos_clientes dc ON m.destino_id = dc.id
LEFT JOIN dbo.obras o ON m.obra_id = o.id
LEFT JOIN dbo.categorias_rubros cr ON m.rubro_id = cr.id
LEFT JOIN dbo.prestadores p ON m.prestador_id = p.id
LEFT JOIN dbo.usuarios ue ON m.entregado_a_usuario_id = ue.id
LEFT JOIN dbo.usuarios ur ON m.recibido_de_usuario_id = ur.id;
GO

-- 2. Vista de gastos acumulados por Cliente y Obra
CREATE OR ALTER VIEW dbo.vw_gastos_por_obra AS
SELECT
    ISNULL(dc.nombre, N'SIN CLIENTE') AS destino_cliente,
    ISNULL(COALESCE(o.nombre, m.obra_texto_libre), N'SIN OBRA') AS obra,
    SUM(CASE WHEN m.tipo_movimiento = 'EGRESO_MATERIALES' THEN m.monto_entero ELSE 0 END) AS total_materiales,
    SUM(CASE WHEN m.tipo_movimiento = 'EGRESO_MANO_OBRA' THEN m.monto_entero ELSE 0 END) AS total_mano_obra,
    SUM(m.monto_entero) AS total_egresos_obra,
    COUNT(*) AS cantidad_movimientos
FROM dbo.movimientos m
LEFT JOIN dbo.destinos_clientes dc ON m.destino_id = dc.id
LEFT JOIN dbo.obras o ON m.obra_id = o.id
WHERE m.tipo_movimiento IN ('EGRESO_MATERIALES', 'EGRESO_MANO_OBRA')
GROUP BY dc.nombre, COALESCE(o.nombre, m.obra_texto_libre);
GO

-- 3. Vista de saldos por Origen/Destino de Fondos y Medio de Pago
CREATE OR ALTER VIEW dbo.vw_saldos_por_origen AS
SELECT
    m.origen_destino_fondos,
    m.medio_pago,
    SUM(CASE WHEN m.tipo_movimiento = 'INGRESO' THEN m.monto_entero ELSE 0 END) AS total_ingresos,
    SUM(CASE WHEN m.tipo_movimiento <> 'INGRESO' THEN m.monto_entero ELSE 0 END) AS total_egresos,
    SUM(CASE WHEN m.tipo_movimiento = 'INGRESO' THEN m.monto_entero ELSE -m.monto_entero END) AS saldo_neto
FROM dbo.movimientos m
GROUP BY m.origen_destino_fondos, m.medio_pago;
GO