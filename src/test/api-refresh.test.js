import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { obtenerMiCuentaApi } from '../services/api';

const response = (data) => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify(data),
});

describe('renovación automática del JWT', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('renueva un token próximo a expirar antes de solicitar el perfil', async () => {
        const tokenExpiradoPronto = `header.${btoa(JSON.stringify({
            exp: Math.floor(Date.now() / 1000) + 30,
        }))}.signature`;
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
});
