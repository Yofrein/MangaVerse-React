import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminPedidos from '../pages/admin-pedidos';
import { actualizarEstadoPedidoApi, obtenerTodosLosPedidosApi } from '../services/api';

vi.mock('../services/api', () => ({
    actualizarEstadoPedidoApi: vi.fn(),
    obtenerTodosLosPedidosApi: vi.fn(),
}));

describe('AdminPedidos', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        obtenerTodosLosPedidosApi.mockResolvedValue([]);
        actualizarEstadoPedidoApi.mockImplementation(async (id, estado) => ({ id, estado }));
    });

    it('muestra el estado vacío si todavía no hay pedidos', async () => {
        render(<MemoryRouter><AdminPedidos /></MemoryRouter>);
        expect(await screen.findByText('Todavía no hay pedidos registrados.')).toBeInTheDocument();
    });

    it('muestra pedidos y permite actualizar su estado con la API', async () => {
        const usuario = userEvent.setup();
        obtenerTodosLosPedidosApi.mockResolvedValue([
            { id: 12, usuario: 'ana', region: 'Metropolitana', total: 12990, estado: 'Pendiente' },
            { id: 13, usuario: 'bea', total: 8000, estado: 'Enviado' },
        ]);
        render(<MemoryRouter><AdminPedidos /></MemoryRouter>);

        await screen.findByText('#12');
        const tabla = await screen.findByRole('table');
        const filas = within(tabla).getAllByRole('row');
        expect(filas).toHaveLength(3);
        expect(filas[1]).toHaveTextContent(/#12anaMetropolitana\$12\.990/);
        expect(filas[2]).toHaveTextContent(/#13beaNo especificada\$8\.000/);

        await usuario.selectOptions(screen.getByRole('combobox', { name: 'Estado del pedido 12' }), 'Procesando');
        await usuario.click(within(filas[1]).getByRole('button', { name: 'Guardar' }));
        expect(actualizarEstadoPedidoApi).toHaveBeenCalledWith(12, 'Procesando');
        expect(await screen.findByRole('status')).toHaveTextContent('Pedido #12 actualizado a Procesando.');
    });
});
