import { useShop } from './ShopContext.jsx';
import { mountWithProviders } from '../test-utils/mountWithProviders.jsx';

const SAMPLE_ITEM = {
  id: 10,
  title: 'MacBook Air M2',
  numericPrice: 45000,
  price: '45 000 ₴',
};

function CartTestHarness() {
  const {
    cart,
    cartSummary,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    compareList,
    addToCompare,
    removeFromCompare,
    clearCompare,
  } = useShop();

  return (
    <div>
      <div data-testid="total-items">{cartSummary.totalItems}</div>
      <div data-testid="total-price">{cartSummary.totalPrice}</div>
      <div data-testid="cart-count">{cart.length}</div>
      <div data-testid="compare-count">{compareList.length}</div>

      <button onClick={() => addToCart(SAMPLE_ITEM)}>Add Item</button>
      <button onClick={() => updateQuantity(SAMPLE_ITEM.id, 2)}>Plus 2</button>
      <button onClick={() => updateQuantity(SAMPLE_ITEM.id, -3)}>
        Minus 3
      </button>
      <button onClick={() => removeFromCart(SAMPLE_ITEM.id)}>
        Remove Item
      </button>
      <button onClick={clearCart}>Clear Cart</button>

      <button onClick={() => addToCompare(SAMPLE_ITEM)}>Add Compare</button>
      <button onClick={() => removeFromCompare(SAMPLE_ITEM.id)}>
        Remove Compare
      </button>
      <button onClick={clearCompare}>Clear Compare</button>
    </div>
  );
}

describe('ShopProvider Logic Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds items, updates quantity, calculates totals, and clears cart', () => {
    mountWithProviders(<CartTestHarness />);

    cy.get('[data-testid="total-items"]').should('have.text', '0');
    cy.get('[data-testid="total-price"]').should('have.text', '0');

    cy.contains('Add Item').click();
    cy.get('[data-testid="total-items"]').should('have.text', '1');
    cy.get('[data-testid="total-price"]').should('have.text', '45000');

    cy.contains('Plus 2').click();
    cy.get('[data-testid="total-items"]').should('have.text', '3');
    cy.get('[data-testid="total-price"]').should('have.text', '135000');

    cy.contains('Minus 3').click();
    cy.get('[data-testid="cart-count"]').should('have.text', '0');

    cy.contains('Add Item').click();
    cy.contains('Remove Item').click();
    cy.get('[data-testid="cart-count"]').should('have.text', '0');

    cy.contains('Add Item').click();
    cy.contains('Clear Cart').click();
    cy.get('[data-testid="cart-count"]').should('have.text', '0');
  });

  it('manages compareList state', () => {
    mountWithProviders(<CartTestHarness />);

    cy.contains('Add Compare').click();
    cy.contains('Add Compare').click();
    cy.get('[data-testid="compare-count"]').should('have.text', '1');

    cy.contains('Remove Compare').click();
    cy.get('[data-testid="compare-count"]').should('have.text', '0');

    cy.contains('Add Compare').click();
    cy.contains('Clear Compare').click();
    cy.get('[data-testid="compare-count"]').should('have.text', '0');
  });
});
