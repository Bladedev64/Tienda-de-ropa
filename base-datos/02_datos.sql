INSERT INTO categorias (nombre, slug, descripcion, orden) VALUES
('Hombres', 'hombres', 'Camisas, polos, jeans y casacas para él',      1),
('Mujeres', 'mujeres', 'Vestidos, blusas y denim con estilo',        2),
('Niños',   'ninos',   'Ropa cómoda y resistente para ellos',        3),
('Niñas',   'ninas',   'Color y diversión para ellas',              4);

INSERT INTO productos (nombre, descripcion, precio, precio_anterior, categoria_id, imagen_url, tallas, stock, destacado, es_nuevo) VALUES

('Camisa Oxford Azul', 'Camisa de vestir en algodón Oxford, corte slim y cuello clásico. Ideal para oficina o eventos.', 89.00, 109.00, 1,
 'https://images.unsplash.com/photo-1604695573706-53170668f6a6?auto=format&fit=crop&w=800&q=70', 'S,M,L,XL', 25, TRUE, FALSE),

('Jeans Recto Índigo', 'Denim de 12 oz con corte recto y lavado clásico. Reforzado en costuras y bolsillos.', 119.00, NULL, 1,
 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=70', '28,30,32,34,36', 40, TRUE, FALSE),

('Polo Básico Premium', 'Polo de algodón Pima peruano, tacto suave y colores sólidos. El básico que no falta.', 39.00, 49.00, 1,
 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=70', 'S,M,L,XL', 60, TRUE, FALSE),

('Casaca Bomber Urbana', 'Bomber con forro interior, bolsillos laterales y cierre metálico. Estilo urbano.', 159.00, NULL, 1,
 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=70', 'M,L,XL', 15, FALSE, TRUE),

('Vestido Midi Flores', 'Vestido midi fluido con estampado floral y tiras ajustables. Perfecto para el día.', 129.00, NULL, 2,
 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=70', 'XS,S,M,L', 20, TRUE, TRUE),

('Blusa Seda Marfil', 'Blusa en mezcla de seda con caída elegante y botones de nácar.', 99.00, 129.00, 2,
 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=70', 'S,M,L', 18, TRUE, FALSE),

('Mom Fit Jeans', 'Jeans de tiro alto con corte mom fit y lavado claro. Denim rígido de algodón.', 109.00, NULL, 2,
 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=70', '24,26,28,30', 30, FALSE, FALSE),

('Cardigan Tejido Cozy', 'Cardigan de punto grueso con bolsillos delanteros. Abrigo suave para el frío.', 119.00, 139.00, 2,
 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=70', 'S,M,L', 22, TRUE, FALSE),

('Polo Dinosaurios', 'Polo infantil de algodón suave con estampado de dinosaurios. No decolora al lavar.', 29.00, NULL, 3,
 'https://images.unsplash.com/photo-1519238263530-0bddc81023ec?auto=format&fit=crop&w=800&q=70', '2,4,6,8,10', 50, TRUE, TRUE),

('Buzo Sport Kids', 'Buzo con capucha y bolsillo canguro. Tejido resistente para jugar todo el día.', 59.00, 69.00, 3,
 'https://images.unsplash.com/photo-1620799140408-edc6d2d219f2?auto=format&fit=crop&w=800&q=70', '4,6,8,10', 35, FALSE, FALSE),

('Vestido Tutú Rosa', 'Vestido de fiesta con falda tutú de capas y corpiño forrado. Para ocasiones especiales.', 69.00, NULL, 4,
 'https://images.unsplash.com/photo-1518895949257-7621c3c2186a?auto=format&fit=crop&w=800&q=70', '2,4,6,8', 25, TRUE, TRUE),

('Conjunto Estrellas', 'Blusa y falda en algodón con estampado de estrellas. Cómodo y fácil de combinar.', 79.00, 89.00, 4,
 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=70', '2,4,6,8,10', 28, TRUE, FALSE);
