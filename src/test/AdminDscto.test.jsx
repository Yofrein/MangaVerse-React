import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminDscto from '../pages/admin-dscto';
import {
    actualizarCuponApi,
    crearCuponApi,
    eliminarCuponApi,
    obtenerCuponesApi,
} from '../services/api';

vi.mock('../services/api', () => ({
    actualizarCuponApi: vi.fn(),
    crearCuponApi: vi.fn(),
    eliminarCuponApi: vi.fn(),
    obtenerCuponesApi: vi.fn(),
}));

async function crearCupon(usuario, { codigo = ' manga20 ', inicio = '2026-11-01', vencimiento = '2026-12-01' } = {}) {
    await usuario.click(screen.getByRole('button', { name: 'Crear código descuento' }));
    await usuario.type(screen.getByLabelText('Código del cupón'), codigo);
    await usuario.type(screen.getByLabelText('Descuento'), '20%');
    await usuario.type(screen.getByLabelText('Fecha de inicio'), inicio);
    await usuario.type(screen.getByLabelText('Fecha de vencimiento'), vencimiento);
    await usuario.click(screen.getByRole('button', { name: 'Guardar cupón' }));
}

describe('AdminDscto', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        obtenerCuponesApi.mockResolvedValue([]);
        crearCuponApi.mockImplementation(async (cupon) => ({ id: 1, ...cupon }));
        actualizarCuponApi.mockImplementation(async (id, cupon) => ({ id, ...cupon }));
        eliminarCuponApi.mockResolvedValue(null);
    });

    it('crea cupones normalizando el código y permite activar y eliminar', async () => {
        const usuario = userEvent.setup();
        render(<MemoryRouter><AdminDscto /></MemoryRouter>);

        expect(await screen.findByText('No hay cupones registrados actualmente.')).toBeInTheDocument();
        await crearCupon(usuario);

        expect(await screen.findByRole('status')).toHaveTextContent('Cupón creado correctamente.');
        expect(screen.getByText('MANGA20')).toBeInTheDocument();
        expect(crearCuponApi).toHaveBeenCalledWith(expect.objectContaining({
            codigo: 'MANGA20',
            descuento: '20%',
            estado: 'Activo',
        }));

        await usuario.click(screen.getByRole('button', { name: 'Desactivar' }));
        expect(await screen.findByText('Inactivo')).toBeInTheDocument();
        await usuario.click(screen.getByRole('button', { name: 'Activar' }));
        expect(await screen.findByText('Activo')).toBeInTheDocument();

        const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
        await usuario.click(screen.getByRole('button', { name: 'Eliminar' }));
        expect(confirmar).toHaveBeenCalledWith('¿Eliminar el cupón MANGA20?');
        expect(await screen.findByText('No hay cupones registrados actualmente.')).toBeInTheDocument();
        confirmar.mockRestore();
    });

    it('rechaza fechas invertidas y muestra conflictos de código del servidor', async () => {
        const usuario = userEvent.setup();
        obtenerCuponesApi.mockResolvedValue([{
            id: 9,
            codigo: 'MANGA20',
            descuento: '20%',
            inicio: '2026-11-01',
            vencimiento: '2026-12-01',
            estado: 'Activo',
        }]);
        crearCuponApi.mockRejectedValue(new Error('Ya existe un cupón con ese código.'));
        render(<MemoryRouter><AdminDscto /></MemoryRouter>);

        await screen.findByText('MANGA20');
        await crearCupon(usuario, { codigo: 'OTRO', inicio: '2026-12-01', vencimiento: '2026-11-01' });
        expect(screen.getByRole('status')).toHaveTextContent('La fecha de vencimiento no puede ser anterior a la fecha de inicio.');

        await usuario.click(screen.getByRole('button', { name: 'Cancelar' }));
        await crearCupon(usuario, { codigo: 'manga20' });
        expect(await screen.findByRole('status')).toHaveTextContent('Ya existe un cupón con ese código.');
        expect(within(screen.getByRole('table')).getAllByText('MANGA20')).toHaveLength(1);
    });
});
