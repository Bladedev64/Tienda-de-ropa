const URL_API = "http://localhost:8080/api";

const UMBRAL_ENVIO_GRATIS = 99;
const COSTO_ENVIO = 9.90;

function formatearSoles(numero) {
  return "S/ " + Number(numero).toFixed(2);
}

function validarLuhn(numero) {
  const limpio = (numero || "").replace(/[\s-]/g, "");
  if (!/^\d{13,19}$/.test(limpio)) return false;
  let suma = 0, duplicar = false;
  for (let i = limpio.length - 1; i >= 0; i--) {
    let d = +limpio[i];
    if (duplicar) { d *= 2; if (d > 9) d -= 9; }
    suma += d;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
}

function detectarMarca(numero) {
  const n = (numero || "").replace(/[\s-]/g, "");
  if (n.startsWith("4")) return "VISA";
  if (/^5[1-5]/.test(n)) return "MASTERCARD";
  if (/^3[47]/.test(n)) return "AMEX";
  return "TARJETA";
}
