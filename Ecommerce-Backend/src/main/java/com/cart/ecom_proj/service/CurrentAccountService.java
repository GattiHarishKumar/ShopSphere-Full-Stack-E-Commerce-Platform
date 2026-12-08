package com.cart.ecom_proj.service;

import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.repo.CustomerAccountRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@Service
public class CurrentAccountService {
    private final CustomerAccountRepo accountRepo;

    public CurrentAccountService(CustomerAccountRepo accountRepo) {
        this.accountRepo = accountRepo;
    }

    public CustomerAccount require(Principal principal) {
        return accountRepo.findByEmailIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
