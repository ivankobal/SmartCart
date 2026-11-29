import HomePage from './HomePage.jsx';
import CatalogPage from './CatalogPage.jsx';
import CartPage from './CartPage.jsx';
import ComparePage from './ComparePage.jsx';
import CheckoutPage from './CheckoutPage.jsx';
import { mountWithProviders } from '../test-utils/mountWithProviders.jsx';

describe('Main Pages Component Tests', () => {
  it('renders HomePage and catalog sections', () => {
    mountWithProviders(<HomePage />, { route: '/home' });
    cy.contains('SmartCart').should('exist');
  });

  it('renders CatalogPage and opens the filter drawer', () => {
    mountWithProviders(<CatalogPage />, { route: '/catalog' });
    cy.contains('Catalog').should('exist');
    cy.contains('Filters').click();
    cy.contains('Filters & Sorting').should('be.visible');
  });

  it('renders empty CartPage', () => {
    localStorage.clear();
    mountWithProviders(<CartPage />, { route: '/cart' });
    cy.contains(/cart/i).should('be.visible');
  });

  it('renders ComparePage', () => {
    mountWithProviders(<ComparePage />, { route: '/compare' });
    cy.contains(/compar/i).should('be.visible');
  });

  it('renders CheckoutPage', () => {
    mountWithProviders(<CheckoutPage />, { route: '/checkout' });
    cy.contains(/checkout/i).should('be.visible');
  });
});
