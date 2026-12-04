import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    CartesianGrid,
} from "recharts";
import conexion from "../api/api";

export default function ResumenReportes() {
    const navigate = useNavigate();
    const [CultivosCatalogo, setCultivosCatalogo] = useState([]);
    const [resumen, setResumen] = useState([]);
    const [totales, setTotales] = useState({
        litros_agua: 0,
        gastos: 0,
        produccion_kg: 0,
    });
    const [cargando, setCargando] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [filtros, setFiltros] = useState({
        cultivo: "",
        estado: "",
        fecha_inicio: "",
        fecha_fin: "",
    });

    useEffect(() => {
        const usuario = sessionStorage.getItem("usuario");
        if (!usuario) {
            navigate("/loguin");
            return;
        }
        conexion
            .get("cultivos/")
            .then((res) => setCultivosCatalogo(res.data))
            .catch((err) => console.error("Error cargando catálogo de cultivos: ", err));
    }, [navigate]);

    const construirQueryParams = useCallback(() => {
        const params = new URLSearchParams();
        if (filtros.cultivo) params.append("cultivo", filtros.cultivo);
        if (filtros.estado) params.append("estado", filtros.estado);
        if (filtros.fecha_inicio) params.append("fecha_inicio", filtros.fecha_inicio);
        if (filtros.fecha_fin) params.append("fecha_fin", filtros.fecha_fin);
        return params.toString();
    }, [filtros]);

    const cargarResumen = useCallback(async () => {
        try {
            setCargando(true);
            setErrorMsg("");
            const query = construirQueryParams();
            const url = query ? `resumen-cultivos/?${query}` : "resumen-cultivos/";
            const { data } = await conexion.get(url);
            setResumen(data.resumen || []);
            setTotales(data.totales || { litros_agua: 0, gastos: 0, produccion_kg: 0 });
        } catch (error) {
            console.error("Error al obtener resumen: ", error);
            setErrorMsg("No se pudo cargar el resumen consolidado.");
        } finally {
            setCargando(false);
        }
    }, [construirQueryParams]);

    useEffect(() => {
        cargarResumen();
    }, [cargarResumen]);

    const handleFiltroChange = (e) => {
        setFiltros((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const limpiarFiltros = () => {
        setFiltros({ cultivo: "", estado: "", fecha_inicio: "", fecha_fin: "" });
    };

    const descargarPDF = () => {
        const baseUrl = (conexion.defaults.baseURL || "").replace(/\/+$/, "");
        const query = construirQueryParams();
        const pdfUrl = `${baseUrl}/reporte-resumen-pdf/${query ? `?${query}` : ""}`;
        window.open(pdfUrl, "_blank", "noopener,noreferrer");
    };

    const datosGrafica = resumen.map((item) => ({
        torre: `${item.nombre_tipo} (${item.ubicacion_torre})`,
        Riego_L: item.litros_agua,
        Gastos_MXN: item.gastos,
        cosecha_kg: item.produccion_kg,
    }));

    return (
        <div className="container my-5">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h2 className="fw-bold text-success mb-1">Resumen Integral de Reportes</h2>
                    <p className="text-muted mb-0">
                        Riego acumulado, gastos operativos y producción cosechada por cultivo / torre
                    </p>
                </div>
                <button className="btn btn-success fw-bold" onClick={descargarPDF}>
                    📥 Descargar Reporte
                </button>
            </div>

            {errorMsg && (
                <div className="alert alert-danger" role="alert">
                    {errorMsg}
                </div>
            )}

            <div className="card shadow-sm border-0 rounded-3 p-3 mb-4">
                <div className="row g-3 align-items-end">
                    <div className="col-md-3">
                        <label className="form-label fw-semibold small">Cultivo / Torre</label>
                        <select
                            className="form-select form-select-sm"
                            name="cultivo"
                            value={filtros.cultivo}
                            onChange={handleFiltroChange}
                        >
                            <option value="">Todos</option>
                            {CultivosCatalogo.map((c) => (
                                <option key={c.id_cultivos} value={c.id_cultivos}>
                                    {c.nombre_tipo} ({c.ubicacion_torre})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semibold small">Estado</label>
                        <select
                            className="form-select form-select-sm"
                            name="estado"
                            value={filtros.estado}
                            onChange={handleFiltroChange}
                        >
                            <option value="">Todos</option>
                            <option value="Activo">Activo</option>
                            <option value="En Crecimiento">En Crecimiento</option>
                            <option value="Listo para Cosechar">Listo para Cosechar</option>
                            <option value="Cosechado">Cosechado</option>
                            <option value="Cancelado">Cancelado</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semibold small">Desde</label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            name="fecha_inicio"
                            value={filtros.fecha_inicio}
                            onChange={handleFiltroChange}
                        />
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fw-semibold small">Hasta</label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            name="fecha_fin"
                            value={filtros.fecha_fin}
                            onChange={handleFiltroChange}
                        />
                    </div>
                    <div className="col-md-3 d-flex gap-2">
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm w-100"
                            onClick={limpiarFiltros}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm bg-primary bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-primary fw-semibold small text-uppercase">Riego Total</span>
                        <h3 className="fw-bold text-primary my-1">
                            {Number(totales.litros_agua).toFixed(2)} L
                        </h3>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm bg-danger bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-danger fw-semibold small text-uppercase">Gastos Totales</span>
                        <h3 className="fw-bold text-danger my-1">
                            ${Number(totales.gastos).toFixed(2)}
                        </h3>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm bg-success bg-opacity-10 rounded-3 p-3 text-center">
                        <span className="text-success fw-semibold small text-uppercase">Producción Total</span>
                        <h3 className="fw-bold text-success my-1">
                            {Number(totales.produccion_kg).toFixed(2)} Kg
                        </h3>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm border-0 rounded-3 p-4 mb-4">
                <h5 className="fw-bold mb-3">📈 Comparativa por Torre / Cultivo</h5>
                {cargando ? (
                    <div className="text-center py-4">
                        <div className="spinner-border text-success" role="status" />
                    </div>
                ) : datosGrafica.length === 0 ? (
                    <p className="text-muted text-center my-4">Sin datos para los filtros seleccionados.</p>
                ) : (
                    <div style={{ width: "100%", height: 320 }}>
                        <ResponsiveContainer>
                            <BarChart data={datosGrafica}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="torre" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Riego_L" name="Riego (L)" fill="#0d6efd" />
                                <Bar dataKey="Gastos_MXN" name="Gasto ($)" fill="#dc3545" />
                                <Bar dataKey="cosecha_kg" name="Cosecha (Kg)" fill="#198754" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            <div className="card shadow-sm border-0 rounded-3 p-4">
                <h5 className="fw-bold mb-3">📋 Detalles por Cultivo</h5>
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Cultivo / Torre</th>
                                <th>Estado</th>
                                <th className="text-end">Riego (L)</th>
                                <th className="text-end">Gastos ($)</th>
                                <th className="text-end">Producción (Kg)</th>
                                <th className="text-end">Costo / Kg</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resumen.map((row) => (
                                <tr key={row.id_cultivos}>
                                    <td className="fw-semibold">
                                        {row.nombre_tipo} ({row.ubicacion_torre})
                                    </td>
                                    <td>
                                        <span className="badge bg-secondary">{row.estado}</span>
                                    </td>
                                    <td className="text-end">{Number(row.litros_agua).toFixed(2)} L</td>
                                    <td className="text-end text-danger fw-semibold">
                                        ${Number(row.gastos).toFixed(2)}
                                    </td>
                                    <td className="text-end text-success fw-semibold">
                                        {Number(row.produccion_kg).toFixed(2)} Kg
                                    </td>
                                    <td className="text-end">
                                        {row.costo_por_kg !== null && row.costo_por_kg !== undefined
                                            ? `$${Number(row.costo_por_kg).toFixed(2)}`
                                            : "---"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}