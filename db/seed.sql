-- Données fictives réservées à l'aperçu local et à la base démo dédiée. Ne jamais exécuter en production.
INSERT INTO dishes (id, name, description, allergens, price_cents, photo_path, is_on_menu, is_available)
VALUES
  ('cari-poulet', 'Cari poulet', 'Poulet mijoté aux épices, servi avec riz et grains créoles.', 'Composition à confirmer avec le snack.', 850, '/menu/cari-poulet.png', 1, 1),
  ('rougail-saucisse', 'Rougail saucisse', 'Saucisses fumées, tomates concassées, gingembre et riz.', 'Composition à confirmer avec le snack.', 900, '/menu/rougail-saucisse.png', 1, 1),
  ('cari-cabri', 'Cari cabri', 'Cabri mijoté lentement, riz safrané et grains.', 'Composition à confirmer avec le snack.', 1000, '/menu/cari-cabri.png', 1, 0)
ON CONFLICT(id) DO NOTHING;
