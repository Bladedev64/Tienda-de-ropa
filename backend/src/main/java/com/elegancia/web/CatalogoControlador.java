package com.elegancia.web;

import com.elegancia.modelo.Categoria;
import com.elegancia.modelo.Producto;
import com.elegancia.repositorio.CategoriaRepositorio;
import com.elegancia.repositorio.ProductoRepositorio;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogoControlador {

    private final CategoriaRepositorio categoriaRepo;
    private final ProductoRepositorio productoRepo;

    public CatalogoControlador(CategoriaRepositorio categoriaRepo,
                               ProductoRepositorio productoRepo) {
        this.categoriaRepo = categoriaRepo;
        this.productoRepo = productoRepo;
    }

    @GetMapping("/categorias")
    public List<Categoria> categorias() {
        return categoriaRepo.findAllByOrderByOrdenAsc();
    }

    @GetMapping("/productos")
    public List<Producto> productos(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false, defaultValue = "false") boolean destacados) {

        String texto = (q == null || q.isBlank()) ? null : q.trim();
        String slug  = (categoria == null || categoria.isBlank() || categoria.equals("todos"))
                ? null : categoria;

        return productoRepo.buscar(texto, slug, destacados);
    }

    @GetMapping("/productos/{id}")
    public Producto producto(@PathVariable Long id) {
        return productoRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + id));
    }
}
