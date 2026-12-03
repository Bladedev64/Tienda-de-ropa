package com.elegancia.web;

import com.elegancia.dto.Dtos;
import com.elegancia.modelo.Usuario;
import com.elegancia.servicio.AuthServicio;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthControlador {

    private final AuthServicio authServicio;

    public AuthControlador(AuthServicio authServicio) {
        this.authServicio = authServicio;
    }

    private Dtos.PerfilRespuesta perfilPublico(Usuario u) {
        return new Dtos.PerfilRespuesta(
                u.getId(), u.getNombre(), u.getEmail(),
                u.getTelefono(), u.getDireccion(), u.getDistrito());
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registro(@RequestBody Dtos.RegistroSolicitud s) {
        try {
            if (s.nombre() == null || s.nombre().isBlank())
                return error("Ingresa tu nombre completo");
            if (s.email() == null || !s.email().contains("@"))
                return error("Ingresa un correo válido");
            if (s.password() == null || s.password().length() < 6)
                return error("La contraseña debe tener al menos 6 caracteres");

            Usuario u = authServicio.registrar(s.nombre(), s.email(), s.telefono(), s.password());
            return ResponseEntity.ok(perfilPublico(u));
        } catch (IllegalArgumentException e) {
            return error(String.valueOf(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Dtos.LoginSolicitud s) {
        try {
            Usuario u = authServicio.login(s.email(), s.password());
            return ResponseEntity.ok(perfilPublico(u));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(401).body(Map.of("error", String.valueOf(e.getMessage())));
        }
    }

    @PostMapping("/recuperar")
    public ResponseEntity<?> recuperar(@RequestBody Dtos.RecuperacionSolicitud s) {
        try {
            if (s.email() == null || !s.email().contains("@"))
                return error("Ingresa un correo válido");
            authServicio.solicitarRecuperacion(s.email());

            return ResponseEntity.ok(Map.of("mensaje",
                    "Si el correo está registrado, recibes un código de 6 dígitos en este momento."));
        } catch (IllegalStateException e) {

            return ResponseEntity.internalServerError()
                    .body(Map.of("error", String.valueOf(e.getMessage())));
        }
    }

    @PostMapping("/verificar-codigo")
    public ResponseEntity<?> verificar(@RequestBody Dtos.RecuperacionSolicitud s) {
        try {
            authServicio.verificarCodigo(s.email(), s.codigo());
            return ResponseEntity.ok(Map.of("mensaje", "Código correcto. Puedes crear tu nueva contraseña."));
        } catch (IllegalArgumentException e) {
            return error(String.valueOf(e.getMessage()));
        }
    }

    @PostMapping("/nueva-contrasena")
    public ResponseEntity<?> nuevaContrasena(@RequestBody Dtos.NuevaContrasenaSolicitud s) {
        try {
            authServicio.nuevaContrasena(s.email(), s.codigo(), s.nuevaPassword());
            return ResponseEntity.ok(Map.of("mensaje", "Contraseña actualizada. Ya puedes iniciar sesión."));
        } catch (IllegalArgumentException e) {
            return error(String.valueOf(e.getMessage()));
        }
    }

    @GetMapping("/perfil")
    public ResponseEntity<?> perfil(@RequestParam String email) {
        try {
            return ResponseEntity.ok(perfilPublico(authServicio.perfil(email)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(Map.of("error", String.valueOf(e.getMessage())));
        }
    }

    @PutMapping("/perfil")
    public ResponseEntity<?> actualizarPerfil(@RequestBody Dtos.PerfilActualizacion s) {
        try {
            Usuario u = authServicio.actualizarPerfil(
                    s.email(), s.nombre(), s.telefono(), s.direccion(), s.distrito());
            return ResponseEntity.ok(perfilPublico(u));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(Map.of("error", String.valueOf(e.getMessage())));
        }
    }

    private ResponseEntity<Map<String, String>> error(String mensaje) {
        return ResponseEntity.badRequest().body(Map.of("error", mensaje));
    }
}
