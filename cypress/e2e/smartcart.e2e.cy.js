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
        img: '/favicon.svg',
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
        img: '/favicon.svg',
    },
];

describe('SmartCart E2E User Journeys', () => {
    beforeEach(() => {
        cy.clearLocalStorage();

        cy.intercept('GET', '**/api/products*', {
            statusCode: 200,
            body: MOCK_PRODUCTS,
        }).as('getProducts');

        cy.intercept('GET', '**/api/products/1', {
            statusCode: 200,
            body: MOCK_PRODUCTS[0],
        }).as('getProduct1');

        cy.intercept('GET', '**/api/cart', {
            statusCode: 200,
            body: [],
        }).as('getCart');
    });

    it('Scenario 1: Searches from Home page, navigates to Catalog, and filters products', () => {
        cy.visit('/');
        cy.contains('SmartCart — Best Price Aggregator').should('be.visible');

        cy.get('main input[placeholder*="Search products"]').type('Sony');
        cy.get('main').contains('button', 'Search').click();

        cy.url().should('include', '/catalog');
        cy.wait('@getProducts');
        cy.contains('Sony WH-1000XM5').should('be.visible');

        cy.contains('button', 'Filters').click();
        cy.contains('Filters & Sorting').should('be.visible');
        cy.contains('Price: Low → High').click();
        cy.contains('button', 'Show results').click();

        cy.url().should('include', 'sort=price_asc');
    });

    it('Scenario 2: Adds products to comparison from Catalog and inspects Compare Matrix', () => {
        cy.visit('/catalog');
        cy.wait('@getProducts');

        cy.get('input[type="checkbox"]').eq(0).check();
        cy.get('input[type="checkbox"]').eq(1).check();

        cy.get('a[href="/compare"]').first().click();
        cy.url().should('include', '/compare');

        cy.contains('Comparing 2 items').should('be.visible');
        cy.contains('Sony WH-1000XM5').should('be.visible');
        cy.contains('Apple AirPods Max').should('be.visible');
        cy.contains('Best price').should('be.visible');

        cy.contains('Only Differences').click();
        cy.contains('button', 'Clear').click();
        cy.contains('Comparison list is empty').should('be.visible');
    });

    it('Scenario 3: Full shopping flow — Product Details -> Cart -> Checkout', () => {
        cy.visit('/catalog');
        cy.wait('@getProducts');

        cy.get('a[href="/product/1"]').first().click();
        cy.url().should('include', '/product/1');
        cy.wait('@getProduct1');

        cy.contains('h1', 'Sony WH-1000XM5').should('be.visible');
        cy.contains('button', 'Add to list').click();

        cy.get('a[href="/cart"]').first().click();
        cy.url().should('include', '/cart');
        cy.contains('Shopping Cart (1)').should('be.visible');

        cy.get('button[title="Increase quantity"]').click();
        cy.contains('Shopping Cart (2)').should('be.visible');

        cy.get('a[href="/checkout"]').first().click();
        cy.url().should('include', '/checkout');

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
        cy.contains('Ivan Kobal').should('be.visible');
    });

    it('Scenario 4: Registration flow — validation, OAuth notice, and successful signup', () => {
        cy.intercept('POST', '**/api/auth/signup', {
            statusCode: 201,
            body: {
                success: true,
                token: 'e2e-signup-token',
                name: 'Ivan Kobal',
                email: 'ivan@example.com',
            },
        }).as('signupReq');

        cy.visit('/signup');

        cy.contains('button', 'Sign up with Google').click();
        cy.contains(/coming soon/i).should('be.visible');

        cy.get('input[name="name"]').type('Ivan Kobal');
        cy.get('input[name="email"]').type('ivan@example.com');
        cy.get('input[name="password"]').type('123');
        cy.contains('button', 'Create account').click();
        cy.contains('Password must be at least 6 characters long').should(
            'be.visible',
        );

        cy.get('input[name="password"]').clear().type('secret123');
        cy.contains('button', 'Create account').click();

        cy.wait('@signupReq');
        cy.url().should('include', '/profile');
        cy.contains('Ivan Kobal').should('be.visible');
    });

    it('Scenario 5: Negative login flow — handles empty fields and invalid credentials (401)', () => {
        cy.intercept('POST', '**/api/auth/login', {
            statusCode: 401,
            body: {
                success: false,
                message: 'Invalid email or password',
            },
        }).as('failedLoginReq');

        cy.visit('/auth');

        cy.contains('button', 'Sign in').click();
        cy.contains('Fill all fields').should('be.visible');

        cy.get('input[name="email"]').type('wrong@example.com');
        cy.get('input[name="password"]').type('wrongpass');
        cy.contains('button', 'Sign in').click();

        cy.wait('@failedLoginReq');
        cy.contains('Invalid email or password').should('be.visible');
        cy.url().should('include', '/auth');
    });

    it('Scenario 6: Successful login -> Profile -> Sign Out', () => {
        cy.intercept('POST', '**/api/auth/login', {
            statusCode: 200,
            body: {
                success: true,
                token: 'e2e-jwt-token',
                name: 'Ivan Kobal',
                email: 'ivan@example.com',
            },
        }).as('loginReq');

        cy.visit('/auth');

        cy.get('input[name="email"]').type('ivan@example.com');
        cy.get('input[name="password"]').type('password123');
        cy.contains('button', 'Sign in').click();

        cy.wait('@loginReq');
        cy.url().should('include', '/profile');
        cy.contains('Ivan Kobal').should('be.visible');
        cy.contains('ivan@example.com').should('be.visible');

        cy.contains('button', 'Sign Out').click();
        cy.url().should('include', '/auth');
    });

    it('Scenario 7: Handles unauthenticated access on /profile and navigates to Sign in', () => {
        cy.visit('/profile');
        cy.contains(/sign in/i).should('be.visible');
        cy.contains('a, button', /sign in/i).first().click();
        cy.url().should('include', '/auth');
    });
});
