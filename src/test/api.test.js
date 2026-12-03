import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    actualizarCuponApi,
    actualizarEstadoPedidoApi,
    actualizarMiCuentaApi,
    actualizarProductoApi,
    actualizarUsuarioApi,
    cambiarContrasenaApi,
    crearCuponApi,
    crearPedidoApi,
    crearProductoApi,
    eliminarCuponApi,
    eliminarProductoApi,
    eliminarUsuarioApi,
    loginApi,
    obtenerCuponesApi,
    obtenerMiCuentaApi,
    obtenerPedidosUsuarioApi,
    obtenerProductosApi,
    obtenerTodosLosPedidosApi,
    obtenerUsuariosApi,
    registerApi,
    validarCuponApi,
} from '../services/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8089/api';
const producto = { titulo: 'Manga nuevo', precio: 12000, stock: 8 };
const usuario = {
    nombre: 'Ana',
    apellido: 'Manga',
    email: 'ana@example.com',
};

const llamadasApi = [
    { nombre: 'inicia sesión', ejecutar: () => loginApi('ana', 'clave'), ruta: '/auth/login', metodo: 'POST', cuerpo: { username: 'ana', password: 'clave' } },
    { nombre: 'registra usuario', ejecutar: () => registerApi(usuario), ruta: '/auth/register', metodo: 'POST', cuerpo: usuario },
    { nombre: 'obtiene mi cuenta', ejecutar: () => obtenerMiCuentaApi(), ruta: '/auth/me', metodo: 'GET', autenticada: true },
    { nombre: 'actualiza mi cuenta', ejecutar: () => actualizarMiCuentaApi(usuario), ruta: '/auth/me', metodo: 'PUT', cuerpo: usuario, autenticada: true },
    { nombre: 'cambia contraseña', ejecutar: () => cambiarContrasenaApi({ currentPassword: 'a', newPassword: 'b' }), ruta: '/auth/change-password', metodo: 'PUT', cuerpo: { currentPassword: 'a', newPassword: 'b' }, autenticada: true },
    { nombre: 'lista productos', ejecutar: () => obtenerProductosApi(), ruta: '/productos', metodo: 'GET' },
    { nombre: 'crea producto', ejecutar: () => crearProductoApi(producto), ruta: '/productos', metodo: 'POST', cuerpo: producto, autenticada: true },
    { nombre: 'actualiza producto', ejecutar: () => actualizarProductoApi(7, producto), ruta: '/productos/7', metodo: 'PUT', cuerpo: producto, autenticada: true },
    { nombre: 'elimina producto', ejecutar: () => eliminarProductoApi(7), ruta: '/productos/7', metodo: 'DELETE', autenticada: true },
    { nombre: 'crea pedido', ejecutar: () => crearPedidoApi({ total: 12000 }), ruta: '/pedidos', metodo: 'POST', cuerpo: { total: 12000 }, autenticada: true },
    { nombre: 'lista pedidos de usuario', ejecutar: () => obtenerPedidosUsuarioApi('ana perez'), ruta: '/pedidos/usuario/ana%20perez', metodo: 'GET', autenticada: true },
    { nombre: 'lista todos los pedidos', ejecutar: () => obtenerTodosLosPedidosApi(), ruta: '/pedidos', metodo: 'GET', autenticada: true },
    { nombre: 'actualiza estado del pedido', ejecutar: () => actualizarEstadoPedidoApi(4, 'Enviado'), ruta: '/pedidos/4/estado', metodo: 'PUT', cuerpo: { estado: 'Enviado' }, autenticada: true },
    { nombre: 'lista cupones', ejecutar: () => obtenerCuponesApi(), ruta: '/cupones', metodo: 'GET', autenticada: true },
    { nombre: 'crea cupón', ejecutar: () => crearCuponApi({ codigo: 'MANGA10' }), ruta: '/cupones', metodo: 'POST', cuerpo: { codigo: 'MANGA10' }, autenticada: true },
    { nombre: 'actualiza cupón', ejecutar: () => actualizarCuponApi(3, { codigo: 'MANGA20' }), ruta: '/cupones/3', metodo: 'PUT', cuerpo: { codigo: 'MANGA20' }, autenticada: true },
    { nombre: 'elimina cupón', ejecutar: () => eliminarCuponApi(3), ruta: '/cupones/3', metodo: 'DELETE', autenticada: true },
    { nombre: 'valida cupón', ejecutar: () => validarCuponApi('MANGA10', 10000), ruta: '/cupones/validar', metodo: 'POST', cuerpo: { codigo: 'MANGA10', subtotal: 10000 } },
    { nombre: 'lista usuarios', ejecutar: () => obtenerUsuariosApi(), ruta: '/usuarios', metodo: 'GET', autenticada: true },
    { nombre: 'actualiza usuario', ejecutar: () => actualizarUsuarioApi(9, usuario), ruta: '/usuarios/9', metodo: 'PUT', cuerpo: usuario, autenticada: true },
    { nombre: 'elimina usuario', ejecutar: () => eliminarUsuarioApi(9), ruta: '/usuarios/9', metodo: 'DELETE', autenticada: true },
];

function respuesta(data, { ok = true, status = 200 } = {}) {
    return {
        ok,
        status,
        text: async () => (data === null ? '' : JSON.stringify(data)),
    };
}

describe('servicio API', () => {
    beforeEach(() => {
        localStorage.clear();
        const tokenVigente = `header.${btoa(JSON.stringify({
            exp: Math.floor(Date.now() / 1000) + 3600,
        }))}.signature`;
        localStorage.setItem('tokenMangaVerse', tokenVigente);
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each(llamadasApi)('$nombre envía la solicitud esperada', async ({
        ejecutar,
        ruta,
        metodo,
        cuerpo,
        autenticada = false,
    }) => {
        fetch.mockResolvedValue(respuesta({ resultado: 'ok' }));

        await expect(ejecutar()).resolves.toEqual({ resultado: 'ok' });

        const opciones = fetch.mock.calls[0][1];
        expect(fetch).toHaveBeenCalledOnce();
        expect(fetch).toHaveBeenCalledWith(`${API_URL}${ruta}`, expect.objectContaining({
            method: metodo,
            headers: expect.objectContaining({
                'Content-Type': 'application/json',
                ...(autenticada && {
                    Authorization: `Bearer ${localStorage.getItem('tokenMangaVerse')}`,
                }),
            }),
        }));
        if (cuerpo !== undefined) {
            expect(opciones.body).toBe(JSON.stringify(cuerpo));
        }
    });

    it('acepta respuestas vacías de endpoints que responden sin contenido', async () => {
        fetch.mockResolvedValue(respuesta(null, { status: 204 }));

        await expect(eliminarProductoApi(7)).resolves.toBeNull();
    });

    it('propaga el mensaje del servidor y el estado HTTP en errores JSON', async () => {
        fetch.mockResolvedValue(respuesta({ mensaje: 'Datos inválidos' }, { ok: false, status: 400 }));

        await expect(crearProductoApi(producto)).rejects.toMatchObject({
            message: 'Datos inválidos',
            status: 400,
        });
    });

    it('usa el campo error cuando el servidor lo proporciona', async () => {
        fetch.mockResolvedValue(respuesta({ error: 'Sin autorización' }, { ok: false, status: 403 }));

        await expect(crearProductoApi(producto)).rejects.toMatchObject({
            message: 'Sin autorización',
            status: 403,
        });
    });

    it('reporta el estado HTTP si el error no incluye JSON válido', async () => {
        fetch.mockResolvedValue({
            ok: false,
            status: 502,
            text: async () => 'respuesta no JSON',
        });

        await expect(crearProductoApi(producto)).rejects.toMatchObject({
            message: 'Error HTTP 502',
            status: 502,
        });
    });

    it('rechaza respuestas exitosas que contienen JSON inválido', async () => {
        fetch.mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => '{',
        });

        await expect(obtenerProductosApi()).rejects.toThrow(
            'El servidor devolvió una respuesta JSON inválida.',
        );
    });
});
