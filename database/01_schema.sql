-- ============================================================================
-- DIEC CORE - 01_schema.sql
-- Modelo relacional normalizado para Azure SQL Database (T-SQL)
-- ============================================================================

IF OBJECT_ID('dbo.movimientos', 'U') IS NOT NULL DROP TABLE dbo.movimientos;
IF OBJECT_ID('dbo.obras', 'U') IS NOT NULL DROP TABLE dbo.obras;
IF OBJECT_ID('dbo.clientes', 'U') IS NOT NULL DROP TABLE dbo.clientes;
IF OBJECT_ID('dbo.rubros_materiales', 'U') IS NOT NULL DROP TABLE dbo.rubros_materiales;
IF OBJECT_ID('dbo.prestadores', 'U') IS NOT NULL DROP TABLE dbo.prestadores;
IF OBJECT_ID('dbo.entidades_internas', 'U') IS NOT NULL DROP TABLE dbo.entidades_internas;
IF OBJECT_ID('dbo.medios_pago', 'U') IS NOT NULL DROP TABLE dbo.medios_pago;
IF OBJECT_ID('dbo.origenes_fondos', 'U') IS NOT NULL DROP TABLE dbo.origenes_fondos;
IF OBJECT_ID('dbo.usuarios', 'U') IS NOT NULL DROP TABLE dbo.usuarios;
GO

-- 1. Catálogo de Usuarios (Cabecera: SOY)
CREATE TABLE dbo.usuarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 2. Catálogo de Clientes
CREATE TABLE dbo.clientes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 3. Catálogo de Obras (vinculadas a Cliente)
CREATE TABLE dbo.obras (
    id INT IDENTITY(1,1) PRIMARY KEY,
    cliente_id INT NOT NULL,
    nombre NVARCHAR(150) NOT NULL,
    activa BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_obras_clientes FOREIGN KEY (cliente_id) REFERENCES dbo.clientes(id),
    CONSTRAINT UQ_obra_cliente UNIQUE (cliente_id, nombre)
);

-- 4. Catálogo de Rubros de Materiales (Rama 1)
CREATE TABLE dbo.rubros_materiales (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 5. Catálogo de Prestadores / Operarios / Subcontratistas (Rama 2)
CREATE TABLE dbo.prestadores (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL UNIQUE,
    tipo NVARCHAR(50) NULL, -- Ej: 'Operario', 'Empresa', 'Técnico'
    activo BIT NOT NULL DEFAULT 1
);

-- 6. Catálogo de Entidades / Personas para Gastos DIEC e Ingresos (Ramas 3 y 4)
CREATE TABLE dbo.entidades_internas (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(150) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 7. Catálogo de Medios de Pago / Formas de Ingreso
CREATE TABLE dbo.medios_pago (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(80) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 8. Catálogo de Orígenes / Cuentas de Fondos
CREATE TABLE dbo.origenes_fondos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL UNIQUE,
    activo BIT NOT NULL DEFAULT 1
);

-- 9. Tabla Central de Movimientos (4 Ramas)
CREATE TABLE dbo.movimientos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fecha DATE NOT NULL,
    usuario_id INT NOT NULL,
    tipo_movimiento NVARCHAR(30) NOT NULL,
    monto INT NOT NULL, -- Monto entero sin decimales según regla de negocio

    -- Campos compartidos Ramas 1 y 2 (Obra)
    cliente_id INT NULL,
    obra_id INT NULL,

    -- Rama 1: EGRESO_MATERIALES
    rubro_material_id INT NULL,
    comercio NVARCHAR(150) NULL,

    -- Rama 2: EGRESO_MANO_OBRA
    prestador_id INT NULL,

    -- Rama 3: GASTO_MOVIMIENTO_DIEC
    subcategoria_diec NVARCHAR(50) NULL, -- 'GASTOS_LOGISTICA', 'MOVIMIENTOS_INTERNOS', 'ADMINISTRACION'
    entidad_interna_id INT NULL,

    -- Rama 4: INGRESO
    recibi_de NVARCHAR(150) NULL,
    quien_entrego NVARCHAR(150) NULL,
    concepto_ingreso NVARCHAR(200) NULL,

    -- Campos financieros y descriptivos comunes
    detalle NVARCHAR(500) NULL,
    medio_pago_id INT NOT NULL,
    origen_fondos_id INT NULL, -- Obligatorio en egresos/gastos, opcional en ingresos

    creado_en DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT CK_tipo_movimiento CHECK (
        tipo_movimiento IN ('EGRESO_MATERIALES', 'EGRESO_MANO_OBRA', 'GASTO_MOVIMIENTO_DIEC', 'INGRESO')
    ),
    CONSTRAINT CK_monto_positivo CHECK (monto > 0),
    CONSTRAINT CK_subcategoria_diec CHECK (
        subcategoria_diec IS NULL OR
        subcategoria_diec IN ('GASTOS_LOGISTICA', 'MOVIMIENTOS_INTERNOS', 'ADMINISTRACION')
    ),
    CONSTRAINT FK_mov_usuario FOREIGN KEY (usuario_id) REFERENCES dbo.usuarios(id),
    CONSTRAINT FK_mov_cliente FOREIGN KEY (cliente_id) REFERENCES dbo.clientes(id),
    CONSTRAINT FK_mov_obra FOREIGN KEY (obra_id) REFERENCES dbo.obras(id),
    CONSTRAINT FK_mov_rubro FOREIGN KEY (rubro_material_id) REFERENCES dbo.rubros_materiales(id),
    CONSTRAINT FK_mov_prestador FOREIGN KEY (prestador_id) REFERENCES dbo.prestadores(id),
    CONSTRAINT FK_mov_entidad FOREIGN KEY (entidad_interna_id) REFERENCES dbo.entidades_internas(id),
    CONSTRAINT FK_mov_medio_pago FOREIGN KEY (medio_pago_id) REFERENCES dbo.medios_pago(id),
    CONSTRAINT FK_mov_origen_fondos FOREIGN KEY (origen_fondos_id) REFERENCES dbo.origenes_fondos(id)
);
GO

CREATE INDEX IX_movimientos_fecha ON dbo.movimientos(fecha DESC);
CREATE INDEX IX_movimientos_tipo ON dbo.movimientos(tipo_movimiento);
CREATE INDEX IX_movimientos_obra ON dbo.movimientos(obra_id);
GO