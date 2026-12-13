import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ShopProvider } from '../context/ShopContext.jsx';

export function mountWithProviders(ui, { route = '/' } = {}) {
  return cy.mount(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <ShopProvider>{ui}</ShopProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}
