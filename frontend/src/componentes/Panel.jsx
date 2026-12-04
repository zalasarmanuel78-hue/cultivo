import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import conexion from "../api/api";

export default function Panel() {
    const navigate = useNavigate();
    const [cultivos, setCultivos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

    const [formData, setFormData] = useState({
        nombre_tipo: '',
        ubicacion_torre: '',
        fecha_siembra: '',
        fecha_estimadad_cosecha: '',
        estado: '',
        usuarios: null // CAMBIADO: Ahora se llama 'usuarios' para coincidir con el backend
    });

    const [editandoId, setEditandoId] = useState(null);

    useEffect(() => {
        const usuarioGuardado = sessionStorage.getItem('usuario');
        if (!usuarioGuardado) {
            navigate('/login');
            return;
        }
        
        try {
            const userObj = JSON.parse(usuarioGuardado);
            // Buscamos el ID, ya sea que se llame 'id' o 'id_usuarios' en tu login
            const idUsuario = userObj.id || userObj.id_usuarios;
            
            setFormData((prev) => ({ ...prev, usuarios: idUsuario }));
            obtenerCultivos();
        } catch (error) {
            console.error("Error al parsear el usuario de la sesión", error);
            navigate('/login');
        }
    }, [navigate]);

    const obtenerCultivos = async () => {
        try {
            setCargando(true);
            const res = await conexion.get('cultivos/');
            setCultivos(res.data);
        } catch (error) {
            console.error('Error al obtener cultivos: ', error);
            setMensaje({ tipo: 'danger', texto: 'No se pudieron cargar los cultivos.' });
        } finally {
            setCargando(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData, [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje({ tipo: '', texto: '' });

        const usuarioGuardado = JSON.parse(sessionStorage.getItem('usuario') || '{}');
        // Obtenemos el ID de donde esté guardado
        const idUsuario = formData.usuarios || usuarioGuardado.id || usuarioGuardado.id_usuarios;

        if (!idUsuario) {
            setMensaje({ tipo: 'danger', texto: 'Error de sesión: No se encontró el ID de usuario. Vuelve a iniciar sesión.' });
            return;
        }

        const datosEnvio = {
            ...formData,
            usuarios: idUsuario, // Aseguramos enviar el ID en el campo correcto
            fecha_estimadad_cosecha: formData.fecha_estimadad_cosecha === '' ? null : formData.fecha_estimadad_cosecha
        };

        try {
            if (editandoId) {
                await conexion.put(`cultivos/${editandoId}/`, datosEnvio);
                setMensaje({ tipo: 'success', texto: '¡Cultivo actualizado correctamente!' });
            } else {
                await conexion.post('cultivos/', datosEnvio);
                setMensaje({ tipo: 'success', texto: '¡Cultivo registrado correctamente!' });
            }
            limpiarFormulario();
            obtenerCultivos();
        } catch (error) {
            console.error('Error al guardar el cultivo:', error.response?.data || error);
            const detalleError = error.response?.data ? JSON.stringify(error.response.data) : 'Ocurrió un error al procesar la solicitud.';
            setMensaje({ tipo: 'danger', texto: `Error al guardar: ${detalleError}` });
        }
    };

    const prepararEdicion = (cultivo) => {
        setEditandoId(cultivo.id_cultivos);
        setFormData({
            nombre_tipo: cultivo.nombre_tipo,
            ubicacion_torre: cultivo.ubicacion_torre,
            fecha_siembra: cultivo.fecha_siembra,
            fecha_estimadad_cosecha: cultivo.fecha_estimadad_cosecha || '',
            estado: cultivo.estado || 'En Crecimiento',
            usuarios: cultivo.usuarios || cultivo.usuario // Por si el backend devuelve el campo en singular al leer
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const limpiarFormulario = () => {
        const usuarioGuardado = JSON.parse(sessionStorage.getItem('usuario') || '{}');
        const idUsuario = usuarioGuardado.id || usuarioGuardado.id_usuarios;
        
        setEditandoId(null);
        setFormData({
            nombre_tipo: '',
            ubicacion_torre: '', // Corregido: Faltaba limpiar este campo
            fecha_siembra: '',
            fecha_estimadad_cosecha: '',
            estado: '',
            usuarios: idUsuario || null
        });
    };

    const eliminarCultivo = async (id_cultivos) => {
        if (window.confirm('¿Estás seguro que deseas eliminar este cultivo?')) {
            try {
                await conexion.delete(`cultivos/${id_cultivos}/`);
                setMensaje({ tipo: 'info', texto: 'Cultivo eliminado con éxito.' });
                obtenerCultivos();
            } catch (error) {
                console.error('Error al eliminar el cultivo:', error);
                setMensaje({ tipo: 'danger', texto: 'No se pudo eliminar el cultivo.' });
            }
        }
    };

    return (
        <div className="container my-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-success mb-1">🌱 Gestión de Cultivos Verticales</h2>
                    <p className="text-muted mb-0">Comunidad de Santiago Casandejé</p>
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
                            <h4 className="fw-bold text-dark mb-3">
                                {editandoId ? '📝 Editar Cultivo' : '➕ Nuevo Cultivo'}
                            </h4>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Tipo de Planta / Variedad</label>
                                    <input className="form-control" type="text" name="nombre_tipo" value={formData.nombre_tipo} onChange={handleChange} placeholder="Ej. Lechuga Italiana" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Ubicación / Torre</label>
                                    <input className="form-control" type="text" name="ubicacion_torre" value={formData.ubicacion_torre} onChange={handleChange} placeholder="Ej. Torre A - Nivel 3" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Fecha de Siembra</label>
                                    <input className="form-control" type="date" name="fecha_siembra" value={formData.fecha_siembra} onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Estimación de Cosecha</label>
                                    <input className="form-control" type="date" name="fecha_estimadad_cosecha" value={formData.fecha_estimadad_cosecha} onChange={handleChange} />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Estado del Cultivo</label>
                                    <select className="form-select" name="estado" value={formData.estado} onChange={handleChange} required>
                                        <option value="" disabled hidden>--Selecciona una Opción--</option>
                                        <option value="En Crecimiento">En Crecimiento</option>
                                        <option value="Listo para Cosecha">Listo para Cosecha</option>
                                        <option value="Cosechado">Cosechado</option>
                                        <option value="Cancelado">Cancelado</option>
                                    </select>
                                </div>
                                <div className="d-grid gap-2">
                                    <button type="submit" className={`btn ${editandoId ? 'btn-warning' : 'btn-success'} fw-bold`}>
                                        {editandoId ? 'Guardar Cambios' : 'Registrar Cultivo'}
                                    </button>
                                    {editandoId && (
                                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={limpiarFormulario}>
                                            Cancelar Edición
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Lista de Cultivos */}
                <div className="col-lg-8">
                    <div className="card shadow-sm border-0 rounded-3 p-4">
                        <h4 className="fw-bold text-dark mb-4">📋 Cultivos Registrados</h4>
                        
                        {cargando ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Cargando...</span>
                                </div>
                            </div>
                        ) : cultivos.length === 0 ? (
                            <div className="text-center py-5 text-muted">
                                <span className="fs-1">🪴</span>
                                <p className="mt-2 mb-0">No hay cultivos registrados todavía.</p>
                                <small>Usa el formulario para añadir el primer registro.</small>
                            </div>
                        ) : (
                            <div className="row g-3">
                                {cultivos.map((cultivo) => (
                                    <div className="col-md-6" key={cultivo.id_cultivos}>
                                        <div className="card h-100 border-0 shadow-sm bg-light border-start border-4 border-success">
                                            <div className="card-body">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <h5 className="fw-bold text-success mb-0">{cultivo.nombre_tipo}</h5>
                                                    <span className={`badge ${
                                                        cultivo.estado === 'Cosechado' ? 'bg-secondary' :
                                                        cultivo.estado === 'En Crecimiento' ? 'bg-success' :
                                                        cultivo.estado === 'Cancelado' ? 'bg-danger' : 
                                                        cultivo.estado === 'Listo para Cosecha' ? 'bg-warning text-dark' : 'bg-secondary'                 
                                                    }`}>
                                                        {cultivo.estado}
                                                    </span>
                                                </div>
                                                <p className="small text-muted mb-2">
                                                    <strong>📍 Ubicación:</strong> {cultivo.ubicacion_torre}
                                                </p>
                                                <p className="small text-muted mb-2">
                                                    <strong>📅 Siembra:</strong> {cultivo.fecha_siembra}
                                                </p>
                                                {cultivo.fecha_estimadad_cosecha && (
                                                    <p className="small text-muted mb-3">
                                                        <strong>🌽 Cosecha est.:</strong> {cultivo.fecha_estimadad_cosecha}
                                                    </p>
                                                )}
                                                <hr className="my-2" />
                                                <div className="d-flex justify-content-end gap-2 mt-3">
                                                    <button className="btn btn-outline-primary btn-sm fw-semibold" onClick={() => prepararEdicion(cultivo)}>
                                                        ✏️ Editar
                                                    </button>
                                                    <button className="btn btn-outline-danger btn-sm fw-semibold" onClick={() => eliminarCultivo(cultivo.id_cultivos)}>
                                                        🗑️ Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>                 
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}