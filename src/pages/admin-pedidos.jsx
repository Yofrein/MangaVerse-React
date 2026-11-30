import { useEffect, useState } from 'react';
import { Alert, Button, Form, Table } from 'react-bootstrap';
import { formatearPrecio } from '../data/almacenamiento';
import { actualizarEstadoPedidoApi, obtenerTodosLosPedidosApi } from '../services/api';
import CerrarSesion from '../componentes/CerrarSesion';
import '../css/estilos.css';
import '../css/menu.css';
import '../css/admin.css';

function AdminPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [estadosEditados, setEstadosEditados] = useState({});
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [actualizando, setActualizando] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let activo = true;
        obtenerTodosLosPedidosApi()
            .then((lista) => {
                if (!activo) return;
                if (!Array.isArray(lista)) throw new Error('El servidor devolvió un listado de pedidos inválido.');
                setPedidos(lista);
            })
            .catch((err) => {
                if (!activo) return;
                setError(err.message || 'No se pudieron cargar los pedidos desde el servidor.');
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => {
            activo = false;
        };
    }, []);

    const cambiarEstado = async (pedido) => {
        const estado = estadosEditados[pedido.id] || pedido.estado;
        if (estado === pedido.estado) return;
        setActualizando(pedido.id);
        setError('');
        setMensaje('');
        try {
            const actualizado = await actualizarEstadoPedidoApi(pedido.id, estado);
            setPedidos((actuales) => actuales.map((item) => item.id === actualizado.id ? actualizado : item));
            setEstadosEditados((actuales) => {
                const nuevos = { ...actuales };
                delete nuevos[pedido.id];
                return nuevos;
            });
            setMensaje(`Pedido #${pedido.id} actualizado a ${actualizado.estado}.`);
        } catch (err) {
            setError(err.message || 'No se pudo actualizar el estado del pedido.');
        } finally {
            setActualizando(null);
        }
    };

    return (
        <main className="seccion-admin">
            <div className="contenedor-admin">
                <aside className="panel-menu-admin">
                    <h1>Menú Admin</h1>
                    <ul className="admin-links-menu">
                        <li><a href="/admin-dashboard">Dashboard</a></li>
                        <li><a href="/admin-productos">Gestión de Productos</a></li>
                        <li><a href="/admin-pedidos" className="activo">Pedidos Recientes</a></li>
                        <li><a href="/admin-dscto">Cupones y Descuentos</a></li>
                        <li><a href="/admin-clientes">Clientes Registrados</a></li>
                        <li><a href="/">Salir al sitio</a></li>
                        <li><CerrarSesion /></li>
                    </ul>
                </aside>

                <section className="admin-contenido-box">
                    <div className="admin-header-seccion">
                        <h2>Órdenes de Compra</h2>
                        <p>Revisa el estado de los envíos y despachos hacia las distintas regiones.</p>
                    </div>

                    {error && <Alert variant="warning">{error}</Alert>}
                    {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}

                    <div className="admin-tabla-container">
                        <Table responsive className="tabla-admin-inventario">
                            <thead>
                                <tr>
                                    <th>ID Pedido</th>
                                    <th>Cliente</th>
                                    <th>Región de Despacho</th>
                                    <th>Total Pagado</th>
                                    <th>Estado</th>
                                    <th>Actualizar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargando ? (
                                    <tr><td colSpan="6">Cargando pedidos...</td></tr>
                                ) : pedidos.length === 0 ? (
                                    <tr><td colSpan="6">Todavía no hay pedidos registrados.</td></tr>
                                ) : pedidos.map((pedido) => (
                                    <tr key={pedido.id}>
                                        <td>{String(pedido.id).startsWith('#') ? pedido.id : `#${pedido.id}`}</td>
                                        <td>{pedido.usuario}</td>
                                        <td>{pedido.region || 'No especificada'}</td>
                                        <td>{formatearPrecio(pedido.total)}</td>
                                        <td>
                                            <Form.Select
                                                aria-label={`Estado del pedido ${pedido.id}`}
                                                value={estadosEditados[pedido.id] || pedido.estado}
                                                onChange={(evento) => setEstadosEditados((actuales) => ({
                                                    ...actuales,
                                                    [pedido.id]: evento.target.value,
                                                }))}
                                            >
                                                {['Pendiente', 'Procesando', 'Enviado', 'Entregado', 'Cancelado'].map((estado) => (
                                                    <option key={estado} value={estado}>{estado}</option>
                                                ))}
                                            </Form.Select>
                                        </td>
                                        <td>
                                            <Button
                                                size="sm"
                                                variant="dark"
                                                disabled={actualizando === pedido.id
                                                    || (estadosEditados[pedido.id] || pedido.estado) === pedido.estado}
                                                onClick={() => cambiarEstado(pedido)}
                                            >
                                                {actualizando === pedido.id ? 'Guardando...' : 'Guardar'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default AdminPedidos;