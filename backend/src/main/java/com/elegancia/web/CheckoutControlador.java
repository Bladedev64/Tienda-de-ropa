package com.elegancia.web;

import com.elegancia.dto.Dtos;
import com.elegancia.modelo.Pedido;
import com.elegancia.modelo.Pago;
import com.elegancia.modelo.TarjetaGuardada;
import com.elegancia.repositorio.PagoRepositorio;
import com.elegancia.repositorio.PedidoRepositorio;
import com.elegancia.repositorio.TarjetaRepositorio;
import com.elegancia.servicio.CheckoutServicio;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CheckoutControlador {

    private final CheckoutServicio checkoutServicio;
    private final TarjetaRepositorio tarjetaRepo;
    private final PedidoRepositorio pedidoRepo;
    private final PagoRepositorio pagoRepo;

    public CheckoutControlador(CheckoutServicio checkoutServicio,
                               TarjetaRepositorio tarjetaRepo,
                               PedidoRepositorio pedidoRepo,
                               PagoRepositorio pagoRepo) {
        this.checkoutServicio = checkoutServicio;
        this.tarjetaRepo = tarjetaRepo;
        this.pedidoRepo = pedidoRepo;
        this.pagoRepo = pagoRepo;
    }

    @GetMapping("/pedidos")
    public List<Dtos.PedidoResumen> pedidos(@RequestParam String email) {
        return pedidoRepo.findByEmailOrderByCreadoEnDesc(email).stream()
                .map(p -> {
                    Pago pago = pagoRepo.findByPedidoId(p.getId()).orElse(null);
                    return new Dtos.PedidoResumen(
                            p.getCodigo(),
                            p.getCreadoEn().toLocalDate().toString(),
                            p.getEstado(),
                            p.getMetodoPago(),
                            pago == null ? "—" : pago.getEstado() + " · " + pago.getReferencia(),
                            p.getTotal(),
                            p.getItems().stream()
                                    .map(i -> i.getCantidad() + "× " + i.getNombreProducto()
                                            + " (" + i.getTalla() + ")")
                                    .toList());
                })
                .toList();
    }

    @GetMapping("/tarjetas")
    public List<Dtos.TarjetaPublica> tarjetas(@RequestParam String email) {
        List<TarjetaGuardada> tarjetas = tarjetaRepo.findByEmailClienteOrderByCreadoEnDesc(email);
        return tarjetas.stream()
                .map(t -> new Dtos.TarjetaPublica(
                        t.getId(), t.getMarca(),
                        "•••• " + t.getUltimos4(),
                        t.getTitular(), t.getMesExpira(), t.getAnioExpira()))
                .toList();
    }

    @DeleteMapping("/tarjetas/{id}")
    public ResponseEntity<?> eliminarTarjeta(@PathVariable Long id, @RequestParam String email) {
        return tarjetaRepo.findById(id)
                .map(t -> {
                    if (!t.getEmailCliente().equalsIgnoreCase(email)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("error", "Esta tarjeta no pertenece a tu cuenta"));
                    }
                    tarjetaRepo.delete(t);
                    return ResponseEntity.ok(Map.of("mensaje", "Tarjeta eliminada"));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Tarjeta no encontrada")));
    }

    @PostMapping("/pedidos")
    public ResponseEntity<?> crearPedido(@RequestBody Dtos.SolicitudPedido solicitud) {
        try {

            if (solicitud.email() == null || !solicitud.email().contains("@")) {
                return respuestaError("Ingresa un correo válido");
            }
            if (solicitud.nombre() == null || solicitud.nombre().isBlank()
                    || solicitud.direccion() == null || solicitud.direccion().isBlank()) {
                return respuestaError("Completa tu nombre y dirección de entrega");
            }
            if (solicitud.items() == null || solicitud.items().isEmpty()) {
                return respuestaError("El carrito está vacío");
            }
            if (solicitud.metodoPago() == null) {
                return respuestaError("Selecciona un método de pago");
            }

            Pedido pedido = checkoutServicio.procesarPedido(solicitud);

            String estadoPago = "EFECTIVO".equals(solicitud.metodoPago())
                    ? "PENDIENTE" : "APROBADO";

            var respuesta = new Dtos.RespuestaPedido(
                    pedido.getCodigo(),
                    pedido.getTotal(),
                    pedido.getCostoEnvio(),
                    pedido.getMetodoPago(),
                    estadoPago,
                    null,
                    estadoPago.equals("PENDIENTE")
                            ? "Pedido confirmado. Pagarás en efectivo al recibir."
                            : "¡Pago aprobado! Tu pedido está en preparación."
            );
            return ResponseEntity.ok(respuesta);

        } catch (CheckoutServicio.PagoRechazadoExcepcion e) {

            return ResponseEntity.status(HttpStatus.PAYMENT_REQUIRED)
                    .body(Map.of("error", "Pago rechazado", "detalle", String.valueOf(e.getMessage())));
        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(Map.of("error", String.valueOf(e.getMessage())));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Error inesperado al procesar el pedido"));
        }
    }

    private ResponseEntity<Map<String, String>> respuestaError(String mensaje) {
        return ResponseEntity.badRequest().body(Map.of("error", mensaje));
    }
}
