import axios from "axios";

// Producción / red local:
const conexion = axios.create({ baseURL: "http://192.168.0.154:8000/api/" });

// Desarrollo en la misma máquina:
// const conexion = axios.create({ baseURL: "http://localhost:8000/api/" });

export default conexion;