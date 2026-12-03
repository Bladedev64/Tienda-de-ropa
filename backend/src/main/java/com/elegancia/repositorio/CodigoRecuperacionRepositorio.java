package com.elegancia.repositorio;

import com.elegancia.modelo.CodigoRecuperacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CodigoRecuperacionRepositorio extends JpaRepository<CodigoRecuperacion, Long> {

    Optional<CodigoRecuperacion> findFirstByEmailAndUsadoFalseOrderByCreadoEnDesc(String email);

    long countByEmailAndUsadoFalse(String email);

    @Modifying
    @Query("UPDATE CodigoRecuperacion c SET c.usado = true WHERE c.email = :email AND c.usado = false")
    void invalidarActivos(@Param("email") String email);
}
