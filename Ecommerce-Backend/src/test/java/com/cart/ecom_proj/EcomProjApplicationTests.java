package com.cart.ecom_proj;

import com.cart.ecom_proj.model.Product;
import com.cart.ecom_proj.repo.ProductRepo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class EcomProjApplicationTests {

	@Autowired
	private ProductRepo productRepo;

	@Autowired
	private TestRestTemplate restTemplate;

	@Test
	void contextLoads() {
	}

	@Test
	void seedsElectronicsCatalogWithSpecificationsAndModelSearch() {
		List<Product> products = productRepo.findAll();
		assertTrue(products.size() > 100);

		Product product = products.get(0);
		assertNotNull(product.getModel());
		assertNotNull(product.getSpecifications());
		assertTrue(product.getSpecifications().containsKey("size"));
		assertTrue(productRepo.searchProducts(product.getModel()).stream()
				.anyMatch(found -> found.getId() == product.getId()));
	}

	@Test
	void servesCatalogAndSearchOverHttp() {
		ResponseEntity<Product[]> catalogResponse =
				restTemplate.getForEntity("/api/products", Product[].class);
		assertTrue(catalogResponse.getStatusCode().is2xxSuccessful());
		Product[] products = catalogResponse.getBody();
		assertNotNull(products);
		assertTrue(products.length > 100);
		assertNotNull(products[0].getSpecifications());

		ResponseEntity<Product[]> searchResponse = restTemplate.getForEntity(
				"/api/products/search?keyword={keyword}",
				Product[].class,
				products[0].getModel()
		);
		assertTrue(searchResponse.getStatusCode().is2xxSuccessful());
		assertNotNull(searchResponse.getBody());
		assertTrue(List.of(searchResponse.getBody()).stream()
				.anyMatch(product -> products[0].getModel().equals(product.getModel())));
	}

}
