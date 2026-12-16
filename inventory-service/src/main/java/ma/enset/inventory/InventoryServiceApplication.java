package ma.enset.inventory;

import ma.enset.inventory.entities.Product;
import ma.enset.inventory.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InventoryServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    /** Fixed IDs make the Feign lookup from order-service deterministic. */
    @Bean
    CommandLineRunner seedProducts(ProductRepository productRepository) {
        return args -> {
            productRepository.save(new Product("P01", "Computer", 1200.0, 10));
            productRepository.save(new Product("P02", "Printer", 400.0, 34));
            productRepository.save(new Product("P03", "Smartphone", 600.0, 5));
        };
    }
}
