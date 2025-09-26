package com.pizza.pizza_backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pizza.pizza_backend.model.Pizza;
import com.pizza.pizza_backend.repository.PizzaRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class PizzaService {
    
    @Autowired
    private PizzaRepository pizzaRepository;
    
    public List<Pizza> getAllPizzas() {
        return pizzaRepository.findAllOrderByCreatedAtDesc();
    }
    
    public Optional<Pizza> getPizzaById(Long id) {
        return pizzaRepository.findById(id);
    }
    
    public List<Pizza> searchPizzasByName(String name) {
        return pizzaRepository.findByNameContaining(name);
    }
    
    public Pizza savePizza(Pizza pizza) {
        return pizzaRepository.save(pizza);
    }
    
    public void deletePizza(Long id) {
        pizzaRepository.deleteById(id);
    }
}
