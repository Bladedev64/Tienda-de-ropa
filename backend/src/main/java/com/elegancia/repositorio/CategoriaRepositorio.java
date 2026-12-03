package com.elegancia.repositorio;

import com.elegancia.modelo.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoriaRepositorio extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByOrderByOrdenAsc();
}
