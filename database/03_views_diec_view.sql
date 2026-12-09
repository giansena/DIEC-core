-- ============================================================================
-- DIEC CORE - 03_views_diec_view.sql
-- Vistas analíticas preparadas para DIEC view
-- ============================================================================

CREATE OR ALTER VIEW dbo.vw_movimientos_detalle AS
SELECT
    m.id,
    m.fecha,
    YEAR(m.fecha) AS anio,
    MONTH(m.fecha) AS mes,
    u.nombre AS usuario,
    m.tipo_movimiento,
    CASE
        WHEN m.tipo_movimiento = 'INGRESO' THEN m.monto
        ELSE -m.monto
    END AS monto_neto,
    m.monto AS monto_absoluto,
    c.nombre AS cliente,
    o.nombre AS obra,
    rm.nombre AS rubro_material,
    m.comercio,
    p.nombre AS prestador,
    m.subcategoria_diec,
    ei.nombre AS entidad_interna,
    m.recibi_de,
    m.quien_entrego,
    m.concepto_ingreso,
    m.detalle,
    mp.nombre AS medio_pago,
    ofnd.nombre AS origen_fondos,
    m.creado_en
FROM dbo.movimientos m
INNER JOIN dbo.usuarios u ON m.usuario_id = u.id
LEFT JOIN dbo.clientes c ON m.cliente_id = c.id
LEFT JOIN dbo.obras o ON m.obra_id = o.id
LEFT JOIN dbo.rubros_materiales rm ON m.rubro_material_id = rm.id
LEFT JOIN dbo.prestadores p ON m.prestador_id = p.id
LEFT JOIN dbo.entidades_internas ei ON m.entidad_interna_id = ei.id
INNER JOIN dbo.medios_pago mp ON m.medio_pago_id = mp.id
LEFT JOIN dbo.origenes_fondos ofnd ON m.origen_fondos_id = ofnd.id;
GO

CREATE OR ALTER VIEW dbo.vw_resumen_por_obra AS
SELECT
    ISNULL(c.nombre, N'SIN CLIENTE') AS cliente,
    ISNULL(o.nombre, N'SIN OBRA') AS obra,
    SUM(CASE WHEN m.tipo_movimiento = 'EGRESO_MATERIALES' THEN m.monto ELSE 0 END) AS total_materiales,
    SUM(CASE WHEN m.tipo_movimiento = 'EGRESO_MANO_OBRA' THEN m.monto ELSE 0 END) AS total_mano_obra,
    SUM(CASE WHEN m.tipo_movimiento IN ('EGRESO_MATERIALES', 'EGRESO_MANO_OBRA') THEN m.monto ELSE 0 END) AS total_egresos_obra
FROM dbo.movimientos m
LEFT JOIN dbo.clientes c ON m.cliente_id = c.id
LEFT JOIN dbo.obras o ON m.obra_id = o.id
WHERE m.tipo_movimiento IN ('EGRESO_MATERIALES', 'EGRESO_MANO_OBRA')
GROUP BY c.nombre, o.nombre;
GO