package com.cart.ecom_proj.dto;

import com.cart.ecom_proj.model.AccountRole;
import com.cart.ecom_proj.model.OrderStatus;
import com.cart.ecom_proj.model.CheckoutItemRequest;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 12, max = 72) String password
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank String password
    ) {
    }

    public record UserView(Long id, String fullName, String email, String phone, AccountRole role, boolean enabled) {
    }

    public record ProfileUpdateRequest(
            @NotBlank @Size(max = 120) String fullName,
            @Size(max = 40) String phone
    ) {
    }

    public record PasswordUpdateRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 12, max = 72) String newPassword
    ) {
    }

    public record AddressRequest(
            @NotBlank @Size(max = 60) String label,
            @NotBlank @Size(max = 120) String recipientName,
            @NotBlank @Size(max = 40) String phone,
            @NotBlank @Size(max = 200) String line1,
            @Size(max = 200) String line2,
            @NotBlank @Size(max = 100) String city,
            @NotBlank @Size(max = 100) String region,
            @NotBlank @Size(max = 20) String postalCode,
            @NotBlank @Size(max = 80) String country,
            boolean defaultAddress
    ) {
    }

    public record AddressView(
            Long id,
            String label,
            String recipientName,
            String phone,
            String line1,
            String line2,
            String city,
            String region,
            String postalCode,
            String country,
            boolean defaultAddress
    ) {
    }

    public record CheckoutRequest(
            @NotNull Long addressId,
            @NotNull @Size(min = 1, max = 100) List<@NotNull CheckoutItemRequest> items
    ) {
    }

    public record OrderLineView(Integer productId, String productName, Integer quantity, BigDecimal unitPrice) {
    }

    public record OrderView(
            Long id,
            OrderStatus status,
            BigDecimal total,
            Instant createdAt,
            Instant updatedAt,
            String recipientName,
            String deliveryPhone,
            String deliveryLine1,
            String deliveryLine2,
            String deliveryCity,
            String deliveryRegion,
            String deliveryPostalCode,
            String deliveryCountry,
            String customerName,
            String customerEmail,
            List<OrderLineView> items
    ) {
    }

    public record OrderStatusRequest(@NotNull OrderStatus status) {
    }

    public record CategoryRequest(@NotBlank @Size(max = 80) String name) {
    }

    public record CategoryView(Long id, String name) {
    }

    public record StockUpdateRequest(@NotNull @Min(0) Integer stockQuantity, boolean productAvailable) {
    }

    public record CustomerView(
            Long id,
            String fullName,
            String email,
            String phone,
            boolean enabled,
            Instant createdAt,
            long orderCount
    ) {
    }

    public record CustomerDetailView(
            UserView customer,
            List<AddressView> addresses,
            List<OrderView> orders
    ) {
    }

    public record DashboardView(
            long totalCustomers,
            long totalProducts,
            long totalOrders,
            BigDecimal revenue,
            long pendingOrders,
            long deliveredOrders,
            long lowStockProducts,
            List<OrderView> recentOrders
    ) {
    }
}
