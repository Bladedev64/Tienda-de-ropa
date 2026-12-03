package com.elegancia;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EleganciaApplication {

    public static void main(String[] args) {
        SpringApplication.run(EleganciaApplication.class, args);
        System.out.println("""
            ------------------------------------------------------------
             ✅ Elegancia Urbana API corriendo en http://localhost:8080
             Endpoints:
               GET  /api/categorias          → menú de categorías
               GET  /api/productos?q=&cat=   → catálogo + búsqueda
               GET  /api/tarjetas?email=     → tarjetas guardadas
               POST /api/pedidos             → checkout (Yape/Tarjeta/Efectivo)
            ------------------------------------------------------------""");
    }
}
