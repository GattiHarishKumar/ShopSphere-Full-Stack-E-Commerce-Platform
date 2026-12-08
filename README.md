# ShopSphere

ShopSphere is a full-stack e-commerce demo for exploring a modern online store. Customers can browse products, manage a cart, place demo orders, and review their account. Administrators use a separate workspace to manage products, categories, customers, orders, and inventory.

The application is built with React and Spring Boot. Its backend enforces customer and administrator permissions, so access rules are not limited to what the interface displays.

## What you can do

- **Shop as a customer:** search the catalog, browse categories, manage cart items, check out, review orders, and update profile and delivery addresses.
- **Manage the store as an administrator:** view dashboard figures, add and edit products, manage categories and stock, review customers, and update order statuses.
- **See shared updates:** product, order, and inventory changes are stored by the backend and reflected in both portals.

## Project layout

```text
Ecommerce-Backend/   Spring Boot API, database models, and tests
Ecommerce-Frontend/  React storefront and admin workspace
README.md            Project guide
```

## Requirements

- Java Development Kit (JDK) 21 or newer
- Maven 3.8 or newer
- Node.js 18 or newer and npm

## Install and run locally

Start the backend first. In a terminal, from the project root:

```bash
cd Ecommerce-Backend
mvn spring-boot:run
```

Maven must be installed; this repository does not include a working Maven wrapper. The API starts at `http://localhost:8080`, and the sample product catalog is loaded automatically.

In a second terminal, start the frontend:

```bash
cd Ecommerce-Frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend connects to the API on port 8080 by default. To use a different API address, set `VITE_API_BASE_URL` when starting Vite:

```bash
VITE_API_BASE_URL=https://your-api.example/api npm run dev
```

## Sign in and try the portals

- Visit `/register` to create a customer account, then use `/login` to sign in.
- Browse the storefront at `/`; customer orders and profile tools are available after signing in.
- The administrator workspace is at `/admin`. Public registration always creates a customer account.
- To bootstrap an administrator, set both variables before starting the backend. Use your own email and a unique password of at least 12 characters:

  ```bash
  export SHOPSPHERE_ADMIN_EMAIL=admin@example.test
  export SHOPSPHERE_ADMIN_PASSWORD='choose-a-unique-secret-of-12-or-more-characters'
  mvn spring-boot:run
  ```

  The backend creates this administrator account at startup if it does not already exist. There is no default admin password.

Checkout creates a demo order and updates inventory, but does not process payments or arrange delivery. The included H2 database is in memory, so customer accounts, orders, and changes are cleared when the backend stops. Use a durable database and review deployment security before using the application with real customers.

## Test and build

Run backend tests from the project root:

```bash
mvn -f Ecommerce-Backend/pom.xml test
```

Run frontend checks from its directory:

```bash
npm test
npm run lint
npm run build
```

## Contributing

Contributions and suggestions are welcome. To propose a change:

1. Fork the repository and create a branch for your work.
2. Keep changes focused and follow the existing patterns.
3. Run the relevant backend tests or frontend test, lint, and build commands.
4. Open a pull request describing the change, how you tested it, and any user-facing updates.

For larger changes, open an issue first to discuss the approach. Please do not include passwords, API keys, or other secrets in commits or pull requests.

## License

This repository currently has no `LICENSE` file. No open-source reuse or redistribution terms are specified; contact the project owner before reusing or distributing the code.
