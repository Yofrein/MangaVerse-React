import { useNavigate } from 'react-router-dom';
import { limpiarSesionActiva } from '../data/almacenamiento';

function CerrarSesion() {
    const navegar = useNavigate();

    const cerrarSesion = () => {
        limpiarSesionActiva();
        navegar('/login');
    };

    return (
        <button type="button" id="btn-cerrar-sesion" className="cerrar-sesion" onClick={cerrarSesion}>
            Cerrar sesión
        </button>
    );
}

export default CerrarSesion;