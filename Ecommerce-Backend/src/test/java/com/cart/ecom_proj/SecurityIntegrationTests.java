package com.cart.ecom_proj;

import com.cart.ecom_proj.model.AccountRole;
import com.cart.ecom_proj.model.CustomerAccount;
import com.cart.ecom_proj.model.OrderStatus;
import com.cart.ecom_proj.model.Product;
import com.cart.ecom_proj.repo.CustomerAccountRepo;
import com.cart.ecom_proj.repo.ProductRepo;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityIntegrationTests {
    private static final String PASSWORD = "SecurePassphrase123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CustomerAccountRepo accountRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void publicRegistrationAlwaysCreatesCustomerAndPasswordsAreHashed() throws Exception {
        String email = uniqueEmail();
        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName":"Test Customer",
                                  "email":"%s",
                                  "password":"%s",
                                  "role":"ADMIN"
                                }
                                """.formatted(email, PASSWORD)))
                .andExpect(status().isCreated());

        CustomerAccount account = accountRepo.findByEmailIgnoreCase(email).orElseThrow();
        assertEquals(AccountRole.CUSTOMER, account.getRole());
        assertTrue(passwordEncoder.matches(PASSWORD, account.getPasswordHash()));
        assertTrue(!account.getPasswordHash().equals(PASSWORD));
    }

    @Test
    void customerCannotAccessAdminApiAndGuestsReceiveUnauthorized() throws Exception {
        MockHttpSession customerSession = registerAndLogin(uniqueEmail());

        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/dashboard").session(customerSession))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/product")
                        .session(customerSession)
                        .with(csrf())
                        .contentType(MediaType.MULTIPART_FORM_DATA))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerCannotReadOrUseAnotherCustomersAddressOrOrder() throws Exception {
        MockHttpSession firstCustomer = registerAndLogin(uniqueEmail());
        MockHttpSession secondCustomer = registerAndLogin(uniqueEmail());

        String addressResponse = mockMvc.perform(post("/api/addresses")
                        .session(firstCustomer)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "label":"Home",
                                  "recipientName":"First Customer",
                                  "phone":"5550101",
                                  "line1":"1 Example Street",
                                  "line2":"",
                                  "city":"Pune",
                                  "region":"Maharashtra",
                                  "postalCode":"411001",
                                  "country":"India",
                                  "defaultAddress":true
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode address = objectMapper.readTree(addressResponse);
        long addressId = address.get("id").asLong();

        mockMvc.perform(delete("/api/addresses/{id}", addressId)
                        .session(secondCustomer)
                        .with(csrf()))
                .andExpect(status().isNotFound());

        Product product = productRepo.findAll().stream()
                .filter(candidate -> candidate.isProductAvailable() && candidate.getStockQuantity() > 0)
                .findFirst()
                .orElseThrow();
        int initialStock = product.getStockQuantity();
        String orderResponse = mockMvc.perform(post("/api/checkout")
                        .session(firstCustomer)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "addressId":%d,
                                  "items":[{"productId":%d,"quantity":1}]
                                }
                                """.formatted(addressId, product.getId())))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        long orderId = objectMapper.readTree(orderResponse).get("id").asLong();
        assertEquals(initialStock - 1, productRepo.findById(product.getId()).orElseThrow().getStockQuantity());

        mockMvc.perform(get("/api/orders/{id}", orderId).session(firstCustomer))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/orders/{id}", orderId).session(secondCustomer))
                .andExpect(status().isNotFound());
        mockMvc.perform(put("/api/admin/orders/{id}/status", orderId)
                        .session(firstCustomer)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONFIRMED\"}"))
                .andExpect(status().isForbidden());

        CustomerAccount admin = createAdmin();
        MockHttpSession adminSession = login(admin.getEmail());
        mockMvc.perform(put("/api/admin/orders/{id}/status", orderId)
                        .session(adminSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONFIRMED\"}"))
                .andExpect(status().isOk());
        String customerOrder = mockMvc.perform(get("/api/orders/{id}", orderId).session(firstCustomer))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertEquals(
                OrderStatus.CONFIRMED,
                objectMapper.treeToValue(objectMapper.readTree(customerOrder).get("status"), OrderStatus.class)
        );

        mockMvc.perform(put("/api/admin/orders/{id}/status", orderId)
                        .session(adminSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk());
        assertEquals(initialStock, productRepo.findById(product.getId()).orElseThrow().getStockQuantity());
    }

    @Test
    void adminCanAccessManagementApiAndDisabledCustomerSessionsAreRejected() throws Exception {
        CustomerAccount admin = createAdmin();
        MockHttpSession adminSession = login(admin.getEmail());

        mockMvc.perform(get("/api/admin/dashboard").session(adminSession))
                .andExpect(status().isOk());

        String customerEmail = uniqueEmail();
        MockHttpSession customerSession = registerAndLogin(customerEmail);
        CustomerAccount customer = accountRepo.findByEmailIgnoreCase(customerEmail).orElseThrow();
        customer.setEnabled(false);
        accountRepo.save(customer);

        mockMvc.perform(get("/api/me").session(customerSession))
                .andExpect(status().isUnauthorized());
    }

    private MockHttpSession registerAndLogin(String email) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"fullName":"Test Customer","email":"%s","password":"%s"}
                        """.formatted(email, PASSWORD)))
                .andExpect(status().isCreated());
        return login(email);
    }

    private MockHttpSession login(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"%s"}
                                """.formatted(email, PASSWORD)))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private CustomerAccount createAdmin() {
        CustomerAccount admin = new CustomerAccount();
        admin.setFullName("Test Admin");
        admin.setEmail(uniqueEmail());
        admin.setPasswordHash(passwordEncoder.encode(PASSWORD));
        admin.setRole(AccountRole.ADMIN);
        return accountRepo.save(admin);
    }

    private static String uniqueEmail() {
        return UUID.randomUUID() + "@example.test";
    }
}
