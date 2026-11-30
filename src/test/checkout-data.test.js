import { registrarPedido } from '../data/checkout';
import { leerDatos, guardarDatos } from '../data/almacenamiento';
import { mangas } from '../data/mangas';
import { crearPedidoApi, obtenerProductosApi } from '../services/api';

vi.mock('../services/api', () => ({
    crearPedidoApi: vi.fn(),
    obtenerProductosApi: vi.fn(),
}));

describe('registrarPedido', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        obtenerProductosApi.mockResolvedValue(mangas);
    });

    it('envía referencias de producto válidas y sincroniza la compra creada por el servidor', async () => {
        localStorage.setItem('usuarioMangaVerse', 'ana');
        guardarDatos('productosMangaVerse', mangas.map((manga) => ({ ...manga, stock: 3 })));
        guardarDatos('pedidosMangaVerse', [{ id: '#0' }]);
        const carrito = [{ nombre: mangas[0].titulo, precio: 12990, cantidad: 2 }];
        guardarDatos('carritoMangaVerse', carrito);
        guardarDatos('cuponActivoMangaVerse', { codigo: 'MANGA' });
        crearPedidoApi.mockResolvedValue({
            id: 1,
            usuario: 'ana',
            productos: [{ nombre: mangas[0].titulo, cantidad: 2 }],
            subtotal: 25980,
            envio: 3000,
            descuento: 0,
            total: 28980,
            region: 'metropolitana',
            estado: 'Pendiente',
        });

        const pedido = await registrarPedido({
            carrito,
            subtotal: 25980,
            envio: 3000,
            descuento: 1000,
            region: 'metropolitana',
        });

        expect(crearPedidoApi).toHaveBeenCalledWith(expect.objectContaining({
            usuario: 'ana',
            productos: [{ producto: { id: mangas[0].id }, cantidad: 2 }],
        }));
        expect(pedido).toMatchObject({
            id: '#1',
            usuario: 'ana',
            productos: [{ nombre: mangas[0].titulo, cantidad: 2 }],
            subtotal: 25980,
            envio: 3000,
            descuento: 0,
            total: 28980,
            region: 'metropolitana',
            estado: 'Pendiente',
        });
        expect(leerDatos('productosMangaVerse', []).find((producto) => producto.titulo === mangas[0].titulo).stock).toBe(1);
        expect(leerDatos('ultimoPedidoMangaVerse', null)).toEqual(pedido);
        expect(leerDatos('pedidosMangaVerse', [])).toHaveLength(2);
        expect(leerDatos('carritoMangaVerse', null)).toEqual([]);
        expect(localStorage.getItem('cuponActivoMangaVerse')).toBeNull();
    });

    it('resuelve productos de carritos antiguos y mantiene el stock local en cero como mínimo', async () => {
        guardarDatos('productosMangaVerse', [{ ...mangas[0], stock: 1 }]);
        crearPedidoApi.mockResolvedValue({
            id: 2,
            usuario: 'Invitado',
            productos: [{ nombre: mangas[0].titulo, cantidad: 4 }],
            subtotal: 50000,
            envio: 3000,
            descuento: 0,
            total: 53000,
            estado: 'Pendiente',
        });
        const pedido = await registrarPedido({
            carrito: [{ nombre: mangas[0].titulo, cantidad: 4, precio: 500 }],
            subtotal: 100,
            envio: 0,
            descuento: 200,
            region: 'valparaiso',
        });

        expect(crearPedidoApi).toHaveBeenCalledWith(expect.objectContaining({
            productos: [{ producto: { id: mangas[0].id }, cantidad: 4 }],
        }));
        expect(pedido.usuario).toBe('Invitado');
        expect(pedido.total).toBe(53000);
        expect(leerDatos('productosMangaVerse', [])[0].stock).toBe(0);
    });
});
