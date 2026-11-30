import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Login from '../pages/Login';
import { loginApi } from '../services/api';

vi.mock('../services/api', () => ({
    loginApi: vi.fn(),
}));

function RutaActual() {
    const ubicacion = useLocation();
    return <span data-testid="ruta-actual">{ubicacion.pathname}</span>;
}

describe('Login', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('inicia sesión y conserva el rol de administrador que devuelve la API', async () => {
        loginApi.mockResolvedValue({
            token: 'jwt-admin',
            username: 'admin',
            rol: 'ADMIN',
        });
        const usuario = userEvent.setup();
        render(<MemoryRouter><Login /><RutaActual /></MemoryRouter>);

        await usuario.type(screen.getByLabelText('Nombre de usuario'), 'admin');
        await usuario.type(screen.getByLabelText('Contraseña'), 'clave-segura');
        await usuario.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(localStorage.getItem('usuarioMangaVerse')).toBe('admin');
        expect(localStorage.getItem('rolMangaVerse')).toBe('ADMIN');
        expect(await screen.findByTestId('ruta-actual')).toHaveTextContent('/admin-dashboard');
    });

    it('muestra un error para credenciales incorrectas', async () => {
        loginApi.mockRejectedValue(new Error('Credenciales no válidas'));
        const usuario = userEvent.setup();
        render(<MemoryRouter><Login /><RutaActual /></MemoryRouter>);

        await usuario.type(screen.getByLabelText('Nombre de usuario'), 'alguien');
        await usuario.type(screen.getByLabelText('Contraseña'), 'incorrecta');
        await usuario.click(screen.getByRole('button', { name: 'Ingresar' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales no válidas');
    });
});
