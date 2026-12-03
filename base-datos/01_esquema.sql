CREATE TABLE categorias (
    id           BIGSERIAL PRIMARY KEY,
    nombre       VARCHAR(60)  NOT NULL UNIQUE,
    slug         VARCHAR(60)  NOT NULL UNIQUE,
    descripcion  VARCHAR(255),
    orden        INT          NOT NULL DEFAULT 0
);

CREATE TABLE productos (
    id               BIGSERIAL PRIMARY KEY,
    nombre           VARCHAR(120) NOT NULL,
    descripcion      VARCHAR(500),
    precio           NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    precio_anterior  NUMERIC(10,2)          CHECK (precio_anterior IS NULL OR precio_anterior >= precio),

    categoria_id     BIGINT      NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
    imagen_url       VARCHAR(500),
    tallas           VARCHAR(60)  NOT NULL DEFAULT 'S,M,L,XL',

    stock            INT          NOT NULL DEFAULT 0 CHECK (stock >= 0),
    destacado        BOOLEAN      NOT NULL DEFAULT FALSE,
    es_nuevo         BOOLEAN      NOT NULL DEFAULT FALSE,
    activo           BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_activo    ON productos(activo);
CREATE INDEX idx_productos_nombre    ON productos(LOWER(nombre));

CREATE TABLE clientes (
    id          BIGSERIAL PRIMARY KEY,
    email       VARCHAR(140) NOT NULL UNIQUE,
    nombre      VARCHAR(120) NOT NULL,
    telefono    VARCHAR(20),
    direccion   VARCHAR(200),
    distrito    VARCHAR(80),
    creado_en   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE tarjetas_guardadas (
    id             BIGSERIAL PRIMARY KEY,
    email_cliente  VARCHAR(140) NOT NULL,
    marca          VARCHAR(20)  NOT NULL,
    ultimos4       CHAR(4)      NOT NULL,
    titular        VARCHAR(120) NOT NULL,
    token          CHAR(64)     NOT NULL UNIQUE,
    mes_expira     INT          NOT NULL CHECK (mes_expira BETWEEN 1 AND 12),
    anio_expira    INT          NOT NULL CHECK (anio_expira >= 2024),
    creado_en      TIMESTAMP    NOT NULL DEFAULT NOW(),
    UNIQUE (email_cliente, token)
);

CREATE INDEX idx_tarjetas_email ON tarjetas_guardadas(email_cliente);

CREATE TABLE pedidos (
    id            BIGSERIAL PRIMARY KEY,
    codigo        VARCHAR(20) NOT NULL UNIQUE,
    email         VARCHAR(140) NOT NULL,
    nombre        VARCHAR(120) NOT NULL,
    telefono      VARCHAR(20)  NOT NULL,
    direccion     VARCHAR(200) NOT NULL,
    distrito      VARCHAR(80)  NOT NULL,
    subtotal      NUMERIC(10,2) NOT NULL,
    costo_envio   NUMERIC(10,2) NOT NULL DEFAULT 0,
    total         NUMERIC(10,2) NOT NULL,
    metodo_pago   VARCHAR(20)  NOT NULL CHECK (metodo_pago IN ('YAPE','TARJETA','EFECTIVO')),
    estado        VARCHAR(20)  NOT NULL DEFAULT 'CONFIRMADO'
                        CHECK (estado IN ('CONFIRMADO','PREPARANDO','ENVIADO','ENTREGADO','CANCELADO')),
    creado_en     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pedidos_email ON pedidos(email);

CREATE TABLE pedido_items (
    id              BIGSERIAL PRIMARY KEY,
    pedido_id       BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id     BIGINT REFERENCES productos(id) ON DELETE SET NULL,
    nombre_producto VARCHAR(120) NOT NULL,
    imagen_url      VARCHAR(500),
    talla           VARCHAR(10)  NOT NULL,
    cantidad        INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL
);

CREATE INDEX idx_items_pedido ON pedido_items(pedido_id);

CREATE TABLE pagos (
    id          BIGSERIAL PRIMARY KEY,
    pedido_id   BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    metodo      VARCHAR(20) NOT NULL,
    estado      VARCHAR(20) NOT NULL CHECK (estado IN ('APROBADO','RECHAZADO','PENDIENTE')),
    referencia  VARCHAR(40) NOT NULL,
    detalle     VARCHAR(500),
    creado_en   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pagos_pedido ON pagos(pedido_id);

CREATE TABLE usuarios (
    id            BIGSERIAL PRIMARY KEY,
    nombre        VARCHAR(120) NOT NULL,
    email         VARCHAR(140) NOT NULL UNIQUE,
    telefono      VARCHAR(20),
    direccion     VARCHAR(200),
    distrito      VARCHAR(80),
    password_hash VARCHAR(100) NOT NULL,
    creado_en     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE codigos_recuperacion (
    id         BIGSERIAL PRIMARY KEY,
    email      VARCHAR(140) NOT NULL,
    codigo     VARCHAR(6) NOT NULL,
    expiracion TIMESTAMP NOT NULL,
    usado      BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_codigos_email ON codigos_recuperacion(email);
