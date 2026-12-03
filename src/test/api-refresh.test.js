import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { obtenerMiCuentaApi } from '../services/api';

const response = (data, { ok = true, status = 200 } = {}) => ({
    ok,
    status,
    text: async () => JSON.stringify(data),
});

function tokenConExpiracion(segundos) {
    return `header.${btoa(JSON.stringify({
        exp: Math.floor(Date.now() / 1000) + segundos,
    }))}.signature`;
}

describe('renovación automática del JWT', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('renueva un token próximo a expirar antes de solicitar el perfil', async () => {
        const tokenExpiradoPronto = tokenConExpiracion(30);
        localStorage.setItem('tokenMangaVerse', tokenExpiradoPronto);
        const tokenNuevo = 'token-renovado';
        fetch
            .mockResolvedValueOnce(response({ token: tokenNuevo }))
            .mockResolvedValueOnce(response({ username: 'ana', rol: 'CLIENTE' }));

        await expect(obtenerMiCuentaApi()).resolves.toMatchObject({ username: 'ana' });

        expect(fetch).toHaveBeenNthCalledWith(1, expect.stringContaining('/auth/refresh'), expect.objectContaining({
            method: 'POST',
            headers: { Authorization: `Bearer ${tokenExpiradoPronto}` },
        }));
        expect(fetch).toHaveBeenNthCalledWith(2, expect.stringContaining('/auth/me'), expect.objectContaining({
            headers: expect.objectContaining({ Authorization: `Bearer ${tokenNuevo}` }),
        }));
        expect(localStorage.getItem('tokenMangaVerse')).toBe(tokenNuevo);
    });

    it('comparte una renovación cuando varias solicitudes coinciden', async () => {
        localStorage.setItem('tokenMangaVerse', tokenConExpiracion(30));
        let resolverRefresh;
        fetch.mockImplementation((url) => {
            if (url.endsWith('/auth/refresh')) {
                return new Promise((resolver) => {
                    resolverRefresh = resolver;
                });
            }
            return Promise.resolve(response({ username: 'ana', rol: 'CLIENTE' }));
        });

        const solicitudes = [obtenerMiCuentaApi(), obtenerMiCuentaApi()];
        await Promise.resolve();
        expect(fetch).toHaveBeenCalledTimes(1);
        resolverRefresh(response({ token: 'token-compartido' }));

        await expect(Promise.all(solicitudes)).resolves.toHaveLength(2);
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    it('limpia la sesión si el token guardado no es válido', async () => {
        localStorage.setItem('tokenMangaVerse', 'token-invalido');
        localStorage.setItem('rolMangaVerse', 'ADMIN');
        localStorage.setItem('usuarioMangaVerse', 'ana');

        await expect(obtenerMiCuentaApi()).rejects.toThrow(
            'La sesión no es válida. Inicia sesión nuevamente.',
        );

        expect(fetch).not.toHaveBeenCalled();
        expect(localStorage.getItem('tokenMangaVerse')).toBeNull();
        expect(localStorage.getItem('rolMangaVerse')).toBeNull();
        expect(localStorage.getItem('usuarioMangaVerse')).toBeNull();
    });

    it('limpia la sesión si el servidor rechaza la renovación', async () => {
        localStorage.setItem('tokenMangaVerse', tokenConExpiracion(30));
        localStorage.setItem('rolMangaVerse', 'ADMIN');
        localStorage.setItem('usuarioMangaVerse', 'ana');
        fetch.mockResolvedValue(response(
            { error: 'Sesión expirada' },
            { ok: false, status: 401 },
        ));

        await expect(obtenerMiCuentaApi()).rejects.toMatchObject({
            message: 'Sesión expirada',
            status: 401,
        });

        expect(fetch).toHaveBeenCalledOnce();
        expect(localStorage.getItem('tokenMangaVerse')).toBeNull();
        expect(localStorage.getItem('rolMangaVerse')).toBeNull();
        expect(localStorage.getItem('usuarioMangaVerse')).toBeNull();
    });

    it('rechaza una renovación sin token y limpia la sesión', async () => {
        localStorage.setItem('tokenMangaVerse', tokenConExpiracion(30));
        localStorage.setItem('rolMangaVerse', 'ADMIN');
        localStorage.setItem('usuarioMangaVerse', 'ana');
        fetch.mockResolvedValue(response({}));

        await expect(obtenerMiCuentaApi()).rejects.toThrow(
            'El servidor no devolvió un token renovado.',
        );

        expect(localStorage.getItem('tokenMangaVerse')).toBeNull();
        expect(localStorage.getItem('rolMangaVerse')).toBeNull();
        expect(localStorage.getItem('usuarioMangaVerse')).toBeNull();
    });
});
