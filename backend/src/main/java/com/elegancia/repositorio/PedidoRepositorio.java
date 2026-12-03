package com.elegancia.repositorio;

import com.elegancia.modelo.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {

    Optional<Pedido> findByCodigo(String codigo);

    List<Pedido> findByEmailOrderByCreadoEnDesc(String email);
}
