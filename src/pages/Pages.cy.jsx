import { Route, Routes } from 'react-router-dom';
import HomePage from './HomePage.jsx';
import CatalogPage from './CatalogPage.jsx';
import CartPage from './CartPage.jsx';
import ComparePage from './ComparePage.jsx';
import CheckoutPage from './CheckoutPage.jsx';
import AuthPage from './AuthPage.jsx';
import RegisterPage from './RegisterPage.jsx';
import ProfilePage from './ProfilePage.jsx';
import ProductDetailPage from './ProductDetailPage.jsx';
import { mountWithProviders } from '../test-utils/mountWithProviders.jsx';
import { storageService } from '../services/storageService.js';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Sony WH-1000XM5',
    brand: 'Sony',
    section: 'electronics',
    category: 'headphones',
    numericPrice: 14999,
    price: '14 999 ₴',
    specs: 'ANC, 30h battery, Bluetooth 5.2',
    img: '/sony.png',
  },
  {
    id: 2,
    title: 'Apple AirPods Max',
    brand: 'Apple',
    section: 'electronics',
    category: 'headphones',
    numericPrice: 22499,
    price: '22 499 ₴',
    specs: 'Spatial Audio, H1 chip',
    img: '/airpods.png',
  },
];

describe('Pages Component Tests (with cy.intercept)', () => {
  beforeEach(() => {
    localStorage.clear();

    cy.intercept('GET', '**/api/products*', {
      statusCode: 200,
      body: MOCK_PRODUCTS,
    }).as('getProducts');

    cy.intercept('GET', '**/api/products/1', {
      statusCode: 200,
      body: MOCK_PRODUCTS[0],
    }).as('getProductById');

    cy.intercept('GET', '**/api/cart', {
      statusCode: 200,
      body: [],
    }).as('getCart');
  });

  it('renders HomePage and searches into catalog', () => {
    mountWithProviders(<HomePage />, { route: '/home' });
    cy.contains('SmartCart — Best Price Aggregator').should('be.visible');
    cy.get('input[placeholder*="Search products"]').type('Sony');
    cy.contains('button', 'Search').click();
  });

  it('renders CatalogPage with mocked products and opens filter drawer', () => {
    mountWithProviders(<CatalogPage />, { route: '/catalog' });
    cy.wait('@getProducts');
    cy.contains('Sony WH-1000XM5').should('be.visible');
    cy.contains('Filters').click();
    cy.contains('Filters & Sorting').should('be.visible');
  });

  it('renders ProductDetailPage with mocked product and sellers', () => {
    mountWithProviders(
      <Routes>
        <Route path="/product/:id" element={<ProductDetailPage />} />
      </Routes>,
      { route: '/product/1' },
    );
    cy.wait('@getProductById');
    cy.contains('Sony WH-1000XM5').should('be.visible');
    cy.contains('Price comparison').should('be.visible');
    cy.contains('Add to list').click();
  });

  it('renders CartPage with items and updates quantities', () => {
    storageService.saveCart([{ ...MOCK_PRODUCTS[0], quantity: 1 }]);
    mountWithProviders(<CartPage />, { route: '/cart' });

    cy.contains('Shopping Cart (1)').should('be.visible');
    cy.get('button[title="Increase quantity"]').click();
    cy.contains('Shopping Cart (2)').should('be.visible');
    cy.get('button[title="Decrease quantity"]').click();
    cy.contains('Shopping Cart (1)').should('be.visible');
  });

  it('validates and submits CheckoutPage order form', () => {
    storageService.saveCart([{ ...MOCK_PRODUCTS[0], quantity: 1 }]);
    mountWithProviders(<CheckoutPage />, { route: '/checkout' });

    cy.contains('button', 'Confirm Order').click();
    cy.contains('Please fill in all required shipping fields.').should(
      'be.visible',
    );

    cy.get('input[name="fullName"]').type('Ivan Kobal');
    cy.get('input[name="phone"]').type('+380501234567');
    cy.get('input[name="city"]').type('Uzhhorod');
    cy.get('input[name="address"]').type('Branch #1');
    cy.contains('button', 'Confirm Order').click();

    cy.contains('Order Successfully Placed!').should('be.visible');
  });

  it('renders ComparePage with products and toggles differences', () => {
    storageService.saveCompareList(MOCK_PRODUCTS);
    mountWithProviders(<ComparePage />, { route: '/compare' });

    cy.contains('Comparing 2 items').should('be.visible');
    cy.contains('Best price').should('be.visible');
    cy.contains('Only Differences').click();
  });

  it('handles login flow and OAuth coming soon notice in AuthPage', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        success: true,
        token: 'mock-jwt-token',
        name: 'Ivan Kobal',
        email: 'ivan@example.com',
      },
    }).as('loginRequest');

    mountWithProviders(<AuthPage />, { route: '/auth' });

    cy.contains('button', 'Sign in with Google').click();
    cy.contains(/coming soon/i).should('be.visible');

    cy.contains('button', 'Sign in with Microsoft').click();
    cy.contains('Microsoft sign-in is coming soon!').should('be.visible');

    cy.contains('button', 'Sign in').click();
    cy.contains('Fill all fields').should('be.visible');

    cy.get('input[name="email"]').type('ivan@example.com');
    cy.get('input[name="password"]').type('secret123');
    cy.contains('button', 'Sign in').click();

    cy.wait('@loginRequest');
  });

  it('handles registration flow and OAuth coming soon notice in RegisterPage', () => {
    cy.intercept('POST', '**/api/auth/signup', {
      statusCode: 201,
      body: {
        success: true,
        token: 'mock-jwt-token',
        name: 'Ivan Kobal',
        email: 'ivan@example.com',
      },
    }).as('signupRequest');

    mountWithProviders(<RegisterPage />, { route: '/signup' });

    cy.contains('button', 'Sign up with Google').click();
    cy.contains(/coming soon/i).should('be.visible');

    cy.contains('button', 'Sign up with Microsoft').click();
    cy.contains('Microsoft sign-up is coming soon!').should('be.visible');

    cy.get('input[name="name"]').type('Ivan Kobal');
    cy.get('input[name="email"]').type('ivan@example.com');
    cy.get('input[name="password"]').type('123');
    cy.contains('button', 'Create account').click();
    cy.contains('Password must be at least 6 characters long').should(
      'be.visible',
    );

    cy.get('input[name="password"]').clear().type('secret123');
    cy.contains('button', 'Create account').click();

    cy.wait('@signupRequest');
  });

  it('renders ProfilePage for authenticated user and logs out', () => {
    storageService.setAuth('mock-jwt-token', {
      name: 'Ivan Kobal',
      email: 'ivan@example.com',
    });

    mountWithProviders(<ProfilePage />, { route: '/profile' });
    cy.wait('@getCart');

    cy.contains('Ivan Kobal').should('be.visible');
    cy.contains('ivan@example.com').should('be.visible');
    cy.contains('button', 'Sign Out').click();
  });
});
