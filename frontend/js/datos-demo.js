const CATEGORIAS_DEMO = [
  { id: 1, nombre: "Hombres", slug: "hombres", descripcion: "Camisas, polos, jeans y casacas", orden: 1 },
  { id: 2, nombre: "Mujeres", slug: "mujeres", descripcion: "Vestidos, blusas y denim", orden: 2 },
  { id: 3, nombre: "Niños", slug: "ninos", descripcion: "Cómoda y resistente para ellos", orden: 3 },
  { id: 4, nombre: "Niñas", slug: "ninas", descripcion: "Color y diversión para ellas", orden: 4 },
];

const PRODUCTOS_DEMO = [

  { id: 1, nombre: "Camisa Oxford Azul", descripcion: "Algodón Oxford, corte slim", precio: 89.00, precioAnterior: 109.00,
    categoria: { slug: "hombres", nombre: "Hombres" }, tallas: ["S","M","L","XL"], stock: 25, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1604695573706-53170668f6a6?auto=format&fit=crop&w=800&q=70" },
  { id: 2, nombre: "Jeans Recto Índigo", descripcion: "Denim 12 oz, corte recto", precio: 119.00, precioAnterior: null,
    categoria: { slug: "hombres", nombre: "Hombres" }, tallas: ["28","30","32","34","36"], stock: 40, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=70" },
  { id: 3, nombre: "Polo Básico Premium", descripcion: "Algodón Pima peruano", precio: 39.00, precioAnterior: 49.00,
    categoria: { slug: "hombres", nombre: "Hombres" }, tallas: ["S","M","L","XL"], stock: 60, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=70" },
  { id: 4, nombre: "Casaca Bomber Urbana", descripcion: "Con forro y cierre metálico", precio: 159.00, precioAnterior: null,
    categoria: { slug: "hombres", nombre: "Hombres" }, tallas: ["M","L","XL"], stock: 15, destacado: false, esNuevo: true,
    imagenUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=70" },

  { id: 5, nombre: "Vestido Midi Flores", descripcion: "Fluido con tiras ajustables", precio: 129.00, precioAnterior: null,
    categoria: { slug: "mujeres", nombre: "Mujeres" }, tallas: ["XS","S","M","L"], stock: 20, destacado: true, esNuevo: true,
    imagenUrl: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=70" },
  { id: 6, nombre: "Blusa Seda Marfil", descripcion: "Mezcla de seda, botones de nácar", precio: 99.00, precioAnterior: 129.00,
    categoria: { slug: "mujeres", nombre: "Mujeres" }, tallas: ["S","M","L"], stock: 18, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=70" },
  { id: 7, nombre: "Mom Fit Jeans", descripcion: "Tiro alto, lavado claro", precio: 109.00, precioAnterior: null,
    categoria: { slug: "mujeres", nombre: "Mujeres" }, tallas: ["24","26","28","30"], stock: 30, destacado: false, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=70" },
  { id: 8, nombre: "Cardigan Tejido Cozy", descripcion: "Punto grueso con bolsillos", precio: 119.00, precioAnterior: 139.00,
    categoria: { slug: "mujeres", nombre: "Mujeres" }, tallas: ["S","M","L"], stock: 22, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=70" },

  { id: 9, nombre: "Polo Dinosaurios", descripcion: "Algodón suave infantil", precio: 29.00, precioAnterior: null,
    categoria: { slug: "ninos", nombre: "Niños" }, tallas: ["2","4","6","8","10"], stock: 50, destacado: true, esNuevo: true,
    imagenUrl: "https://images.unsplash.com/photo-1519238263530-0bddc81023ec?auto=format&fit=crop&w=800&q=70" },
  { id: 10, nombre: "Buzo Sport Kids", descripcion: "Capucha y bolsillo canguro", precio: 59.00, precioAnterior: 69.00,
    categoria: { slug: "ninos", nombre: "Niños" }, tallas: ["4","6","8","10"], stock: 35, destacado: false, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1620799140408-edc6d2d219f2?auto=format&fit=crop&w=800&q=70" },

  { id: 11, nombre: "Vestido Tutú Rosa", descripcion: "Falda de capas para fiestas", precio: 69.00, precioAnterior: null,
    categoria: { slug: "ninas", nombre: "Niñas" }, tallas: ["2","4","6","8"], stock: 25, destacado: true, esNuevo: true,
    imagenUrl: "https://images.unsplash.com/photo-1518895949257-7621c3c2186a?auto=format&fit=crop&w=800&q=70" },
  { id: 12, nombre: "Conjunto Estrellas", descripcion: "Blusa y falda en algodón", precio: 79.00, precioAnterior: 89.00,
    categoria: { slug: "ninas", nombre: "Niñas" }, tallas: ["2","4","6","8","10"], stock: 28, destacado: true, esNuevo: false,
    imagenUrl: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=70" },
];
