package com.elegancia.repositorio;

import com.elegancia.modelo.TarjetaGuardada;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TarjetaRepositorio extends JpaRepository<TarjetaGuardada, Long> {

    List<TarjetaGuardada> findByEmailClienteOrderByCreadoEnDesc(String email);

    Optional<TarjetaGuardada> findByEmailClienteAndToken(String emailCliente, String token);
}
