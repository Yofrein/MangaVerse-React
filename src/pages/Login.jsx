import { useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginApi } from '../services/api';
import '../css/estilos.css';
import '../css/menu.css';
import '../css/login.css';

function Login() {
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    const iniciarSesion = async (evento) => {
        evento.preventDefault();
        setMensaje('');
        setCargando(true);

        try {
            const respuesta = await loginApi(usuario.trim(), password);
            const rolNormalizado = (respuesta.rol || 'CLIENTE').toUpperCase();

            localStorage.setItem('tokenMangaVerse', respuesta.token);
            localStorage.setItem('usuarioMangaVerse', respuesta.username || usuario.trim());
            localStorage.setItem('rolMangaVerse', rolNormalizado);

            navegar(
                ubicacion.state?.from?.pathname
                    || (rolNormalizado === 'ADMIN' ? '/admin-dashboard' : '/mi-cuenta'),
                { replace: true },
            );
        } catch (error) {
            setMensaje(error.message || 'Usuario o contraseña incorrectos. Intenta nuevamente.');
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="login-contenedor d-flex align-items-center py-5">
            <Container>
                <Row className="g-0 bg-white rounded-3 shadow overflow-hidden">
                    <Col md={6} className="login-imagen d-flex justify-content-center align-items-center p-4">
                        <img src="img/Logo.png" alt="MangaVerse Logo" className="login-logo" />
                    </Col>

                    <Col md={6} className="login-formulario p-4 p-md-5">
                        <h2>Iniciar Sesión</h2>
                        <p>Ingresa tus datos para acceder a tu cuenta de MangaVerse</p>

                        {mensaje && <div id="alerta-box" className="alert alert-danger" role="alert">{mensaje}</div>}

                        <Form id="form-login" onSubmit={iniciarSesion}>
                            <Form.Group className="mb-3" controlId="usuario">
                                <Form.Label>Nombre de usuario</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Ej: JeanToFranku"
                                    value={usuario}
                                    onChange={(evento) => setUsuario(evento.target.value)}
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-3" controlId="password">
                                <Form.Label>Contraseña</Form.Label>
                                <Form.Control
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(evento) => setPassword(evento.target.value)}
                                    required
                                />
                            </Form.Group>

                            <Button type="submit" variant="dark" className="w-100" disabled={cargando}>
                                {cargando ? 'Ingresando...' : 'Ingresar'}
                            </Button>

                            <p className="texto-registro">
                                ¿No tienes una cuenta? <Link to="/registro">Regístrate aquí</Link>
                            </p>
                        </Form>
                    </Col>
                </Row>
            </Container>
        </main>
    );
}

export default Login;