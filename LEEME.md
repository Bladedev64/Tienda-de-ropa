# 🛍️ Elegancia Urbana — Tienda de Ropa Profesional

E-commerce completo con **backend Java (Spring Boot)**, **base de datos PostgreSQL** y **frontend HTML/CSS/JS** con pagos reales simulados: **Yape, Tarjeta y Efectivo**.

---

## 📁 Estructura del proyecto

```
ropaweb/
├── base-datos/                  ← BASE DE DATOS PostgreSQL (separada, como pediste)
│   ├── 01_esquema.sql           ← crea las 7 tablas (con comentarios de cada una)
│   └── 02_datos.sql             ← categorías + 12 productos de ejemplo
│
├── backend/                     ← BACKEND JAVA (Spring Boot 3, Java 17)
│   ├── pom.xml                  ← dependencias Maven (web, JPA, PostgreSQL, validación)
│   └── src/main/java/com/elegancia/
│       ├── EleganciaApplication.java    ← punto de entrada
│       ├── config/ConfiguracionWeb.java ← CORS para que el navegador use el API
│       ├── modelo/                      ← entidades JPA (tablas → clases Java)
│       ├── repositorio/                 ← consultas a PostgreSQL (Spring Data)
│       ├── servicio/
│       │   ├── TokenizacionServicio.java  ← 🔒 SHA-256 + Luhn (pago seguro)
│       │   ├── PasarelaPagoServicio.java  ← cobra: Yape / Tarjeta / Efectivo
│       │   └── CheckoutServicio.java      ← orquesta la compra (transaccional)
│       ├── dto/Dtos.java                ← contratos JSON frontend ↔ backend
│       └── web/
│           ├── CatalogoControlador.java ← /api/categorias, /api/productos
│           └── CheckoutControlador.java ← /api/tarjetas, /api/pedidos
│
└── frontend/                    ← FRONTEND (todo comentado, parte por parte)
    ├── index.html               ← estructura (hero, menú, carrito, checkout…)
    ├── css/estilos.css          ← diseño profesional (índice al inicio)
    └── js/
        ├── config.js            ← URL del API + utilidades (Luhn, soles)
        ├── datos-demo.js        ← respaldo si el backend está apagado
        ├── api.js               ← cliente REST (modo real / modo demo)
        ├── carrito.js           ← estado del carrito + localStorage
        ├── pagos.js             ← checkout 3 pasos + 3 métodos de pago
        └── app.js               ← render, búsqueda, menú hamburguesa, toasts
```

---

## 🚀 Cómo ejecutar (paso a paso)

### 1️⃣ Base de datos PostgreSQL

```bash
# Crear la base y cargar el esquema + datos
psql -U postgres -c "CREATE DATABASE elegancia"
psql -U postgres -d elegancia -f base-datos/01_esquema.sql
psql -U postgres -d elegancia -f base-datos/02_datos.sql
```

> Si tu contraseña de PostgreSQL no es `postgres`, cámbiala en
> `backend/src/main/resources/application.properties` (líneas `spring.datasource.*`).

### 2️⃣ Correo real (recuperación de contraseña)

En `backend/src/main/resources/application.properties` configura tu SMTP:

```properties
spring.mail.username=TU_CORREO@gmail.com
spring.mail.password=TU_CONTRASENA_DE_APLICACION
```

> Para Gmail: activa verificación en 2 pasos y crea una "contraseña de
> aplicación" en https://myaccount.google.com/apppasswords

### 3️⃣ Backend Java (necesita JDK 17 + Maven)

```bash
cd backend
mvn spring-boot:run
```

El API queda en **http://localhost:8080** ✅

### 3️⃣ Frontend

Abre `frontend/index.html` en el navegador (o sirve la carpeta:
`npx serve frontend`).

- Si el backend está corriendo → **modo real**: productos de PostgreSQL,
  búsqueda en el servidor, pagos guardados en la base de datos.
- Si no → **modo demo**: la tienda funciona igual con datos de respaldo.

---

## 💳 Métodos de pago implementados

| Método | Cómo funciona |
|---|---|
| **Yape** | Solo se muestra un **código QR real** con el monto exacto del pedido; **no se pide ningún dato**. Al escanearlo con Yape se ve el monto, el pedido y el destino; se aprueba con referencia `YAPE-XXXXXX` |
| **Tarjeta** | Formato automático, tarjeta visual animada, validación **Luhn** + vencimiento + CVV. Se aprueba con referencia `TX-XXXXXX` |
| **Efectivo** | Pago contra entrega: el pedido queda **PENDIENTE** hasta recibir |

### 🧪 Tarjetas de prueba

| Número | Resultado |
|---|---|
| `4111 1111 1111 1111` | ✅ Aprobada (VISA) |
| `5555 5555 5555 4444` | ✅ Aprobada (Mastercard) |
| `4111 1111 1111 0000` | ❌ Rechazada: fondos insuficientes (regla demo) |
| cualquier otro número | ❌ Rechazada: Luhn inválido |

CVV: 3 dígitos · Vence: `12/28`

---

## 🔒 Seguridad de tarjetas (lo importante)

1. **NUNCA se guarda el número completo** → solo los últimos 4 dígitos.
2. **El CVV jamás se almacena** (ni en el navegador ni en el servidor).
3. Se guarda un **token = hash SHA-256** del número: sirve para reconocer
   la tarjeta en compras futuras, pero es imposible recuperar el número.
4. Las tarjetas guardadas se muestran **enmascaradas**: `•••• 4242`.
5. Los totales **se recalculan en el servidor** leyendo los precios de
   PostgreSQL (el cliente no puede manipular precios).
6. Todo el checkout corre en **una transacción**: si algo falla, no queda
   nada a medias. El stock se descuenta solo si el pago fue aprobado.

> En producción, la clase `PasarelaPagoServicio` sería la única que cambia:
> se conecta a una pasarela real (Culqi, Niubiz, Izipay, Stripe) con HTTPS.

---

## 👤 Cuentas de usuario (nuevo)

- **Registro**: nombre + email + teléfono + contraseña (hash **BCrypt**, nunca texto plano)
- **Login**: validación con mensaje genérico (no revela si el email existe)
- **Perfil** (ícono 👤 del header), con 3 pestañas:
  - **Mis datos**: editar y guardar nombre/teléfono/dirección/distrito
  - **Mis pedidos**: historial con código, fecha, método de pago, estado y detalle
  - **Mis tarjetas**: tarjetas guardadas **enmascaradas** (`VISA •••• 1111`) con opción de eliminar
- **Recuperar contraseña (CORREO REAL)**:
  1. El usuario escribe su correo → el backend genera un código de 6 dígitos y **lo envía por SMTP** con una plantilla HTML bonita
  2. El usuario escribe el código → se valida (expira en 10 min)
  3. Crea la nueva contraseña → el código se consume (un solo uso)

### 🔒 Seguridad del flujo de recuperación
- El código **expira a los 10 minutos**
- Cada código sirve **una sola vez** (`usado = true`)
- Pedir uno nuevo **invalida los anteriores**
- Máximo **3 códigos activos** por cuenta (anti-spam)
- La respuesta siempre es genérica: **no se revela si el correo existe**

## ✨ Funcionalidades del frontend

- 🔎 **Barra de búsqueda** con sugerencias en vivo (miniatura + precio)
- ☰ **Menú hamburguesa** (3 líneas animadas → X) con categorías **Hombres, Mujeres, Niños, Niñas** y sub-enlaces (Ver todo / Novedades / Ofertas)
- 🗂️ **Tabs de categorías** + contador de resultados + estado vacío bonito
- 🛍️ **Tarjetas de producto premium**: zoom al hover, etiquetas −% / NUEVO,
  favoritos ❤️ persistentes, tallas obligatorias, botón deslizante
- 🛒 **Carrito persistente** (localStorage) con barra de progreso hacia el
  envío gratis y cálculo de envío (gratis desde S/99)
- 💸 **Checkout de 3 pasos** con indicador de progreso, validaciones,
  tarjetas guardadas de 1 clic y tarjeta visual animada
- 🔔 Toasts de notificación, anuncios rotativos, animaciones con `prefers-reduced-motion`.
