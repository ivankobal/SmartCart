import App from './App.jsx';
import { mountWithProviders } from './test-utils/mountWithProviders.jsx';

describe('<App />', () => {
  beforeEach(() => {
    localStorage.clear();
    cy.intercept('GET', '**/api/products*', { statusCode: 200, body: [] });
    cy.intercept('GET', '**/api/cart', { statusCode: 200, body: [] });
  });

  it('renders Header, HomePage on /, and Footer', () => {
    mountWithProviders(<App />, { route: '/' });
    cy.contains('SmartCart — Best Price Aggregator').should('be.visible');
    cy.get('header').should('exist');
    cy.get('main').should('have.length', 1);
    cy.get('footer').should('exist');
  });

  it('renders 404 page on unknown route', () => {
    mountWithProviders(<App />, { route: '/unknown-route' });
    cy.contains('Page Not Found (404)').should('be.visible');
  });
});
