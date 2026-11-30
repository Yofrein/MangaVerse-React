import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RutaPrivada from '../componentes/RutaPrivada';
import { obtenerMiCuentaApi } from '../services/api';

vi.mock('../services/api', () => ({
    obtenerMiCuentaApi: vi.fn(),
}));

describe('RutaPrivada', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    const renderRuta = (rol) => render(
        <MemoryRouter initialEntries={['/privada']}>
            <Routes>
                <Route path="/privada" element={
                    <RutaPrivada rol={rol}><h1>Contenido privado</h1></RutaPrivada>
                } />
                <Route path="/login" element={<h1>Iniciar sesión</h1>} />
            </Routes>
        </MemoryRouter>,
    );

    it('redirige al inicio de sesión si no hay cuenta activa', () => {
        renderRuta();
        expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    });

    it('restaura el rol de administrador desde el servidor después de recargar', async () => {
        obtenerMiCuentaApi.mockResolvedValue({ username: 'admin', rol: 'ADMIN' });
        localStorage.setItem('usuarioMangaVerse', 'admin');
        localStorage.setItem('tokenMangaVerse', 'jwt');
        localStorage.setItem('rolMangaVerse', 'CLIENTE');

        renderRuta('admin');
        expect(await screen.findByRole('heading', { name: 'Contenido privado' })).toBeInTheDocument();
        expect(localStorage.getItem('rolMangaVerse')).toBe('ADMIN');
    });

    it('redirige cuando el servidor confirma que la cuenta no tiene el rol requerido', async () => {
        obtenerMiCuentaApi.mockResolvedValue({ username: 'cliente', rol: 'CLIENTE' });
        localStorage.setItem('usuarioMangaVerse', 'cliente');
        localStorage.setItem('tokenMangaVerse', 'jwt');

        renderRuta('admin');
        expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    });
});
