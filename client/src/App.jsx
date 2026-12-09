import { useEffect, useMemo, useState } from 'react';

const RAMAS = [
  { id: 'EGRESO_MATERIALES', label: 'Materiales' },
  { id: 'EGRESO_MANO_OBRA', label: 'Mano de Obra' },
  { id: 'GASTO_MOVIMIENTO_DIEC', label: 'Gasto / Mov. DIEC' },
  { id: 'INGRESO', label: 'Ingreso' }
];

const MEDIOS_PAGO = [
  { id: 'TRANSFERENCIA', label: 'Transferencia' },
  { id: 'EFECTIVO', label: 'Efectivo' },
  { id: 'DEBITO', label: 'Débito' },
  { id: 'TARJETA_CREDITO', label: 'Tarjeta de Crédito' },
  { id: 'E_CHEQ', label: 'E-Cheq' },
  { id: 'DOLARES', label: 'Dólares (USD)' }
];

const ORIGENES_FONDOS = [
  { id: 'CAJA_CHICA_DIEC_SAS', label: 'Caja Chica DIEC SAS' },
  { id: 'FONDOS_PROPIOS', label: 'Fondos Propios' }
];

const SUBTIPOS_DIEC = [
  { id: 'LOGISTICA', label: 'Logística' },
  { id: 'MOVIMIENTO_INTERNO', label: 'Movimiento Interno (Entregué a)' },
  { id: 'ADMINISTRACION', label: 'Administración' }
];

const hoyISO = () => new Date().toISOString().split('T')[0];

export default function App() {
  const [tab, setTab] = useState('cargar');
  const [catalogos, setCatalogos] = useState({
    usuarios: [],
    destinos: [],
    obras: [],
    rubros: [],
    prestadores: []
  });
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [usuarioId, setUsuarioId] = useState(() => localStorage.getItem('diec_usuario_id') || '');
  const [fechaOperacion, setFechaOperacion] = useState(hoyISO);
  const [tipoMovimiento, setTipoMovimiento] = useState('EGRESO_MATERIALES');

  const [destinoId, setDestinoId] = useState('');
  const [obraId, setObraId] = useState('');
  const [obraTextoLibre, setObraTextoLibre] = useState('');
  const [rubroId, setRubroId] = useState('');
  const [comercioNombre, setComercioNombre] = useState('');
  const [prestadorId, setPrestadorId] = useState('');
  const [operarioEmpresaLibre, setOperarioEmpresaLibre] = useState('');
  const [subtipoDiec, setSubtipoDiec] = useState('LOGISTICA');
  const [entregadoAUsuarioId, setEntregadoAUsuarioId] = useState('');
  const [recibidoDeTipo, setRecibidoDeTipo] = useState('CLIENTE');
  const [recibidoDeUsuarioId, setRecibidoDeUsuarioId] = useState('');
  const [quienEntregoLibre, setQuienEntregoLibre] = useState('');

  const [detalle, setDetalle] = useState('');
  const [montoEntero, setMontoEntero] = useState('');
  const [medioPago, setMedioPago] = useState('TRANSFERENCIA');
  const [origenDestinoFondos, setOrigenDestinoFondos] = useState('CAJA_CHICA_DIEC_SAS');

  const cargarDatos = async () => {
    try {
      const [resCat, resMov] = await Promise.all([
        fetch('/api/catalogos'),
        fetch('/api/movimientos?limit=30')
      ]);
      if (resCat.ok) setCatalogos(await resCat.json());
      if (resMov.ok) setMovimientos(await resMov.json());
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
    if (!destinoId) return [];
    return catalogos.obras.filter((o) => String(o.destino_id) === String(destinoId));
  }, [catalogos.obras, destinoId]);

  const rubrosFiltrados = useMemo(() => {
    const mapaRama = {
      EGRESO_MATERIALES: 'MATERIALES',
      EGRESO_MANO_OBRA: 'MANO_DE_OBRA',
      GASTO_MOVIMIENTO_DIEC: subtipoDiec === 'ADMINISTRACION' ? 'ADMIN_DIEC' : 'LOGISTICA_DIEC',
      INGRESO: 'INGRESOS'
    };
    return catalogos.rubros.filter((r) => r.rama === mapaRama[tipoMovimiento]);
  }, [catalogos.rubros, tipoMovimiento, subtipoDiec]);

  const handleUsuarioChange = (val) => {
    setUsuarioId(val);
    localStorage.setItem('diec_usuario_id', val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    const esObra = ['EGRESO_MATERIALES', 'EGRESO_MANO_OBRA'].includes(tipoMovimiento);
    const esIngreso = tipoMovimiento === 'INGRESO';

    const payload = {
      fecha_operacion: fechaOperacion,
      usuario_id: usuarioId,
      tipo_movimiento: tipoMovimiento,
      monto_entero: Number(montoEntero),
      medio_pago: medioPago,
      origen_destino_fondos: origenDestinoFondos,
      detalle,
      destino_id: esObra || (esIngreso && recibidoDeTipo === 'CLIENTE') ? destinoId : null,
      obra_id: esObra && obraId !== 'OTRA' ? obraId : null,
      obra_texto_libre: esObra && obraId === 'OTRA' ? obraTextoLibre : null,
      rubro_id: !(tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' && subtipoDiec === 'MOVIMIENTO_INTERNO') ? rubroId : null,
      comercio_nombre: tipoMovimiento === 'EGRESO_MATERIALES' ? comercioNombre : null,
      prestador_id: tipoMovimiento === 'EGRESO_MANO_OBRA' && prestadorId !== 'OTRO' ? prestadorId : null,
      operario_empresa_libre: tipoMovimiento === 'EGRESO_MANO_OBRA' && prestadorId === 'OTRO' ? operarioEmpresaLibre : null,
      subtipo_diec: tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' ? subtipoDiec : null,
      entregado_a_usuario_id: tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' && subtipoDiec === 'MOVIMIENTO_INTERNO' ? entregadoAUsuarioId : null,
      recibido_de_tipo: esIngreso ? recibidoDeTipo : null,
      recibido_de_usuario_id: esIngreso && recibidoDeTipo === 'USUARIO_INTERNO' ? recibidoDeUsuarioId : null,
      quien_entrego_libre: esIngreso ? quienEntregoLibre : null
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
        setFeedback({ type: 'success', text: `Movimiento #${data.id} guardado en Azure SQL.` });
        setMontoEntero('');
        setDetalle('');
        setComercioNombre('');
        setQuienEntregoLibre('');
        cargarDatos();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar.' });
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

      {feedback && <div className={`alert ${feedback.type}`}>{feedback.text}</div>}

      {tab === 'cargar' ? (
        <form onSubmit={handleSubmit}>
          <div className="card">
            <div className="section-title">1. Cabecera</div>
            <div className="row-2">
              <div className="field">
                <label>Soy *</label>
                <select required value={usuarioId} onChange={(e) => handleUsuarioChange(e.target.value)}>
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
                  value={fechaOperacion}
                  onChange={(e) => setFechaOperacion(e.target.value)}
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
                    onClick={() => {
                      setTipoMovimiento(r.id);
                      setRubroId('');
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-title">2. Detalle Operativo</div>

            {(tipoMovimiento === 'EGRESO_MATERIALES' || tipoMovimiento === 'EGRESO_MANO_OBRA') && (
              <>
                <div className="field">
                  <label>Destino / Cliente *</label>
                  <select
                    required
                    value={destinoId}
                    onChange={(e) => {
                      setDestinoId(e.target.value);
                      setObraId('');
                    }}
                  >
                    <option value="">Seleccionar cliente...</option>
                    {catalogos.destinos.map((d) => (
                      <option key={d.id} value={d.id}>{d.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Obra *</label>
                  <select required disabled={!destinoId} value={obraId} onChange={(e) => setObraId(e.target.value)}>
                    <option value="">{destinoId ? 'Seleccionar obra...' : 'Elegí un cliente primero'}</option>
                    {obrasFiltradas.map((o) => (
                      <option key={o.id} value={o.id}>{o.nombre}</option>
                    ))}
                    {destinoId && <option value="OTRA">+ Escribir obra nueva...</option>}
                  </select>
                </div>

                {obraId === 'OTRA' && (
                  <div className="field">
                    <label>Nombre de la Obra *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Tablero General Piso 2"
                      value={obraTextoLibre}
                      onChange={(e) => setObraTextoLibre(e.target.value)}
                    />
                  </div>
                )}
              </>
            )}

            {tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' && (
              <>
                <div className="field">
                  <label>Subtipo DIEC *</label>
                  <select
                    required
                    value={subtipoDiec}
                    onChange={(e) => {
                      setSubtipoDiec(e.target.value);
                      setRubroId('');
                    }}
                  >
                    {SUBTIPOS_DIEC.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {subtipoDiec === 'MOVIMIENTO_INTERNO' && (
                  <div className="field">
                    <label>Entregué a *</label>
                    <select
                      required
                      value={entregadoAUsuarioId}
                      onChange={(e) => setEntregadoAUsuarioId(e.target.value)}
                    >
                      <option value="">Seleccionar persona...</option>
                      {catalogos.usuarios.map((u) => (
                        <option key={u.id} value={u.id}>{u.nombre}</option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {tipoMovimiento === 'INGRESO' && (
              <>
                <div className="field">
                  <label>Recibí de (Tipo) *</label>
                  <select
                    required
                    value={recibidoDeTipo}
                    onChange={(e) => setRecibidoDeTipo(e.target.value)}
                  >
                    <option value="CLIENTE">Cliente / Destino</option>
                    <option value="USUARIO_INTERNO">Usuario Interno DIEC</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>

                {recibidoDeTipo === 'CLIENTE' && (
                  <div className="field">
                    <label>Cliente *</label>
                    <select required value={destinoId} onChange={(e) => setDestinoId(e.target.value)}>
                      <option value="">Seleccionar cliente...</option>
                      {catalogos.destinos.map((d) => (
                        <option key={d.id} value={d.id}>{d.nombre}</option>
                      ))}
                    </select>
                  </div>
                )}

                {recibidoDeTipo === 'USUARIO_INTERNO' && (
                  <div className="field">
                    <label>Usuario *</label>
                    <select
                      required
                      value={recibidoDeUsuarioId}
                      onChange={(e) => setRecibidoDeUsuarioId(e.target.value)}
                    >
                      <option value="">Seleccionar usuario...</option>
                      {catalogos.usuarios.map((u) => (
                        <option key={u.id} value={u.id}>{u.nombre}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="field">
                  <label>Quién entregó (Nombre / Referencia)</label>
                  <input
                    type="text"
                    placeholder="Ej: Administración Hospital / Transferencia"
                    value={quienEntregoLibre}
                    onChange={(e) => setQuienEntregoLibre(e.target.value)}
                  />
                </div>
              </>
            )}

            {!(tipoMovimiento === 'GASTO_MOVIMIENTO_DIEC' && subtipoDiec === 'MOVIMIENTO_INTERNO') && (
              <div className="field">
                <label>Rubro / Categoría *</label>
                <select required value={rubroId} onChange={(e) => setRubroId(e.target.value)}>
                  <option value="">Seleccionar rubro...</option>
                  {rubrosFiltrados.map((r) => (
                    <option key={r.id} value={r.id}>{r.nombre}</option>
                  ))}
                </select>
              </div>
            )}

            {tipoMovimiento === 'EGRESO_MATERIALES' && (
              <div className="field">
                <label>Comercio / Proveedor</label>
                <input
                  type="text"
                  placeholder="Ej: Casa de Electricidad / Corralón"
                  value={comercioNombre}
                  onChange={(e) => setComercioNombre(e.target.value)}
                />
              </div>
            )}

            {tipoMovimiento === 'EGRESO_MANO_OBRA' && (
              <>
                <div className="field">
                  <label>Prestador / Operario *</label>
                  <select required value={prestadorId} onChange={(e) => setPrestadorId(e.target.value)}>
                    <option value="">Seleccionar prestador...</option>
                    {catalogos.prestadores.map((p) => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                    <option value="OTRO">+ Otro operario / empresa...</option>
                  </select>
                </div>

                {prestadorId === 'OTRO' && (
                  <div className="field">
                    <label>Nombre Operario / Empresa *</label>
                    <input
                      type="text"
                      required
                      placeholder="Nombre completo o razón social"
                      value={operarioEmpresaLibre}
                      onChange={(e) => setOperarioEmpresaLibre(e.target.value)}
                    />
                  </div>
                )}
              </>
            )}

            <div className="field">
              <label>Detalle / Observaciones</label>
              <textarea
                rows="2"
                placeholder="Descripción breve..."
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
              />
            </div>
          </div>

          <div className="card">
            <div className="section-title">3. Importe y Fondos</div>

            <div className="field">
              <label>Monto Entero *</label>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                required
                className="monto-input"
                placeholder="0"
                value={montoEntero}
                onChange={(e) => setMontoEntero(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div className="row-2">
              <div className="field">
                <label>Medio de Pago *</label>
                <select required value={medioPago} onChange={(e) => setMedioPago(e.target.value)}>
                  {MEDIOS_PAGO.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>{tipoMovimiento === 'INGRESO' ? 'Destino Fondos *' : 'Origen Fondos *'}</label>
                <select
                  required
                  value={origenDestinoFondos}
                  onChange={(e) => setOrigenDestinoFondos(e.target.value)}
                >
                  {ORIGENES_FONDOS.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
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
                  <div className="mov-title">{m.tipo_movimiento.replace(/_/g, ' ')}</div>
                  <div className="mov-meta">
                    {new Date(m.fecha_operacion).toLocaleDateString('es-AR')} • {m.usuario_carga}
                    {m.destino_cliente ? ` • ${m.destino_cliente}` : ''}
                    {m.obra ? ` (${m.obra})` : ''}
                    {m.prestador ? ` • ${m.prestador}` : ''}
                    {m.entregado_a_usuario ? ` → ${m.entregado_a_usuario}` : ''}
                    {m.detalle ? ` — ${m.detalle}` : ''}
                  </div>
                </div>
                <div className={`mov-amount ${m.tipo_movimiento === 'INGRESO' ? 'in' : 'out'}`}>
                  {m.tipo_movimiento === 'INGRESO' ? '+' : '-'}$
                  {Number(m.monto_entero).toLocaleString('es-AR')}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}