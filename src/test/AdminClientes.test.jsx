import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminClientes from '../pages/Admin-clientes';
import {
    actualizarUsuarioApi,
    eliminarUsuarioApi,
    obtenerTodosLosPedidosApi,
    obtenerUsuariosApi,
} from '../services/api';

vi.mock('../services/api', () => ({
    actualizarUsuarioApi: vi.fn(),
    eliminarUsuarioApi: vi.fn(),
    obtenerTodosLosPedidosApi: vi.fn(),
    obtenerUsuariosApi: vi.fn(),
}));

const cliente = {
    id: 12,
    nombre: 'Ana',
    apellido: 'Manga',
    username: 'ana',
    email: 'ana@example.com',
    fecha: '2000-01-01',
    rol: 'CLIENTE',
};

function renderClientes() {
    return render(<MemoryRouter><AdminClientes /></MemoryRouter>);
}

describe('AdminClientes', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        obtenerUsuariosApi.mockResolvedValue([]);
        obtenerTodosLosPedidosApi.mockResolvedValue([]);
        actualizarUsuarioApi.mockImplementation(async (id, datos) => ({ ...cliente, id, ...datos }));
        eliminarUsuarioApi.mockResolvedValue(null);
    });

    it('muestra el estado vacío y distingue la cuenta administrativa', async () => {
        const { unmount } = renderClientes();
        expect(await screen.findByText('No hay clientes registrados actualmente.')).toBeInTheDocument();
        unmount();

        obtenerUsuariosApi.mockResolvedValue([{ ...cliente, rol: 'ADMIN', username: 'admin' }]);
        renderClientes();
        expect(await screen.findByText('Administrador')).toBeInTheDocument();
        expect(screen.getByText('Sistema')).toBeInTheDocument();
    });

    it('actualiza los datos del cliente sin modificar su alias ni sus pedidos', async () => {
        const usuario = userEvent.setup();
        obtenerUsuariosApi.mockResolvedValue([cliente]);
        obtenerTodosLosPedidosApi.mockResolvedValue([{ id: 1, usuario: 'ana', total: 5000 }]);
        renderClientes();

        const filaAna = await screen.findByRole('row', { name: /Ana Manga \(ana\)/ });
        await usuario.click(within(filaAna).getByRole('button', { name: 'Editar' }));
        expect(screen.getByLabelText('Alias (no modificable)')).toHaveValue('ana');
        await usuario.clear(screen.getByLabelText('Nombre'));
        await usuario.type(screen.getByLabelText('Nombre'), 'Ana María');
        await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }));

        expect(await screen.findByRole('status')).toHaveTextContent('Datos del cliente actualizados correctamente.');
        expect(actualizarUsuarioApi).toHaveBeenCalledWith(12, expect.objectContaining({
            nombre: 'Ana María',
            email: 'ana@example.com',
        }));
        expect(screen.getByRole('row', { name: /Ana María Manga \(ana\)/ })).toBeInTheDocument();
    });

    it('muestra el historial de pedidos obtenido desde la API', async () => {
        const usuario = userEvent.setup();
        obtenerUsuariosApi.mockResolvedValue([cliente]);
        obtenerTodosLosPedidosApi.mockResolvedValue([
            { id: 1, usuario: 'ana', fecha: '2026-11-04', productos: [{ nombre: 'Berserk', cantidad: 2 }], total: 15000, estado: 'Entregado' },
            { id: 2, usuario: 'otra', productos: [], total: 0 },
        ]);
        renderClientes();

        await usuario.click(await screen.findByRole('button', { name: 'Historial' }));
        expect(screen.getByRole('dialog')).toHaveTextContent('Berserk × 2');
        expect(screen.getByRole('dialog')).not.toHaveTextContent('#2');
    });

    it('elimina el cliente solo después de confirmar', async () => {
        const usuario = userEvent.setup();
        obtenerUsuariosApi.mockResolvedValue([cliente]);
        renderClientes();
        const confirmacion = vi.spyOn(window, 'confirm').mockReturnValue(false);

        await usuario.click(await screen.findByRole('button', { name: 'Eliminar' }));
        expect(eliminarUsuarioApi).not.toHaveBeenCalled();

        confirmacion.mockReturnValue(true);
        await usuario.click(screen.getByRole('button', { name: 'Eliminar' }));
        expect(eliminarUsuarioApi).toHaveBeenCalledWith(12);
        expect(await screen.findByText('No hay clientes registrados actualmente.')).toBeInTheDocument();
        confirmacion.mockRestore();
    });
});
