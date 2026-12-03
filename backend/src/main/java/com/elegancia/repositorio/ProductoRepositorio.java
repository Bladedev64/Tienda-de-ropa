package com.elegancia.repositorio;

import com.elegancia.modelo.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductoRepositorio extends JpaRepository<Producto, Long> {

    @Query("""
        SELECT p FROM Producto p
        JOIN p.categoria c
        WHERE p.activo = true
          AND (:q IS NULL OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :q, '%'))
                         OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:categoriaSlug IS NULL OR c.slug = :categoriaSlug)
          AND (:soloDestacados = FALSE OR p.destacado = true)
        ORDER BY p.destacado DESC, p.id ASC
        """)
    List<Producto> buscar(@Param("q") String q,
                          @Param("categoriaSlug") String categoriaSlug,
                          @Param("soloDestacados") boolean soloDestacados);

    List<Producto> findByActivoTrueAndCategoriaSlugOrderByDestacadoDescIdAsc(String slug);
}
