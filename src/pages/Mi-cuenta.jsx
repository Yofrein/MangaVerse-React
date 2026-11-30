import { useEffect, useState } from 'react';
import { Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { actualizarMiCuentaApi, obtenerMiCuentaApi } from '../services/api';
import CerrarSesion from '../componentes/CerrarSesion';
import '../css/estilos.css'
import '../css/menu.css'
import '../css/mi-cuenta.css'

function MiCuenta() {
    const [cuenta, setCuenta] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('success');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        let activo = true;
        obtenerMiCuentaApi()
            .then((perfil) => {
                if (activo) setCuenta(perfil);
            })
            .catch((error) => {
                if (!activo) return;
                setTipoMensaje('danger');
                setMensaje(error.message || 'No se pudo cargar tu perfil.');
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => {
            activo = false;
        };
    }, []);

    const actualizarCuenta = async (evento) => {
        evento.preventDefault();
        const datos = new FormData(evento.currentTarget);
        setGuardando(true);
        setMensaje('');
        try {
            const cuentaActualizada = await actualizarMiCuentaApi({
                nombre: datos.get('nombre').trim(),
                apellido: datos.get('apellido').trim(),
                email: datos.get('correo').trim(),
                fecha: datos.get('fecha'),
            });
            setCuenta(cuentaActualizada);
            setTipoMensaje('success');
            setMensaje('Datos actualizados correctamente.');
        } catch (error) {
            setTipoMensaje('danger');
            setMensaje(error.message || 'No se pudieron guardar los cambios.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <>
            <main className="seccion-cuenta">
                <div className="contenedor-cuenta">

                    {/* Menú Lateral de Usuario */}
                    <aside className="panel-menu-cuenta">
                        <h1>Mi Perfil</h1>
                        <ul className="cuenta-links-menu">
                            <li><Link to="/mi-cuenta" className="activo">Administrar cuenta</Link></li>
                            <li><Link to="/mi-cuenta-contraseña">Cambiar contraseña</Link></li>
                            <li><Link to="/mi-cuenta-pedidos">Mis pedidos</Link></li>
                            <li><Link to="/">Salir al sitio</Link></li>
                            <li><CerrarSesion /></li>
                        </ul>
                    </aside>

                    {/* Área de Contenido Principal */}
                    <section className="cuenta-contenido-box">

                        <div className="cuenta-header-seccion">
                            <h2>Detalles de tu cuenta</h2>
                            <p>Información de tu perfil personal y datos de contacto.</p>
                            {/* Contenedor para alertas dinámicas */}
                            {mensaje && <Alert id="alerta-box" variant={tipoMensaje} role="status">{mensaje}</Alert>}
                        </div>

                        <div className="cuenta-tabla-container">
                            <form id="form-actualizar-cuenta" className="form-contenedor-perfil" onSubmit={actualizarCuenta}>

                                <div className="form-grupo-perfil">
                                    <label htmlFor="cuenta-nombre">Nombre</label>
                                    <input
                                        type="text"
                                        id="cuenta-nombre"
                                        name="nombre"
                                        value={cuenta?.nombre || ''}
                                        onChange={(evento) => setCuenta({ ...cuenta, nombre: evento.target.value })}
                                        maxLength={255}
                                        required
                                        disabled={cargando || guardando || !cuenta}
                                    />
                                </div>

                                <div className="form-grupo-perfil">
                                    <label htmlFor="cuenta-apellido">Apellido</label>
                                    <input
                                        type="text"
                                        id="cuenta-apellido"
                                        name="apellido"
                                        value={cuenta?.apellido || ''}
                                        onChange={(evento) => setCuenta({ ...cuenta, apellido: evento.target.value })}
                                        maxLength={255}
                                        required
                                        disabled={cargando || guardando || !cuenta}
                                    />
                                </div>

                                <div className="form-grupo-perfil">
                                    <label htmlFor="cuenta-usuario">Nombre de usuario</label>
                                    <input
                                        type="text"
                                        id="cuenta-usuario"
                                        value={cuenta?.username || ''}
                                        readOnly
                                        disabled={cargando || !cuenta}
                                    />
                                </div>

                                <div className="form-grupo-perfil">
                                    <label htmlFor="cuenta-correo">Correo electrónico</label>
                                    <input
                                        type="email"
                                        id="cuenta-correo"
                                        name="correo"
                                        value={cuenta?.email || ''}
                                        onChange={(evento) => setCuenta({ ...cuenta, email: evento.target.value })}
                                        maxLength={255}
                                        required
                                        disabled={cargando || guardando || !cuenta}
                                    />
                                </div>

                                <div className="form-grupo-perfil">
                                    <label htmlFor="cuenta-fecha">Fecha de nacimiento</label>
                                    <input
                                        type="date"
                                        id="cuenta-fecha"
                                        name="fecha"
                                        value={cuenta?.fecha || ''}
                                        onChange={(evento) => setCuenta({ ...cuenta, fecha: evento.target.value })}
                                        required
                                        disabled={cargando || guardando || !cuenta}
                                    />
                                </div>

                                <div>
                                    <button type="submit" className="btn-guardar-perfil" disabled={cargando || guardando || !cuenta}>
                                        {guardando ? 'Guardando...' : 'Guardar Cambios'}
                                    </button>
                                </div>

                            </form>
                        </div>

                    </section>
                </div>
            </main>
        </>
    )
}

export default MiCuenta