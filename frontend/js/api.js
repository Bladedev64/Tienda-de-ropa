const Api = (() => {

  let modoDemo = false;

  async function pedir(ruta, opciones = {}) {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 3000);
    try {
      const resp = await fetch(URL_API + ruta, {
        headers: { "Content-Type": "application/json" },
        signal: control.signal,
        ...opciones,
      });
      clearTimeout(timer);
      if (!resp.ok) {
        let msg = "Error del servidor";
        try { msg = (await resp.json()).error || msg; } catch {}
        const err = new Error(msg);

        if (resp.status < 500) err.http = true;
        throw err;
      }
      modoDemo = false;
      return resp.json();
    } catch (e) {
      clearTimeout(timer);

      if (!modoDemo && modoDemo !== null) {
        modoDemo = true;
        console.warn("⚠ Backend no disponible → modo DEMO con datos locales");
      }
      throw e;
    }
  }

  return {
    get enModoDemo() { return modoDemo; },

    async post(ruta, cuerpo) {
      return pedir(ruta, { method: "POST", body: JSON.stringify(cuerpo) });
    },

    async put(ruta, cuerpo) {
      return pedir(ruta, { method: "PUT", body: JSON.stringify(cuerpo) });
    },

    async borrar(ruta) {
      return pedir(ruta, { method: "DELETE" });
    },

    async getCategorias() {
      try { return await pedir("/categorias"); }
      catch { return CATEGORIAS_DEMO; }
    },

    async getProductos({ q = null, categoria = null, destacados = false } = {}) {
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (categoria && categoria !== "todos") params.set("categoria", categoria);
        if (destacados) params.set("destacados", "true");
        return await pedir("/productos?" + params.toString());
      } catch {

        let lista = PRODUCTOS_DEMO.slice();
        if (q) {
          const t = q.toLowerCase();
          lista = lista.filter(p =>
            p.nombre.toLowerCase().includes(t) ||
            (p.descripcion || "").toLowerCase().includes(t));
        }
        if (categoria && categoria !== "todos")
          lista = lista.filter(p => p.categoria.slug === categoria);
        if (destacados) lista = lista.filter(p => p.destacado);
        return lista;
      }
    },

    async getTarjetas(email) {
      try { return await pedir("/tarjetas?email=" + encodeURIComponent(email)); }
      catch { return TarjetasDemo.obtener(email); }
    },

    async crearPedido(solicitud) {
      try {
        return await pedir("/pedidos", {
          method: "POST",
          body: JSON.stringify(solicitud),
        });
      } catch (e) {

        if (e.http) throw e;

        return PagosDemo.simular(solicitud);
      }
    },
  };
})();
