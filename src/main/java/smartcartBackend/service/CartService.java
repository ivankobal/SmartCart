package smartcartBackend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import smartcartBackend.dto.response.CartItemResponse;
import smartcartBackend.exception.ApiException;
import smartcartBackend.model.CartItem;
import smartcartBackend.model.Product;
import smartcartBackend.model.User;
import smartcartBackend.repository.CartItemRepository;
import smartcartBackend.repository.ProductRepository;

import java.util.List;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CartItemResponse> getUserCart(User currentUser) {
        validateAuthenticated(currentUser);

        return cartItemRepository.findAllByUserIdOrderByIdAsc(currentUser.getId())
                .stream()
                .map(CartItemResponse::fromEntity)
                .toList();
    }

    @Transactional
    public List<CartItemResponse> addToCart(Long productId, Integer quantity, User currentUser) {
        validateAuthenticated(currentUser);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found with id: " + productId));

        int addQty = (quantity != null && quantity > 0) ? quantity : 1;

        CartItem item = cartItemRepository.findByUserIdAndProductId(currentUser.getId(), productId)
                .orElseGet(() -> new CartItem(currentUser, product, 0));

        item.setQuantity(item.getQuantity() + addQty);
        cartItemRepository.save(item);

        return getUserCart(currentUser);
    }

    @Transactional
    public List<CartItemResponse> updateQuantity(Long productId, int delta, User currentUser) {
        validateAuthenticated(currentUser);

        CartItem item = cartItemRepository.findByUserIdAndProductId(currentUser.getId(), productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found in cart"));

        int newQty = item.getQuantity() + delta;
        if (newQty <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(newQty);
            cartItemRepository.save(item);
        }

        return getUserCart(currentUser);
    }

    @Transactional
    public List<CartItemResponse> removeFromCart(Long productId, User currentUser) {
        validateAuthenticated(currentUser);
        cartItemRepository.deleteByUserIdAndProductId(currentUser.getId(), productId);
        return getUserCart(currentUser);
    }

    @Transactional
    public void clearCart(User currentUser) {
        validateAuthenticated(currentUser);
        cartItemRepository.deleteAllByUserId(currentUser.getId());
    }

    private void validateAuthenticated(User currentUser) {
        if (currentUser == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized: valid JWT token required");
        }
    }
}
