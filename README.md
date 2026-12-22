# SmartCart — Premium Marketplace Prototype

A responsive front-end marketplace prototype built with HTML, CSS and vanilla JavaScript.

## Run locally
1. Download and extract `SmartCart-Prototype.zip`.
2. Open the `SmartCart` folder.
3. Double-click `index.html`, or open the folder in VS Code and use the Live Server extension.

No build tools or package installation are required.

## Features
- Responsive premium marketplace layout
- Product cards with sample product data
- Search products by name, category or description
- Filter by category
- Sort by featured, price and name
- Product detail modal
- Add to cart, update quantity and remove items
- Cart subtotal and item count
- Save favourites
- Add a product listing through the seller form
- Demo account sign-in and checkout interactions
- Browser LocalStorage persistence for cart, favourites and user-added listings

## Project structure
```text
SmartCart/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Important prototype limitations
This is a client-side demo. It does not include a real backend, secure authentication, payment gateway, order management, inventory synchronisation or seller verification. Product listings and cart data are stored only in the current browser using LocalStorage. Do not enter real passwords or sensitive information.

## Suggested next development phase
Connect a backend (for example, Firebase or Supabase), add real user authentication, product image uploads, seller dashboards, order management and a payment provider in a production-ready implementation.
