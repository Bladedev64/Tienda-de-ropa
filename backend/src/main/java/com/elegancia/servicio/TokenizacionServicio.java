package com.elegancia.servicio;

import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class TokenizacionServicio {

    public String detectarMarca(String numero) {
        if (numero == null || numero.isBlank()) return "DESCONOCIDA";
        char p = numero.charAt(0);
        if (p == '4')                                   return "VISA";
        if (numero.startsWith("51") || numero.startsWith("52")
         || numero.startsWith("53") || numero.startsWith("54")
         || numero.startsWith("55"))                    return "MASTERCARD";
        if (numero.startsWith("34") || numero.startsWith("37")) return "AMEX";
        return "DESCONOCIDA";
    }

    public boolean validarLuhn(String numero) {
        if (numero == null || !numero.matches("\\d{13,19}")) return false;
        int suma = 0;
        boolean duplicar = false;

        for (int i = numero.length() - 1; i >= 0; i--) {
            int d = numero.charAt(i) - '0';
            if (duplicar) {
                d *= 2;
                if (d > 9) d -= 9;
            }
            suma += d;
            duplicar = !duplicar;
        }
        return suma % 10 == 0;
    }

    public boolean cvvValido(String cvv) {
        return cvv != null && cvv.matches("\\d{3,4}");
    }

    public boolean noExpirada(int mes, int anio) {
        int anioActual = java.time.Year.now().getValue();
        int mesActual  = java.time.LocalDate.now().getMonthValue();
        if (anio < anioActual) return false;
        if (anio == anioActual && mes < mesActual) return false;
        return mes >= 1 && mes <= 12;
    }

    public String tokenizar(String numero) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] hash = sha.digest(numero.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) hex.append(String.format("%02x", b));
            return hex.toString();
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo tokenizar la tarjeta", e);
        }
    }

    public String ultimos4(String numero) {
        return numero.substring(numero.length() - 4);
    }
}
