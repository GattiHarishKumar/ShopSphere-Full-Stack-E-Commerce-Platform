package com.cart.ecom_proj.repo;

import com.cart.ecom_proj.model.CustomerOrder;
import com.cart.ecom_proj.model.OrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepo extends JpaRepository<CustomerOrder, Long> {
    @EntityGraph(attributePaths = {"items", "account"})
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"items"})
    List<CustomerOrder> findByAccount_IdOrderByCreatedAtDesc(Long accountId);

    @EntityGraph(attributePaths = {"items", "account"})
    Optional<CustomerOrder> findByIdAndAccount_Id(Long id, Long accountId);

    long countByStatus(OrderStatus status);

    long countByAccount_Id(Long accountId);

    @Query("SELECT COALESCE(SUM(o.total), 0) FROM CustomerOrder o WHERE o.status <> :excludedStatus")
    BigDecimal sumRevenueExcludingStatus(@Param("excludedStatus") OrderStatus excludedStatus);
}
