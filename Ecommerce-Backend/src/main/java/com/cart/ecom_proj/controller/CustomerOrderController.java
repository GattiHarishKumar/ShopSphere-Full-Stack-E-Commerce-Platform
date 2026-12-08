package com.cart.ecom_proj.controller;

import com.cart.ecom_proj.dto.ApiDtos.CheckoutRequest;
import com.cart.ecom_proj.dto.ApiDtos.OrderView;
import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.service.CurrentAccountService;
import com.cart.ecom_proj.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
public class CustomerOrderController {
    private final CurrentAccountService currentAccountService;
    private final OrderService orderService;

    public CustomerOrderController(CurrentAccountService currentAccountService, OrderService orderService) {
        this.currentAccountService = currentAccountService;
        this.orderService = orderService;
    }

    @PostMapping("/api/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderView checkout(Principal principal, @Valid @RequestBody CheckoutRequest request) {
        CustomerAccount account = currentAccountService.require(principal);
        return orderService.placeOrder(account, request);
    }

    @GetMapping("/api/orders")
    public List<OrderView> orders(Principal principal) {
        return orderService.ownOrders(currentAccountService.require(principal));
    }

    @GetMapping("/api/orders/{id}")
    public OrderView order(Principal principal, @PathVariable Long id) {
        return orderService.ownOrder(currentAccountService.require(principal), id);
    }
}
