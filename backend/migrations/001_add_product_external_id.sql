ALTER TABLE products
ADD COLUMN IF NOT EXISTS external_id VARCHAR(255);

CREATE UNIQUE INDEX IF NOT EXISTS products_external_id_unique
ON products (external_id)
WHERE external_id IS NOT NULL;
