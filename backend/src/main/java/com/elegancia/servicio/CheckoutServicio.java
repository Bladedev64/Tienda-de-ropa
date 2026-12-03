package com.elegancia.servicio;

import com.elegancia.dto.Dtos;
import com.elegancia.modelo.*;
import com.elegancia.repositorio.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

@Service
public class CheckoutServicio {

    private static final BigDecimal UMBRAL_ENVIO_GRATIS = new BigDecimal("99.00");
    private static final BigDecimal COSTO_ENVIO = new BigDecimal("9.90");

    private final ProductoRepositorio productoRepo;
    private final TarjetaRepositorio tarjetaRepo;
    private final PedidoRepositorio pedidoRepo;
    private final PagoRepositorio pagoRepo;
    private final PasarelaPagoServicio pasarela;
    private final TokenizacionServicio tokenizacion;

    public CheckoutServicio(ProductoRepositorio productoRepo,
                            TarjetaRepositorio tarjetaRepo,
                            PedidoRepositorio pedidoRepo,
                            PagoRepositorio pagoRepo,
                            PasarelaPagoServicio pasarela,
                            TokenizacionServicio tokenizacion) {
        this.productoRepo = productoRepo;
        this.tarjetaRepo = tarjetaRepo;
        this.pedidoRepo = pedidoRepo;
        this.pagoRepo = pagoRepo;
        this.pasarela = pasarela;
        this.tokenizacion = tokenizacion;
    }

    @Transactional
    public Pedido procesarPedido(Dtos.SolicitudPedido s) {

        Pedido pedido = new Pedido();
        pedido.setCodigo(pasarela.generarCodigoPedido());
        pedido.setEmail(s.email());
        pedido.setNombre(s.nombre());
        pedido.setTelefono(s.telefono());
        pedido.setDireccion(s.direccion());
        pedido.setDistrito(s.distrito());
        pedido.setMetodoPago(s.metodoPago());

        BigDecimal subtotal = BigDecimal.ZERO;

        for (Dtos.SolicitudPedido.ItemSolicitado item : s.items()) {

            Producto producto = productoRepo.findById(item.productoId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Producto no existe: id " + item.productoId()));

            int cantidad = item.cantidad() == null ? 1 : Math.max(1, item.cantidad());

            if (producto.getStock() < cantidad) {
                throw new IllegalArgumentException("Stock insuficiente de: " + producto.getNombre());
            }

            PedidoItem linea = new PedidoItem();
            linea.setProducto(producto);
            linea.setNombreProducto(producto.getNombre());
            linea.setImagenUrl(producto.getImagenUrl());
            linea.setTalla(item.talla() == null ? "Única" : item.talla());
            linea.setCantidad(cantidad);
            linea.setPrecioUnitario(producto.getPrecio());
            pedido.agregarItem(linea);

            subtotal = subtotal.add(producto.getPrecio()
                    .multiply(BigDecimal.valueOf(cantidad)));
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal envio = subtotal.compareTo(UMBRAL_ENVIO_GRATIS) >= 0
                ? BigDecimal.ZERO : COSTO_ENVIO;
        BigDecimal total = subtotal.add(envio);

        pedido.setSubtotal(subtotal);
        pedido.setCostoEnvio(envio);
        pedido.setTotal(total);

        Map<String, Object> datosPago = s.datosPago() == null
                ? Map.of() : s.datosPago();

        PasarelaPagoServicio.ResultadoPago resultado;
        if ("TARJETA".equals(s.metodoPago()) && datosPago.get("tarjetaGuardadaId") != null) {

            Long idTarjeta = Long.valueOf(String.valueOf(datosPago.get("tarjetaGuardadaId")));
            TarjetaGuardada tarjeta = tarjetaRepo.findById(idTarjeta)
                    .filter(t -> t.getEmailCliente().equalsIgnoreCase(s.email()))
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Tarjeta guardada no válida para este cliente"));
            resultado = pasarela.cobrarTarjetaGuardada(tarjeta);
        } else {
            resultado = pasarela.procesar(s.metodoPago(), datosPago);
        }

        if ("RECHAZADO".equals(resultado.estado())) {

            throw new PagoRechazadoExcepcion(resultado.detalle());
        }

        if (s.tarjeta() != null && Boolean.TRUE.equals(s.tarjeta().guardar())
                && "TARJETA".equals(s.metodoPago()) && s.tarjeta().numero() != null) {
            String numeroLimpio = s.tarjeta().numero().replaceAll("[\\s-]", "");
            String token = tokenizacion.tokenizar(numeroLimpio);

            if (tarjetaRepo.findByEmailClienteAndToken(s.email(), token).isEmpty()) {
                TarjetaGuardada t = new TarjetaGuardada();
                t.setEmailCliente(s.email());
                t.setMarca(tokenizacion.detectarMarca(numeroLimpio));
                t.setUltimos4(tokenizacion.ultimos4(numeroLimpio));
                t.setTitular(s.tarjeta().titular() == null ? "" : s.tarjeta().titular());
                t.setToken(token);
                t.setMesExpira(s.tarjeta().mesExpira());
                t.setAnioExpira(s.tarjeta().anioExpira());
                tarjetaRepo.save(t);
            }
        }

        Pedido guardado = pedidoRepo.save(pedido);

        Pago pago = new Pago();
        pago.setPedido(guardado);
        pago.setMetodo(s.metodoPago());
        pago.setEstado(resultado.estado());
        pago.setReferencia(resultado.referencia());
        pago.setDetalle(resultado.detalle());
        pagoRepo.save(pago);

        for (PedidoItem item : guardado.getItems()) {
            if (item.getProducto() != null) {
                Producto p = item.getProducto();
                p.setStock(p.getStock() - item.getCantidad());
                productoRepo.save(p);
            }
        }

        return guardado;
    }

    public static class PagoRechazadoExcepcion extends RuntimeException {
        public PagoRechazadoExcepcion(String mensaje) { super(mensaje); }
    }
}
