package com.cart.ecom_proj.controller;

import com.cart.ecom_proj.dto.ApiDtos.PasswordUpdateRequest;
import com.cart.ecom_proj.dto.ApiDtos.ProfileUpdateRequest;
import com.cart.ecom_proj.dto.ApiDtos.UserView;
import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.repo.CustomerAccountRepo;
import com.cart.ecom_proj.service.CurrentAccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/me")
public class CustomerAccountController {
    private final CurrentAccountService currentAccountService;
    private final CustomerAccountRepo accountRepo;
    private final PasswordEncoder passwordEncoder;

    public CustomerAccountController(
            CurrentAccountService currentAccountService,
            CustomerAccountRepo accountRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.currentAccountService = currentAccountService;
        this.accountRepo = accountRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public UserView profile(Principal principal) {
        return toView(currentAccountService.require(principal));
    }

    @PutMapping
    public UserView updateProfile(Principal principal, @Valid @RequestBody ProfileUpdateRequest request) {
        CustomerAccount account = currentAccountService.require(principal);
        account.setFullName(request.fullName().trim());
        account.setPhone(request.phone() == null ? null : request.phone().trim());
        return toView(accountRepo.save(account));
    }

    @PutMapping("/password")
    public void updatePassword(Principal principal, @Valid @RequestBody PasswordUpdateRequest request) {
        AuthController.validateBcryptPasswordLength(request.newPassword());
        CustomerAccount account = currentAccountService.require(principal);
        if (!passwordEncoder.matches(request.currentPassword(), account.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        account.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        accountRepo.save(account);
    }

    private static UserView toView(CustomerAccount account) {
        return new UserView(
                account.getId(),
                account.getFullName(),
                account.getEmail(),
                account.getPhone(),
                account.getRole(),
                account.isEnabled()
        );
    }
}
