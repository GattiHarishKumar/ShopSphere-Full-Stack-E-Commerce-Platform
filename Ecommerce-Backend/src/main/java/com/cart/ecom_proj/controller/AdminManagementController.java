package com.cart.ecom_proj.controller;

import com.cart.ecom_proj.dto.ApiDtos.CategoryRequest;
import com.cart.ecom_proj.dto.ApiDtos.CategoryView;
import com.cart.ecom_proj.dto.ApiDtos.CustomerDetailView;
import com.cart.ecom_proj.dto.ApiDtos.CustomerView;
import com.cart.ecom_proj.dto.ApiDtos.DashboardView;
import com.cart.ecom_proj.dto.ApiDtos.OrderStatusRequest;
import com.cart.ecom_proj.dto.ApiDtos.OrderView;
import com.cart.ecom_proj.dto.ApiDtos.StockUpdateRequest;
import com.cart.ecom_proj.dto.ApiDtos.UserView;
import com.cart.ecom_proj.model.AccountRole;
import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.model.OrderStatus;
import com.cart.ecom_proj.model.Product;
import com.cart.ecom_proj.repo.CustomerAccountRepo;
import com.cart.ecom_proj.repo.CustomerAddressRepo;
import com.cart.ecom_proj.repo.CustomerOrderRepo;
import com.cart.ecom_proj.repo.ProductRepo;
import com.cart.ecom_proj.service.CategoryManagementService;
import com.cart.ecom_proj.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminManagementController {
    private static final int LOW_STOCK_THRESHOLD = 5;

    private final CustomerAccountRepo accountRepo;
    private final CustomerAddressRepo addressRepo;
    private final CustomerOrderRepo orderRepo;
    private final ProductRepo productRepo;
    private final OrderService orderService;
    private final CategoryManagementService categoryService;

    public AdminManagementController(
            CustomerAccountRepo accountRepo,
            CustomerAddressRepo addressRepo,
            CustomerOrderRepo orderRepo,
            ProductRepo productRepo,
            OrderService orderService,
            CategoryManagementService categoryService
    ) {
        this.accountRepo = accountRepo;
        this.addressRepo = addressRepo;
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.orderService = orderService;
        this.categoryService = categoryService;
    }

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    public DashboardView dashboard() {
        List<OrderView> recentOrders = orderRepo.findAllByOrderByCreatedAtDesc().stream()
                .limit(8)
                .map(order -> OrderService.toView(order, true))
                .toList();
        BigDecimal revenue = orderRepo.sumRevenueExcludingStatus(OrderStatus.CANCELLED);
        return new DashboardView(
                accountRepo.countByRole(AccountRole.CUSTOMER),
                productRepo.count(),
                orderRepo.count(),
                revenue,
                orderRepo.countByStatus(OrderStatus.PENDING),
                orderRepo.countByStatus(OrderStatus.DELIVERED),
                productRepo.countByStockQuantityLessThanEqual(LOW_STOCK_THRESHOLD),
                recentOrders
        );
    }

    @GetMapping("/orders")
    public List<OrderView> orders() {
        return orderService.allOrders();
    }

    @PutMapping("/orders/{id}/status")
    public OrderView updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request
    ) {
        return orderService.updateStatus(id, request.status());
    }

    @GetMapping("/customers")
    @Transactional(readOnly = true)
    public List<CustomerView> customers() {
        return accountRepo.findByRoleOrderByCreatedAtDesc(AccountRole.CUSTOMER).stream()
                .map(account -> new CustomerView(
                        account.getId(),
                        account.getFullName(),
                        account.getEmail(),
                        account.getPhone(),
                        account.isEnabled(),
                        account.getCreatedAt(),
                        orderRepo.countByAccount_Id(account.getId())
                ))
                .toList();
    }

    @GetMapping("/customers/{id}")
    @Transactional(readOnly = true)
    public CustomerDetailView customer(@PathVariable Long id) {
        CustomerAccount account = requireCustomer(id);
        List<com.cart.ecom_proj.dto.ApiDtos.AddressView> addresses =
                addressRepo.findByAccount_IdOrderByDefaultAddressDescIdAsc(id).stream()
                        .map(address -> new com.cart.ecom_proj.dto.ApiDtos.AddressView(
                                address.getId(),
                                address.getLabel(),
                                address.getRecipientName(),
                                address.getPhone(),
                                address.getLine1(),
                                address.getLine2(),
                                address.getCity(),
                                address.getRegion(),
                                address.getPostalCode(),
                                address.getCountry(),
                                address.isDefaultAddress()
                        ))
                        .toList();
        return new CustomerDetailView(toUserView(account), addresses, orderService.ordersForAccount(id));
    }

    @PutMapping("/customers/{id}/enabled")
    @Transactional
    public CustomerView setCustomerEnabled(
            @PathVariable Long id,
            @RequestBody EnabledRequest request
    ) {
        CustomerAccount account = requireCustomer(id);
        account.setEnabled(request.enabled());
        accountRepo.save(account);
        return new CustomerView(
                account.getId(),
                account.getFullName(),
                account.getEmail(),
                account.getPhone(),
                account.isEnabled(),
                account.getCreatedAt(),
                orderRepo.countByAccount_Id(account.getId())
        );
    }

    @GetMapping("/categories")
    public List<CategoryView> categories() {
        return categoryService.list();
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryView createCategory(@Valid @RequestBody CategoryRequest request) {
        return categoryService.create(request.name());
    }

    @PutMapping("/categories/{id}")
    public CategoryView updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return categoryService.rename(id, request.name());
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
    }

    @GetMapping("/inventory")
    public List<Product> inventory(
            @RequestParam(defaultValue = "5") int lowStockThreshold
    ) {
        if (lowStockThreshold < 0 || lowStockThreshold > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid low-stock threshold.");
        }
        return productRepo.findByStockQuantityLessThanEqualOrderByStockQuantityAsc(lowStockThreshold);
    }

    @PutMapping("/inventory/{productId}")
    @Transactional
    public Product updateStock(
            @PathVariable Integer productId,
            @Valid @RequestBody StockUpdateRequest request
    ) {
        Product product = productRepo.findByIdForUpdate(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        product.setStockQuantity(request.stockQuantity());
        product.setProductAvailable(request.productAvailable() && request.stockQuantity() > 0);
        return productRepo.save(product);
    }

    private CustomerAccount requireCustomer(Long id) {
        CustomerAccount account = accountRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found."));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found.");
        }
        return account;
    }

    private static UserView toUserView(CustomerAccount account) {
        return new UserView(
                account.getId(),
                account.getFullName(),
                account.getEmail(),
                account.getPhone(),
                account.getRole(),
                account.isEnabled()
        );
    }

    public record EnabledRequest(boolean enabled) {
    }
}
