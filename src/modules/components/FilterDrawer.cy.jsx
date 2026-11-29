import FilterDrawer from './FilterDrawer.jsx';

describe('<FilterDrawer />', () => {
  const defaultFilters = {
    sections: [],
    categories: [],
    brands: [],
    minPrice: '',
    maxPrice: '',
    sort: '',
  };

  it('does not render when isOpen is false', () => {
    cy.mount(
      <FilterDrawer
        isOpen={false}
        onClose={cy.stub()}
        activeFilters={defaultFilters}
        onApply={cy.stub()}
      />,
    );
    cy.contains('Filters & Sorting').should('not.exist');
  });

  it('selects sorting, price range, and calls onApply', () => {
    const onApplySpy = cy.spy().as('onApply');
    const onCloseSpy = cy.spy().as('onClose');

    cy.mount(
      <FilterDrawer
        isOpen={true}
        onClose={onCloseSpy}
        activeFilters={defaultFilters}
        onApply={onApplySpy}
      />,
    );

    cy.contains('Price: Low → High').click();
    cy.get('input[placeholder="From"]').type('1000');
    cy.get('input[placeholder="To"]').type('15000');
    cy.contains('Show results').click();

    cy.get('@onApply').should('have.been.calledWithMatch', {
      sort: 'price_asc',
      minPrice: 1000,
      maxPrice: 15000,
    });
    cy.get('@onClose').should('have.been.calledOnce');
  });

  it('resets all filters when Reset is clicked', () => {
    const onApplySpy = cy.spy().as('onApply');

    cy.mount(
      <FilterDrawer
        isOpen={true}
        onClose={cy.stub()}
        activeFilters={{ ...defaultFilters, sort: 'price_desc', minPrice: 500 }}
        onApply={onApplySpy}
      />,
    );

    cy.contains('Reset').click();
    cy.get('@onApply').should('have.been.calledWith', defaultFilters);
  });
});
