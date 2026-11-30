import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Registro from '../pages/Registro';
import { registerApi } from '../services/api';

vi.mock('../services/api', () => ({
    registerApi: vi.fn(),
}));

function RutaActual() {
    const ubicacion = useLocation();
    return <span data-testid="ruta-actual">{ubicacion.pathname}</span>;
}

function renderRegistro() {
    return render(
        <MemoryRouter initialEntries={['/registro']}>
            <Routes>
                <Route path="/registro" element={<Registro />} />
                <Route path="/login" element={<h1>Iniciar sesión</h1>} />
            </Routes>
            <RutaActual />
        </MemoryRouter>,
    );
}

async function completarRegistro(usuario, { nombreUsuario = 'ana', password = 'clave123', confirmar = password } = {}) {
    await usuario.type(screen.getByLabelText('Nombre'), 'Ana');
    await usuario.type(screen.getByLabelText('Apellido'), 'Manga');
    await usuario.type(screen.getByLabelText('Nombre de usuario'), nombreUsuario);
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com');
    await usuario.type(screen.getByLabelText('Fecha de nacimiento'), '2000-01-01');
    await usuario.type(screen.getByLabelText('Contraseña'), password);
    await usuario.type(screen.getByLabelText('Confirmar contraseña'), confirmar);
    await usuario.click(screen.getByRole('button', { name: 'Registrarse' }));
}

describe('Registro', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('muestra un error cuando las contraseñas no coinciden', async () => {
        const usuario = userEvent.setup();
        renderRegistro();
        await completarRegistro(usuario, { confirmar: 'otra-clave' });
        expect(screen.getByRole('status')).toHaveTextContent('Las contraseñas no coinciden.');
    });

    it('muestra el conflicto de nombre de usuario devuelto por la API', async () => {
        registerApi.mockRejectedValue(new Error('El nombre de usuario ya existe'));
        const usuario = userEvent.setup();
        renderRegistro();
        await completarRegistro(usuario, { nombreUsuario: 'ana' });
        expect(await screen.findByRole('status')).toHaveTextContent('El nombre de usuario ya existe');
    });

    it('envía los datos de registro a la API y navega al inicio de sesión', async () => {
        registerApi.mockResolvedValue({ mensaje: 'Usuario registrado exitosamente' });
        const usuario = userEvent.setup();
        renderRegistro();
        await completarRegistro(usuario);

        expect(screen.getByRole('status')).toHaveTextContent('¡Cuenta creada!');
        expect(registerApi).toHaveBeenCalledWith(expect.objectContaining({
            nombre: 'Ana',
            apellido: 'Manga',
            username: 'ana',
            email: 'ana@example.com',
            fecha: '2000-01-01',
            password: 'clave123',
        }));
        expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    });
});
