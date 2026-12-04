import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import conexion from "../api/api";

export default function Login(){
    const navigate = useNavigate();
    const [credentials, setCredentials]= useState({
        username: '',
        password: ''
    });
    const [mensaje, setMensaje]= useState({tipo: '', texto: ''});
    const [cargando, setCargando]= useState(false);
    const handleChange = (e) =>{
        setCredentials({
            ...credentials, [e.target.name] : e.target.value
        });
    };
    const handleSubmit = async (e) =>{
        e.preventDefault();
        setCargando(true);
        setMensaje({tipo: '' , texto: ''});
        try{
            const response = await conexion.post('auth/login/', credentials);
            sessionStorage.setItem('usuario', JSON.stringify(response.data.user));
            setMensaje({tipo: 'success', texto: '¡Inicio de sesión exitoso! Ingresando al panel de control'});
            setTimeout(()=>{
                navigate('/panel');
            }, 1500);
       }catch (error){
            console.error('Error al iniciar sesión: ', error);
            setMensaje({tipo: 'danger', texto: error.response?.data?.error || 'Usuario o contraseña incorrectos. Contacte a los cecytos'});
            }finally{
                setCargando(false);
                }
            };
    return(
        <div className="container my-5">
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-4">
                    <div className="card shadow-sm border-0 rounded-3">
                        <div className="card-body p-4">

                            <div className="text-center mb-4">
                                <span className="fs-1">🔐</span>
                                <h3 className="fw-bold text-primary mt-2">Iniciar Sesión</h3>
                                <p className="text-muted small">Accede al control de tu cultivo vertical</p>
                            </div>
                            {mensaje.texto && (
                                <div className={`alert alert-${mensaje.tipo} py-2`} role="alert">
                                    {mensaje.texto}
                                </div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Usuario</label>
                                    <input type="text" className="form-control" name="username" value={credentials.username} onChange={handleChange} placeholder="Ingresa tu usuario" required/>
                                </div>
                                 <div className="mb-3">
                                    <label className="form-label fw-semibold">Contraseña</label>
                                    <input type="password" className="form-control" name="password" value={credentials.password} onChange={handleChange} placeholder="*******" required/>
                                </div>
                                <button type="submit" className="btn btn-primary w-100 fw-bold py-2" disabled={cargando}>
                                    {cargando && (
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    )}
                                    {cargando ? 'Ingresando...' : 'Entrar'}
                                </button>
                            </form>
                            <hr className="my-4 text-muted"/>
                            <div className="text-center small">
                                ¿Aún no tienes una cuenta?{' '}
                                <Link to="/registro" className="text-success fw-bold text-decoration-none">
                                    Regístrate aquí
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}