/* Diseños de muestra, dibujados para esta web. NO son trabajos de Heyner.
   fila: { t: texto, f: letra, c: color, b: color de franja, rol, p: peso }
   bloque: { v: vía grande, lado, l: [filas] } */
const B = '#efe8d6', A = '#e8b023', N = '#dc6522', K = '#1d1b1a', L = '#b9cf4a', R = '#dc5474';
const MUESTRAS = [
  { id: 'monserrate', nombre: 'Monserrate', numero: '88', fondo: '#17573d', filas: [
    { t: 'MONSERRATE', f: 'seca', c: B, rol: 'destino' }, { t: 'LAS AGUAS', f: 'plantilla', c: A, rol: 'lugar' },
    { v: 'K.7ª', f: 'plantilla', c: N, b: K, lado: 'izq', l: [{ t: 'CENTRO', f: 'seca', c: B, rol: 'lugar' }, { t: 'CANDELARIA', f: 'cartel', c: A, rol: 'lugar' }, { t: 'GERMANIA', f: 'seca', c: L, rol: 'lugar' }] },
    { t: 'U. NACIONAL', f: 'seca', c: B, rol: 'lugar' }] },
  { id: 'usaquen', nombre: 'Usaquén', numero: '12B', fondo: '#97241d', filas: [
    { t: 'USAQUÉN', f: 'cartel', c: B, rol: 'destino' }, { t: 'K.15 · C.100', f: 'plantilla', c: A, b: K, rol: 'via' },
    { t: 'CHAPINERO', f: 'seca', c: A, rol: 'lugar' }, { t: 'EL LAGO', f: 'egipcia', c: B, rol: 'lugar' }, { t: 'TEUSAQUILLO', f: 'seca', c: B, rol: 'lugar' }] },
  { id: 'veinte', nombre: '20 de Julio', numero: '20', fondo: '#e2d3aa', filas: [
    { t: '20 DE JULIO', f: 'seca', c: '#97241d', rol: 'destino' }, { t: 'IGLESIA', f: 'egipcia', c: K, rol: 'lugar' }, { t: 'K.10ª', f: 'plantilla', c: A, b: '#97241d', rol: 'via', p: 1.1 },
    { t: 'SAN CRISTÓBAL', f: 'seca', c: '#1f4b84', rol: 'lugar' }, { t: 'RESTREPO', f: 'cartel', c: K, rol: 'lugar' }] },
  { id: 'suba', nombre: 'Suba', numero: '501', fondo: '#5f1a22', filas: [
    { t: 'SUBA', f: 'seca', c: L, rol: 'destino' }, { v: 'C.80', f: 'plantilla', c: K, b: A, lado: 'der', l: [{ t: 'RINCÓN', f: 'seca', c: B, rol: 'lugar' }, { t: 'LA GAITANA', f: 'cartel', c: R, rol: 'lugar' }, { t: 'NIZA', f: 'seca', c: B, rol: 'lugar' }] },
    { t: 'AV. BOYACÁ', f: 'plantilla', c: L, rol: 'via' }] },
  { id: 'aeropuerto', nombre: 'El Dorado', numero: '26', fondo: '#1f4b84', filas: [
    { t: 'AEROPUERTO', f: 'cartel', c: A, rol: 'destino' }, { t: 'EL DORADO', f: 'seca', c: B, rol: 'destino' }, { t: 'C.26', f: 'plantilla', c: K, b: A, rol: 'via', p: 1.15 },
    { t: 'CORFERIAS', f: 'seca', c: B, rol: 'lugar' }, { t: 'CENTRO INTERNACIONAL', f: 'cartel', c: L, rol: 'lugar' }] },
  { id: 'paloquemao', nombre: 'Paloquemao', numero: '97', fondo: '#cf5f22', filas: [
    { t: 'PALOQUEMAO', f: 'seca', c: K, rol: 'destino' }, { t: 'PLAZA DE MERCADO', f: 'cartel', c: B, rol: 'lugar' }, { t: 'K.30 · C.19', f: 'plantilla', c: N, b: K, rol: 'via' },
    { t: 'RICAURTE', f: 'egipcia', c: K, rol: 'lugar' }, { t: 'SAN VICTORINO', f: 'seca', c: B, rol: 'lugar' }] },
  { id: 'kennedy', nombre: 'Kennedy', numero: '640', fondo: '#4b2550', filas: [
    { t: 'KENNEDY', f: 'seca', c: A, rol: 'destino' }, { t: 'PLAZA DE LAS AMÉRICAS', f: 'cartel', c: B, rol: 'lugar' },
    { v: 'K.68', f: 'plantilla', c: A, b: K, lado: 'izq', l: [{ t: 'TIMIZA', f: 'seca', c: B, rol: 'lugar' }, { t: 'BANDERAS', f: 'cartel', c: R, rol: 'lugar' }] }, { t: '1º DE MAYO', f: 'plantilla', c: B, rol: 'via' }] },
  { id: 'abuela', nombre: 'Casa de la abuela', numero: '1', empresa: 'DOMINGOS', fondo: '#b32d54', uso: 'Regalo', filas: [
    { t: 'LA ABUELA', f: 'seca', c: B, rol: 'destino' }, { t: 'SANCOCHO', f: 'egipcia', c: A, rol: 'lugar' }, { t: 'SIN AFÁN', f: 'plantilla', c: A, b: K, rol: 'via' },
    { t: 'SOBREMESA', f: 'seca', c: B, rol: 'lugar' }, { t: 'SIESTA', f: 'cartel', c: K, rol: 'lugar' }] },
  { id: 'tinto', nombre: 'Tinto y pan', numero: '6AM', empresa: 'ABIERTO', fondo: '#dfab20', uso: 'Negocio', filas: [
    { t: 'TINTO', f: 'seca', c: K, rol: 'destino' }, { t: 'PAN CALIENTE', f: 'cartel', c: '#97241d', rol: 'lugar' },
    { v: 'HOY', f: 'plantilla', c: A, b: K, lado: 'der', l: [{ t: 'ALMOJÁBANA', f: 'seca', c: K, rol: 'lugar' }, { t: 'BUÑUELO', f: 'egipcia', c: '#17573d', rol: 'lugar' }] }, { t: 'SIGA NO MÁS', f: 'seca', c: '#97241d', rol: 'lugar' }] }
];
