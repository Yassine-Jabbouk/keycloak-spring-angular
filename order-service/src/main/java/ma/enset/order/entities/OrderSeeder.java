package ma.enset.order.entities;

import ma.enset.order.repository.OrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;

@Component
public class OrderSeeder implements CommandLineRunner {
    private final OrderRepository orderRepository;
    private final Random random = new Random();

    public OrderSeeder(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Override
    public void run(String... args) {
        orderRepository.save(order("O-1001", 0, List.of("P01", "P02")));
        orderRepository.save(order("O-1002", 1, List.of("P02", "P03", "P03")));
        orderRepository.save(order("O-1003", 0, List.of("P01")));
        orderRepository.save(order("O-1004", 2, List.of("P03", "P01", "P02")));
    }

    private Order order(String id, int stateIndex, List<String> productIds) {
        Order order = new Order();
        order.setId(id);
        order.setDate(LocalDate.now().minusDays(random.nextInt(15)));
        order.setState(OrderState.values()[stateIndex]);
        for (String productId : productIds) {
            ProductItem item = new ProductItem();
            item.setProductId(productId);
            item.setQuantity(1 + random.nextInt(10));
            item.setPrice(100 + random.nextInt(1200));
            order.addProductItem(item);
        }
        return order;
    }
}
