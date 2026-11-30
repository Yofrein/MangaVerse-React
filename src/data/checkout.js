import { crearPedidoApi, obtenerProductosApi } from '../services/api';
import { guardarDatos, leerDatos, obtenerProductos } from './almacenamiento';

export async function registrarPedido({ carrito, region, direccion, telefono, rut, codigoCupon }) {
    const usuario = localStorage.getItem('usuarioMangaVerse') || 'Invitado';
    const fechaIso = new Date().toISOString().slice(0, 10); // yyyy-MM-dd
    const productos = obtenerProductos();
    const productosServidor = await obtenerProductosApi();
    if (!Array.isArray(productosServidor)) {
        throw new Error('No se pudo validar el catálogo en el servidor.');
    }
    const productosPedido = carrito.map((item) => {
        const nombreCarrito = item.nombre?.toLocaleLowerCase('es');
        const productoServidor = productosServidor.find((producto) =>
            (producto.titulo || producto.nombre)?.toLocaleLowerCase('es') === nombreCarrito,
        );
        if (!productoServidor?.id) {
            throw new Error(`"${item.nombre}" ya no está disponible en el catálogo del servidor.`);
        }
        return {
            producto: { id: Number(productoServidor.id) },
            cantidad: Number(item.cantidad),
        };
    });

    const payload = {
        usuario,
        fecha: fechaIso,
        estado: 'Completado',
        region,
        direccion: direccion || '',
        telefono: telefono || '',
        rut: rut || '',
        codigoCupon: codigoCupon || null,
        productos: productosPedido,
    };

    const pedidoCreado = await crearPedidoApi(payload);

    // Sincronizar stock en caché local y limpiar carrito
    const productosActualizados = productos.map((producto) => {
        const comprado = carrito.find((item) =>
            item.nombre.toLocaleLowerCase('es') === producto.titulo.toLocaleLowerCase('es'),
        );
        return comprado
            ? { ...producto, stock: Math.max((producto.stock || 0) - comprado.cantidad, 0) }
            : producto;
    });

    const pedidoLocal = {
        ...pedidoCreado,
        id: pedidoCreado.id ? `#${pedidoCreado.id}` : `#${Date.now()}`,
        fecha: pedidoCreado.fecha || fechaIso,
        productos: pedidoCreado.productos || carrito,
    };

    const pedidos = leerDatos('pedidosMangaVerse', []);
    guardarDatos('productosMangaVerse', productosActualizados);
    guardarDatos('pedidosMangaVerse', [pedidoLocal, ...pedidos]);
    guardarDatos('ultimoPedidoMangaVerse', pedidoLocal);
    guardarDatos('carritoMangaVerse', []);
    localStorage.removeItem('cuponActivoMangaVerse');

    return pedidoLocal;
}