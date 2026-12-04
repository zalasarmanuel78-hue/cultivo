import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import conexion from "../api/api";

export default function BitacoraRiegos() {
    const navigate = useNavigate();
    const [cultivos, setCultivos] = useState([]);
    const [riegos, setRiegos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [filtroCultivo, setFiltroCultivo] = useState('');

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
            const [resRiegos, resCultivos] = await Promise.all([
                conexion.get('/riego/'),
                conexion.get('/cultivos/')
            ]);
            setRiegos(resRiegos.data);
            setCultivos(resCultivos.data);
        } catch (error) {
            console.error('Error al cargar la bitacora', error);
            setMensaje({ tipo: 'danger', texto: 'No se pudo cargar la información de riegos.' });
        } finally {
            setCargando(false);
        }
    };

    const [formData, setFormData] = useState({
        cultivo: '',
        fecha_riego: '',
        cantidad_agua_litros: '',
        solucion_nutritiva: '',
        observaciones: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({ tipo: '', texto: '' });

        // Validación lógica: fecha no anterior a la siembra
        const cultivoSeleccionado = cultivos.find(
            (c) => String(c.id_cultivos) === String(formData.cultivo)
        );
        if (cultivoSeleccionado && cultivoSeleccionado.fecha_siembra) {
            const fechaRiego = formData.fecha_riego.split('T')[0];
            if (fechaRiego < cultivoSeleccionado.fecha_siembra) {
                setMensaje({
                    tipo: 'danger',
                    texto: `Error de lógica: No se puede registrar un riego con fecha anterior a la siembra del cultivo (${cultivoSeleccionado.fecha_siembra})`
                });
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
        }

        try {
            // datetime-local no incluye segundos; DRF espera ISO 8601 completo
            const fechaConSegundos = formData.fecha_riego.length === 16
                ? `${formData.fecha_riego}:00`
                : formData.fecha_riego;

            // Construir observaciones de forma segura
            const solucionLimpia = (formData.solucion_nutritiva || '').trim() || 'Ninguna';
            const notasLimpias = (formData.observaciones || '').trim() || 'Ninguna';

            const datosParaEnviar = {
                cultivo: formData.cultivo, // ✅ CORREGIDO: en singular para que lo acepte Django
                fecha_hora: fechaConSegundos,
                litros_agua: parseFloat(formData.cantidad_agua_litros),
                observaciones: `Solución: ${solucionLimpia} | Notas: ${notasLimpias}`
            };

            await conexion.post('/riego/', datosParaEnviar);

            setMensaje({ tipo: 'success', texto: '¡Riego registrado exitosamente!' });
            setFormData({
                cultivo: '',
                fecha_riego: '',
                cantidad_agua_litros: '',
                solucion_nutritiva: '',
                observaciones: ''
            });
            obtenerDatos();
        } catch (error) {
            // Manejo robusto de errores
            console.error('Detalles de error: ', error.response?.data);

            const errorData = error.response?.data;
            let mensajeError = 'Revisa los campos del formulario.';

            if (errorData && typeof errorData === 'object' && !Array.isArray(errorData)) {
                mensajeError = Object.entries(errorData)
                    .map(([key, val]) => {
                        const texto = Array.isArray(val)
                            ? val.join(', ')
                            : (typeof val === 'object' ? JSON.stringify(val) : val);
                        return `${key}: ${texto}`;
                    })
                    .join(' | ');
            } else if (typeof errorData === 'string') {
                mensajeError = errorData;
            } else if (Array.isArray(errorData)) {
                mensajeError = errorData.join(', ');
            } else if (error.message) {
                mensajeError = error.message;
            }

            setMensaje({
                tipo: 'danger',
                texto: `Error al registrar el riego. ${mensajeError}`
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const eliminarRiego = async (id) => {
        if (window.confirm('¿Deseas eliminar este registro de riego?')) {
            try {
                await conexion.delete(`/riego/${id}/`);
                setMensaje({ tipo: 'info', texto: 'Registro eliminado correctamente.' });
                obtenerDatos();
            } catch (error) {
                console.error('Error al eliminar: ', error);
                setMensaje({ tipo: 'danger', texto: 'No se pudo eliminar el registro.' });
            }
        }
    };

    const riegosFiltrados = filtroCultivo
        ? riegos.filter((r) => String(r.cultivos) === String(filtroCultivo))
        : riegos;

    const totalLitros = riegosFiltrados.reduce(
        (acc, r) => acc + parseFloat(r.litros_agua || 0), 0
    );
    const totalRiegos = riegosFiltrados.length;
    const promedioLitros = totalRiegos > 0 ? (totalLitros / totalRiegos).toFixed(1) : 0;

    const cultivosDisponibles = cultivos.filter(
        (c) => c.estado === 'En Crecimiento' || c.estado === 'Listo para Cosecha'
    );

    const cultivoActual = cultivos.find(
        (c) => String(c.id_cultivos) === String(formData.cultivo)
    );
    const fechaMinima = cultivoActual ? cultivoActual.fecha_siembra : '';

    return (
        <div className="container my-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-success mb-1">💧 Bitácora de Riego y Nutrición</h2>
                    <p className="text-muted mb-0">Gestión y control de aplicaciones en torres de cultivos</p>
                </div>
            </div>

            {mensaje.texto && (
                <div className={`alert alert-${mensaje.tipo} alert-dismissible fade show`} role="alert">
                    {mensaje.texto}
                    <button type="button" className="btn-close" onClick={() => setMensaje({ tipo: '', texto: '' })}></button>
                </div>
            )}

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm border-0 rounded-3 sticky-top" style={{ top: '90px' }}>
                        <div className="card-body p-4">
                            <h4 className="fw-bold text-dark mb-3">➕ Nuevo Riego</h4>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Cultivo / Torre</label>
                                    <select
                                        className="form-select"
                                        name="cultivo"
                                        value={formData.cultivo}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="" disabled hidden>-- Selecciona un cultivo --</option>
                                        {cultivosDisponibles.map((c) => (
                                            <option key={c.id_cultivos} value={c.id_cultivos}>
                                                {c.nombre_tipo} - {c.ubicacion_torre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Fecha y Hora</label>
                                    <input
                                        type="datetime-local"
                                        className="form-control"
                                        name="fecha_riego"
                                        value={formData.fecha_riego}
                                        onChange={handleChange}
                                        min={fechaMinima ? `${fechaMinima}T00:00` : undefined}
                                        required
                                    />
                                    {fechaMinima && (
                                        <small className="text-muted">
                                            No se permiten riegos anteriores a la siembra ({fechaMinima}).
                                        </small>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Litros de Agua</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        className="form-control"
                                        name="cantidad_agua_litros"
                                        value={formData.cantidad_agua_litros}
                                        onChange={handleChange}
                                        placeholder="Ej. 12.5"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Solución Nutritiva</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="solucion_nutritiva"
                                        value={formData.solucion_nutritiva}
                                        onChange={handleChange}
                                        placeholder="Ej. Fórmula A+B"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Observaciones</label>
                                    <textarea
                                        className="form-control"
                                        name="observaciones"
                                        rows="3"
                                        value={formData.observaciones}
                                        onChange={handleChange}
                                        placeholder="Notas adicionales..."
                                    ></textarea>
                                </div>

                                <div className="d-grid">
                                    <button type="submit" className="btn btn-success fw-bold">
                                        Guardar Registro
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="row g-3 mb-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-primary bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-primary fw-semibold small text-uppercase">Consumo Total</span>
                                <h3 className="fw-bold text-primary my-1">{totalLitros.toFixed(1)} L</h3>
                                <small className="text-muted">Litros de agua/solución</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-success fw-semibold small text-uppercase">Total de Riegos</span>
                                <h3 className="fw-bold text-success my-1">{totalRiegos}</h3>
                                <small className="text-muted">Aplicaciones registradas</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-info bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-info fw-semibold small text-uppercase">Promedio por Riego</span>
                                <h3 className="fw-bold text-info my-1">{promedioLitros} L</h3>
                                <small className="text-muted">Dosis media por evento</small>
                            </div>
                        </div>
                    </div>

                    <div className="card shadow-sm border-0 rounded-3 p-4">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                            <h4 className="fw-bold text-dark mb-0">📋 Historial Registrado</h4>
                            <div className="d-flex align-items-center gap-2">
                                <label className="form-label fw-semibold text-muted mb-0 small text-nowrap">🔍 Filtrar:</label>
                                <select
                                    className="form-select form-select-sm"
                                    value={filtroCultivo}
                                    onChange={(e) => setFiltroCultivo(e.target.value)}
                                >
                                    <option value="">-- Todos los Cultivos --</option>
                                    {cultivos.map((c) => (
                                        <option key={c.id_cultivos} value={c.id_cultivos}>
                                            {c.nombre_tipo} ({c.ubicacion_torre})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {cargando ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            </div>
                        ) : riegosFiltrados.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <span className="fs-1">🌱</span>
                                <p className="mt-2 mb-0">
                                    {filtroCultivo
                                        ? 'No hay registros para el cultivo seleccionado.'
                                        : 'No hay registros de riego en la bitácora.'}
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Cultivo</th>
                                            <th>Agua</th>
                                            <th>Solución</th>
                                            <th>Observaciones</th>
                                            <th className="text-end">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {riegosFiltrados.map((r) => {
                                            const idBuscado = r.cultivo || r.cultivos;
                                            const cultivoEncontrado = cultivos.find(
                                                (c) => String(c.id_cultivos) === String(idBuscado)
                                            );

                                            let solucionTexto = '---';
                                            let notasTexto = '---';
                                            // Compatibilidad: lee "observaciones" y el antiguo "obsservaciones"
                                            const obsRaw = r.observaciones || r.obsservaciones;
                                            if (obsRaw) {
                                                const partes = obsRaw.split('|');
                                                if (partes.length >= 2) {
                                                    solucionTexto = partes[0].replace('Solución:', '').trim();
                                                    notasTexto = partes[1].replace('Notas: ', '').trim();
                                                } else {
                                                    notasTexto = obsRaw;
                                                }
                                            }

                                            return (
                                                <tr key={r.id_riego || r.id}>
                                                    <td className="small">
                                                        {r.fecha_hora
                                                            ? new Date(r.fecha_hora).toLocaleString()
                                                            : 'Fecha no disponible'}
                                                    </td>
                                                    <td>
                                                        <span className="fw-semibold text-success">
                                                            {cultivoEncontrado
                                                                ? `${cultivoEncontrado.nombre_tipo} (${cultivoEncontrado.ubicacion_torre})`
                                                                : `Torre #${idBuscado || 'Desconocida'}`}
                                                        </span>
                                                    </td>
                                                    <td className="fw-bold text-nowrap">
                                                        {r.litros_agua !== undefined && r.litros_agua != null
                                                            ? `${Number(r.litros_agua).toFixed(2)}L`
                                                            : '0.00 L'}
                                                    </td>
                                                    <td className="small text-muted">{solucionTexto || 'Agua pura'}</td>
                                                    <td className="small text-muted">{notasTexto || '---'}</td>
                                                    <td className="text-end">
                                                        <button
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => eliminarRiego(r.id_riego || r.id)}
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