package com.elegancia.servicio;

import com.elegancia.modelo.CodigoRecuperacion;
import com.elegancia.modelo.Usuario;
import com.elegancia.repositorio.CodigoRecuperacionRepositorio;
import com.elegancia.repositorio.UsuarioRepositorio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class AuthServicio {

    private static final int VIGENCIA_CODIGO_MINUTOS = 10;
    private static final long MAX_CODIGOS_ACTIVOS = 3;

    private final UsuarioRepositorio usuarioRepo;
    private final CodigoRecuperacionRepositorio codigoRepo;
    private final CorreoServicio correoServicio;
    private final org.springframework.security.crypto.password.PasswordEncoder codificador;
    private final SecureRandom aleatorio = new SecureRandom();

    public AuthServicio(UsuarioRepositorio usuarioRepo,
                        CodigoRecuperacionRepositorio codigoRepo,
                        CorreoServicio correoServicio,
                        org.springframework.security.crypto.password.PasswordEncoder codificador) {
        this.usuarioRepo = usuarioRepo;
        this.codigoRepo = codigoRepo;
        this.correoServicio = correoServicio;
        this.codificador = codificador;
    }

    @Transactional
    public Usuario registrar(String nombre, String email, String telefono, String password) {
        if (usuarioRepo.findByEmailIgnoreCase(email).isPresent()) {
            throw new IllegalArgumentException("Ya existe una cuenta con este correo");
        }
        Usuario u = new Usuario();
        u.setNombre(nombre.trim());
        u.setEmail(email.trim().toLowerCase());
        u.setTelefono(telefono == null ? "" : telefono.trim());

        u.setPasswordHash(codificador.encode(password));
        return usuarioRepo.save(u);
    }

    public Usuario login(String email, String password) {
        Usuario u = usuarioRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Correo o contraseña incorrectos"));
        if (!codificador.matches(password, u.getPasswordHash())) {

            throw new IllegalArgumentException("Correo o contraseña incorrectos");
        }
        return u;
    }

    @Transactional
    public void solicitarRecuperacion(String email) {
        var usuarioOpt = usuarioRepo.findByEmailIgnoreCase(email);

        if (usuarioOpt.isPresent() && codigoRepo.countByEmailAndUsadoFalse(email) < MAX_CODIGOS_ACTIVOS) {
            Usuario usuario = usuarioOpt.get();

            codigoRepo.invalidarActivos(email);

            String codigo = String.format("%06d", aleatorio.nextInt(1_000_000));

            CodigoRecuperacion registro = new CodigoRecuperacion();
            registro.setEmail(email.trim().toLowerCase());
            registro.setCodigo(codigo);
            registro.setExpiracion(LocalDateTime.now().plusMinutes(VIGENCIA_CODIGO_MINUTOS));
            codigoRepo.save(registro);

            correoServicio.enviarCodigoRecuperacion(usuario.getEmail(), usuario.getNombre(), codigo);
        }

    }

    public void verificarCodigo(String email, String codigo) {
        CodigoRecuperacion activo = codigoRepo
                .findFirstByEmailAndUsadoFalseOrderByCreadoEnDesc(email)
                .orElseThrow(() -> new IllegalArgumentException("No hay un código activo. Solicita uno nuevo."));

        if (!activo.esValido()) {
            throw new IllegalArgumentException("El código expiró. Solicita uno nuevo.");
        }
        if (!activo.getCodigo().equals(codigo.trim())) {
            throw new IllegalArgumentException("El código es incorrecto. Revisa tu correo.");
        }

    }

    @Transactional
    public void nuevaContrasena(String email, String codigo, String nuevaPassword) {
        if (nuevaPassword == null || nuevaPassword.length() < 6) {
            throw new IllegalArgumentException("La nueva contraseña debe tener al menos 6 caracteres");
        }

        verificarCodigo(email, codigo);

        CodigoRecuperacion activo = codigoRepo
                .findFirstByEmailAndUsadoFalseOrderByCreadoEnDesc(email)
                .orElseThrow(() -> new IllegalArgumentException("No hay un código activo"));

        Usuario u = usuarioRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Cuenta no encontrada"));

        u.setPasswordHash(codificador.encode(nuevaPassword));
        usuarioRepo.save(u);

        activo.setUsado(true);
        codigoRepo.save(activo);
    }

    @Transactional
    public Usuario actualizarPerfil(String email, String nombre, String telefono,
                                    String direccion, String distrito) {
        Usuario u = usuarioRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Cuenta no encontrada"));
        if (nombre != null && !nombre.isBlank()) u.setNombre(nombre.trim());
        if (telefono != null) u.setTelefono(telefono.trim());
        if (direccion != null) u.setDireccion(direccion.trim());
        if (distrito != null) u.setDistrito(distrito.trim());
        return usuarioRepo.save(u);
    }

    public Usuario perfil(String email) {
        return usuarioRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Cuenta no encontrada"));
    }
}
