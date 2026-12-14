package smartcartBackend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@NoArgsConstructor
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String brand;

    private String section;

    private String category;

    private Double numericPrice;

    private String price;

    @Column(length = 1000)
    private String specs;

    @Column(length = 1000)
    private String img;

    private String shopName;

    @Column(length = 1000)
    private String sourceUrl;

    public Product(String title, String brand, String section, String category, Double numericPrice, String price, String specs, String img) {
        this.title = title;
        this.brand = brand;
        this.section = section;
        this.category = category;
        this.numericPrice = numericPrice;
        this.price = price;
        this.specs = specs;
        this.img = img;
    }

}