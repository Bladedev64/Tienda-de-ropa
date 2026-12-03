package com.elegancia.servicio;

import com.elegancia.servicio.TokenizacionServicio;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.SplittableRandom;

@Service
public class PasarelaPagoServicio {

    private final TokenizacionServicio tokenizacion;
    private final SplittableRandom aleatorio = new SplittableRandom();

    public record ResultadoPago(String estado, String referencia, String detalle) {}

    public PasarelaPagoServicio(TokenizacionServicio tokenizacion) {
        this.tokenizacion = tokenizacion;
    }

    public ResultadoPago procesar(String metodo, Map<String, Object> datosPago) {
        return switch (metodo) {
            case "YAPE"     -> cobrarYape(datosPago);
            case "TARJETA"  -> cobrarTarjeta(datosPago);
            case "EFECTIVO" -> agendarEfectivo();
            default -> new ResultadoPago("RECHAZADO", "",
                    "Método de pago no soportado: " + metodo);
        };
    }

    private ResultadoPago cobrarYape(Map<String, Object> datos) {
        String referencia = "YAPE-" + (100000 + aleatorio.nextInt(900000));
        return new ResultadoPago("APROBADO", referencia,
                "{\"app\":\"Yape\",\"metodo\":\"QR\"}");
    }

    private ResultadoPago cobrarTarjeta(Map<String, Object> datos) {
        String numero = limpiar(String.valueOf(datos.getOrDefault("numero", "")));
        String cvv    = String.valueOf(datos.getOrDefault("cvv", ""));

        if (!tokenizacion.validarLuhn(numero)) {
            return new ResultadoPago("RECHAZADO", "", "Número de tarjeta inválido");
        }

        if (!tokenizacion.cvvValido(cvv)) {
            return new ResultadoPago("RECHAZADO", "", "CVV inválido");
        }

        int mes  = Integer.parseInt(String.valueOf(datos.getOrDefault("mes", "0")));
        int anio = Integer.parseInt(String.valueOf(datos.getOrDefault("anio", "0")));
        if (!tokenizacion.noExpirada(mes, anio)) {
            return new ResultadoPago("RECHAZADO", "", "Tarjeta vencida");
        }

        if (numero.endsWith("0000")) {
            return new ResultadoPago("RECHAZADO", "",
                    "{\"motivo\":\"Fondos insuficientes (simulación)\"}");
        }

        String marca    = tokenizacion.detectarMarca(numero);
        String ref      = "TX-" + (100000 + aleatorio.nextInt(900000));
        String detalle  = "{\"marca\":\"" + marca + "\",\"ultimos4\":\""
                          + tokenizacion.ultimos4(numero) + "\"}";
        return new ResultadoPago("APROBADO", ref, detalle);
    }

    public ResultadoPago cobrarTarjetaGuardada(com.elegancia.modelo.TarjetaGuardada t) {
        String ref = "TX-" + (100000 + aleatorio.nextInt(900000));
        String detalle = "{\"marca\":\"" + t.getMarca() + "\",\"ultimos4\":\""
                + t.getUltimos4() + "\",\"guardada\":true}";
        return new ResultadoPago("APROBADO", ref, detalle);
    }

    private ResultadoPago agendarEfectivo() {
        String ref = "EF-" + (100000 + aleatorio.nextInt(900000));
        return new ResultadoPago("PENDIENTE", ref,
                "{\"nota\":\"Pagar en efectivo al recibir el pedido\"}");
    }

    private String limpiar(String s) {
        return s == null ? "" : s.replaceAll("[\\s-]", "");
    }

    public String generarCodigoPedido() {
        return "EU-" + java.time.Year.now().getValue() + "-"
             + String.format("%06d", aleatorio.nextInt(1000000));
    }
}
