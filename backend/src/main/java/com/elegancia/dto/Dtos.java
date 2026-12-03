package com.elegancia.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class Dtos {

    public record SolicitudPedido(
            String email,
            String nombre,
            String telefono,
            String direccion,
            String distrito,
            String metodoPago,
            List<ItemSolicitado> items,
            TarjetaSolicitada tarjeta,
            Map<String, Object> datosPago
    ) {

        public record ItemSolicitado(Long productoId, String talla, Integer cantidad) {}

        public record TarjetaSolicitada(
                String numero, String titular,
                Integer mesExpira, Integer anioExpira, String cvv,
                Boolean guardar
        ) {}
    }

    public record RespuestaPedido(
            String codigo,
            BigDecimal total,
            BigDecimal costoEnvio,
            String metodoPago,
            String estadoPago,
            String referencia,
            String mensaje
    ) {}

    public record TarjetaPublica(
            Long id,
            String marca,
            String enmascarada,
            String titular,
            Integer mesExpira,
            Integer anioExpira
    ) {}

    public record RegistroSolicitud(String nombre, String email, String telefono, String password) {}

    public record LoginSolicitud(String email, String password) {}

    public record PerfilRespuesta(
            Long id, String nombre, String email,
            String telefono, String direccion, String distrito
    ) {}

    public record PerfilActualizacion(
            String email, String nombre, String telefono,
            String direccion, String distrito
    ) {}

    public record RecuperacionSolicitud(String email, String codigo) {}

    public record NuevaContrasenaSolicitud(String email, String codigo, String nuevaPassword) {}

    public record PedidoResumen(
            String codigo, String fecha, String estado,
            String metodoPago, String estadoPago,
            java.math.BigDecimal total,
            List<String> nombresItems
    ) {}
}
