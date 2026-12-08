package com.cart.ecom_proj.repo;

import com.cart.ecom_proj.model.OrderLine;
import com.cart.ecom_proj.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;

public interface OrderLineRepo extends JpaRepository<OrderLine, Long> {
    boolean existsByProductIdAndOrder_StatusNotIn(Integer productId, Collection<OrderStatus> statuses);

    long countByOrder_Account_Id(Long accountId);
}
