import { MemoryRouter } from 'react-router-dom';
import { ShopProvider } from '../context/ShopContext.jsx';

export function mountWithProviders(ui, { route = '/' } = {}) {
  return cy.mount(
    <MemoryRouter initialEntries={[route]}>
      <ShopProvider>{ui}</ShopProvider>
    </MemoryRouter>,
  );
}
