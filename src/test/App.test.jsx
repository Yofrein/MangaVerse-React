import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { mangas } from '../data/mangas';

describe('App', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('muestra la página principal sin crear una cuenta local de administrador', () => {
        render(<MemoryRouter><App /></MemoryRouter>);

        expect(screen.getByRole('heading', { name: /Sumérgete en el fascinante mundo del manga/i })).toBeInTheDocument();
        expect(localStorage.getItem('cuentasMangaVerse')).toBeNull();
    });

    it('agrega un producto destacado al carrito', async () => {
        const usuario = userEvent.setup();
        render(<MemoryRouter><App /></MemoryRouter>);

        await usuario.click(screen.getAllByRole('button', { name: 'Añadir al carrito' })[0]);
        expect(JSON.parse(localStorage.getItem('carritoMangaVerse'))[0]).toMatchObject({
            productoId: mangas[5].id,
            nombre: 'Berserk 01',
            cantidad: 1,
        });
    });
});
