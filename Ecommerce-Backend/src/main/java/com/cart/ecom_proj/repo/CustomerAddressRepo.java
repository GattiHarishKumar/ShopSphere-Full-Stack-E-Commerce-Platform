package com.cart.ecom_proj.repo;

import com.cart.ecom_proj.model.CustomerAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerAddressRepo extends JpaRepository<CustomerAddress, Long> {
    List<CustomerAddress> findByAccount_IdOrderByDefaultAddressDescIdAsc(Long accountId);

    Optional<CustomerAddress> findByIdAndAccount_Id(Long id, Long accountId);

    long countByAccount_Id(Long accountId);
}
