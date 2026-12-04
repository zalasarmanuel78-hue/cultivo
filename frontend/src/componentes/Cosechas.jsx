import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import conexion from "../api/api";

export default function Cosechas() {
    const navigate = useNavigate();
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [cultivos, setCultivos] = useState([]);
    const [cosechas, setCosechas] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [formData, setFormData] = useState({
        cultivo: '',
        fecha_cosecha: '',
        peso_total_kg: '',
        calidad: '',
        observaciones: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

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
            // 🔧 Barra inicial en las URLs
            const [resCosecha, resCultivos] = await Promise.all([
                conexion.get('/cosechas/'),
                conexion.get('/cultivos/')
            ]);
            setCosechas(resCosecha.data);
            setCultivos(resCultivos.data);
        } catch (error) {
            console.error('Error al cargar datos de cosecha: ', error);
            setMensaje({ tipo: 'danger', texto: 'No se pudo cargar la información de cosechas.' });
        } finally {
            setCargando(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({ tipo: '', texto: '' });
        
        const cultivoACosechar = cultivos.find(c => String(c.id_cultivos) === String(formData.cultivo));
        
        if (cultivoACosechar && cultivoACosechar.fecha_siembra) {
            const fechacosecha = formData.fecha_cosecha.split('T')[0];
            if (fechacosecha < cultivoACosechar.fecha_siembra) {
                setMensaje({ tipo: 'danger', texto: `Error: No se puede registrar una cosecha con la fecha de siembra (${cultivoACosechar.fecha_siembra})` });
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
        }

        try {
            // 1. Obtener el ID del usuario de la sesión
            let idUsuario = null;
            const usuarioGuardado = sessionStorage.getItem('usuario');
            if (usuarioGuardado) {
                try {
                    const usuarioObj = JSON.parse(usuarioGuardado);
                    idUsuario = usuarioObj.id || usuarioObj.id_usuario || usuarioObj.usuario_id; 
                } catch (err) {
                    if (!isNaN(usuarioGuardado)) idUsuario = parseInt(usuarioGuardado, 10);
                }
            }

            // 2. Registrar la cosecha (se agrega "usuarios" que era lo que exigía el backend)
            const datosParaEnviar = {
                ...formData,
                usuarios: idUsuario 
            };
            await conexion.post('/cosechas/', datosParaEnviar);
            
            // 3. 🔧 CORREGIDO LÍNEA 110: Usar PATCH en lugar de PUT
            // Al usar PATCH solo enviamos el estado, evitando que Django exija todos los campos
            const datosparaactualizar = {
                estado: 'Cosechado'
            };
            
            await conexion.patch(`/cultivos/${formData.cultivo}/`, datosparaactualizar);
            
            setMensaje({ tipo: 'success', texto: '¡Cosecha registrada y ciclo cerrado exitosamente!' });
            setFormData({
                cultivo: '',
                fecha_cosecha: '',
                peso_total_kg: '',
                calidad: '',
                observaciones: ''
            });
            obtenerDatos();
            
        } catch (error) {
            console.error('Error al registrar la cosecha ', error.response?.data || error);
            
            // Manejo de errores robusto para mostrar exactamente qué falló
            let detalleError = 'Revisa los campos';
            if (error.response?.data) {
                detalleError = Object.entries(error.response.data)
                    .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
                    .join(' | ');
            }
            
            setMensaje({ tipo: 'danger', texto: `Error al registrar: ${detalleError}` });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const eliminarCosecha = async (id) => {
        if (window.confirm('¿Deseas eliminar este registro de cosecha?')) {
            try {
                // 🔧 Barra inicial
                await conexion.delete(`/cosechas/${id}/`);
                setMensaje({ tipo: 'info', texto: 'Registro de cosecha eliminado.' });
                obtenerDatos();
            } catch (error) {
                console.error('Error al eliminar: ', error);
                setMensaje({ tipo: 'danger', texto: 'No se pudo eliminar el registro.' });
            }
        }
    };

    const cultivosDisponibles = cultivos.filter(c =>
        c.estado === 'En Crecimiento' || c.estado === 'Listo para Cosecha'
    );
    
    const pesoTotalAcomulado = cosechas.reduce((acc, c) => acc + parseFloat(c.peso_total_kg || 0), 0);
    const totalCosechas = cosechas.length;
    const promedioPeso = totalCosechas > 0 ? (pesoTotalAcomulado / totalCosechas).toFixed(1) : 0;

    const cultivoActual = cultivos.find(c => String(c.id_cultivos) === String(formData.cultivo));
    const fechaMinima = cultivoActual ? new Date(new Date(cultivoActual.fecha_siembra).getTime() + 86400000).toISOString().split('T')[0] : '';

    return (
        <div className="container my-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-success mb-1">🌾 Módulo de Cosecha y Rendimiento</h2>
                    <p className="text-muted mb-0">Cierre de ciclos productivos</p>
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
                            <h4 className="fw-bold text-dark mb-3">➕ Registrar Cosecha</h4>
                            <form onSubmit={handleSubmit} >
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Torre / Cultivo a Cosechar</label>
                                    <select className="form-select" name="cultivo" value={formData.cultivo} onChange={handleChange} required>
                                        <option value="" disabled hidden>-- Selecciona un Cultivo --</option>
                                        {cultivosDisponibles.map((c) => (
                                            <option key={c.id_cultivos} value={c.id_cultivos}>
                                                {c.nombre_tipo} - {c.ubicacion_torre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Fecha de Cosecha</label>
                                    <input type="date" className="form-control" name="fecha_cosecha" value={formData.fecha_cosecha} onChange={handleChange} min={fechaMinima || undefined} required />
                                    {fechaMinima && (
                                        <small className="text-muted"> No se permite cosechas anteriores a la siembra, ni el dia de siembra.({fechaMinima}).</small>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Peso Total Obtenido (kg)</label>
                                    <input type="number" step="0.1" className="form-control" name="peso_total_kg" value={formData.peso_total_kg} onChange={handleChange} placeholder="Ej. 12.5" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Calidad del Producto</label>
                                    <select className="form-select" name="calidad" value={formData.calidad} onChange={handleChange} required>
                                        <option value="">-- Selecciona una Opción --</option>
                                        <option value="Excelente">Excelente</option>
                                        <option value="Buena">Buena</option>
                                        <option value="Regular">Regular</option>
                                        <option value="Deficiente">Deficiente</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Obserevaciones</label>
                                    <textarea className="form-control" name="observaciones" row="2" value={formData.observaciones} onChange={handleChange} placeholder="Comentarios sobre el ciclo..."></textarea>
                                </div>
                                <div className="d-grid">
                                    <button type="submit" className="btn btn-success fw-bold">
                                        Finalizar Ciclo y Guardar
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
                                <span className="text-primary fw-semibold small text-uppercase">Total de Cosechas</span>
                                <h3 className="fw-bold text-primary my-1">{pesoTotalAcomulado.toFixed(1)} kg</h3>
                                <small className="text-muted">Biomasa cosechada</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-success fw-semibold small text-uppercase">Ciclos Cerrados</span>
                                <h3 className="fw-bold text-success my-1">{totalCosechas}</h3>
                                <small className="text-muted">Cosechas registradas</small>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow-sm bg-info bg-opacity-10 rounded-3 p-3 text-center h-100">
                                <span className="text-info fw-semibold small text-uppercase">Rendimiento Promedio</span>
                                <h3 className="fw-bold text-info my-1">{promedioPeso} kg</h3>
                                <small className="text-muted">Por torre / Ciclo</small>
                            </div>
                        </div>
                    </div>
                    <div className="card shadow-sm border-0 rounded-3 p-4">
                        <h4 className="fw-bold text-dark mb-4">📋 Historial de Cosechas</h4>
                        {cargando ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            </div>
                        ) : cosechas.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <span className="fs-1">🌾 </span>
                                <p className="mt-2 mb-0">No hay registros de cosechas todavía.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Cultivo / Torre</th>
                                            <th>Peso (kg)</th>
                                            <th>Calidad</th>
                                            <th>Observaciones</th>
                                            <th className="text-end">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cosechas.map((c) => {
                                            const idBuscado = c.cultivo;
                                            const cultivoEncontrado = cultivos.find(cultivo => String(cultivo.id_cultivos) === String(idBuscado))

                                            return (
                                                <tr key={c.id_cosecha}>
                                                    <td className="small">{c.fecha_cosecha}</td>
                                                    <td >
                                                        <span className="fw-semibold text-success">
                                                            {cultivoEncontrado
                                                                ? `${cultivoEncontrado.nombre_tipo} (${cultivoEncontrado.ubicacion_torre})`
                                                                : `Torre #${idBuscado}`}
                                                        </span>
                                                    </td>

                                                    <td className="fw-bold">{c.peso_total_kg} Kg</td>
                                                    <td>
                                                        <span className={`badge ${c.calidad === 'Excelente' ? 'bg-success' :
                                                            c.calidad === 'Buena' ? 'bg-primary' :
                                                                c.calidad === 'Regular' ? 'bg-warning' :
                                                                    c.calidad === 'Deficiente' ? 'bg-danger text-dark' : 'bg-success'}`}>
                                                            {c.calidad}
                                                        </span>
                                                    </td>
                                                    <td className="small text-muted">{c.observaciones || '-'}</td>
                                                    <td className="text-end">
                                                        <button className="btn btn-outline-danger btn-sm" onClick={() => eliminarCosecha(c.id_cosecha)} title="Eliminar registro">🗑️</button>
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