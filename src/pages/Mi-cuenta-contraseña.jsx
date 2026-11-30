import { useState } from 'react';
import { Alert } from 'react-bootstrap';
import { cambiarContrasenaApi } from '../services/api';
import CerrarSesion from '../componentes/CerrarSesion';
import '../css/estilos.css'
import '../css/menu.css'
import '../css/mi-cuenta.css'

function MiCuentaContraseña() {
    const [mensaje, setMensaje] = useState('');
    const [exito, setExito] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const cambiarPassword = async (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        const datos = new FormData(formulario);
        const actual = datos.get('actual');
        const nueva = datos.get('nueva');
        if (nueva !== datos.get('confirmar')) {
            setExito(false);
            setMensaje('Las nuevas contraseñas no coinciden.');
            return;
        }

        setGuardando(true);
        setMensaje('');
        try {
            const respuesta = await cambiarContrasenaApi({
                currentPassword: actual,
                newPassword: nueva,
            });
            setExito(true);
            setMensaje(respuesta?.mensaje || 'Contraseña actualizada correctamente.');
            formulario.reset();
        } catch (error) {
            setExito(false);
            setMensaje(error.message || 'No se pudo actualizar la contraseña.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <>
        <main className="seccion-admin">
    <div className="contenedor-admin">

        {/* Menú Lateral de Usuario */}
        <aside className="panel-menu-admin">
            <h1>Mi Perfil</h1>
            <ul className="admin-links-menu">
                <li><a href="/mi-cuenta">Administrar cuenta</a></li>
                <li><a href="/mi-cuenta-contraseña" className="activo">Cambiar contraseña</a></li>
                <li><a href="/mi-cuenta-pedidos">Mis pedidos</a></li>
                <li><a href="/">Salir al sitio</a></li>
                <li><CerrarSesion /></li>
            </ul>
        </aside>

        {/* Área de Contenido Principal */}
        <section className="admin-contenido-box">
            
            <div className="admin-header-seccion">
                <h2>Seguridad de la cuenta</h2>
                <p>Actualiza tu contraseña de acceso de forma segura.</p>
                {/* Contenedor para alertas dinámicas */}
                {mensaje && <Alert id="alerta-box" variant={exito ? 'success' : 'danger'} role="status">{mensaje}</Alert>}
            </div>

            {/* Formulario de Cambio de Contraseña */}
            <div className="admin-tabla-container">
                <form id="form-cambiar-password" className="form-contenedor-perfil" onSubmit={cambiarPassword}>
                    
                    <div className="form-grupo-perfil">
                        <label htmlFor="pass-antigua">Contraseña antigua</label>
                        <input type="password" id="pass-antigua" name="actual" autoComplete="current-password" required disabled={guardando} />
                    </div>

                    <div className="form-grupo-perfil">
                        <label htmlFor="pass-nueva">Contraseña nueva</label>
                        <input type="password" id="pass-nueva" name="nueva" autoComplete="new-password" minLength={8} maxLength={72} required disabled={guardando} />
                    </div>

                    <div className="form-grupo-perfil">
                        <label htmlFor="pass-confirmar">Confirmar contraseña nueva</label>
                        <input type="password" id="pass-confirmar" name="confirmar" autoComplete="new-password" minLength={8} maxLength={72} required disabled={guardando} />
                    </div>

                    <div>
                        <button type="submit" className="btn-nuevo-producto" disabled={guardando}>
                            {guardando ? 'Actualizando...' : 'Actualizar Contraseña'}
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

export default MiCuentaContraseña