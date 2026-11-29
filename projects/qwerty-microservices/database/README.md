# qwerty database

PostgreSQL setup for the qwerty student goodies store.

## Databases
`auth_db`, `products_db`, `orders_db`, `users_db` (created by `init/10-create-databases.sh`, tables and seed data by `init/20-init-schema.sql`).

## Categories
Clothing, Accessories, Bags, Drinkware, Stationery

## Seed products
Classic T-Shirt, Campus Hoodie, Snapback Cap, Campus Bag, Steel Bottle.

Product images are picked by product name in
`backend/services/product-service/src/routes/products.ts` (`IMAGE_CASE_SQL`)
from `frontend/public/product-images/`.

## Re-create from scratch
```
docker compose down -v
docker compose up --build -d
```
