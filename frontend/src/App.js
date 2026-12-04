import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Headers from './componentes/Headers';
import Body from "./componentes/Body";
import Footer from "./componentes/Footer";
import Registro from './componentes/Registro';
import Login from './componentes/Login';
import Panel from './componentes/Panel';
import BitacoraRiegos from './componentes/BitacoraRiego';
import RutaProtegida from './componentes/RutaProtegida';
import Cosechas from './componentes/Cosechas';
import GastosCultivo from './componentes/GastosCultivo';
import ResumenReportes from './componentes/ResumenReportes';

function App() {
  return (
   <Router>
    <div className='d-flex flex-column min-vh-100'>
      <Headers/>
      <Routes>
      <Route path="/" element={<Body/>}/>
      <Route path="/registro" element={<Registro/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/panel" element={
        <RutaProtegida>
          <Panel/>
        </RutaProtegida>}/>
      <Route path="/riego" element={
        <RutaProtegida>
          <BitacoraRiegos/>
        </RutaProtegida>
      }/>
      <Route path="/gastos" element={
        <RutaProtegida>
          <GastosCultivo/>
        </RutaProtegida>}/>
      <Route path="/cosecha" element={
        <RutaProtegida>
          <Cosechas/>
        </RutaProtegida>}/>
      <Route path="/reporte" element={
      <RutaProtegida>
         <ResumenReportes/>
      </RutaProtegida>}/>
      </Routes>
      <Footer/>

    </div>
   </Router>   
  );
}

export default App;