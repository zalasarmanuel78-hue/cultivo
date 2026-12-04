import React, { useState } from "react";
import { useNavigate, Link} from 'react-router-dom';
import conexion from "../api/api";

export default function Registro(){
    const navigate=useNavigate();
    const [FormData, setFormData]=useState({
        username:'',
        email:'',
        password:'',
        rol:'productor'
    });
    const [mensaje, setMensaje]= useState({tipo: '',texto:''});
    const[cargando,setcargando]=useState(false)

    const handleChange = (e) =>{
        setFormData({
            ...FormData, [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e)=> {
        e.preventDefault();
        setcargando(true);
        setMensaje({tipo:'',texto:''});
        try{
            await conexion.post('auth/registro/',FormData);
            setMensaje({
                tipo:'success', texto:'¡Usuario registrado con éxito Redirigiendo al inicio de sesión...'
            });
             setTimeout(() =>{
            navigate('/login');
        },2000);
    }catch (error){
        console.error('Error en el Registro:', error);
        setMensaje({
            tipo:'danger', texto: error.reponse?.data?.error || 'Error al registrar el usuario,Contactate a los Cecytos'
        })
        }
    };
    return(
        <div className="container my-5">
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-5">
                    <div className="card shadow-sm border-0 rounded-3">
                        <div className="card-body p-4">
                            <div className="text-center mb-4">
                                <spam className="fs-1"></spam>
                                <h3 className="fw-bold text-succes mt-2">Registro de Usuario</h3>
                                <p className="text-muted small"> Crear Cuenta para gestionar cultivo Vertical.</p>
                            </div>
                            {mensaje.texto && (
                                <div className={`alert alert-${mensaje.tipo} py-2`}role="alert">
                                    {mensaje.texto}
                                </div>
                            )}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form.label fw-semibold">Nombre Completo</label>
                                    <input type="text" className="form-control" name="username" value={FormData.username} onChange={handleChange} placeholder="Ej. Juan Pérez" required/>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-mibold">Correo Electrónico</label>
                                    <input type="email" className="form-control" name="email" value={FormData.email} onChange={handleChange} placeholder="correo@ejemplo.com" required/>
                                    
                                </div>
                                 <div className="mb-3">
                                    <label className="form-label fw-mibold">Contraseña</label>
                                    <input type="password" className="form-control" name="password" value={FormData.password} onChange={handleChange} placeholder="***********" required/>
                                </div>
                                <button type="submit" className="btn btn-success w-100 fw-bold py-2" disabled={cargando}>
                                    {cargando &&(
                                        <span className="spinner-border spinner-border spinner-sm me-2" role="status" aria-hidden="true"></span>
                                    )}
                                    {cargando ? "Registrando...": "crear Cuenta"}
                                </button>
                            </form>
                            <hr className="my-4 text-muted"/>
                            <div className="text-center small">
                                ¿ya tienes cuenta reguistrada{' '}
                                <Link to='/login' className="text-succes fw-bold text-docoration-none">
                                Iniciar Sesión aquí
                                </Link>
                            </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
        
    );
}