-- =============================================================================
-- Demo data for local development and E2E tests.
-- Demo accounts:
--   admin@blossom.net    / Admin123!     (ADMIN)
--   customer@blossom.net / Customer123!  (CUSTOMER)
-- =============================================================================

INSERT INTO users (role, email, password_hash, full_name, phone, shipping_address) VALUES
    ('ADMIN',    'admin@blossom.net',    '$2y$10$cUFQSETFPhdV6asooqaxiuuCHY2t5bYRO5KxivBlgFbBq0DhZWY3y', 'Blossom Admin', NULL, NULL),
    ('CUSTOMER', 'customer@blossom.net', '$2y$10$LZ2Y5NyORVFxd/oMX7ZmV.93ZoVPUn2L.Pl3mxDgM7ibaNYFbHj96', 'Demo Customer', '+57 300 000 0000', 'Calle 10 # 20-30, Bogotá');

INSERT INTO categories (name) VALUES
    ('Bouquets'),
    ('Indoor Plants'),
    ('Succulents'),
    ('Dried Flowers'),
    ('Gifts');

INSERT INTO products (name, description, price, stock, category_id) VALUES
    ('Lavender Dream Bouquet',  'Fresh lavender and lilac roses wrapped in recycled paper.',          45.00, 30, (SELECT id FROM categories WHERE name = 'Bouquets')),
    ('Spring Tulip Bouquet',    'Twelve seasonal tulips in pastel tones.',                            38.50, 25, (SELECT id FROM categories WHERE name = 'Bouquets')),
    ('Classic Red Roses',       'A dozen long-stem red roses with eucalyptus.',                       59.90, 40, (SELECT id FROM categories WHERE name = 'Bouquets')),
    ('Sunflower Smile',         'Bright sunflowers with white daisies.',                              32.00, 20, (SELECT id FROM categories WHERE name = 'Bouquets')),
    ('Peony Blush',             'Soft pink peonies, available in season.',                            72.00, 10, (SELECT id FROM categories WHERE name = 'Bouquets')),
    ('Monstera Deliciosa',      'Easy-care tropical plant with split leaves, 40 cm pot.',             49.00, 15, (SELECT id FROM categories WHERE name = 'Indoor Plants')),
    ('Snake Plant',             'Air-purifying Sansevieria that tolerates low light.',                29.90, 35, (SELECT id FROM categories WHERE name = 'Indoor Plants')),
    ('Fiddle Leaf Fig',         'Statement Ficus lyrata, 80 cm tall.',                                89.00,  8, (SELECT id FROM categories WHERE name = 'Indoor Plants')),
    ('Peace Lily',              'Elegant white blooms; thrives in shade.',                            27.50, 22, (SELECT id FROM categories WHERE name = 'Indoor Plants')),
    ('Pothos Golden',           'Trailing vine, perfect for shelves.',                                18.00, 50, (SELECT id FROM categories WHERE name = 'Indoor Plants')),
    ('Echeveria Trio',          'Three rosette succulents in ceramic pots.',                          24.00, 40, (SELECT id FROM categories WHERE name = 'Succulents')),
    ('Desert Cactus Set',       'Assorted mini cacti on a bamboo tray.',                              21.00, 30, (SELECT id FROM categories WHERE name = 'Succulents')),
    ('Jade Plant',              'Crassula ovata, symbol of good luck.',                               19.50, 28, (SELECT id FROM categories WHERE name = 'Succulents')),
    ('Aloe Vera',               'Medicinal succulent in a terracotta pot.',                           15.00, 45, (SELECT id FROM categories WHERE name = 'Succulents')),
    ('Pampas Grass Bundle',     'Natural dried pampas plumes, 70 cm.',                                34.00, 18, (SELECT id FROM categories WHERE name = 'Dried Flowers')),
    ('Dried Lavender Bunch',    'Fragrant dried lavender from local farms.',                          16.50, 60, (SELECT id FROM categories WHERE name = 'Dried Flowers')),
    ('Everlasting Wreath',      'Handmade wreath of dried flowers and leaves.',                       54.00, 12, (SELECT id FROM categories WHERE name = 'Dried Flowers')),
    ('Flower Care Kit',         'Vase food, pruning shears and a care guide.',                        14.90, 70, (SELECT id FROM categories WHERE name = 'Gifts')),
    ('Scented Candle Blossom',  'Soy candle with notes of peony and lilac.',                          22.00, 35, (SELECT id FROM categories WHERE name = 'Gifts')),
    ('Ceramic Bud Vase',        'Matte lilac vase for single stems.',                                 26.00,  0, (SELECT id FROM categories WHERE name = 'Gifts'));
