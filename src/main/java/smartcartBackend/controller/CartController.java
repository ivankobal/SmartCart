package smartcartBackend.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import smartcartBackend.dto.requests.UpdateCartQuantityRequest;
import smartcartBackend.dto.response.CartItemResponse;
import smartcartBackend.model.User;
import smartcartBackend.service.CartService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<List<CartItemResponse>> getCart(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(cartService.getUserCart(currentUser));
    }

    @PostMapping
    public ResponseEntity<List<CartItemResponse>> addToCart(
            @Valid @RequestBody smartcartBackend.dto.request.CartItemRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(cartService.addToCart(request.getProductId(), request.getQuantity(), currentUser));
    }

    @PatchMapping("/{productId}")
    public ResponseEntity<List<CartItemResponse>> updateQuantity(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateCartQuantityRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(cartService.updateQuantity(productId, request.getDelta(), currentUser));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<List<CartItemResponse>> removeFromCart(
            @PathVariable Long productId,
            @AuthenticationPrincipal User currentUser
    ) {
        return ResponseEntity.ok(cartService.removeFromCart(productId, currentUser));
    }

    @DeleteMapping
    public ResponseEntity<Map<String,Object>> clearCart(@AuthenticationPrincipal User currentUser) {
        cartService.clearCart(currentUser);
        return ResponseEntity.ok(Map.of("success", true, "message", "Cart cleared"));
    }
}
