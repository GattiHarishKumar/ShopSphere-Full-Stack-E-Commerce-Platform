package com.cart.ecom_proj.controller;

import com.cart.ecom_proj.dto.ApiDtos.CategoryView;
import com.cart.ecom_proj.service.CategoryManagementService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryManagementService categoryService;

    public CategoryController(CategoryManagementService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryView> categories() {
        return categoryService.list();
    }
}
