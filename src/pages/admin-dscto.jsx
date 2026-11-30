import { useEffect, useState } from 'react';
import { Alert, Button, Form, Modal, Table } from 'react-bootstrap';
import CerrarSesion from '../componentes/CerrarSesion';
import {
    actualizarCuponApi,
    crearCuponApi,
    eliminarCuponApi,
    obtenerCuponesApi,
} from '../services/api';
import '../css/estilos.css'
import '../css/menu.css'
import '../css/admin.css'

function AdminDscto() {
    const [cupones, setCupones] = useState([]);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('success');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        let activo = true;
        obtenerCuponesApi()
            .then((lista) => {
                if (!activo) return;
                if (!Array.isArray(lista)) throw new Error('El servidor devolvió un listado de cupones inválido.');
                setCupones(lista);
            })
            .catch((error) => {
                if (!activo) return;
                setMensaje(error.message || 'No se pudieron cargar los cupones.');
                setTipoMensaje('danger');
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => {
            activo = false;
        };
    }, []);

    const crearCupon = async (evento) => {
        evento.preventDefault();
        const datos = new FormData(evento.currentTarget);
        const codigo = datos.get('codigo').trim().toUpperCase();
        const descuento = datos.get('descuento').trim();
        const inicio = datos.get('inicio');
        const vencimiento = datos.get('vencimiento');
        if (vencimiento < inicio) {
            setMensaje('La fecha de vencimiento no puede ser anterior a la fecha de inicio.');
            setTipoMensaje('danger');
            return;
        }
        setGuardando(true);
        try {
            const nuevo = await crearCuponApi({ codigo, descuento, inicio, vencimiento, estado: 'Activo' });
            setCupones((actuales) => [...actuales, nuevo]);
            setMostrarModal(false);
            setMensaje('Cupón creado correctamente.');
            setTipoMensaje('success');
        } catch (error) {
            setMensaje(error.message || 'No se pudo crear el cupón.');
            setTipoMensaje('danger');
        } finally {
            setGuardando(false);
        }
    };
    const cambiarEstado = async (cupon) => {
        try {
            const actualizado = await actualizarCuponApi(cupon.id, {
                codigo: cupon.codigo,
                descuento: cupon.descuento,
                inicio: cupon.inicio,
                vencimiento: cupon.vencimiento,
                estado: cupon.estado === 'Activo' ? 'Inactivo' : 'Activo',
            });
            setCupones((actuales) => actuales.map((item) => item.id === actualizado.id ? actualizado : item));
            setMensaje('Estado del cupón actualizado.');
            setTipoMensaje('success');
        } catch (error) {
            setMensaje(error.message || 'No se pudo actualizar el cupón.');
            setTipoMensaje('danger');
        }
    };
    const eliminarCupon = async (cupon) => {
        if (window.confirm(`¿Eliminar el cupón ${cupon.codigo}?`)) {
            try {
                await eliminarCuponApi(cupon.id);
                setCupones((actuales) => actuales.filter((item) => item.id !== cupon.id));
                setMensaje('Cupón eliminado correctamente.');
                setTipoMensaje('success');
            } catch (error) {
                setMensaje(error.message || 'No se pudo eliminar el cupón.');
                setTipoMensaje('danger');
            }
        }
    };

    return (
        <>
            <main className="seccion-admin">
                <div className="contenedor-admin">

                    {/* Menú Lateral */}
                    <aside className="panel-menu-admin">
                        <h1>Menú Admin</h1>
                        <ul className="admin-links-menu">
                            <li><a href="/admin-dashboard">Dashboard</a></li>
                            <li><a href="/admin-productos">Gestión de Productos</a></li>
                            <li><a href="/admin-pedidos">Pedidos Recientes</a></li>
                            <li><a href="/admin-dscto" className="activo">Cupones y Descuentos</a></li>
                            <li><a href="/admin-clientes">Clientes Registrados</a></li>
                            <li><a href="/">Salir al sitio</a></li>
                            <li><CerrarSesion /></li>
                        </ul>
                    </aside>

                    {/* Contenido Principal */}
                    <section className="admin-contenido-box">
                        <div className="admin-header-seccion">
                            <h2>Códigos Promocionales</h2>
                            <p>Administra los descuentos activos para el carrito de compras.</p>
                        </div>

                        <div className="admin-tabla-container">
                            <div className="tabla-acciones-superior">
                                <h3>Listado de Cupones</h3>
                                <Button type="button" id="btn-crear-cupon" className="btn-nuevo-producto" onClick={() => setMostrarModal(true)}>Crear código descuento</Button>
                            </div>

                            {mensaje && <Alert variant={tipoMensaje} role="status">{mensaje}</Alert>}
                            <Table responsive className="tabla-admin-inventario">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Descuento</th>
                                        <th>Vigencia (Inicio - Vencimiento)</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody id="tabla-cupones-body">
                                    {cargando ? (
                                        <tr><td colSpan="5">Cargando cupones...</td></tr>
                                    ) : cupones.length === 0 ? (
                                        <tr><td colSpan="5">No hay cupones registrados actualmente.</td></tr>
                                    ) : cupones.map((cupon) => (
                                        <tr key={cupon.id}>
                                            <td><strong>{cupon.codigo}</strong></td>
                                            <td>{cupon.descuento}</td>
                                            <td>{cupon.inicio} al {cupon.vencimiento}</td>
                                            <td>{cupon.estado}</td>
                                            <td>
                                                <Button size="sm" variant="outline-dark" onClick={() => cambiarEstado(cupon)}>
                                                    {cupon.estado === 'Activo' ? 'Desactivar' : 'Activar'}
                                                </Button>{' '}
                                                <Button size="sm" variant="danger" onClick={() => eliminarCupon(cupon)}>Eliminar</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </section>

                </div>
            </main>
            <Modal show={mostrarModal} onHide={() => setMostrarModal(false)}>
                <Modal.Header closeButton><Modal.Title>Crear nuevo cupón</Modal.Title></Modal.Header>
                <Form onSubmit={crearCupon}>
                    <Modal.Body>
                        <Form.Group className="mb-3" controlId="input-codigo">
                            <Form.Label>Código del cupón</Form.Label>
                            <Form.Control name="codigo" placeholder="Ej: ANIVERSARIO" required />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="input-descuento">
                            <Form.Label>Descuento</Form.Label>
                            <Form.Control name="descuento" placeholder="Ej: 20% de rebaja o $5.000" required />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="input-inicio">
                            <Form.Label>Fecha de inicio</Form.Label>
                            <Form.Control name="inicio" type="date" required />
                        </Form.Group>
                        <Form.Group controlId="input-vencimiento">
                            <Form.Label>Fecha de vencimiento</Form.Label>
                            <Form.Control name="vencimiento" type="date" required />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setMostrarModal(false)}>Cancelar</Button>
                        <Button type="submit" variant="dark" disabled={guardando}>
                            {guardando ? 'Guardando...' : 'Guardar cupón'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    )
}

export default AdminDscto