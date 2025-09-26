package com.pizza.pizza_backend.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pizza.pizza_backend.dto.OrderItemRequest;
import com.pizza.pizza_backend.dto.OrderRequest;
import com.pizza.pizza_backend.model.Order;
import com.pizza.pizza_backend.model.OrderItem;
import com.pizza.pizza_backend.model.OrderStatus;
import com.pizza.pizza_backend.model.Pizza;
import com.pizza.pizza_backend.repository.OrderItemRepository;
import com.pizza.pizza_backend.repository.OrderRepository;
import com.pizza.pizza_backend.repository.PizzaRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private OrderItemRepository orderItemRepository;
    
    @Autowired
    private PizzaRepository pizzaRepository;
    
    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    private static final String ORDER_TOPIC = "order-updates";
    
    public List<Order> getAllOrders() {
        return orderRepository.findAllOrderByCreatedAtDesc();
    }
    
    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }
    
    public List<Order> getOrdersByCustomerPhone(String phone) {
        return orderRepository.findByCustomerPhoneOrderByCreatedAtDesc(phone);
    }
    
    public Order createOrder(OrderRequest orderRequest) {
        // Create the order
        Order order = new Order();
        order.setCustomerName(orderRequest.getCustomerName());
        order.setCustomerPhone(orderRequest.getCustomerPhone());
        order.setCustomerAddress(orderRequest.getCustomerAddress());
        order.setTotalAmount(orderRequest.getTotalAmount());
        order.setStatus(OrderStatus.PENDING);
        
        Order savedOrder = orderRepository.save(order);
        
        // Create order items
        for (OrderItemRequest itemRequest : orderRequest.getOrderItems()) {
            Optional<Pizza> pizzaOpt = pizzaRepository.findById(itemRequest.getPizzaId());
            if (pizzaOpt.isPresent()) {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(savedOrder);
                orderItem.setPizza(pizzaOpt.get());
                orderItem.setQuantity(itemRequest.getQuantity());
                orderItem.setPrice(itemRequest.getPrice());
                orderItemRepository.save(orderItem);
            }
        }
        
        // Send Kafka message
        sendOrderUpdateMessage(savedOrder, "Order created");
        
        return savedOrder;
    }
    
    public Order updateOrderStatus(Long orderId, String status) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(OrderStatus.valueOf(status.toUpperCase()));
            Order updatedOrder = orderRepository.save(order);
            
            // Send Kafka message
            sendOrderUpdateMessage(updatedOrder, "Order status updated to " + status);
            
            return updatedOrder;
        }
        throw new RuntimeException("Order not found with id: " + orderId);
    }
    
    private void sendOrderUpdateMessage(Order order, String message) {
        try {
            Map<String, Object> orderUpdate = new HashMap<>();
            orderUpdate.put("orderId", order.getId());
            orderUpdate.put("customerName", order.getCustomerName());
            orderUpdate.put("customerPhone", order.getCustomerPhone());
            orderUpdate.put("status", order.getStatus().toString());
            orderUpdate.put("totalAmount", order.getTotalAmount());
            orderUpdate.put("message", message);
            orderUpdate.put("timestamp", System.currentTimeMillis());
            
            String jsonMessage = objectMapper.writeValueAsString(orderUpdate);
            kafkaTemplate.send(ORDER_TOPIC, jsonMessage);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }
}
