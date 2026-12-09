import { useEffect, useMemo, useState } from 'react';

const RAMAS = [
  { id: 'EGRESO_MATERIALES', label: 'Materiales' },
  { id: 'EGRESO_MANO_OBRA', label: 'Mano de Obra' },
  { id: 'GASTO_MOVIMIENTO_DIEC', label: 'Gasto / Mov. DIEC' },
  { id: 'INGRESO', label: 'Ingreso' }
];

const SUBCATEGORIAS_DIEC = [
  { id: 'GASTOS_LOGISTICA', label: 'Gastos logística' },
  { id: 'MOVIMIENTOS_INTERNOS', label: 'Movimientos internos (entregué a)' },
  { id: 'ADMINISTRACION', label: 'Administración' }
];

const hoyISO = () => new Date().toISOString().split('T')[0];

export default function App() {
  const [tab, setTab] = useState('cargar');
  const [catalogos, setCatalogos] = useState({
    usuarios: [],
    clientes: [],
    obras: [],
    rubrosMateriales: [],
    prestadores: [],
    entidadesInternas: [],
    mediosPago: [],
    origenesFondos: []
  });
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Estado del formulario
  const [usuarioId, setUsuarioId] = useState(() => localStorage.getItem('diec_usuario_id') || '');
  const [fecha, setFecha] = useState(hoyISO);
  const [tipoMovimiento, setTipoMovimiento] = useState('EGRESO_MATERIALES');

  const [clienteId, setClienteId] = useState('');
  const [obraId, setObraId] = useState('');
  const [rubroMaterialId, setRubroMaterialId] = useState('');
  const [comercio, setComercio] = useState('');
  const [prestadorId, setPrestadorId] = useState('');
  const [subcategoriaDiec, setSubcategoriaDiec] = useState('GASTOS_LOGISTICA');
  const [entidadInternaId, setEntidadInternaId] = useState('');
  const [recibiDe, setRecibiDe] = useState('');
  const [quienEntrego, setQuienEntrego] = useState('');
  const [conceptoIngreso, setConceptoIngreso] = useState('');

  const [detalle, setDetalle] = useState('');
  const [monto, setMonto] = useState('');
  const [medioPagoId, setMedioPagoId] = useState('');
  const [origenFondosId, setOrigenFondosId] = useState('');

  const cargarDatos = async () => {
    try {
      const [resCat, resMov] = await Promise.all([
        fetch('/api/catalogos'),
        fetch('/api/movimientos?limit=30')
      ]);
      const dataCat = await resCat.json();
      const dataMov = await resMov.json();

      if (resCat.ok) setCatalogos(dataCat);
      if (resMov.ok) setMovimientos(dataMov);
    } catch {
      setFeedback({ type: 'error', text: 'No se pudo conectar con el servidor.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const obrasFiltradas = useMemo(() => {
    if (!clienteId) return [];
    return catalogos.obras.filter((o) => String(o.cliente_id) === String(clienteId));
  }, [catalogos.obras, clienteId]);

  const handleUsuarioChange = (val) => {
    setUsuarioId(val);
    localStorage.setItem('diec_usuario_id', val);
  };

  const handleClienteChange = (val) => {
    setClienteId(val);
    setObraId('');
  };

  const limpiarCamposRama = () => {
    setRubroMaterialId('');
    setComercio('');
    setPrestadorId('');
    setEntidadInternaId('');
    setRecibiDe('');
    setQuienEntrego('');
    setConceptoIngreso('');
    setDetalle('');
    setMonto('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    const payload = {
      fecha,
      usuario_id: usuarioId,
      tipo_movimiento: tipoMovimiento,
      monto: Number(monto),
      cliente_id: ['EGRESO_MATERIALES', 'EGRESO_MANO_OBRA'].includes(tipoMovimiento) ? clienteId : null,
      obra_id: ['EGRESO_MATERIALES', 'EGRESO_MANO_OBRA'].includes(tipoMovimiento) ? obraId : null,
      rubro_material_id: tipoMovimiento === 'EGRESO_MATERIALES' ? rubroMaterialId : null,
      comercio: tipoMovimiento === 'EGRESO_MATERIALES' ? comercio : null,
      prestador_id: tipoMovimiento === 'EGRESO_MANO_OBRA' ? prestadorId : null,
      subcategoria_diec: tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' ? subcategoriaDiec : null,
      entidad_interna_id: tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' ? entidadInternaId : null,
      recibi_de: tipoMovimiento === 'INGRESO' ? recibiDe : null,
      quien_entrego: tipoMovimiento === 'INGRESO' ? quienEntrego : null,
      concepto_ingreso: tipoMovimiento === 'INGRESO' ? conceptoIngreso : null,
      detalle,
      medio_pago_id: medioPagoId,
      origen_fondos_id: tipoMovimiento !== 'INGRESO' ? origenFondosId : null
    };

    try {
      const res = await fetch('/api/movimientos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Error al registrar.' });
      } else {
        setFeedback({ type: 'success', text: `Movimiento #${data.id} guardado.` });
        limpiarCamposRama();
        cargarDatos();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar el movimiento.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="app-shell">
        <p style={{ padding: '40px 0', textAlign: 'center', color: '#64748b' }}>
          Cargando DIEC core...
        </p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-badge">DIEC core</span>
          <span className="brand-sub">Registro Operativo</span>
        </div>
      </header>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'cargar' ? 'active' : ''}`}
          onClick={() => setTab('cargar')}
        >
          Nuevo Movimiento
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'historial' ? 'active' : ''}`}
          onClick={() => setTab('historial')}
        >
          Últimos ({movimientos.length})
        </button>
      </div>

      {feedback && (
        <div className={`alert ${feedback.type}`}>{feedback.text}</div>
      )}

      {tab === 'cargar' ? (
        <form onSubmit={handleSubmit}>
          {/* CABECERA */}
          <div className="card">
            <div className="section-title">1. Cabecera</div>
            <div className="row-2">
              <div className="field">
                <label>Soy *</label>
                <select
                  required
                  value={usuarioId}
                  onChange={(e) => handleUsuarioChange(e.target.value)}
                >
                  <option value="">Seleccionar...</option>
                  {catalogos.usuarios.map((u) => (
                    <option key={u.id} value={u.id}>{u.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Fecha *</label>
                <input
                  type="date"
                  required
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label>Tipo de Movimiento *</label>
              <div className="rama-grid">
                {RAMAS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`rama-pill ${tipoMovimiento === r.id ? 'selected' : ''}`}
                    onClick={() => setTipoMovimiento(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CAMPOS ESPECÍFICOS POR RAMA */}
          <div className="card">
            <div className="section-title">2. Detalle Operativo</div>

            {(tipoMovimiento === 'EGRESO_MATERIALES' || tipoMovimiento === 'EGRESO_MANO_OBRA') && (
              <>
                <div className="field">
                  <label>Cliente *</label>
                  <select
                    required
                    value={clienteId}
                    onChange={(e) => handleClienteChange(e.target.value)}
                  >
                    <option value="">Seleccionar cliente...</option>
                    {catalogos.clientes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Obra *</label>
                  <select
                    required
                    disabled={!clienteId}
                    value={obraId}
                    onChange={(e) => setObraId(e.target.value)}
                  >
                    <option value="">
                      {clienteId ? 'Seleccionar obra...' : 'Elegí un cliente primero'}
                    </option>
                    {obrasFiltradas.map((o) => (
                      <option key={o.id} value={o.id}>{o.nombre}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {tipoMovimiento === 'EGRESO_MATERIALES' && (
              <>
                <div className="field">
                  <label>Rubro de Materiales *</label>
                  <select
                    required
                    value={rubroMaterialId}
                    onChange={(e) => setRubroMaterialId(e.target.value)}
                  >
                    <option value="">Seleccionar rubro...</option>
                    {catalogos.rubrosMateriales.map((r) => (
                      <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Comercio / Proveedor</label>
                  <input
                    type="text"
                    placeholder="Ej: Casa de Electricidad / Corralón"
                    value={comercio}
                    onChange={(e) => setComercio(e.target.value)}
                  />
                </div>
              </>
            )}

            {tipoMovimiento === 'EGRESO_MANO_OBRA' && (
              <div className="field">
                <label>Prestador / Operario / Empresa *</label>
                <select
                  required
                  value={prestadorId}
                  onChange={(e) => setPrestadorId(e.target.value)}
                >
                  <option value="">Seleccionar prestador...</option>
                  {catalogos.prestadores.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
            )}

            {tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' && (
              <>
                <div className="field">
                  <label>Subcategoría *</label>
                  <select
                    required
                    value={subcategoriaDiec}
                    onChange={(e) => setSubcategoriaDiec(e.target.value)}
                  >
                    {SUBCATEGORIAS_DIEC.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Rubro o Persona (Entregué a) *</label>
                  <select
                    required
                    value={entidadInternaId}
                    onChange={(e) => setEntidadInternaId(e.target.value)}
                  >
                    <option value="">Seleccionar...</option>
                    {catalogos.entidadesInternas.map((ent) => (
                      <option key={ent.id} value={ent.id}>{ent.nombre}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {tipoMovimiento === 'INGRESO' && (
              <>
                <div className="field">
                  <label>Recibí de *</label>
                  <input
                    type="text"
                    required
                    placeholder="Cliente o entidad que paga"
                    value={recibiDe}
                    onChange={(e) => setRecibiDe(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Quién entregó</label>
                  <input
                    type="text"
                    placeholder="Persona física que entregó"
                    value={quienEntrego}
                    onChange={(e) => setQuienEntrego(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Concepto *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Anticipo obra / Certificado 1"
                    value={conceptoIngreso}
                    onChange={(e) => setConceptoIngreso(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="field">
              <label>Detalle / Observaciones</label>
              <textarea
                rows="2"
                placeholder="Descripción breve del movimiento..."
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
              />
            </div>
          </div>

          {/* IMPORTES Y MEDIOS */}
          <div className="card">
            <div className="section-title">3. Importe y Fondos</div>

            <div className="field">
              <label>Monto Entero ($) *</label>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                required
                className="monto-input"
                placeholder="0"
                value={monto}
                onChange={(e) => setMonto(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="field">
              <label>{tipoMovimiento === 'INGRESO' ? 'Forma de Ingreso *' : 'Medio de Pago *'}</label>
              <select
                required
                value={medioPagoId}
                onChange={(e) => setMedioPagoId(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {catalogos.mediosPago.map((m) => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            </div>

            {tipoMovimiento !== 'INGRESO' && (
              <div className="field">
                <label>Origen de Fondos *</label>
                <select
                  required
                  value={origenFondosId}
                  onChange={(e) => setOrigenFondosId(e.target.value)}
                >
                  <option value="">Seleccionar cuenta / caja...</option>
                  {catalogos.origenesFondos.map((o) => (
                    <option key={o.id} value={o.id}>{o.nombre}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Registrar Movimiento'}
          </button>
        </form>
      ) : (
        <div className="card">
          <div className="section-title">Últimos Movimientos</div>
          {movimientos.length === 0 ? (
            <p className="mov-meta">Todavía no hay movimientos registrados.</p>
          ) : (
            movimientos.map((m) => (
              <div key={m.id} className="mov-item">
                <div>
                  <div className="mov-title">
                    {m.tipo_movimiento.replace(/_/g, ' ')}
                  </div>
                  <div className="mov-meta">
                    {new Date(m.fecha).toLocaleDateString('es-AR')} • {m.usuario}
                    {m.obra ? ` • ${m.obra}` : ''}
                    {m.entidad_interna ? ` • ${m.entidad_interna}` : ''}
                    {m.recibi_de ? ` • ${m.recibi_de}` : ''}
                    {m.detalle ? ` — ${m.detalle}` : ''}
                  </div>
                </div>
                <div className={`mov-amount ${m.tipo_movimiento === 'INGRESO' ? 'in' : 'out'}`}>
                  {m.tipo_movimiento === 'INGRESO' ? '+' : '-'}$
                  {Number(m.monto_absoluto).toLocaleString('es-AR')}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}