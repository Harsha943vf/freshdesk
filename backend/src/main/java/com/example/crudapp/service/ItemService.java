package com.example.crudapp.service;

import com.example.crudapp.dto.ItemRequest;
import com.example.crudapp.dto.ItemResponse;
import com.example.crudapp.model.Item;
import com.example.crudapp.model.Role;
import com.example.crudapp.model.User;
import com.example.crudapp.repository.ItemRepository;
import com.example.crudapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ItemService {

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AiService aiService;

    public List<ItemResponse> getAllItems() {
        User currentUser = getCurrentUser();
        List<Item> items;

        if (currentUser.getRole() == Role.ADMIN) {
            items = itemRepository.findAll();
        } else {
            items = itemRepository.findByUser(currentUser);
        }

        return items.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public ItemResponse createItem(ItemRequest request) {
        User currentUser = getCurrentUser();

        String description = request.getDescription();
        if (!StringUtils.hasText(description)) {
            description = aiService.generateDescription(request.getName());
        } else {
            description = aiService.normalizeDescription(request.getName(), description);
        }

        Item item = Item.builder()
                .name(request.getName())
                .description(description)
                .user(currentUser)
                .build();

        return mapToResponse(itemRepository.save(item));
    }

    public ItemResponse updateItem(Long id, ItemRequest request) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        validateOwnership(item);

        item.setName(request.getName());
        item.setDescription(request.getDescription());

        return mapToResponse(itemRepository.save(item));
    }

    public void deleteItem(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        validateOwnership(item);

        itemRepository.delete(item);
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void validateOwnership(Item item) {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.ADMIN && !item.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You don't have permission to perform this action");
        }
    }

    private ItemResponse mapToResponse(Item item) {
        return ItemResponse.builder()
                .id(item.getId())
                .name(item.getName())
                .description(aiService.normalizeDescription(item.getName(), item.getDescription()))
                .userId(item.getUser().getId())
                .userName(item.getUser().getName())
                .build();
    }
}
