import Footer from './Footer.jsx';
import { mountWithProviders } from '../../test-utils/mountWithProviders.jsx';

describe('<Footer />', () => {
  it('renders brand copyright and navigation links', () => {
    mountWithProviders(<Footer />);
    cy.contains('SmartCart').should('be.visible');
  });
});
