const Carrito = (() => {
  const CLAVE = "elegancia_carrito";
  let items = [];

  try { items = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { items = []; }

  function guardar() {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  }

  return {

    obtenerItems() { return items; },

    totalUnidades() { return items.reduce((s, i) => s + i.cantidad, 0); },

    subtotal() { return items.reduce((s, i) => s + i.precio * i.cantidad, 0); },

    costoEnvio() {
      if (items.length === 0) return 0;
      return this.subtotal() >= UMBRAL_ENVIO_GRATIS ? 0 : COSTO_ENVIO;
    },

    total() { return this.subtotal() + this.costoEnvio(); },

    agregar(producto, talla, cantidad = 1) {
      if (producto.stock <= 0)
        return { ok: false, mensaje: "Producto sin stock disponible" };
      if (!talla)
        return { ok: false, mensaje: "Elige una talla primero" };

      const enCarrito = items.find(i => i.productoId === producto.id && i.talla === talla);
      const yaEnCarrito = enCarrito ? enCarrito.cantidad : 0;
      if (yaEnCarrito + cantidad > producto.stock)
        return { ok: false, mensaje: `Solo quedan ${producto.stock} unidades` };

      if (enCarrito) enCarrito.cantidad += cantidad;
      else items.push({
        productoId: producto.id,
        nombre: producto.nombre,
        talla,
        cantidad,
        precio: producto.precio,
        imagenUrl: producto.imagenUrl,
      });
      guardar();
      return { ok: true, mensaje: `${producto.nombre} (${talla}) agregado 🛍️` };
    },

    cambiarCantidad(indice, delta) {
      const item = items[indice];
      if (!item) return;
      item.cantidad += delta;
      if (item.cantidad <= 0 || item.cantidad > 99) item.cantidad = Math.min(Math.max(item.cantidad, 0), 99);
      if (item.cantidad === 0) items.splice(indice, 1);
      guardar();
    },

    eliminar(indice) {
      items.splice(indice, 1);
      guardar();
    },

    vaciar() {
      items = [];
      guardar();
    },
  };
})();
