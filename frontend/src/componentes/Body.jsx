import React from "react";

export default function Body(){
return(
    <main>
        <section className="bg-dark text-white text-center py-5 position-relative" style={{
        backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.6),rgba(0, 0, 0, 0.05)), url('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWoaLn4QsE5QtjC6GBL2wh3tEvLZH-Act3eCso-jAqRuVcymIrNrZ1Ulg&s=10')",
        backgroundSize: 'cover', backgroundPosition: 'center '
        }}>
            <div className="container py-5">
                <h1 className="display-4 fw-bold">Innovacion Agricola en Cultivos Verticales</h1>
               <p className="lead mx-auto text-light" style={{maxWidth: "800px"}}>
                   Digitalizacion del control de riego, consumo hidrico y seguimiento agronomico para los productores de Santiago Casandeje.
                </p>
            </div>
        </section>
       <section className="container my-5">
            <h2 className="text-center md-4 text-dark fw-bold">Módulos del Sistema Web</h2>
            <div className="row g-4">
                <div className="col mb-4">
                    <div className="card h-100 shadow-sm border-0 border-top border-success border-4">
                        <div className="card body p-4">
                            <he className="card-title text-sucess fw-bold">💧Control de Riego Agua</he>
                            <p className="card-text text-muted">
                                Registro manual del consumo hidrico por cada ciclo de riego,garantizando el ahorro del recurso
                            </p>
                        </div>
                    </div>
                </div>
        <div className="col-md-4">
            <div className="card h-100 shadow-sm border-0 border-top border-success border-4">
              <div className="card-body p-4">
                <h5 className="card-title text-success fw-bold">🌱 Siembra y Cosecha</h5>
                <p className="card-text text-muted">
                  Planificación y registro de las fechas de siembra y cosecha para optimizar los ciclos productivos de la finca.
                </p>
              </div>
            </div>
          </div>
         <div className="col-md-4">
            <div className="card h-100 shadow-sm border-0 border-top border-success border-4">
              <div className="card-body p-4">
                <h5 className="card-title text-success fw-bold">📈 Seguimiento del Crecimiento</h5>
                <p className="card-text text-muted">
                  Monitoreo constante del desarrollo de los cultivos para detectar anomalías a tiempo y asegurar una buena producción.
                </p>
              </div>
            </div>
          </div>
            </div>
            <div className="p-4 mt-5 rounded-3 bg-light border border-success border-opacity-25">
                <h4 className="text-success fw-bold">Impacto Social en Santiago Casandeje</h4>
                <p className="mb-0 text-secondary">
                    Este sistema remplaza las bitacoras manuales por una plataforma accesible y confiable para que familias y productores locales tomen desiciones oportunas
                </p>
            </div>
        </section>
    </main>
);
}