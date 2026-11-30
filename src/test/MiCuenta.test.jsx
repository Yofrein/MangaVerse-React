import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MiCuenta from '../pages/Mi-cuenta';
import MiCuentaContraseña from '../pages/Mi-cuenta-contraseña';
import {
    actualizarMiCuentaApi,
    cambiarContrasenaApi,
    obtenerMiCuentaApi,
} from '../services/api';

vi.mock('../services/api', () => ({
    actualizarMiCuentaApi: vi.fn(),
    cambiarContrasenaApi: vi.fn(),
    obtenerMiCuentaApi: vi.fn(),
}));

const perfil = {
    username: 'ana',
    nombre: 'Ana',
    apellido: 'Manga',
    email: 'ana@example.com',
    fecha: '2000-01-01',
    rol: 'CLIENTE',
};

describe('Mi cuenta', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        obtenerMiCuentaApi.mockResolvedValue(perfil);
    });

    it('carga y actualiza los datos personales mediante la API', async () => {
        const usuario = userEvent.setup();
        actualizarMiCuentaApi.mockResolvedValue({
            ...perfil,
            nombre: 'Ana María',
            apellido: 'Manga',
            email: 'ana.maria@example.com',
            fecha: '2001-02-03',
        });
        render(<MemoryRouter><MiCuenta /></MemoryRouter>);

        expect(await screen.findByDisplayValue('ana@example.com')).toBeInTheDocument();
        expect(screen.getByLabelText('Nombre de usuario')).toHaveValue('ana');
        expect(screen.getByLabelText('Nombre de usuario')).toHaveAttribute('readonly');

        await usuario.clear(screen.getByLabelText('Nombre'));
        await usuario.type(screen.getByLabelText('Nombre'), 'Ana María');
        await usuario.clear(screen.getByLabelText('Apellido'));
        await usuario.type(screen.getByLabelText('Apellido'), 'Manga');
        await usuario.clear(screen.getByLabelText('Correo electrónico'));
        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana.maria@example.com');
        fireEvent.change(screen.getByLabelText('Fecha de nacimiento'), { target: { value: '2001-02-03' } });
        await usuario.click(screen.getByRole('button', { name: 'Guardar Cambios' }));

        expect(actualizarMiCuentaApi).toHaveBeenCalledWith({
            nombre: 'Ana María',
            apellido: 'Manga',
            email: 'ana.maria@example.com',
            fecha: '2001-02-03',
        });
        expect(await screen.findByRole('status')).toHaveTextContent('Datos actualizados correctamente.');
    });

    it('valida la contraseña actual en el servidor y no la guarda en localStorage', async () => {
        const usuario = userEvent.setup();
        cambiarContrasenaApi.mockResolvedValue({ mensaje: 'Contraseña actualizada correctamente.' });
        render(<MemoryRouter><MiCuentaContraseña /></MemoryRouter>);

        await usuario.type(screen.getByLabelText('Contraseña antigua'), 'clave-anterior');
        await usuario.type(screen.getByLabelText('Contraseña nueva'), 'clave-nueva-segura');
        await usuario.type(screen.getByLabelText('Confirmar contraseña nueva'), 'clave-nueva-segura');
        await usuario.click(screen.getByRole('button', { name: 'Actualizar Contraseña' }));

        expect(cambiarContrasenaApi).toHaveBeenCalledWith({
            currentPassword: 'clave-anterior',
            newPassword: 'clave-nueva-segura',
        });
        expect(await screen.findByRole('status')).toHaveTextContent('Contraseña actualizada correctamente.');
        expect(localStorage.getItem('cuentasMangaVerse')).toBeNull();
    });

    it('no envía el cambio cuando la confirmación no coincide', async () => {
        const usuario = userEvent.setup();
        render(<MemoryRouter><MiCuentaContraseña /></MemoryRouter>);

        await usuario.type(screen.getByLabelText('Contraseña antigua'), 'clave-anterior');
        await usuario.type(screen.getByLabelText('Contraseña nueva'), 'clave-nueva-segura');
        await usuario.type(screen.getByLabelText('Confirmar contraseña nueva'), 'otra-clave-segura');
        await usuario.click(screen.getByRole('button', { name: 'Actualizar Contraseña' }));

        expect(cambiarContrasenaApi).not.toHaveBeenCalled();
        expect(screen.getByRole('status')).toHaveTextContent('Las nuevas contraseñas no coinciden.');
    });
});
