import Header from './Header.jsx';
import { mountWithProviders } from '../../test-utils/mountWithProviders.jsx';

describe('<Header />', () => {
  it('renders logo, navigation links, and handles search input', () => {
    mountWithProviders(<Header />, { route: '/catalog' });

    cy.contains('SmartCart').should('be.visible');
    cy.contains('Catalog').should('be.visible');
    cy.contains('Comparison builder').should('be.visible');
    cy.contains('Cart').should('be.visible');

    cy.get('input[placeholder*="Search products"]').type('Sony');
    cy.get('input[placeholder*="Search products"]').should(
      'have.value',
      'Sony',
    );

    cy.get('button[title="Clear search"]').click();
    cy.get('input[placeholder*="Search products"]').should('have.value', '');
  });
});
