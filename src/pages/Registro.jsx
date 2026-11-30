import { useState } from 'react';
import { Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { registerApi } from '../services/api';
import '../css/estilos.css';
import '../css/menu.css';
import '../css/registro.css';

function Registro() {
    const navegar = useNavigate();
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('danger');
    const [cargando, setCargando] = useState(false);

    const registrarCuenta = async (evento) => {
        evento.preventDefault();
        const datos = new FormData(evento.currentTarget);
        const password = datos.get('password');

        if (password !== datos.get('confirmar')) {
            setTipoMensaje('danger');
            setMensaje('Las contraseñas no coinciden.');
            return;
        }

        const nuevoUsuario = {
            nombre: datos.get('nombre').trim(),
            apellido: datos.get('apellido').trim(),
            username: datos.get('usuario').trim(),
            email: datos.get('correo').trim(),
            fecha: datos.get('fecha'), // yyyy-MM-dd
            password,
            rol: 'CLIENTE',
        };

        setCargando(true);
        setMensaje('');

        try {
            await registerApi(nuevoUsuario);
            setTipoMensaje('success');
            setMensaje('¡Cuenta creada! Te llevaremos al inicio de sesión.');
            setTimeout(() => navegar('/login'), 900);
        } catch (error) {
            setTipoMensaje('danger');
            setMensaje(error.message || 'No se pudo completar el registro.');
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="registro-contenedor">
            <div className="registro-box">
                <div className="registro-imagen">
                    <img src="img/Logo.png" alt="MangaVerse Logo" />
                </div>

                <div className="registro-formulario">
                    <h2>Crear Cuenta</h2>
                    <p>Únete a MangaVerse para gestionar tu catálogo, compras y recibir descuentos.</p>

                    {mensaje && <Alert id="alerta-box" variant={tipoMensaje} role="status">{mensaje}</Alert>}

                    <form id="form-registro" onSubmit={registrarCuenta}>
                        <div className="campo-grupo">
                            <label htmlFor="reg-nombre">Nombre</label>
                            <input type="text" id="reg-nombre" name="nombre" placeholder="Ej: JeanToFranku" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-apellido">Apellido</label>
                            <input type="text" id="reg-apellido" name="apellido" placeholder="Ej: Warrior" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-usuario">Nombre de usuario</label>
                            <input type="text" id="reg-usuario" name="usuario" placeholder="Ej: Yofrein" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-correo">Correo electrónico</label>
                            <input type="email" id="reg-correo" name="correo" placeholder="ejemplo@duocuc.cl" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-fecha">Fecha de nacimiento</label>
                            <input type="date" id="reg-fecha" name="fecha" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-contrasena">Contraseña</label>
                            <input type="password" id="reg-contrasena" name="password" placeholder="••••••••" required />
                        </div>

                        <div className="campo-grupo">
                            <label htmlFor="reg-confirmar-contrasena">Confirmar contraseña</label>
                            <input type="password" id="reg-confirmar-contrasena" name="confirmar" placeholder="••••••••" required />
                        </div>

                        <button type="submit" className="btn-registro" disabled={cargando}>
                            {cargando ? 'Registrando...' : 'Registrarse'}
                        </button>

                        <p className="texto-login">
                            ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
                        </p>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default Registro;