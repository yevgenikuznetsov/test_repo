package com.pizza.pizza_backend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pizza.pizza_backend.model.Pizza;
import com.pizza.pizza_backend.service.PizzaService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/pizzas")
@CrossOrigin(origins = "*")
@Validated
public class PizzaController {
    @Autowired
    private PizzaService pizzaService;
    
    @GetMapping
    public ResponseEntity<List<Pizza>> getAllPizzas() {
        List<Pizza> pizzas = pizzaService.getAllPizzas();
        return ResponseEntity.ok(pizzas);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Pizza> getPizzaById(@PathVariable Long id) {
        Optional<Pizza> pizza = pizzaService.getPizzaById(id);
        if (pizza.isPresent()) {
            return ResponseEntity.ok(pizza.get());
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Pizza>> searchPizzas(@RequestParam String name) {
        List<Pizza> pizzas = pizzaService.searchPizzasByName(name);
        return ResponseEntity.ok(pizzas);
    }
    
    @PostMapping
    public ResponseEntity<Pizza> createPizza(@Valid @RequestBody Pizza pizza) {
        Pizza savedPizza = pizzaService.savePizza(pizza);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedPizza);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Pizza> updatePizza(@PathVariable Long id, @Valid @RequestBody Pizza pizza) {
        Optional<Pizza> existingPizza = pizzaService.getPizzaById(id);
        if (existingPizza.isPresent()) {
            pizza.setId(id);
            Pizza updatedPizza = pizzaService.savePizza(pizza);
            return ResponseEntity.ok(updatedPizza);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deletePizza(@PathVariable Long id) {
        Optional<Pizza> pizza = pizzaService.getPizzaById(id);
        if (pizza.isPresent()) {
            pizzaService.deletePizza(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Pizza deleted successfully");
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.notFound().build();
    }
}
