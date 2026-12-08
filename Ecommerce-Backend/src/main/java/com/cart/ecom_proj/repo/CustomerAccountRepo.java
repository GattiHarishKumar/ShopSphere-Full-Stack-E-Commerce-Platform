package com.cart.ecom_proj.repo;

import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.model.AccountRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerAccountRepo extends JpaRepository<CustomerAccount, Long> {
    Optional<CustomerAccount> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByRole(AccountRole role);

    List<CustomerAccount> findByRoleOrderByCreatedAtDesc(AccountRole role);
}
