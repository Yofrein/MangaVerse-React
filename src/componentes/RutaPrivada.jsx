import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { limpiarSesionActiva, obtenerCuentaActiva } from '../data/almacenamiento';
import { obtenerMiCuentaApi } from '../services/api';

function RutaPrivada({ children, rol }) {
    const cuenta = obtenerCuentaActiva();
    const username = cuenta?.username;
    const token = localStorage.getItem('tokenMangaVerse');
    const location = useLocation();
    const [perfil, setPerfil] = useState(null);
    const [estado, setEstado] = useState('verificando');
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        if (!username || !token) return undefined;
        let activo = true;

        obtenerMiCuentaApi()
            .then((datosPerfil) => {
                if (!activo) return;
                localStorage.setItem('usuarioMangaVerse', datosPerfil.username);
                localStorage.setItem('rolMangaVerse', (datosPerfil.rol || 'CLIENTE').toUpperCase());
                setPerfil(datosPerfil);
                setEstado('verificado');
            })
            .catch((err) => {
                if (!activo) return;
                if (err.status === 401) {
                    limpiarSesionActiva();
                    setEstado('sin-sesion');
                    return;
                }
                setError(err.message || 'No se pudo verificar la sesión con el servidor.');
                setEstado('error');
            });

        return () => {
            activo = false;
        };
    }, [username, token, intento]);

    if (!username || !token || estado === 'sin-sesion') {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (estado === 'verificando') {
        return <p role="status">Verificando sesión...</p>;
    }

    if (estado === 'error') {
        return (
            <div role="alert">
                <p>{error}</p>
                <button
                    type="button"
                    onClick={() => {
                        setError('');
                        setEstado('verificando');
                        setIntento((actual) => actual + 1);
                    }}
                >
                    Reintentar
                </button>
            </div>
        );
    }

    if (rol && perfil?.rol?.toUpperCase() !== rol.toUpperCase()) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default RutaPrivada;