package com.example.crudapp.repository;

import com.example.crudapp.model.Item;
import com.example.crudapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByUser(User user);
}
