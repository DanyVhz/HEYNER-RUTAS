# HEYNER RUTAS: guía de mantenimiento

HTML, CSS y JavaScript, sin compilación. La web está en `web/`.

## Cambiar datos del negocio
Todo está en `web/config.js`. Los campos sin confirmar aparecen como consultas y se preguntan en el borrador de WhatsApp. Mantén en blanco los datos que desconozcas.

## Qué falta pedirle a Heyner
Mensaje listo para copiar:

> Hola, Heyner. Para terminar la página me faltan unos datos tuyos: ¿desde qué precio haces una tabla?, ¿en qué medidas y materiales?, ¿cuánto tardas?, ¿haces envíos y a dónde? ¿Me mandas también fotos de tablas hechas por ti y del taller, y me confirmas que las puedo publicar?

Cada respuesta va en su campo de `web/config.js`. Con precios, plazos y fotos ya puestos, cambia `PRUEBA = True` a `False` en `publicar.py` para que Google muestre la web.

## Poner fotos reales
1. Guárdalas en `web/fotos/`, en `.webp` o `.jpg`, con 1600 px de lado mayor como mucho.
2. Añádelas en `config.js` a `trabajos` (tablas terminadas) o a `taller` (proceso), con `permiso: true`. Sin ese permiso no salen.

Deben ser fotos reales, nunca hechas con IA.

## Publicar
Cada cambio en `main` se publica solo en GitHub Pages. El flujo está en `.github/workflows/pages.yml` y usa `publicar.py`, que copia `web/` a `dist/` y completa la dirección final, la imagen para compartir y el mapa del sitio.

- `PRUEBA = True` en `publicar.py` pide a los buscadores que no muestren la web. La dirección funciona igual para quien la tenga.
- `python3 publicar.py https://la-direccion` hace lo mismo a mano, para otro alojamiento.
- `python3 web/empaquetar.py` crea `HEYNER RUTAS.html`, la web entera en un archivo que se abre con doble clic.

## Archivos
| Archivo | Contenido |
|---|---|
| `config.js` | WhatsApp, Instagram, datos y fotos |
| `muestras.js` | Los nueve diseños de muestra |
| `app.js` | Catálogo, ficha, diseñador, encargo y navegación |
| `portada.js`, `portada.css` | La portada |
| `compra.css` | Catálogo, ficha, diseñador, encargo y galería |
| `estilo.css`, `vida.css` | Base, y color y movimiento |
| `tabla.js`, `pintura.js`, `pieza.js` | Reparto de los renglones, pintura y tabla en 3D |
| `acordeon.js`, `sonido.js` | Acordeón 3D y sonido |
| `taller.js` | Herramientas de «Cómo se lee» y «Así se hace» |
| `intro.js`, `vida.js` | Intro y movimiento de la página |
| `sitios.js` | Dónde cae cada tabla dentro de las fotos |
| `lib/`, `fonts/`, `snd/`, `img/` | Librerías, letras, sonido e imágenes |

Los estilos se cargan en este orden y no debe cambiarse: `estilo`, `vida`, `portada`, `compra`.

La portada, la pared del catálogo y «Cómo se lee» son imágenes fijas. Si cambias `muestras.js`, no cambian solas.

## No borrar
- `web/lib/CREDITOS.txt`: lo exige la licencia del sonido.
- El aviso «Imagen con IA, tabla de muestra» de la portada y el de las recreaciones en 3D: evitan que se tomen por trabajos de Heyner.
