import React from "react";

export default function Footer() {
    return (
        <footer className="bg-dark text-light pt-5 pb-3 mt-auto">
            <div className="container">
                <div className="row g-4 pb-4 border-bottom border-secondary justify-content-between">

                    {/* Información del plantel */}
                    <div className="col-md-4">
                        <h5 className="text-white">CECyTEM Jocotitlán</h5>

                        <p className="small text-secondary mb-0">
                            Técnico en Programación <br />
                            Desarrollo para la comunidad de Santiago Casandejé.
                        </p>
                    </div>

                    {/* Redes sociales */}
                    <div className="col-md-4">
                        <h5 className="text-white">Redes sociales</h5>

                        <div className="d-flex gap-2 mt-2">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                className="btn btn-outline-light btn-sm rounded-circle"
                                rel="noreferrer"
                            >
                                FB
                            </a>

                            <a
                                href="https://instagram.com"
                                target="_blank"
                                className="btn btn-outline-light btn-sm rounded-circle"
                                rel="noreferrer"
                            >
                                IG
                            </a>

                            <a
                                href="https://tiktok.com"
                                target="_blank"
                                className="btn btn-outline-light btn-sm rounded-circle"
                                rel="noreferrer"
                            >
                                TK
                            </a>
                        </div>
                    </div>

                    {/* Ubicación */}
                    <div className="col-md-4">
                        <h5 className="text-white">Ubicación</h5>

                        <p className="small text-secondary mb-2">
                            <strong className="text-white">
                                CECyTEM Plantel Jocotitlán
                            </strong>
                            <br />

                            Domicilio Conocido, Ejido de Santiago Casandejé
                            <br />

                            Jocotitlán, Estado de México
                            <br />

                            C.P. 50707, México
                        </p>

                        {/* Mapa */}
                        <div className="mt-3">
                            <iframe
                                src="https://www.google.com/maps?q=CECyTEM+Plantel+Jocotitlán+Estado+de+México&output=embed"
                                width="100%"
                                height="220"
                                style={{
                                    border: 0,
                                    borderRadius: "10px"
                                }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Ubicación CECyTEM Plantel Jocotitlán"
                            ></iframe>
                        </div>

                        {/* Botón de Google Maps */}
                        <a
                            href="https://www.google.com/maps/search/?api=1&query=CECyTEM+Plantel+Jocotitlán+Estado+de+México"
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline-light btn-sm mt-2"
                        >
                            📍 Ver ubicación en Google Maps
                        </a>
                    </div>

                </div>

                {/* Derechos reservados */}
                <div className="text-center pt-3 small text-secondary">
                    ©{new Date().getFullYear()} CECyTEM Plantel Jocotitlán.
                    Todos los derechos reservados.
                </div>
            </div>
        </footer>
    );
}