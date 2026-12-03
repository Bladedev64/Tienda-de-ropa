const Usuario = (() => {

  const CLAVE_SESION = "elegancia_sesion";
  const CLAVE_CUENTAS = "elegancia_cuentas";
  const CLAVE_PEDIDOS = "elegancia_pedidos";
  let sesion = null;

  try { sesion = JSON.parse(localStorage.getItem(CLAVE_SESION)); } catch {}

  function guardarSesion(datos) {
    sesion = datos;
    localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
  }

  function limpiarSesion() {
    sesion = null;
    localStorage.removeItem(CLAVE_SESION);
  }

  function cuentasDemo() {
    try { return JSON.parse(localStorage.getItem(CLAVE_CUENTAS)) || []; } catch { return []; }
  }
  function guardarCuentasDemo(lista) {
    localStorage.setItem(CLAVE_CUENTAS, JSON.stringify(lista));
  }
  function buscarCuentaDemo(email) {
    return cuentasDemo().find(c => c.email.toLowerCase() === email.toLowerCase());
  }

  return {
    get sesion() { return sesion; },
    get logueado() { return !!sesion; },

    async registrar(datos) {
      if (!datos.nombre || datos.nombre.trim().length < 3)
        throw new Error("Ingresa tu nombre completo");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datos.email || ""))
        throw new Error("Ingresa un correo válido");
      if (!datos.password || datos.password.length < 6)
        throw new Error("La contraseña debe tener al menos 6 caracteres");
      if (datos.password !== datos.confirmar)
        throw new Error("Las contraseñas no coinciden");

      try {

        const perfil = await Api.post("/auth/registro", {
          nombre: datos.nombre, email: datos.email,
          telefono: datos.telefono || "", password: datos.password,
        });
        guardarSesion(perfil);
        return perfil;
      } catch (e) {
        if (e.http) throw e;

        if (buscarCuentaDemo(datos.email))
          throw new Error("Ya existe una cuenta con este correo");
        const hash = await crypto.subtle.digest("SHA-256",
          new TextEncoder().encode(datos.password));
        const hashHex = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
        const lista = cuentasDemo();
        lista.push({ email: datos.email, nombre: datos.nombre,
          telefono: datos.telefono || "", passwordHash: hashHex });
        guardarCuentasDemo(lista);
        const perfil = { nombre: datos.nombre, email: datos.email,
          telefono: datos.telefono || "", direccion: "", distrito: "" };
        guardarSesion(perfil);
        return perfil;
      }
    },

    async login(email, password) {
      try {
        const perfil = await Api.post("/auth/login", { email, password });
        guardarSesion(perfil);
        return perfil;
      } catch (e) {
        if (e.http) throw e;

        const cuenta = buscarCuentaDemo(email);
        if (!cuenta) throw new Error("Correo o contraseña incorrectos");
        const hash = await crypto.subtle.digest("SHA-256",
          new TextEncoder().encode(password));
        const hashHex = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
        if (hashHex !== cuenta.passwordHash)
          throw new Error("Correo o contraseña incorrectos");
        const perfil = { nombre: cuenta.nombre, email: cuenta.email,
          telefono: cuenta.telefono, direccion: cuenta.direccion || "", distrito: cuenta.distrito || "" };
        guardarSesion(perfil);
        return perfil;
      }
    },

    async recuperar(email) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || ""))
        throw new Error("Ingresa un correo válido");
      try {

        return await Api.post("/auth/recuperar", { email });
      } catch (e) {
        if (e.http) throw e;

        const cuenta = buscarCuentaDemo(email);
        if (!cuenta) return { mensaje: "Si el correo está registrado, recibes un código de 6 dígitos en este momento." };
        const codigo = String(Math.floor(100000 + Math.random() * 900000));
        sessionStorage.setItem("elegancia_codigo_demo", codigo);

        if (typeof App !== "undefined") App.toast("MODO DEMO · Tu código es: " + codigo, "ok");
        return { mensaje: "Si el correo está registrado, recibes un código de 6 dígitos en este momento." };
      }
    },

    async verificarCodigo(email, codigo) {
      if (!/^\d{6}$/.test(codigo || ""))
        throw new Error("El código debe tener 6 dígitos");
      try {
        return await Api.post("/auth/verificar-codigo", { email, codigo });
      } catch (e) {
        if (e.http) throw e;
        const demo = sessionStorage.getItem("elegancia_codigo_demo");
        if (demo && demo === codigo) return { mensaje: "Código correcto" };
        throw new Error("El código es incorrecto o expiró");
      }
    },

    async nuevaContrasena(email, codigo, nuevaPassword, confirmar) {
      if (!nuevaPassword || nuevaPassword.length < 6)
        throw new Error("La nueva contraseña debe tener al menos 6 caracteres");
      if (nuevaPassword !== confirmar)
        throw new Error("Las contraseñas no coinciden");
      try {
        return await Api.post("/auth/nueva-contrasena", { email, codigo, nuevaPassword });
      } catch (e) {
        if (e.http) throw e;
        const demo = sessionStorage.getItem("elegancia_codigo_demo");
        if (!demo || demo !== codigo) throw new Error("El código es incorrecto o expiró");

        const lista = cuentasDemo();
        const cuenta = lista.find(c => c.email.toLowerCase() === email.toLowerCase());
        if (cuenta) {
          const hash = await crypto.subtle.digest("SHA-256",
            new TextEncoder().encode(nuevaPassword));
          cuenta.passwordHash = [...new Uint8Array(hash)]
            .map(b => b.toString(16).padStart(2, "0")).join("");
          guardarCuentasDemo(lista);
        }
        sessionStorage.removeItem("elegancia_codigo_demo");
        return { mensaje: "Contraseña actualizada. Ya puedes iniciar sesión." };
      }
    },

    async obtenerPerfil() {
      try {
        const perfil = await Api.get("/auth/perfil?email=" + encodeURIComponent(sesion.email));
        guardarSesion(perfil);
        return perfil;
      } catch {
        return sesion;
      }
    },

    async actualizarPerfil(datos) {
      try {
        const perfil = await Api.put("/auth/perfil", { email: sesion.email, ...datos });
        guardarSesion(perfil);
        return perfil;
      } catch (e) {
        if (e.http) throw e;

        const lista = cuentasDemo();
        const cuenta = lista.find(c => c.email.toLowerCase() === sesion.email.toLowerCase());
        if (cuenta) Object.assign(cuenta, datos);
        guardarCuentasDemo(lista);
        guardarSesion({ ...sesion, ...datos });
        return { ...sesion };
      }
    },

    async misPedidos() {
      try {
        return await Api.get("/pedidos?email=" + encodeURIComponent(sesion.email));
      } catch {
        try { return JSON.parse(localStorage.getItem(CLAVE_PEDIDOS)) || []; } catch { return []; }
      }
    },

    guardarPedidoDemo(pedido) {
      try {
        const lista = JSON.parse(localStorage.getItem(CLAVE_PEDIDOS)) || [];
        lista.unshift({
          codigo: pedido.codigo, fecha: new Date().toISOString().slice(0, 10),
          estado: "CONFIRMADO", metodoPago: pedido.metodoPago,
          estadoPago: pedido.estadoPago, total: pedido.total,
          nombresItems: Carrito.obtenerItems().map(i =>
            i.cantidad + "× " + i.nombre + " (" + i.talla + ")"),
        });
        localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(lista));
      } catch {}
    },

    async misTarjetas() {
      return Api.getTarjetas(sesion.email);
    },

    async eliminarTarjeta(id) {
      try {
        return await Api.borrar("/tarjetas/" + id + "?email=" + encodeURIComponent(sesion.email));
      } catch (e) {
        if (e.http) throw e;

        const todas = JSON.parse(localStorage.getItem("elegancia_tarjetas") || "[]")
          .filter(t => !(t.id === id && t.email === sesion.email));
        localStorage.setItem("elegancia_tarjetas", JSON.stringify(todas));
        return { mensaje: "Tarjeta eliminada" };
      }
    },

    cerrarSesion() {
      limpiarSesion();
    },
  };
})();
