const Pagos = (() => {

  let metodoActual = "YAPE";
  let tarjetaGuardadaElegida = null;
  let pedidoActual = null;
  const $ = id => document.getElementById(id);

  const TarjetasDemo = {
    CLAVE: "elegancia_tarjetas",
    obtener(email) {
      try {
        return (JSON.parse(localStorage.getItem(this.CLAVE)) || [])
          .filter(t => t.email === email);
      } catch { return []; }
    },
    guardar(email, tarjeta) {
      const todas = JSON.parse(localStorage.getItem(this.CLAVE) || "[]");

      todas.push({ id: Date.now() % 1e7, email, ...tarjeta });
      localStorage.setItem(this.CLAVE, JSON.stringify(todas));
    },
  };

  window.TarjetasDemo = TarjetasDemo;

  const PagosDemo = {
    async simular(s) {

      await new Promise(r => setTimeout(r, 900));
      const ref = Date.now().toString().slice(-6);

      if (s.metodoPago === "TARJETA" && s.datosPago?.numero) {
        const num = s.datosPago.numero.replace(/[\s-]/g, "");
        if (!validarLuhn(num)) throw new Error("Número de tarjeta inválido");
        if (num.endsWith("0000")) throw new Error("Fondos insuficientes (simulación)");

        if (s.tarjeta?.guardar) {
          TarjetasDemo.guardar(s.email, {
            marca: detectarMarca(num),
            enmascarada: "•••• " + num.slice(-4),
            titular: s.tarjeta.titular || "",
            mesExpira: s.tarjeta.mesExpira,
            anioExpira: s.tarjeta.anioExpira,
          });
        }
      }

      return {
        codigo: "EU-DEMO-" + ref,
        total: s.total,
        costoEnvio: s.envio ?? 0,
        metodoPago: s.metodoPago,
        estadoPago: s.metodoPago === "EFECTIVO" ? "PENDIENTE" : "APROBADO",
        mensaje: s.metodoPago === "EFECTIVO"
          ? "Pedido confirmado. Pagarás en efectivo al recibir."
          : "¡Pago aprobado! Tu pedido está en preparación.",
      };
    },
  };
  window.PagosDemo = PagosDemo;

  const digitos = t => String(t ?? "").replace(/\D/g, "");

  function formatearNumeroTarjeta(valor) {
    return digitos(valor).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatearExpiracion(valor) {
    const d = digitos(valor).slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  }

  function actualizarTarjetaVisual() {
    const num = digitos($("tarNumero").value);
    $("tarjetaNumeroVista").textContent =
      num.padEnd(16, "•").replace(/(\d{4})(?=\d)/g, "$1 ").trim();
    $("tarjetaMarcaTxt").textContent = detectarMarca($("tarNumero").value);
    $("tarjetaTitularVista").textContent =
      $("tarTitular").value.toUpperCase() || "NOMBRE APELLIDO";
    $("tarjetaExpVista").textContent = $("tarExp").value || "MM/AA";
  }

  async function cargarTarjetasGuardadas() {
    const email = $("chkEmail").value.trim();
    if (!email || !email.includes("@")) {
      $("tarjetasGuardadas").hidden = true;
      return;
    }
    const tarjetas = await Api.getTarjetas(email);
    if (tarjetas.length === 0) {
      $("tarjetasGuardadas").hidden = true;
      return;
    }
    $("tarjetasGuardadas").hidden = false;
    $("listaTarjetasGuardadas").innerHTML = tarjetas.map(t => `
      <button type="button" class="tarjeta-guardada" data-id="${t.id}">
        <span class="tg-marca">${t.marca}</span>
        <span>
          <span class="tg-num">${t.enmascarada}</span><br>
          <span class="tg-meta">${t.titular || "Sin titular"} · vence ${String(t.mesExpira).padStart(2,"0")}/${t.anioExpira}</span>
        </span>
        <span class="tg-check">✓</span>
      </button>`).join("");

    $("listaTarjetasGuardadas").querySelectorAll(".tarjeta-guardada").forEach(btn => {
      btn.addEventListener("click", () => {
        const yaEsta = btn.classList.contains("seleccionada");
        document.querySelectorAll(".tarjeta-guardada").forEach(b => b.classList.remove("seleccionada"));
        if (yaEsta) { tarjetaGuardadaElegida = null; $("cajaTarjetaNueva").style.display = ""; }
        else {
          btn.classList.add("seleccionada");
          tarjetaGuardadaElegida = +btn.dataset.id;
          $("cajaTarjetaNueva").style.display = "none";
        }
      });
    });
  }

  function validarPaso1() {
    const nombre = $("chkNombre").value.trim();
    const email  = $("chkEmail").value.trim();
    const tel    = digitos($("chkTelefono").value);
    const dir    = $("chkDireccion").value.trim();

    if (nombre.length < 3)  return "Ingresa tu nombre completo";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "Ingresa un correo válido";
    if (tel.length < 6)     return "Ingresa un teléfono de contacto";
    if (dir.length < 5)     return "Ingresa tu dirección de entrega";
    return null;
  }

  function validarPaso2() {
    if (metodoActual === "YAPE") return null;
    if (metodoActual === "EFECTIVO") return null;

    if (tarjetaGuardadaElegida) return null;

    const num    = digitos($("tarNumero").value);
    const titular = $("tarTitular").value.trim();
    const [mes, anio] = $("tarExp").value.split("/").map(digitos);
    const cvv = digitos($("tarCvv").value);

    if (!validarLuhn(num))            return "El número de tarjeta es inválido";
    if (titular.length < 4)           return "Ingresa el titular de la tarjeta";
    if (!mes || !anio || +mes < 1 || +mes > 12 || anio.length !== 2)
      return "Fecha de expiración inválida (MM/AA)";
    if (2000 + +anio < new Date().getFullYear() ||
       (2000 + +anio === new Date().getFullYear() && +mes < new Date().getMonth() + 1))
      return "La tarjeta está vencida";
    if (cvv.length < 3)               return "CVV inválido";
    return null;
  }

  function mostrarError(mensaje) {
    const caja = $("checkoutError");
    caja.textContent = "⚠ " + mensaje;
    caja.hidden = false;
    caja.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  let qrYapeTexto = "";
  function actualizarQrYape() {
    const contenedor = $("yapeQr");
    if (!contenedor) return;
    const total = pedidoActual ? pedidoActual.total : Carrito.total();
    const referencia = pedidoActual?.referencia || "EU-000000";
    $("yapeMonto").textContent = formatearSoles(total);
    $("yapePedidoRef").textContent = referencia;

    const texto = [
      "PAGO YAPE - ELEGANCIA URBANA",
      "Monto: " + formatearSoles(total),
      "Pedido: " + referencia,
      "Yape destino: 900 123 456",
    ].join("\n");

    if (texto === qrYapeTexto) return;
    qrYapeTexto = texto;
    contenedor.innerHTML = "";
    if (typeof QRCode === "undefined") {
      contenedor.textContent = "QR no disponible";
      return;
    }
    new QRCode(contenedor, {
      text: texto,
      width: 200,
      height: 200,
      colorDark: "#161311",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H,
    });
  }

  function irAPaso(n) {
    document.querySelectorAll(".checkout-pagina").forEach(p =>
      p.classList.toggle("activa", p.dataset.pagina === String(n)));
    document.querySelectorAll(".paso").forEach(p => {
      const numero = +p.dataset.paso;
      p.classList.toggle("activo", numero === n);
      p.classList.toggle("completado", numero < n);
    });
    if (n === 2) actualizarQrYape();
    $("modalCheckout").scrollTo({ top: 0, behavior: "smooth" });
  }

  async function confirmarPago() {
    $("checkoutError").hidden = true;

    const error = validarPaso2();
    if (error) return mostrarError(error);

    const tarjetaForm = {
      numero: digitos($("tarNumero").value),
      titular: $("tarTitular").value.trim().toUpperCase(),
      mesExpira: +digitos($("tarExp").value.split("/")[0] || 0),
      anioExpira: 2000 + (+digitos($("tarExp").value.split("/")[1] || 0)),
      cvv: digitos($("tarCvv").value),
      guardar: $("tarGuardar").checked,
    };

    const solicitud = {
      email: $("chkEmail").value.trim(),
      nombre: $("chkNombre").value.trim(),
      telefono: digitos($("chkTelefono").value),
      direccion: $("chkDireccion").value.trim(),
      distrito: $("chkDistrito").value.trim() || "—",
      metodoPago: metodoActual,
      items: Carrito.obtenerItems().map(i => ({
        productoId: i.productoId, talla: i.talla, cantidad: i.cantidad,
      })),
      tarjeta: metodoActual === "TARJETA" && !tarjetaGuardadaElegida ? tarjetaForm : null,
      datosPago: metodoActual === "YAPE"
        ? { metodo: "QR" }
        : metodoActual === "TARJETA"

          ? (tarjetaGuardadaElegida
              ? { tarjetaGuardadaId: tarjetaGuardadaElegida }
              : { numero: tarjetaForm.numero, cvv: tarjetaForm.cvv,
                  mes: tarjetaForm.mesExpira, anio: tarjetaForm.anioExpira })
          : {},

      subtotal: Carrito.subtotal(),
      envio: Carrito.costoEnvio(),
      total: Carrito.total(),
    };

    const btn = $("btnConfirmarPago");
    btn.disabled = true;
    btn.textContent = "Procesando pago... 🔒";
    try {
      const respuesta = await Api.crearPedido(solicitud);
      Carrito.vaciar();

      if (Api.enModoDemo && typeof Usuario !== "undefined") {
        Usuario.guardarPedidoDemo(respuesta);
      }

      if (typeof App !== "undefined") App.refrescarCarrito();
      mostrarConfirmacion(respuesta);
      irAPaso(3);
    } catch (e) {
      mostrarError(e.message || "El pago no pudo procesarse");
    } finally {
      btn.disabled = false;
      btn.textContent = "Pagar ahora";
    }
  }

  function mostrarConfirmacion(r) {
    const aprobado = r.estadoPago === "APROBADO";
    $("confirmacionContenido").innerHTML = `
      <div class="confirmacion-icono ${aprobado ? "" : "rechazado"}">${aprobado ? "✓" : "⏳"}</div>
      <h4>${aprobado ? "¡Gracias por tu compra!" : "Pedido registrado"}</h4>
      <p>${r.mensaje || ""}</p>
      <div class="codigo-pedido">${r.codigo}</div>
      <div class="detalles-confirmacion">
        <div><span>Método</span><span>${r.metodoPago}</span></div>
        <div><span>Estado del pago</span><span><strong>${r.estadoPago}</strong></span></div>
        <div><span>Envío</span><span>${r.costoEnvio === 0 ? "Gratis" : formatearSoles(r.costoEnvio)}</span></div>
        <div><span>Total</span><span><strong>${formatearSoles(r.total)}</strong></span></div>
      </div>
      <button class="btn btn-solido" id="btnCerrarConfirmacion">Seguir comprando</button>`;
    $("btnCerrarConfirmacion").addEventListener("click", cerrarCheckout);
  }

  function abrirCheckout() {
    if (Carrito.obtenerItems().length === 0) {
      if (typeof App !== "undefined") App.toast("Tu carrito está vacío", "error");
      return;
    }
    pedidoActual = {
      subtotal: Carrito.subtotal(),
      envio: Carrito.costoEnvio(),
      total: Carrito.total(),
      referencia: "EU-" + String(Date.now()).slice(-6),
    };

    if (typeof Usuario !== "undefined" && Usuario.logueado) {
      const s = Usuario.sesion;
      $("chkNombre").value = s.nombre || "";
      $("chkEmail").value = s.email || "";
      $("chkTelefono").value = s.telefono || "";
      $("chkDistrito").value = s.distrito || "";
      $("chkDireccion").value = s.direccion || "";
    }

    irAPaso(1);
    $("resumenPago").innerHTML = `
      <div><span>Productos</span><span>${formatearSoles(pedidoActual.subtotal)}</span></div>
      <div><span>Envío</span><span>${pedidoActual.envio === 0 ? "Gratis" : formatearSoles(pedidoActual.envio)}</span></div>
      <div class="rp-total"><span>Total a pagar</span><span>${formatearSoles(pedidoActual.total)}</span></div>`;
    actualizarQrYape();
    $("modalCheckoutVelo").classList.add("activo");
    $("modalCheckout").classList.add("abierto");
    document.body.style.overflow = "hidden";
  }

  function cerrarCheckout() {
    $("modalCheckoutVelo").classList.remove("activo");
    $("modalCheckout").classList.remove("abierto");
    document.body.style.overflow = "";
  }

  return {
    abrirCheckout, cerrarCheckout, cargarTarjetasGuardadas, actualizarTarjetaVisual,
    formatearNumeroTarjeta, formatearExpiracion, validarPaso1, confirmarPago, irAPaso,

    set Metodo(m) {
      metodoActual = m;
      tarjetaGuardadaElegida = null;
      document.querySelectorAll(".caja-pago").forEach(c =>
        c.classList.toggle("activa", c.dataset.caja === m));
      $("cajaTarjetaNueva").style.display = "";
      if (m === "YAPE") actualizarQrYape();
    },
    limpiarError() { $("checkoutError").hidden = true; },
  };
})();
