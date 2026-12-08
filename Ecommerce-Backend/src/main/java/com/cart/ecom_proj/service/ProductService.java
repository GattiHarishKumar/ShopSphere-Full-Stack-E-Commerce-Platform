package com.cart.ecom_proj.service;

import com.cart.ecom_proj.model.OrderStatus;
import com.cart.ecom_proj.model.Product;
import com.cart.ecom_proj.repo.CategoryRepo;
import com.cart.ecom_proj.repo.OrderLineRepo;
import com.cart.ecom_proj.repo.ProductRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Paths;
import java.util.List;

@Service
public class ProductService {
    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024;
    private static final List<OrderStatus> NON_ACTIVE_ORDER_STATUSES =
            List.of(OrderStatus.CANCELLED, OrderStatus.DELIVERED);

    private final ProductRepo productRepo;
    private final OrderLineRepo orderLineRepo;
    private final CategoryRepo categoryRepo;

    public ProductService(ProductRepo productRepo, OrderLineRepo orderLineRepo, CategoryRepo categoryRepo) {
        this.productRepo = productRepo;
        this.orderLineRepo = orderLineRepo;
        this.categoryRepo = categoryRepo;
    }

    public List<Product> getAllProducts() {
        return productRepo.findAll();
    }

    public Product getProductById(int id) {
        return productRepo.findById(id).orElse(null);
    }

    public Product addProduct(Product product, MultipartFile imageFile) throws IOException {
        validateProduct(product);
        validateCategory(product);
        applyImage(product, imageFile);
        return productRepo.save(product);
    }

    public Product updateProduct(int id, Product product, MultipartFile imageFile) throws IOException {
        validateProduct(product);
        validateCategory(product);
        Product existing = productRepo.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }

        product.setId(id);
        if (imageFile != null && !imageFile.isEmpty()) {
            applyImage(product, imageFile);
        } else {
            product.setImageDate(existing.getImageDate());
            product.setImageName(existing.getImageName());
            product.setImageType(existing.getImageType());
        }
        return productRepo.save(product);
    }

    public void deleteProduct(int id) {
        if (!productRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found.");
        }
        if (orderLineRepo.existsByProductIdAndOrder_StatusNotIn(id, NON_ACTIVE_ORDER_STATUSES)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This product is part of an active order and cannot be deleted."
            );
        }
        productRepo.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
        return productRepo.searchProducts(keyword);
    }

    private static void validateProduct(Product product) {
        if (product == null
                || isBlank(product.getName())
                || isBlank(product.getModel())
                || isBlank(product.getBrand())
                || isBlank(product.getDescription())
                || isBlank(product.getCategory())
                || product.getPrice() == null
                || product.getPrice().compareTo(BigDecimal.ZERO) <= 0
                || product.getStockQuantity() < 0
                || product.getReleaseDate() == null
                || product.getSpecifications() == null
                || product.getSpecifications().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product details are incomplete or invalid.");
        }

        product.setName(product.getName().trim());
        product.setModel(product.getModel().trim());
        product.setBrand(product.getBrand().trim());
        product.setDescription(product.getDescription().trim());
        product.setCategory(product.getCategory().trim());
        if (product.getStockQuantity() == 0) {
            product.setProductAvailable(false);
        }
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private void validateCategory(Product product) {
        if (!categoryRepo.existsByNameIgnoreCase(product.getCategory())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an existing product category.");
        }
    }

    private static void applyImage(Product product, MultipartFile imageFile) throws IOException {
        if (imageFile == null || imageFile.isEmpty() || imageFile.getSize() > MAX_IMAGE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image smaller than 5 MB.");
        }

        byte[] image = imageFile.getBytes();
        String detectedType = detectImageType(image);
        if (detectedType == null || !detectedType.equalsIgnoreCase(imageFile.getContentType())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only valid JPEG, PNG, GIF, or WEBP images are supported."
            );
        }

        String originalName = imageFile.getOriginalFilename();
        product.setImageDate(image);
        product.setImageType(detectedType);
        product.setImageName(
                originalName == null ? "product-image" : Paths.get(originalName).getFileName().toString()
        );
    }

    private static String detectImageType(byte[] image) {
        if (image.length >= 8
                && (image[0] & 0xff) == 0x89
                && image[1] == 0x50
                && image[2] == 0x4e
                && image[3] == 0x47
                && image[4] == 0x0d
                && image[5] == 0x0a
                && image[6] == 0x1a
                && image[7] == 0x0a) {
            return "image/png";
        }
        if (image.length >= 3
                && (image[0] & 0xff) == 0xff
                && (image[1] & 0xff) == 0xd8
                && (image[2] & 0xff) == 0xff) {
            return "image/jpeg";
        }
        if (image.length >= 6
                && image[0] == 'G'
                && image[1] == 'I'
                && image[2] == 'F'
                && image[3] == '8'
                && (image[4] == '7' || image[4] == '9')
                && image[5] == 'a') {
            return "image/gif";
        }
        if (image.length >= 12
                && image[0] == 'R'
                && image[1] == 'I'
                && image[2] == 'F'
                && image[3] == 'F'
                && image[8] == 'W'
                && image[9] == 'E'
                && image[10] == 'B'
                && image[11] == 'P') {
            return "image/webp";
        }
        return null;
    }
}
