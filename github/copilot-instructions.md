# Contexto y Reglas de Negocio — DIEC core

## 1. Descripción del Proyecto
**DIEC core** es una Progressive Web App (PWA) mobile-first para **DIEC SAS** (empresa de ingeniería eléctrica y civil), diseñada para reemplazar un formulario de Google Forms de carga operativa y financiera diaria.
Los datos registrados alimentan una base relacional en **Azure SQL Database**, que posteriormente será consumida por una segunda aplicación de analítica y tableros (**DIEC view**).

## 2. Stack Tecnológico y Arquitectura
- **Frontend:** React + Vite + TypeScript (o JavaScript ES6+) con `vite-plugin-pwa`, diseño mobile-first, tipografía `Plus Jakarta Sans`, íconos limpios/transparentes y soporte offline/instalación en móvil.
- **Backend:** Node.js + Express + paquete `mssql` (pool de conexiones). En producción, Express sirve tanto la API REST (`/api/*`) como los estáticos compilados del frontend (`/server/public`).
- **Base de Datos:** Azure SQL Database (T-SQL).
- **Infraestructura y Seguridad:** Despliegue en Azure App Service desde GitHub. Todas las credenciales de conexión (`DB_SERVER`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `PORT`) se leen exclusivamente desde variables de entorno (`process.env` / `.env` ignorado en Git). Nunca hardcodear secretos ni connection strings.

## 3. Reglas de Negocio y Flujos de Carga
Toda operación tiene una cabecera común y luego se ramifica en **4 tipos de movimiento** excluyentes:

### Cabecera Común (Paso 1)
- **Usuario que carga (`SOY`):** Selección única desde catálogo (`DIEC SAS`, `ALEN GARCIA`, `DAVID`, `NATANIEL`, `PAMELA`, `ROBERT`). Persistir el último usuario seleccionado en `localStorage` para agilizar cargas sucesivas.
- **Fecha de la operación:** Tipo `DATE`, por defecto la fecha actual (`hoy`), editable.
- **Tipo de movimiento (`QUIERO CARGAR`):** Selección única entre las 4 ramas siguientes.

---

### Rama 1: `EGRESO_MATERIALES` (Egresos Materiales)
- **Destino del gasto (Cliente):** Selección única desde catálogo (`DIEC SAS`, `U CATÓLICA`, `CIENCIAS ECONÓMICAS`, `ECOGAS`, `HOSPITAL PRIVADO`, `RINALDO RUSCONNI`, `SANTIAGO ALTA GRACIA`, `SAN NICOLÁS`, `SCANIA`, `OTROS CLIENTES`).
- **Obra (`OBRA DE...`):** Autocompletado/selector de obras vinculadas al cliente seleccionado + opción de texto libre para obras nuevas (ej. *Resonador*, *Habitación 312*, *Guardia*).
- **Rubro de materiales (`COMPRÉ MATERIALES` - obligatorio):** `ALBAÑILERÍA`, `ALQUILER HERRAMIENTAS - ANDAMIOS`, `ARIDOS`, `CARPINTERÍAS DE MADERA`, `CARPINTERÍAS METÁLICAS`, `DURLOCK CONSTRUCCIÓN EN SECO`, `ELECTRICIDAD`, `FERRETERÍA`, `HIERROS`, `HERRAMIENTAS`, `HORMIGÓN ELABORADO`, `PINTURA`, `PLOMERÍA`, `OTROS`.
- **Detalle de compra:** Texto libre (obligatorio si elige `OTROS`, opcional en el resto).
- **Nombre del comercio:** Texto libre opcional.
- **Bloque financiero:** `MONTO` (entero obligatorio), `PAGUÉ CON` (`DÉBITO`, `EFECTIVO`, `E CHEQ`, `TARJETA DE CRÉDITO`, `TRANSFERENCIA / MERCADO PAGO`), `ORIGEN DE LA PLATA` (`FONDOS PROPIOS`, `CAJA CHICA o DIEC SAS`).

---

### Rama 2: `EGRESO_MANO_OBRA` (Egresos Mano de Obra)
- **Destino del gasto (Cliente - obligatorio):** `DIEC SAS`, `HOSPITAL PRIVADO`, `HOSPITAL SAN ROQUE`, `U CATÓLICA`, `CIENCIAS ECONÓMICAS`, `RINALDO RUSCONNI`, `SANTIAGO ALTA GRACIA`, `ZOCCO MENDIOLAZA`, `OTROS CLIENTES`.
- **Obra (`OBRA DE...` - obligatorio):** Selector por cliente o texto libre.
- **Pago a (Prestador - obligatorio):** `ALEN GARCIA`, `DANI DÍAZ (CAPATAZ)`, `FERNANDO HERRERA (CAPATAZ ALTA GRACIA)`, `GILBERTO (PLOMERO)`, `JEREMÍAS MARTÍNEZ (CAPATAZ)`, `JERE HIPPIE LUDUEÑA`, `MATEO YUFRA`, `NICOLÁS REVOL LOPEZ`, `OTROS`.
- **Nombre del operario / empresa:** Texto libre (mostrar y exigir cuando `Pago a = OTROS`, opcional en el resto).
- **Detalle de pago:** Texto libre opcional.
- **Bloque financiero:** `MONTO` (entero obligatorio), `PAGUÉ CON` (`EFECTIVO`, `TRANSFERENCIA`), `ORIGEN DE LA PLATA` (`FONDOS PROPIOS`, `CAJA CHICA o DIEC SAS`).

---

### Rama 3: `GASTO_MOVIMIENTO_DIEC` (Gastos y Mantenimiento DIEC)
El usuario elige primero una **subcategoría** excluyente:
1. **Gastos Logística DIEC:** Rubro (`COMBUSTIBLE`, `ESTACIONAMIENTO`, `PEAJE`, `BAR-COMIDA-GASEOSAS`, `TRANSPORTES FLETE-TAXI-ETC`, `OTRO`) + `Detalle del gasto logística`.
2. **Movimientos Internos (`ENTREGUÉ A`):** Persona receptora (`DIEC SAS`, `ALEN GARCIA`, `DAVID`, `NATANIEL`, `PAMELA`, `ROBERT`) + `Detalle del movimiento interno`.
3. **Administración DIEC:** Rubro (`CONTADORA`, `DEPÓSITO - COCHERA`, `IMPUESTO MUNICIPAL`, `INGRESOS BRUTOS - ARCA`, `IVA - ARCA`, `MONOTRIBUTO - AUTÓNOMO`, `REDES SOCIALES`, `SEGUROS ICBC`, `X COMPRAS TERCEROS IVA`, `OTRO`) + `Detalle de gasto fijo`.
- **Bloque financiero:** `MONTO` (entero obligatorio), `PAGUÉ CON` (`EFECTIVO`, `DÉBITO`, `TRANSFERENCIA`), `DE DONDE SAQUÉ EL DINERO` (`FONDOS PROPIOS`, `CAJA CHICA o DIEC SAS`).

---

### Rama 4: `INGRESO` (Ingresos)
- **Recibí de (obligatorio):** `DIEC SAS`, `DAVID`, `NATANIEL`, `PAMELA`, `ROBERT`, `CLIENTES`.
- **Quién me entregó el dinero:** Texto libre (obligatorio si `Recibí de = CLIENTES`, opcional en el resto).
- **Concepto de:** `ANTICIPO OBRA`, `SALDO OBRA`, `CAJA CHICA - RECUPERO DE APORTE`, `MIS HONORARIOS`, `OTROS`.
- **Monto (obligatorio):** Entero sin decimales.
- **Forma de ingreso (obligatorio):** `EFECTIVO`, `TRANSFERENCIA - ACREDITACIÓN CHEQUE`, `DOLARES`.
- **Detalle / Para qué me dieron el dinero:** Texto libre opcional.

## 4. Directrices de UX/UI y Validación de Datos
- **Mobile-First real:** Botones y tarjetas táctiles grandes (mínimo `44px` de alto), navegación clara por pasos sin scroll infinito, sin tablas anchas.
- **Normalización de entidades:** Mantener nombres unificados en base de datos (`PAMELA` en lugar de `PAME`, `RINALDO RUSCONNI` en lugar de `RINALDO`, `DIEC SAS` en lugar de `DIEC`) para no fragmentar métricas en **DIEC view**.
- **Inputs numéricos de monto:** Usar teclado numérico móvil (`inputMode="numeric"`), formatear visualmente con separador de miles mientras el usuario escribe, y enviar/almacenar siempre un número entero limpio (`BIGINT` / `INT` en SQL, sin puntos, comas ni decimales).
- **Campos condicionales:** Mostrar inputs de texto libre (`OTROS`, `Nombre del operario`, `Quién entregó el dinero`) de forma dinámica cuando corresponda para mantener la interfaz limpia.
- **Transacciones y errores:** Validar todos los payloads en el backend antes de ejecutar `INSERT` en Azure SQL y devolver mensajes de error claros en español.
