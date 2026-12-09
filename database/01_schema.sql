-- ============================================================================
-- DIEC CORE - 01_schema.sql (Esquema completo de negocio DIEC SAS)
-- ============================================================================

-- Eliminar vistas y tablas previas si existen
IF OBJECT_ID('dbo.vw_saldos_por_origen', 'V') IS NOT NULL DROP VIEW dbo.vw_saldos_por_origen;
IF OBJECT_ID('dbo.vw_gastos_por_obra', 'V') IS NOT NULL DROP VIEW dbo.vw_gastos_por_obra;
IF OBJECT_ID('dbo.vw_resumen_movimientos', 'V') IS NOT NULL DROP VIEW dbo.vw_resumen_movimientos;
IF OBJECT_ID('dbo.vw_resumen_por_obra', 'V') IS NOT NULL DROP VIEW dbo.vw_resumen_por_obra;
IF OBJECT_ID('dbo.vw_movimientos_detalle', 'V') IS NOT NULL DROP VIEW dbo.vw_movimientos_detalle;
GO

IF OBJECT_ID('dbo.movimientos', 'U') IS NOT NULL DROP TABLE dbo.movimientos;
IF OBJECT_ID('dbo.obras', 'U') IS NOT NULL DROP TABLE dbo.obras;
IF OBJECT_ID('dbo.destinos_clientes', 'U') IS NOT NULL DROP TABLE dbo.destinos_clientes;
IF OBJECT_ID('dbo.categorias_rubros', 'U') IS NOT NULL DROP TABLE dbo.categorias_rubros;
IF OBJECT_ID('dbo.prestadores', 'U') IS NOT NULL DROP TABLE dbo.prestadores;
IF OBJECT_ID('dbo.usuarios', 'U') IS NOT NULL DROP TABLE dbo.usuarios;

-- Limpieza de tablas del esquema anterior si quedaron
IF OBJECT_ID('dbo.clientes', 'U') IS NOT NULL DROP TABLE dbo.clientes;
IF OBJECT_ID('dbo.rubros_materiales', 'U') IS NOT NULL DROP TABLE dbo.rubros_materiales;
IF OBJECT_ID('dbo.entidades_internas', 'U') IS NOT NULL DROP TABLE dbo.entidades_internas;
IF OBJECT_ID('dbo.medios_pago', 'U') IS NOT NULL DROP TABLE dbo.medios_pago;
IF OBJECT_ID('dbo.origenes_fondos', 'U') IS NOT NULL DROP TABLE dbo.origenes_fondos;
GO

-- 1. Catálogo de Usuarios (Cabecera SOY + movimientos internos)
CREATE TABLE dbo.usuarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 2. Catálogo de Destinos / Clientes
CREATE TABLE dbo.destinos_clientes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 3. Catálogo de Obras vinculadas a Destino/Cliente
CREATE TABLE dbo.obras (
    id INT IDENTITY(1,1) PRIMARY KEY,
    destino_id INT NOT NULL,
    nombre NVARCHAR(150) NOT NULL,
    activa BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_obras_destinos FOREIGN KEY (destino_id) REFERENCES dbo.destinos_clientes(id),
    CONSTRAINT UQ_obra_destino UNIQUE (destino_id, nombre)
);

-- 4. Catálogo de Categorías / Rubros clasificados por rama
CREATE TABLE dbo.categorias_rubros (
    id INT IDENTITY(1,1) PRIMARY KEY,
    rama NVARCHAR(30) NOT NULL, -- 'MATERIALES', 'MANO_DE_OBRA', 'LOGISTICA_DIEC', 'ADMIN_DIEC', 'INGRESOS'
    nombre NVARCHAR(120) NOT NULL,
    activo BIT NOT NULL DEFAULT 1,
    CONSTRAINT CK_cat_rama CHECK (
        rama IN ('MATERIALES', 'MANO_DE_OBRA', 'LOGISTICA_DIEC', 'ADMIN_DIEC', 'INGRESOS')
    ),
    CONSTRAINT UQ_rama_nombre UNIQUE (rama, nombre)
);

-- 5. Catálogo de Prestadores / Operarios / Subcontratistas
CREATE TABLE dbo.prestadores (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL UNIQUE,
    especialidad NVARCHAR(80) NULL,
    activo BIT NOT NULL DEFAULT 1
);

-- 6. Tabla Central de Movimientos
CREATE TABLE dbo.movimientos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fecha_operacion DATE NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    usuario_id INT NOT NULL, -- Quien carga (SOY)
    tipo_movimiento NVARCHAR(30) NOT NULL,
    monto_entero BIGINT NOT NULL,
    medio_pago NVARCHAR(30) NOT NULL,
    origen_destino_fondos NVARCHAR(30) NOT NULL,
    detalle NVARCHAR(500) NULL,

    -- Columnas relacionales / condicionales según tipo_movimiento
    destino_id INT NULL,
    obra_id INT NULL,
    obra_texto_libre NVARCHAR(150) NULL,
    rubro_id INT NULL,
    comercio_nombre NVARCHAR(150) NULL,
    prestador_id INT NULL,
    operario_empresa_libre NVARCHAR(150) NULL,
    subtipo_diec NVARCHAR(30) NULL, -- 'LOGISTICA', 'MOVIMIENTO_INTERNO', 'ADMINISTRACION'
    entregado_a_usuario_id INT NULL,
    recibido_de_tipo NVARCHAR(30) NULL, -- 'CLIENTE', 'USUARIO_INTERNO', 'OTRO'
    recibido_de_usuario_id INT NULL,
    quien_entrego_libre NVARCHAR(150) NULL,

    CONSTRAINT CK_mov_tipo CHECK (
        tipo_movimiento IN ('EGRESO_MATERIALES', 'EGRESO_MANO_OBRA', 'GASTO_MOVIMIENTO_DIEC', 'INGRESO')
    ),
    CONSTRAINT CK_mov_monto CHECK (monto_entero > 0),
    CONSTRAINT CK_mov_medio_pago CHECK (
        medio_pago IN ('EFECTIVO', 'TRANSFERENCIA', 'DEBITO', 'TARJETA_CREDITO', 'E_CHEQ', 'DOLARES')
    ),
    CONSTRAINT CK_mov_origen_fondos CHECK (
        origen_destino_fondos IN ('FONDOS_PROPIOS', 'CAJA_CHICA_DIEC_SAS')
    ),
    CONSTRAINT CK_mov_subtipo_diec CHECK (
        subtipo_diec IS NULL OR subtipo_diec IN ('LOGISTICA', 'MOVIMIENTO_INTERNO', 'ADMINISTRACION')
    ),
    CONSTRAINT FK_mov_usuario FOREIGN KEY (usuario_id) REFERENCES dbo.usuarios(id),
    CONSTRAINT FK_mov_destino FOREIGN KEY (destino_id) REFERENCES dbo.destinos_clientes(id),
    CONSTRAINT FK_mov_obra FOREIGN KEY (obra_id) REFERENCES dbo.obras(id),
    CONSTRAINT FK_mov_rubro FOREIGN KEY (rubro_id) REFERENCES dbo.categorias_rubros(id),
    CONSTRAINT FK_mov_prestador FOREIGN KEY (prestador_id) REFERENCES dbo.prestadores(id),
    CONSTRAINT FK_mov_entregado_a FOREIGN KEY (entregado_a_usuario_id) REFERENCES dbo.usuarios(id),
    CONSTRAINT FK_mov_recibido_de_usr FOREIGN KEY (recibido_de_usuario_id) REFERENCES dbo.usuarios(id)
);
GO

CREATE INDEX IX_mov_fecha ON dbo.movimientos(fecha_operacion DESC);
CREATE INDEX IX_mov_tipo ON dbo.movimientos(tipo_movimiento);
CREATE INDEX IX_mov_destino_obra ON dbo.movimientos(destino_id, obra_id);
GO