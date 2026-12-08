package com.cart.ecom_proj.controller;

import com.cart.ecom_proj.dto.ApiDtos.AddressRequest;
import com.cart.ecom_proj.dto.ApiDtos.AddressView;
import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.model.CustomerAddress;
import com.cart.ecom_proj.repo.CustomerAddressRepo;
import com.cart.ecom_proj.service.CurrentAccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class CustomerAddressController {
    private final CustomerAddressRepo addressRepo;
    private final CurrentAccountService currentAccountService;

    public CustomerAddressController(
            CustomerAddressRepo addressRepo,
            CurrentAccountService currentAccountService
    ) {
        this.addressRepo = addressRepo;
        this.currentAccountService = currentAccountService;
    }

    @GetMapping
    public List<AddressView> list(Principal principal) {
        CustomerAccount account = currentAccountService.require(principal);
        return addressRepo.findByAccount_IdOrderByDefaultAddressDescIdAsc(account.getId())
                .stream().map(CustomerAddressController::toView).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public AddressView create(Principal principal, @Valid @RequestBody AddressRequest request) {
        CustomerAccount account = currentAccountService.require(principal);
        CustomerAddress address = new CustomerAddress();
        address.setAccount(account);
        apply(address, request);
        if (request.defaultAddress() || addressRepo.countByAccount_Id(account.getId()) == 0) {
            clearDefault(account.getId());
            address.setDefaultAddress(true);
        }
        return toView(addressRepo.save(address));
    }

    @PutMapping("/{id}")
    @Transactional
    public AddressView update(
            Principal principal,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request
    ) {
        CustomerAccount account = currentAccountService.require(principal);
        CustomerAddress address = requireOwnedAddress(id, account.getId());
        apply(address, request);
        if (request.defaultAddress()) {
            clearDefault(account.getId());
            address.setDefaultAddress(true);
        }
        return toView(addressRepo.save(address));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Principal principal, @PathVariable Long id) {
        CustomerAccount account = currentAccountService.require(principal);
        addressRepo.delete(requireOwnedAddress(id, account.getId()));
    }

    private CustomerAddress requireOwnedAddress(Long addressId, Long accountId) {
        return addressRepo.findByIdAndAccount_Id(addressId, accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found."));
    }

    private void clearDefault(Long accountId) {
        addressRepo.findByAccount_IdOrderByDefaultAddressDescIdAsc(accountId)
                .forEach(address -> address.setDefaultAddress(false));
    }

    private static void apply(CustomerAddress address, AddressRequest request) {
        address.setLabel(request.label().trim());
        address.setRecipientName(request.recipientName().trim());
        address.setPhone(request.phone().trim());
        address.setLine1(request.line1().trim());
        address.setLine2(request.line2() == null ? null : request.line2().trim());
        address.setCity(request.city().trim());
        address.setRegion(request.region().trim());
        address.setPostalCode(request.postalCode().trim());
        address.setCountry(request.country().trim());
        address.setDefaultAddress(request.defaultAddress());
    }

    private static AddressView toView(CustomerAddress address) {
        return new AddressView(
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
        );
    }
}
