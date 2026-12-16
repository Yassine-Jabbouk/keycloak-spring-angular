package ma.enset.order.web;

import ma.enset.order.clients.InventoryRestClient;
import ma.enset.order.clients.Product;
import ma.enset.order.entities.Order;
import ma.enset.order.entities.ProductItem;
import ma.enset.order.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class OrdersRestController {
    private final OrderRepository orderRepository;
    private final InventoryRestClient inventoryRestClient;

    public OrdersRestController(OrderRepository orderRepository, InventoryRestClient inventoryRestClient) {
        this.orderRepository = orderRepository;
        this.inventoryRestClient = inventoryRestClient;
    }

    @GetMapping("/orders")
    public List<Order> allOrders() {
        List<Order> orders = orderRepository.findAll();
        enrichWithProducts(orders);
        return orders;
    }

    @GetMapping("/orders/{id}")
    public Order findOrderById(@PathVariable String id) {
        List<Order> orders = orderRepository.findAll();
        enrichWithProducts(orders);
        return orders.stream()
                .filter(order -> order.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found: " + id));
    }

    private void enrichWithProducts(List<Order> orders) {
        try {
            Map<String, Product> products = inventoryRestClient.getAllProducts().stream()
                    .collect(Collectors.toMap(Product::getId, product -> product));
            for (Order order : orders) {
                for (ProductItem item : order.getProductItems()) {
                    Product product = products.get(item.getProductId());
                    if (product != null) {
                        item.setProduct(product);
                    }
                }
            }
        } catch (RuntimeException ignored) {
            // inventory-service may be temporarily unavailable; keep order data without product enrichment
        }
    }
}
