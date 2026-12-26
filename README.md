<div align="center">

# HEYNER RUTAS

**The route signs of Bogotá's old buses, made to order.**

<a href="https://danyvhz.github.io/HEYNER-RUTAS/"><img src="docs/cta-site.svg" alt="Open the site" width="240"></a>
<a href="https://danyvhz.github.io/HEYNER-RUTAS/#disena"><img src="docs/cta-design.svg" alt="Design a sign" width="240"></a>
<a href="https://danyvhz.github.io/HEYNER-RUTAS/#archivo"><img src="docs/cta-gallery.svg" alt="See the signs" width="240"></a>

<a href="https://danyvhz.github.io/HEYNER-RUTAS/"><img src="docs/portada.jpg" alt="Landing page: a green and cream Bogotá minibus with a route sign in its windshield, next to the question «¿Te acuerdas de la tabla de tu buseta?»" width="900"></a>

</div>

For decades, a bus in Bogotá told you where it was going with a painted board in the windshield. The last of those buses left the streets in 2021. Heyner Navarro made the boards, 20 to 50 on a busy day. This site shows how to read one, lets you design your own and opens WhatsApp with the design ready to send to him.

The site is in Spanish. It is a **preview**: prices, delivery and real photographs of his work are still to come.

## What you can do

- **Type your destination** and see it painted on the sign in the bus windshield.
- **Look at a sign as an object**: front, edge, paint, back, and on a wall at real scale.
- **Design your own**: text, colours, lettering, shape and finish, with undo and a shareable link.
- **Try it on your wall** with your own photo, which never leaves your device.
- **Ask or order in one tap**: WhatsApp opens with the sign or the design already written. Nothing is sent until you press send.
- **Play the accordion**. Heyner teaches it, so the one on the page works: 31 buttons, and each gives one note opening and another closing.

| Design it | See it as an object |
|---|---|
| ![Sign designer: a blue route sign in 3D next to the colour choices](docs/disena.jpg) | ![Product view: a route sign turned to show its plywood edge](docs/ficha.jpg) |

<div align="center">
<img src="docs/movil.jpg" alt="Three phone screens: landing, sign designer and order form" width="720">
</div>

## How it's built

HTML, CSS and JavaScript. No framework, no build step, no cookies, no analytics and no requests to other servers.

| Part | Technology |
|---|---|
| Sign in 3D | Raw WebGL: plywood edge, paint thickness, soft shadow |
| Lettering | SVG engine that fits every line to the width of the board |
| Paint | Canvas: uneven edges, airbrush mist and wear on whatever you type |
| Accordion | three.js model baked in Blender, spring physics, recorded reeds |
| Motion | GSAP, ScrollTrigger, SplitText and Lenis |
| Publishing | GitHub Actions to GitHub Pages |

**Performance.** The accordion is almost 1 MB, so it loads only for people who stop at it. On slow networks or low-memory devices it stays a photo that still plays.

**Accessibility.** Keyboard control, reduced motion, a pause button and a readable page without JavaScript. axe-core reports no violations at six screen sizes.

![Heyner's section: a red accordion, a route sign from Pelaya to Bogotá, a hat and a drum against a blue wall](docs/costeno.jpg)

## Run it

```bash
python3 -m http.server --directory web
```

Then open `http://localhost:8000`. The maintenance guide, in Spanish, is in [LEEME.md](LEEME.md).

## Credits

The sample signs are drawn for this website and are not Heyner's work. The landing photo is AI-generated and the other images are 3D recreations. None shows his workshop. His story and the facts about the craft come from [El Tiempo (2018)](https://www.eltiempo.com/bogota/que-paso-con-las-antiguas-tablas-de-ruta-de-los-buses-237346) and [The City Paper Bogotá](https://thecitypaperbogota.com/bogota/anatomy-of-a-bus-sign/).

Accordion samples come from the Fluid R3 soundfont ([CC BY 3.0](web/lib/CREDITOS.txt)). three.js and Lenis are MIT, GSAP uses its [standard licence](https://gsap.com/standard-license) and the fonts use the [SIL Open Font License](web/fonts/LICENCIA-OFL.txt).
