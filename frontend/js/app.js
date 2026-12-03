const App = (() => {
  const $ = id => document.getElementById(id);

  let categorias = [];
  let categoriaActual = "todos";
  let textoBusqueda = "";
  let busquedaTimeout = null;

  function toast(mensaje, tipo = "ok") {
    const el = document.createElement("div");
    el.className = `toast ${tipo}`;
    el.innerHTML = `${tipo === "error" ? "⚠️" : "✅"} ${mensaje}`;
    $("toasts").appendChild(el);
    setTimeout(() => {
      el.classList.add("ocultando");
      setTimeout(() => el.remove(), 350);
    }, 2600);
  }

  const ANUNCIOS = [
    "🚚 Envío gratis en compras desde S/99",
    "🔒 Paga seguro con Yape, tarjeta o efectivo",
    "↩️ Cambios y devoluciones gratis por 30 días",
    "🆕 Nuevos estilos cada semana",
  ];
  function iniciarAnuncios() {
    let i = 0;
    setInterval(() => {
      i = (i + 1) % ANUNCIOS.length;
      $("anuncioTexto").textContent = ANUNCIOS[i];
    }, 4000);
  }

  async function renderMenu() {
    categorias = await Api.getCategorias();
    $("menuCategorias").innerHTML = categorias.map(c => `
      <div class="menu-cat-grupo">
        <button class="menu-cat-principal" data-slug="${c.slug}">
          ${c.nombre} <span class="flecha">›</span>
        </button>
        <div class="menu-sub">
          <a href="#catalogo" data-slug="${c.slug}" data-sub="todos">Ver todo en ${c.nombre}</a>
          <a href="#catalogo" data-slug="${c.slug}" data-sub="nuevos">Novedades</a>
          <a href="#catalogo" data-slug="${c.slug}" data-sub="ofertas">Ofertas</a>
        </div>
      </div>`).join("");

    $("menuCategorias").querySelectorAll(".menu-cat-principal").forEach(btn => {
      btn.addEventListener("click", () => {
        const sub = btn.nextElementSibling;
        const yaAbierto = btn.classList.contains("activo");
        document.querySelectorAll(".menu-cat-principal").forEach(b => b.classList.remove("activo"));
        document.querySelectorAll(".menu-sub").forEach(s => s.classList.remove("abierto"));
        if (!yaAbierto) { btn.classList.add("activo"); sub.classList.add("abierto"); }
      });
    });

    $("menuCategorias").querySelectorAll(".menu-sub a").forEach(a => {
      a.addEventListener("click", e => {
        e.preventDefault();
        seleccionarCategoria(a.dataset.slug);
        cerrarMenu();
        document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function abrirMenu() {
    $("panelMenu").classList.add("abierto");
    $("veloMenu").classList.add("activo");
    $("btnHamburguesa").classList.add("abierta");
    document.body.style.overflow = "hidden";
  }
  function cerrarMenu() {
    $("panelMenu").classList.remove("abierto");
    $("veloMenu").classList.remove("activo");
    $("btnHamburguesa").classList.remove("abierta");
    document.body.style.overflow = "";
  }

  function iniciarBusqueda() {
    $("inputBusqueda").addEventListener("input", async e => {
      textoBusqueda = e.target.value.trim();
      $("btnLimpiarBusqueda").hidden = textoBusqueda.length === 0;

      clearTimeout(busquedaTimeout);
      if (textoBusqueda.length < 2) { $("sugerencias").hidden = true; return; }

      busquedaTimeout = setTimeout(async () => {
        const productos = await Api.getProductos({ q: textoBusqueda });
        if (productos.length === 0) {
          $("sugerencias").innerHTML = `<div class="sugerencia-item">Sin resultados para “${textoBusqueda}”</div>`;
        } else {

          $("sugerencias").innerHTML = productos.slice(0, 5).map(p => `
            <div class="sugerencia-item" data-id="${p.id}">
              <img src="${p.imagenUrl}" alt="" loading="lazy">
              <span class="s-nombre">${p.nombre}<br><small style="color:var(--gris)">${p.categoria.nombre}</small></span>
              <span class="s-precio">${formatearSoles(p.precio)}</span>
            </div>`).join("");

          $("sugerencias").querySelectorAll(".sugerencia-item[data-id]").forEach(item =>
            item.addEventListener("click", () => {
              $("inputBusqueda").value = textoBusqueda;
              ocultarSugerencias();
              seleccionarCategoria("todos");
            }));
        }
        $("sugerencias").hidden = false;
      }, 300);
    });

    $("btnLimpiarBusqueda").addEventListener("click", () => {
      $("inputBusqueda").value = "";
      textoBusqueda = "";
      $("btnLimpiarBusqueda").hidden = true;
      $("sugerencias").hidden = true;
      cargarProductos();
    });

    $("formBusqueda").addEventListener("submit", e => {
      e.preventDefault();
      ocultarSugerencias();
      cargarProductos();
      document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
    });

    document.addEventListener("click", e => {
      if (!e.target.closest(".busqueda") && !e.target.closest(".sugerencias"))
        ocultarSugerencias();
    });
  }
  function ocultarSugerencias() { $("sugerencias").hidden = true; }

  function renderTabs() {
    const tabs = [{ nombre: "Todos", slug: "todos" }, ...categorias];
    $("tabsCategorias").innerHTML = tabs.map(t => `
      <button class="tab-cat ${t.slug === categoriaActual ? "activa" : ""}" data-slug="${t.slug}">
        ${t.nombre}
      </button>`).join("");
    $("tabsCategorias").querySelectorAll(".tab-cat").forEach(btn =>
      btn.addEventListener("click", () => seleccionarCategoria(btn.dataset.slug)));
  }

  function seleccionarCategoria(slug) {
    categoriaActual = slug;
    renderTabs();
    cargarProductos();
  }

  async function cargarProductos() {
    const grid = $("gridProductos");
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--gris);padding:40px 0">Cargando productos…</p>`;

    const productos = await Api.getProductos({
      q: textoBusqueda || null,
      categoria: categoriaActual,
      destacados: false,
    });

    $("estadoCatalogo").textContent =
      productos.length === 0 ? "No encontramos productos con esos criterios."
      : `${productos.length} producto${productos.length === 1 ? "" : "s"}`
        + (textoBusqueda ? ` para “${textoBusqueda}”` : "");

    if (productos.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:50px 0;color:var(--gris)">
          <span style="font-size:3rem">🔍</span>
          <p style="margin-top:10px">Prueba con otra búsqueda o revisa otra categoría.</p>
        </div>`;
      return;
    }
    grid.innerHTML = productos.map(crearTarjetaProducto).join("");
    conectarTarjetas(grid, productos);
  }

  function crearTarjetaProducto(p) {
    const descuento = p.precioAnterior
      ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const agotado = p.stock <= 0;

    return `
      <article class="producto" data-id="${p.id}">
        <div class="producto-foto">
          <div class="producto-etiquetas">
            ${p.esNuevo ? '<span class="etiqueta etiqueta-nuevo">Nuevo</span>' : ""}
            ${descuento ? `<span class="etiqueta etiqueta-oferta">−${descuento}%</span>` : ""}
          </div>
          <button class="producto-fav" data-fav="${p.id}" aria-label="Favorito">♡</button>
          <img src="${p.imagenUrl}" alt="${p.nombre}" loading="lazy">
          ${agotado ? "" : `<button class="producto-agregar" data-add="${p.id}">Agregar al carrito</button>`}
        </div>
        <div class="producto-info">
          <span class="producto-categoria">${p.categoria.nombre}</span>
          <h3 class="producto-nombre">${p.nombre}</h3>
          <div class="producto-tallas" data-tallas="${p.id}">
            ${p.tallas.map(t => `<button data-talla="${t}">${t}</button>`).join("")}
          </div>
          <div class="producto-precios">
            <span class="producto-precio ${descuento ? "producto-precio-oferta" : ""}">${formatearSoles(p.precio)}</span>
            ${p.precioAnterior ? `<span class="producto-precio-anterior">${formatearSoles(p.precioAnterior)}</span>` : ""}
          </div>
          ${agotado ? '<span class="producto-sinstock">Agotado</span>'
                    : `<span style="font-size:.74rem;color:var(--gris)">${p.stock} disponibles</span>`}
        </div>
      </article>`;
  }

  const tallaSeleccionada = {};
  const favoritos = new Set(JSON.parse(localStorage.getItem("elegancia_favs") || "[]"));

  function conectarTarjetas(grid, productos) {

    grid.querySelectorAll(".producto-tallas").forEach(caja => {
      caja.querySelectorAll("button").forEach(b =>
        b.addEventListener("click", () => {
          caja.querySelectorAll("button").forEach(x => x.classList.remove("seleccionada"));
          b.classList.add("seleccionada");
          tallaSeleccionada[caja.dataset.tallas] = b.dataset.talla;
        }));
    });

    grid.querySelectorAll("[data-add]").forEach(btn =>
      btn.addEventListener("click", () => {
        const producto = productos.find(p => p.id === +btn.dataset.add);
        const resultado = Carrito.agregar(producto, tallaSeleccionada[producto.id]);
        if (resultado.ok) {
          refrescarCarrito();
          toast(resultado.mensaje);
          btn.textContent = "✓ Agregado";
          btn.classList.add("agregado");
          setTimeout(() => { btn.textContent = "Agregar al carrito"; btn.classList.remove("agregado"); }, 1400);
        } else toast(resultado.mensaje, "error");
      }));

    grid.querySelectorAll("[data-fav]").forEach(btn => {
      const id = +btn.dataset.fav;
      if (favoritos.has(id)) btn.classList.add("favorito"), btn.textContent = "❤️";
      btn.addEventListener("click", () => {
        if (favoritos.has(id)) { favoritos.delete(id); btn.classList.remove("favorito"); btn.textContent = "♡"; }
        else { favoritos.add(id); btn.classList.add("favorito"); btn.textContent = "❤️"; toast("Agregado a favoritos ❤️"); }
        localStorage.setItem("elegancia_favs", JSON.stringify([...favoritos]));
      });
    });
  }

  function refrescarCarrito() {
    const items = Carrito.obtenerItems();
    $("contadorCarrito").textContent = Carrito.totalUnidades();
    $("cantidadCarritoTitulo").textContent = items.length ? `(${items.length})` : "";

    if (items.length === 0) {
      $("carritoItems").innerHTML = `
        <div class="carrito-vacio">
          <span class="icono">🛒</span>
          Tu carrito está vacío.<br>Explora el catálogo y agrega productos.
        </div>`;
      $("barraEnvio").hidden = true;
      $("notaEnvio").textContent = "";
    } else {
      $("carritoItems").innerHTML = items.map((i, idx) => `
        <div class="carrito-item">
          <img src="${i.imagenUrl}" alt="${i.nombre}" loading="lazy">
          <div>
            <div class="ci-nombre">${i.nombre}</div>
            <div class="ci-meta">Talla ${i.talla} · ${formatearSoles(i.precio)}</div>
            <div class="ci-controles">
              <button data-restar="${idx}" aria-label="Quitar uno">−</button>
              <span>${i.cantidad}</span>
              <button data-sumar="${idx}" aria-label="Agregar uno">+</button>
            </div>
          </div>
          <div class="ci-lado">
            <span class="ci-precio">${formatearSoles(i.precio * i.cantidad)}</span>
            <button class="ci-eliminar" data-eliminar="${idx}" aria-label="Eliminar">🗑️</button>
          </div>
        </div>`).join("");

      const sub = Carrito.subtotal();
      const progreso = Math.min(100, (sub / UMBRAL_ENVIO_GRATIS) * 100);
      $("barraEnvio").hidden = false;
      $("barraEnvioProgreso").style.width = progreso + "%";
      $("notaEnvio").textContent = sub >= UMBRAL_ENVIO_GRATIS
        ? "🎉 ¡Tienes envío gratis!"
        : `Te faltan ${formatearSoles(UMBRAL_ENVIO_GRATIS - sub)} para el envío gratis`;
    }

    const envio = Carrito.costoEnvio();
    $("carritoEnvio").textContent = envio === 0 ? "Gratis" : formatearSoles(envio);
    $("carritoTotal").textContent = formatearSoles(Carrito.total());
  }

  function conectarCarrito() {

    $("carritoItems").addEventListener("click", e => {
      const sumar = e.target.closest("[data-sumar]");
      const restar = e.target.closest("[data-restar]");
      const eliminar = e.target.closest("[data-eliminar]");
      if (sumar)   Carrito.cambiarCantidad(+sumar.dataset.sumar, +1);
      if (restar)  Carrito.cambiarCantidad(+restar.dataset.restar, -1);
      if (eliminar) Carrito.eliminar(+eliminar.dataset.eliminar);
      if (sumar || restar || eliminar) refrescarCarrito();
    });

    $("btnCarrito").addEventListener("click", abrirCarrito);
    $("btnCerrarCarrito").addEventListener("click", cerrarCarrito);
    $("veloCarrito").addEventListener("click", cerrarCarrito);
    $("btnIrAPagar").addEventListener("click", () => {
      cerrarCarrito();
      Pagos.abrirCheckout();
    });
  }
  function abrirCarrito() {
    $("panelCarrito").classList.add("abierto");
    $("veloCarrito").classList.add("activo");
    document.body.style.overflow = "hidden";
  }
  function cerrarCarrito() {
    $("panelCarrito").classList.remove("abierto");
    $("veloCarrito").classList.remove("activo");
    document.body.style.overflow = "";
  }

  function conectarCheckout() {
    $("btnCerrarCheckout").addEventListener("click", Pagos.cerrarCheckout);
    $("modalCheckoutVelo").addEventListener("click", Pagos.cerrarCheckout);

    $("btnPaso1Siguiente").addEventListener("click", () => {
      const error = Pagos.validarPaso1();
      if (error) { if (typeof App !== "undefined") App.toast(error, "error"); return; }
      Pagos.irAPaso(2);
      Pagos.limpiarError();

      Pagos.cargarTarjetasGuardadas();
    });

    $("btnVolverPaso1").addEventListener("click", () => Pagos.irAPaso(1));
    $("btnConfirmarPago").addEventListener("click", Pagos.confirmarPago);

    document.querySelectorAll(".tab-pago").forEach(tab =>
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab-pago").forEach(t => t.classList.remove("activa"));
        tab.classList.add("activa");
        Pagos.Metodo = tab.dataset.metodo;
        Pagos.limpiarError();
      }));

    $("tarNumero").addEventListener("input", e => {
      e.target.value = Pagos.formatearNumeroTarjeta(e.target.value);
      Pagos.actualizarTarjetaVisual();
    });
    $("tarTitular").addEventListener("input", Pagos.actualizarTarjetaVisual);
    $("tarExp").addEventListener("input", e => {
      e.target.value = Pagos.formatearExpiracion(e.target.value);
      Pagos.actualizarTarjetaVisual();
    });

    $("tarCvv").addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "");
    });

    $("chkEmail").addEventListener("blur", Pagos.cargarTarjetasGuardadas);

    $("chkTelefono").addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "");
    });
  }

  function conectarUsuario() {

    $("btnUsuario").addEventListener("click", () => {
      Usuario.logueado ? abrirPerfil() : abrirAuth("login");
    });
    $("btnCerrarAuth").addEventListener("click", cerrarAuth);
    $("modalAuthVelo").addEventListener("click", cerrarAuth);
    $("btnCerrarPerfil").addEventListener("click", cerrarPerfil);
    $("modalPerfilVelo").addEventListener("click", cerrarPerfil);

    document.querySelectorAll("#modalAuth .enlace[data-ir]").forEach(btn =>
      btn.addEventListener("click", () => abrirAuth(btn.dataset.ir)));

    $("btnLogin").addEventListener("click", async () => {
      ocultarErroresAuth();
      $("btnLogin").disabled = true;
      try {
        await Usuario.login($("loginEmail").value.trim(), $("loginPassword").value);
        cerrarAuth();
        actualizarHeaderUsuario();
        App.toast(`¡Hola de nuevo, ${Usuario.sesion.nombre.split(" ")[0]}! 👋`);
      } catch (e) {
        $("loginError").textContent = "⚠ " + (e.message || "No se pudo iniciar sesión");
        $("loginError").hidden = false;
      } finally { $("btnLogin").disabled = false; }
    });

    $("btnRegistro").addEventListener("click", async () => {
      ocultarErroresAuth();
      $("btnRegistro").disabled = true;
      try {
        await Usuario.registrar({
          nombre: $("regNombre").value,
          email: $("regEmail").value.trim(),
          telefono: $("regTelefono").value,
          password: $("regPassword").value,
          confirmar: $("regConfirmar").value,
        });
        cerrarAuth();
        actualizarHeaderUsuario();
        App.toast(`¡Bienvenido a Elegancia Urbana, ${Usuario.sesion.nombre.split(" ")[0]}! 🎉`);
      } catch (e) {
        $("registroError").textContent = "⚠ " + (e.message || "No se pudo crear la cuenta");
        $("registroError").hidden = false;
      } finally { $("btnRegistro").disabled = false; }
    });

    $("btnEnviarCodigo").addEventListener("click", async () => {
      ocultarErroresAuth();
      $("btnEnviarCodigo").disabled = true;
      try {
        const r = await Usuario.recuperar($("recEmail").value.trim());
        $("correoDestino").textContent = $("recEmail").value.trim();
        abrirAuth("codigo");
        App.toast(r.mensaje || "Código enviado a tu correo 📧");
      } catch (e) {
        $("recuperarError").textContent = "⚠ " + e.message;
        $("recuperarError").hidden = false;
      } finally { $("btnEnviarCodigo").disabled = false; }
    });

    $("btnVerificarCodigo").addEventListener("click", async () => {
      ocultarErroresAuth();
      $("btnVerificarCodigo").disabled = true;
      try {
        await Usuario.verificarCodigo($("recEmail").value.trim(), $("recCodigo").value.trim());
        abrirAuth("nueva");
      } catch (e) {
        $("codigoError").textContent = "⚠ " + e.message;
        $("codigoError").hidden = false;
      } finally { $("btnVerificarCodigo").disabled = false; }
    });

    $("btnReenviarCodigo").addEventListener("click", () => {
      $("recCodigo").value = "";
      abrirAuth("recuperar");
    });

    $("btnNuevaContrasena").addEventListener("click", async () => {
      ocultarErroresAuth();
      $("btnNuevaContrasena").disabled = true;
      try {
        const r = await Usuario.nuevaContrasena(
          $("recEmail").value.trim(),
          $("recCodigo").value.trim(),
          $("nuevaPassword").value,
          $("nuevaConfirmar").value);
        App.toast(r.mensaje || "Contraseña actualizada ✅");
        abrirAuth("login");
      } catch (e) {
        $("nuevaError").textContent = "⚠ " + e.message;
        $("nuevaError").hidden = false;
      } finally { $("btnNuevaContrasena").disabled = false; }
    });

    $("recCodigo").addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "");
    });
  }

  function abrirAuth(pagina) {
    mostrarPaginaAuth(pagina);
    $("modalAuthVelo").classList.add("activo");
    $("modalAuth").classList.add("abierto");
    document.body.style.overflow = "hidden";
  }
  function cerrarAuth() {
    $("modalAuthVelo").classList.remove("activo");
    $("modalAuth").classList.remove("abierto");
    document.body.style.overflow = "";
    ocultarErroresAuth();
  }
  function mostrarPaginaAuth(nombre) {
    document.querySelectorAll("#modalAuth .auth-pagina").forEach(p =>
      p.classList.toggle("activa", p.dataset.pagina === nombre));
    ocultarErroresAuth();
  }
  function ocultarErroresAuth() {
    ["loginError", "registroError", "recuperarError", "codigoError", "nuevaError"]
      .forEach(id => { if ($(id)) $(id).hidden = true; });
  }

  async function abrirPerfil() {
    const s = Usuario.sesion;
    $("perfilNombre").textContent = s.nombre;
    $("perfilEmail").textContent = s.email;
    $("perfilAvatar").textContent = s.nombre.trim().charAt(0).toUpperCase();

    $("pfNombre").value = s.nombre || "";
    $("pfEmail").value = s.email;
    $("pfTelefono").value = s.telefono || "";
    $("pfDistrito").value = s.distrito || "";
    $("pfDireccion").value = s.direccion || "";
    cambiarPanelPerfil("datos");

    $("modalPerfilVelo").classList.add("activo");
    $("modalPerfil").classList.add("abierto");
    document.body.style.overflow = "hidden";

    cargarPedidosPerfil();
    cargarTarjetasPerfil();
  }
  function cerrarPerfil() {
    $("modalPerfilVelo").classList.remove("activo");
    $("modalPerfil").classList.remove("abierto");
    document.body.style.overflow = "";
  }
  function cambiarPanelPerfil(nombre) {
    document.querySelectorAll(".tab-perfil").forEach(t =>
      t.classList.toggle("activa", t.dataset.panel === nombre));
    document.querySelectorAll(".panel-perfil").forEach(p =>
      p.classList.toggle("activo", p.dataset.panel === nombre));
  }

  async function cargarPedidosPerfil() {
    const caja = $("listaPedidos");
    caja.innerHTML = `<p style="color:var(--gris);text-align:center;padding:20px 0">Cargando pedidos…</p>`;
    const pedidos = await Usuario.misPedidos();
    if (pedidos.length === 0) {
      caja.innerHTML = `<p style="color:var(--gris);text-align:center;padding:30px 0">
        <span style="font-size:2rem;display:block;margin-bottom:8px">📦</span>
        Aún no tienes pedidos. ¡Haz tu primera compra!</p>`;
      return;
    }
    caja.innerHTML = pedidos.map(p => `
      <div class="pedido-perfil">
        <div class="pedido-perfil-cabecera">
          <span class="pedido-codigo">${p.codigo}</span>
          <span class="estado-chip ${p.estadoPago?.includes("PENDIENTE") ? "pendiente" : ""}">
            ${p.estado}</span>
        </div>
        <div class="pedido-perfil-meta">
          ${p.fecha} · ${p.metodoPago} · ${p.estadoPago || ""}
        </div>
        <div class="pedido-perfil-items">
          ${(p.nombresItems || []).join("<br>")}
        </div>
        <div class="pedido-perfil-total">Total: ${formatearSoles(p.total)}</div>
      </div>`).join("");
  }

  async function cargarTarjetasPerfil() {
    const caja = $("listaTarjetasPerfil");
    caja.innerHTML = `<p style="color:var(--gris);text-align:center;padding:14px 0">Cargando…</p>`;
    const tarjetas = await Usuario.misTarjetas();
    if (tarjetas.length === 0) {
      caja.innerHTML = `<p style="color:var(--gris);text-align:center;padding:20px 0">
        <span style="font-size:2rem;display:block;margin-bottom:8px">💳</span>
        No tienes tarjetas guardadas. Se guardan al pagar marcando
        "Guardar tarjeta" en el checkout.</p>`;
      return;
    }
    caja.innerHTML = tarjetas.map(t => `
      <div class="tarjeta-guardada">
        <span class="tg-marca">${t.marca}</span>
        <span>
          <span class="tg-num">${t.enmascarada}</span><br>
          <span class="tg-meta">${t.titular || "Sin titular"} · vence ${String(t.mesExpira).padStart(2,"0")}/${t.anioExpira}</span>
        </span>
        <button class="tg-eliminar" data-id="${t.id}" aria-label="Eliminar tarjeta">🗑️</button>
      </div>`).join("");

    caja.querySelectorAll(".tg-eliminar").forEach(btn =>
      btn.addEventListener("click", async () => {
        try {
          await Usuario.eliminarTarjeta(+btn.dataset.id);
          App.toast("Tarjeta eliminada 🗑️");
          cargarTarjetasPerfil();
        } catch (e) {
          App.toast(e.message || "No se pudo eliminar", "error");
        }
      }));
  }

  function conectarPerfil() {
    document.querySelectorAll(".tab-perfil").forEach(t =>
      t.addEventListener("click", () => cambiarPanelPerfil(t.dataset.panel)));

    $("btnGuardarPerfil").addEventListener("click", async () => {
      $("perfilError").hidden = true;
      $("btnGuardarPerfil").disabled = true;
      try {
        await Usuario.actualizarPerfil({
          nombre: $("pfNombre").value.trim(),
          telefono: $("pfTelefono").value.trim(),
          direccion: $("pfDireccion").value.trim(),
          distrito: $("pfDistrito").value.trim(),
        });
        actualizarHeaderUsuario();
        App.toast("Cambios guardados ✅");
      } catch (e) {
        $("perfilError").textContent = "⚠ " + (e.message || "No se pudo guardar");
        $("perfilError").hidden = false;
      } finally { $("btnGuardarPerfil").disabled = false; }
    });

    $("btnAddTarjetaPerfil").addEventListener("click", () => {
      cerrarPerfil();
      App.toast("Agrega una tarjeta al pagar: marca «Guardar tarjeta» en el checkout 💳");
      document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
    });

    $("btnCerrarSesion").addEventListener("click", () => {
      Usuario.cerrarSesion();
      actualizarHeaderUsuario();
      cerrarPerfil();
      App.toast("Sesión cerrada. ¡Vuelve pronto! 👋");
    });
  }

  function actualizarHeaderUsuario() {
    const btn = $("btnUsuario");
    if (Usuario.logueado) {
      btn.innerHTML = `<span class="avatar-header">${Usuario.sesion.nombre.trim().charAt(0).toUpperCase()}</span>`;
      btn.title = "Mi perfil: " + Usuario.sesion.nombre;
    } else {
      btn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8">
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>
      </svg>`;
      btn.title = "Iniciar sesión";
    }
  }

  function iniciar() {
    iniciarAnuncios();
    iniciarBusqueda();

    $("btnHamburguesa").addEventListener("click", () => {
      $("panelMenu").classList.contains("abierto") ? cerrarMenu() : abrirMenu();
    });
    $("btnCerrarMenu").addEventListener("click", cerrarMenu);
    $("veloMenu").addEventListener("click", cerrarMenu);

    document.querySelectorAll("[data-categoria-link]").forEach(a =>
      a.addEventListener("click", e => {
        e.preventDefault();
        seleccionarCategoria(a.dataset.categoriaLink);
        document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
      }));

    conectarCarrito();
    conectarCheckout();
    conectarUsuario();
    conectarPerfil();
    actualizarHeaderUsuario();

    if (Usuario.logueado) {
      setTimeout(() => App.toast(`Sesión activa: ${Usuario.sesion.nombre} 👤`), 1500);
    }

    renderMenu().then(renderTabs);
    cargarProductos();
    refrescarCarrito();
  }

  document.addEventListener("DOMContentLoaded", iniciar);

  return { toast, refrescarCarrito };
})();
