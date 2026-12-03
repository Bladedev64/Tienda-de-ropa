package com.elegancia.servicio;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class CorreoServicio {

    private final JavaMailSender envioCorreo;

    @Value("${spring.mail.username}")
    private String remitente;

    public CorreoServicio(JavaMailSender envioCorreo) {
        this.envioCorreo = envioCorreo;
    }

    public void enviarCodigoRecuperacion(String destinatario, String nombre, String codigo) {
        try {
            MimeMessage mensaje = envioCorreo.createMimeMessage();
            MimeMessageHelper ayuda = new MimeMessageHelper(mensaje, true, "UTF-8");

            ayuda.setFrom(remitente);
            ayuda.setTo(destinatario);
            ayuda.setSubject("🔐 Recupera tu contraseña · Elegancia Urbana");
            ayuda.setText(plantillaHtml(nombre, codigo), true);

            envioCorreo.send(mensaje);
        } catch (Exception e) {

            throw new IllegalStateException(
                "No se pudo enviar el correo. Revisa la configuración SMTP: " + e.getMessage(), e);
        }
    }

    private String plantillaHtml(String nombre, String codigo) {
        return """
            <div style="font-family:Arial,sans-serif;background:#faf7f2;padding:30px;">
              <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:18px;
                          padding:36px;text-align:center;border:1px solid #eee6da;">
                <h2 style="color:#1c1a17;margin:0 0 6px;">Elegancia <span style="color:#b3592e;">Urbana</span></h2>
                <p style="color:#6f6a63;font-size:14px;">Hola %s, recibimos tu solicitud para
                   restablecer tu contraseña.</p>
                <p style="color:#6f6a63;font-size:14px;margin:18px 0 8px;">Tu código es:</p>
                <div style="font-size:38px;letter-spacing:10px;font-weight:bold;color:#1c1a17;
                            background:#faf7f2;border-radius:14px;padding:16px 0;">%s</div>
                <p style="color:#6f6a63;font-size:13px;margin:16px 0 0;">
                   ⏱ Este código expira en <strong>10 minutos</strong>.<br>
                   Si no fuiste tú, ignora este correo y tu contraseña seguirá igual.
                </p>
              </div>
              <p style="text-align:center;color:#b8b0a4;font-size:11px;margin-top:16px;">
                Elegancia Urbana · Lima, Perú
              </p>
            </div>
            """.formatted(nombre == null ? "cliente" : nombre, codigo);
    }
}
