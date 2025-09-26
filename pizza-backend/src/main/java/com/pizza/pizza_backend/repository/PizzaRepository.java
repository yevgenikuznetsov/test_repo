package com.pizza.pizza_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.pizza.pizza_backend.model.Pizza;

@Repository
public interface PizzaRepository extends JpaRepository<Pizza, Long> {
    @Query("SELECT p FROM Pizza p WHERE p.name LIKE %:name%")
    List<Pizza> findByNameContaining(@Param("name") String name);
    
    @Query("SELECT p FROM Pizza p ORDER BY p.createdAt DESC")
    List<Pizza> findAllOrderByCreatedAtDesc();
}
