package smartcartBackend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import smartcartBackend.model.CartItem;
import smartcartBackend.model.Product;

@Getter
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private String title;
    private String brand;
    private String section;
    private String category;
    private Double numericPrice;
    private String price;
    private String specs;
    private String img;
    private String shopName;
    private String sourceUrl;
    private Integer quantity;

    public static CartItemResponse fromEntity(CartItem item) {
        Product p = item.getProduct();
        return new CartItemResponse(
                p.getId(),
                p.getTitle(),
                p.getBrand(),
                p.getSection(),
                p.getCategory(),
                p.getNumericPrice(),
                p.getPrice(),
                p.getSpecs(),
                p.getImg(),
                p.getShopName(),
                p.getSourceUrl(),
                item.getQuantity()
        );
    }
}
