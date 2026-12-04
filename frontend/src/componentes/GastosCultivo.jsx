import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import conexion from "../api/api";

export default function GastosCultivo() {
    const navigate = useNavigate();
    const [cultivos, setCultivos] = useState([]);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [gastos, setGastos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [filtroCultivo, setFiltroCultivo] = useState('');

    const [formData, setFormData] = useState({
        cultivo: '',
        fecha_gasto: '',
        categoria: '',
        monto: '',
        observaciones: ''
    });

    useEffect(() => {
        const usuarioGuardado = sessionStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        obtenerDatos();
    }, [navigate]);

    const obtenerDatos = async () => {
        try {
            setCargando(true);
            const [resGastos, resCultivos] = await Promise.all([
                conexion.get('gastos/'),
                conexion.get('cultivos/')
            ]);
            setGastos(resGastos.data);
            setCultivos(resCultivos.data);
        } catch (error) {
            console.error('Error al cargar la información de gastos: ', error);
            console.error('Status:', error.response?.status, 'Datos:', error.response?.data);
            setMensaje({ tipo: 'danger', texto: 'No se pudo cargar la información de gastos.' });
        } finally {
            setCargando(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({ tipo: '', texto: '' });

        const cultivoSeleccionado = cultivos.find(
            c => String(c.id_cultivos) === String(formData.cultivo)
        );
        if (cultivoSeleccionado && cultivoSeleccionado.fecha_siembra) {
            const fechaGasto = formData.fecha_gasto.split('T')[0];
            if (fechaGasto < cultivoSeleccionado.fecha_siembra) {
                setMensaje({
                    tipo: 'danger',
                    texto: `Error de lógica: No se puede registrar un gasto con fecha anterior a la siembra del cultivo (${cultivoSeleccionado.fecha_siembra}).`
                });
                window.scroll({ top: 0, behavior: 'smooth' });
                return;
            }
        }

        try {
            const datosParaEnviar = {
                cultivo: formData.cultivo,
                fecha_gasto: formData.fecha_gasto,
                categoria: formData.categoria,
                monto: formData.monto,
                observaciones: formData.observaciones || 'sin observaciones'
            };
            await conexion.post('gastos/', datosParaEnviar);
            setMensaje({ tipo: 'success', texto: '¡Gasto registrado exitosamente!' });
            window.scroll({ top: 0, behavior: 'smooth' });
            setFormData({
                cultivo: '',
                fecha_gasto: '',
                categoria: '',
                monto: '',
                observaciones: ''
            });
            obtenerDatos();
        } catch (error) {
            console.error('Detalles del error: ', error.response?.data);
            const errorData = error.response?.data;
            let detalle = 'Revisa los campos del formulario.';
            if (errorData && typeof errorData === 'object') {
                detalle = Object.entries(errorData)
                    .map(([campo, msgs]) => `${campo}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
                    .join(' | ');
            }
            setMensaje({ tipo: 'danger', texto: detalle });
            window.scroll({ top: 0, behavior: 'smooth' });
        }
    };

    const eliminarGasto = async (id) => {
        if (!window.confirm('¿Seguro que deseas eliminar este gasto?')) return;
        try {
            await conexion.delete(`gastos/${id}/`);
            setMensaje({ tipo: 'success', texto: 'Gasto eliminado correctamente.' });
            obtenerDatos();
        } catch (error) {
            console.error('Error al eliminar: ', error.response?.data);
            setMensaje({ tipo: 'danger', texto: 'No se pudo eliminar el gasto.' });
        }
    };

    // Se muestran todos los cultivos (sin filtrar por estado)
    const cultivosDisponibles = cultivos;

    const gastosFiltrados = filtroCultivo
        ? gastos.filter((g) => String(g.cultivo) === String(filtroCultivo))
        : gastos;

    const cultivoActual = cultivos.find(
        c => String(c.id_cultivos) === String(formData.cultivo)
    );
    const fechaMinima = cultivoActual ? cultivoActual.fecha_siembra : '';

    const totalGastosMonto = gastosFiltrados.reduce((acc, g) => acc + parseFloat(g.monto || 0), 0);
    const totalRegistro = gastosFiltrados.length;
    const promedioGasto = totalRegistro > 0 ? (totalGastosMonto / totalRegistro).toFixed(2) : '0.00';

    return (
        <div className="container my-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-success mb-1">💰 Control de Gastos</h2>
                    <p className="text-muted mb-0">Gestión de insumos, nutrientes, mantenimiento y costos operativos.</p>
                </div>
            </div>

            {mensaje.texto && (
                <div className={`alert alert-${mensaje.tipo} alert-dismissible fade show`} role="alert">
                    {mensaje.texto}
                    <button type="button" className="btn-close" onClick={() => setMensaje({ tipo: '', texto: '' })}></button>
                </div>
            )}

            <div className="row g-4">
                {/* Formulario */}
                <div className="col-lg-4">
                    <div className="card shadow-sm border-0 rounded-3 sticky-top" style={{ top: '90px' }}>
                        <div className="card-body p-4">
                            <h4 className="fw-bold text-dark mb-3">➕ Registrar Gastos</h4>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Cultivo / Torre</label>
                                    <select className="form-select" name="cultivo" value={formData.cultivo} onChange={handleChange} required>
                                        <option value="" disabled hidden>-- Selecciona un Cultivo --</option>
                                        {cultivosDisponibles.map((c) => (
                                            <option key={c.id_cultivos} value={c.id_cultivos}>
                                                {c.nombre_tipo} - {c.ubicacion_torre}{c.estado ? ` (${c.estado})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Fecha de Gasto</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="fecha_gasto"
                                        value={formData.fecha_gasto}
                                        onChange={handleChange}
                                        min={fechaMinima || undefined}
                                        required
                                    />
                                    {fechaMinima && (
                                        <small className="text-muted">
                                            No se permiten gastos anteriores a la siembra ({fechaMinima}).
                                        </small>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Categoría de Gastos</label>
                                    <select className="form-select" name="categoria" value={formData.categoria} onChange={handleChange} required>
                                        <option value="">-- Selecciona una Categoría --</option>
                                        <option value="Nutrientes y Soluciones">Nutrientes y Soluciones</option>
                                        <option value="Semillas / Plántulas">Semillas / Plántulas</option>
                                        <option value="Mantenimiento y Reparaciones">Mantenimiento y Reparaciones</option>
                                        <option value="Energía y Agua">Energía y Agua</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Monto ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        className="form-control"
                                        name="monto"
                                        value={formData.monto}
                                        onChange={handleChange}
                                        placeholder="ej. 150.50"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Observaciones</label>
                                    <textarea
                                        className="form-control"
                                        name="observaciones"
                                        rows="2"
                                        value={formData.observaciones}
                                        onChange={handleChange}
                                        placeholder="Comentarios sobre el ciclo..."
                                    ></textarea>
                                </div>

                                <div className="d-grid">
                                    <button type="submit" className="btn btn-success fw-bold">
                                        Guardar Gasto
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Resumen e historial */}
                <div className="col-lg-8">
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-primary bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-primary fw-semibold small text-uppercase">Inversión Total</span>
                                <h3 className="fw-bold text-primary my-1">${totalGastosMonto.toFixed(2)}</h3>
                                <small className="text-muted">Gastos Acumulados</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-success fw-semibold small text-uppercase">Registros</span>
                                <h3 className="fw-bold text-success my-1">{totalRegistro}</h3>
                                <small className="text-muted">Transacciones</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-info bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-info fw-semibold small text-uppercase">Gasto Promedio</span>
                                <h3 className="fw-bold text-info my-1">${promedioGasto}</h3>
                                <small className="text-muted">Por transacción</small>
                            </div>
                        </div>
                    </div>

                    <div className="card shadow-sm border-0 rounded-3 p-4">
                        <h4 className="fw-bold text-dark mb-4">📋 Historial de Gastos</h4>

                        <div className="d-flex align-items-center gap-2 mb-3">
                            <label className="form-label fw-semibold text-muted mb-0 small text-nowrap">🔍 Filtrar:</label>
                            <select
                                className="form-select form-select-sm"
                                value={filtroCultivo}
                                onChange={(e) => setFiltroCultivo(e.target.value)}
                            >
                                <option value="">Todos los cultivos</option>
                                {cultivos.map((c) => (
                                    <option key={c.id_cultivos} value={c.id_cultivos}>
                                        {c.nombre_tipo} ({c.ubicacion_torre})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {cargando ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            </div>
                        ) : gastosFiltrados.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <span className="fs-1">💸</span>
                                <p className="mt-2 mb-0">
                                    {filtroCultivo
                                        ? 'No hay gastos registrados para el cultivo seleccionado.'
                                        : 'No hay registros de gastos en el sistema.'}
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Cultivo / Torre</th>
                                            <th>Categoría</th>
                                            <th>Monto</th>
                                            <th>Observaciones</th>
                                            <th className="text-end">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {gastosFiltrados.map((g) => {
                                            const idBuscado = g.cultivo;
                                            const cultivoEncontrado = cultivos.find(
                                                (cultivo) => String(cultivo.id_cultivos) === String(idBuscado)
                                            );
                                            const idRegistro = g.id_gasto;

                                            return (
                                                <tr key={idRegistro}>
                                                    <td className="small">{g.fecha_gasto}</td>
                                                    <td>
                                                        <span className="fw-semibold text-success">
                                                            {cultivoEncontrado
                                                                ? `${cultivoEncontrado.nombre_tipo} (${cultivoEncontrado.ubicacion_torre})`
                                                                : `Torre #${idBuscado || 'Desconocida'}`}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-secondary">{g.categoria}</span>
                                                    </td>
                                                    <td className="fw-bold text-danger">${Number(g.monto).toFixed(2)}</td>
                                                    <td className="small text-muted">{g.observaciones || '-'}</td>
                                                    <td className="text-end">
                                                        <button
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => eliminarGasto(idRegistro)}
                                                            title="Eliminar registro"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}