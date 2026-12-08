package com.cart.ecom_proj.service;

import com.cart.ecom_proj.dto.ApiDtos.CategoryView;
import com.cart.ecom_proj.model.Category;
import com.cart.ecom_proj.repo.CategoryRepo;
import com.cart.ecom_proj.repo.ProductRepo;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class CategoryManagementService implements ApplicationRunner {
    private final CategoryRepo categoryRepo;
    private final ProductRepo productRepo;

    public CategoryManagementService(CategoryRepo categoryRepo, ProductRepo productRepo) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        productRepo.findDistinctCategories().forEach(name -> {
            if (!categoryRepo.existsByNameIgnoreCase(name)) {
                categoryRepo.save(new Category(name));
            }
        });
    }

    @Transactional(readOnly = true)
    public List<CategoryView> list() {
        return categoryRepo.findAll().stream()
                .sorted((first, second) -> first.getName().compareToIgnoreCase(second.getName()))
                .map(category -> new CategoryView(category.getId(), category.getName()))
                .toList();
    }

    @Transactional
    public CategoryView create(String name) {
        String normalized = normalize(name);
        if (categoryRepo.existsByNameIgnoreCase(normalized)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That category already exists.");
        }
        return toView(categoryRepo.save(new Category(normalized)));
    }

    @Transactional
    public CategoryView rename(Long id, String name) {
        Category category = requireCategory(id);
        String normalized = normalize(name);
        if (categoryRepo.findByNameIgnoreCase(normalized)
                .filter(existing -> !existing.getId().equals(id))
                .isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That category already exists.");
        }
        String oldName = category.getName();
        category.setName(normalized);
        categoryRepo.save(category);
        productRepo.renameCategory(oldName, normalized);
        return toView(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = requireCategory(id);
        if (productRepo.countByCategoryIgnoreCase(category.getName()) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Move or remove products in this category before deleting it."
            );
        }
        categoryRepo.delete(category);
    }

    private Category requireCategory(Long id) {
        return categoryRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found."));
    }

    private static String normalize(String name) {
        String normalized = name.trim().replaceAll("\\s+", " ");
        if (normalized.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category name is required.");
        }
        return normalized;
    }

    private static CategoryView toView(Category category) {
        return new CategoryView(category.getId(), category.getName());
    }
}
