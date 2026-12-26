/* Dónde cae cada tabla dentro de las fotos, en %: [x, y, ancho, alto]. Sale de la cámara del render. */
const SITIOS = {"pared": [[42.94, 12.89, 14.95, 32.24], [4.3, 14.06, 14.78, 32.1], [23.26, 14.12, 14.81, 32.09], [52.24, 53.26, 14.99, 32.38], [14.37, 53.13, 15.01, 32.34], [61.27, 13.32, 14.95, 32.21], [80.22, 13.97, 15.01, 32.26], [71.48, 54.39, 14.8, 32.16], [33.22, 54.18, 14.88, 32.23]], "leer": [13.56, 12.56, 72.89, 76.58]};
/* esquinas de la tabla de portada: arriba izq, arriba der, abajo der, abajo izq */
SITIOS.portada = [[0.70222, 0.13397], [0.84638, 0.12232], [0.83864, 0.47446], [0.68971, 0.47446]];
/* herramientas: la punta de cada una dentro de su imagen. corte: el cuadrado que marca el lápiz en la foto p0 */
window.PUNTAS = {"h_brocha": [0.5, 0.5], "h_lija": [0.5, 0.5], "h_segueta": [0.5, 0.5], "h_aerografo": [0.5, 0.5]};
SITIOS.corte = [[0.2116, 0.7772], [0.719, 0.7535], [0.6721, 0.336], [0.2215, 0.3546], [0.2116, 0.7772]];
/* la pared con la silla: esquinas de la tabla de 45 cm, en % */
SITIOS.sala = [[34.349, 12.848], [56.707, 12.848], [56.71, 41.06], [34.343, 41.06]];
