import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../pages/admin-dashboard';
import { obtenerProductosApi, obtenerTodosLosPedidosApi } from '../services/api';

vi.mock('../services/api', () => ({
    obtenerProductosApi: vi.fn(),
    obtenerTodosLosPedidosApi: vi.fn(),
}));

const fechaEsteMes = () => {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-10`;
};

describe('AdminDashboard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        obtenerProductosApi.mockResolvedValue([
            { id: 1, titulo: 'Berserk', precio: 10000, stock: 3, imagen: '/berserk.jpg' },
            { id: 2, titulo: 'One Piece', precio: 5000, stock: 4, imagen: '/one-piece.jpg' },
        ]);
        obtenerTodosLosPedidosApi.mockResolvedValue([
            { id: 1, fecha: fechaEsteMes(), total: 10000, estado: 'Entregado' },
            { id: 2, fecha: fechaEsteMes(), total: 5000, estado: 'Pendiente' },
        ]);
    });

    it('resume ventas del mes, pedidos pendientes e inventario desde la API', async () => {
        render(<MemoryRouter><AdminDashboard /></MemoryRouter>);

        expect(await screen.findByText('$15.000')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Pedidos Pendientes' }).parentElement).toHaveTextContent('1');
        expect(screen.getByRole('heading', { name: 'Mangas en Stock' }).parentElement).toHaveTextContent('7');
        expect(screen.getByRole('img', { name: 'Berserk' })).toHaveAttribute('src', '/berserk.jpg');
    });

    it('descarga un reporte CSV de inventario y ventas', async () => {
        const usuario = userEvent.setup();
        const crearUrl = vi.fn(() => 'blob:reporte');
        const revocarUrl = vi.fn();
        Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: crearUrl });
        Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revocarUrl });
        const clickEnlace = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        render(<MemoryRouter><AdminDashboard /></MemoryRouter>);

        await screen.findByRole('img', { name: 'Berserk' });
        await usuario.click(await screen.findByRole('button', { name: 'Descargar reporte de inventario y ventas' }));

        expect(crearUrl).toHaveBeenCalledWith(expect.any(Blob));
        expect(clickEnlace).toHaveBeenCalled();
        expect(revocarUrl).toHaveBeenCalledWith('blob:reporte');
        clickEnlace.mockRestore();
    });
});
