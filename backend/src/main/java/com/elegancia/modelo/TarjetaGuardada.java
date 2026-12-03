package com.elegancia.modelo;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tarjetas_guardadas")
public class TarjetaGuardada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "email_cliente", nullable = false, length = 140)
    private String emailCliente;

    @Column(nullable = false, length = 20)
    private String marca;

    @Column(name = "ultimos4", nullable = false, length = 4)
    private String ultimos4;

    @Column(nullable = false, length = 120)
    private String titular;

    @Column(nullable = false, unique = true, length = 64)
    private String token;

    @Column(name = "mes_expira", nullable = false)
    private Integer mesExpira;

    @Column(name = "anio_expira", nullable = false)
    private Integer anioExpira;

    @Column(name = "creado_en", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmailCliente() { return emailCliente; }
    public void setEmailCliente(String emailCliente) { this.emailCliente = emailCliente; }

    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }

    public String getUltimos4() { return ultimos4; }
    public void setUltimos4(String ultimos4) { this.ultimos4 = ultimos4; }

    public String getTitular() { return titular; }
    public void setTitular(String titular) { this.titular = titular; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public Integer getMesExpira() { return mesExpira; }
    public void setMesExpira(Integer mesExpira) { this.mesExpira = mesExpira; }

    public Integer getAnioExpira() { return anioExpira; }
    public void setAnioExpira(Integer anioExpira) { this.anioExpira = anioExpira; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
