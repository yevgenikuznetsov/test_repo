package com.pizza.pizza_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @KafkaListener(topics = "order-updates", groupId = "pizza-group")
    public void handleOrderUpdate(String message) {
        // Send the message to all WebSocket subscribers
        messagingTemplate.convertAndSend("/topic/orders", message);
        
        System.out.println("Received order update: " + message);
    }
    
    public void sendNotification(String destination, String message) {
        messagingTemplate.convertAndSend(destination, message);
    }
}
