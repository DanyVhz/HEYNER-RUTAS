/* ============================================================
   DATOS DEL NEGOCIO. Todo lo comercial se cambia aquí.
   Los datos sin confirmar se consultan con Heyner. No lo rellenes con suposiciones.
   ============================================================ */
const CONFIG = {
  marca: 'HEYNER RUTAS',
  ciudad: 'Bogotá, Colombia',
  instagram: 'heynertablasderutasclasicas',   // confirmado, es público
  whatsapp: '573144017432',   // comercial, confirmado: +57 314 401 7432
  direccion: '',       // PENDIENTE de autorización
  horario: '',

  // PENDIENTES DE HEYNER. Si falta un dato, se consulta en el mensaje. Con dato: lo muestra y deja de preguntarlo.
  desde: '',           // precio de partida, por ejemplo '$ 00.000'
  medidas: '',         // por ejemplo '45 × 45 cm y 20 × 20 cm'
  materiales: '',      // por ejemplo 'tríplex pintado o acrílico'
  entrega: '',         // por ejemplo 'de tres a cinco días'
  envios: '',          // por ejemplo 'Bogotá y todo el país'
  voz: '',             // un saludo grabado por Heyner: 'snd/heyner.mp3'

  // HECHAS POR HEYNER. Solo fotos auténticas, nunca hechas con IA. Sin «permiso: true» no se publican.
  // { foto: 'fotos/191-unicentro.webp', ancho: 1200, alto: 1500, texto: 'Ruta 191, Unicentro', material: 'Tríplex pintado', medida: '45 × 45 cm', fecha: '2026', permiso: true }
  trabajos: [],
  // Fotos reales del taller, con el mismo formato. Salen junto al proceso.
  taller: []
};
