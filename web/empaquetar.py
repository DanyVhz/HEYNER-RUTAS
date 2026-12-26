"""Une la página en un solo archivo que se abre con doble clic: python3 empaquetar.py -> ../HEYNER RUTAS.html"""
import base64, re, pathlib
R = pathlib.Path(__file__).parent
T = {'.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg'}
uri = lambda p: f"data:{T[pathlib.Path(p).suffix]};base64," + base64.b64encode((R / p).read_bytes()).decode()
lee = lambda p: (R / p).read_text(encoding='utf-8')
h = re.sub(r'<script>/\* abierta con doble clic.*?</script>\n', '', lee('index.html'))
assert 'location.replace' not in h
mete = lambda t: re.sub(r'url\(((?:fonts|img)/[^)]+)\)', lambda m: f'url({uri(m[1])})', t)
css = mete(lee('estilo.css'))
js = {f: lee(f) for f in ('config.js', 'muestras.js', 'sitios.js', 'tabla.js', 'pintura.js', 'pieza.js', 'app.js', 'portada.js', 'sonido.js', 'taller.js', 'intro.js', 'vida.js', 'lib/gsap.min.js', 'lib/ScrollTrigger.min.js', 'lib/SplitText.min.js', 'lib/lenis.min.js')}
js['config.js'] = re.sub(r"(?<=foto: )'([^'…]+)'", lambda m: f"'{uri(m[1])}'" if (R / m[1]).exists() else m[0], js['config.js'])
# las fotos van una sola vez: el HTML y el código las piden por nombre
fotos = {p.name: uri(f'img/{p.name}') for p in sorted((R / 'img').glob('*.webp')) if p.name not in ('h1-m.webp', 'h1-g.webp')}
js['config.js'] = 'const FOTOS = ' + repr(fotos) + f";\nwindow.SONIDO = '{uri('snd/acordeon.mp3')}';\n" + js['config.js']
h = re.sub(r'<link rel="(?:preload|apple-touch-icon)"[^>]*>\n?', '', h)
# en el HTML quedan huecos: las fotos se ponen al arrancar, así no viajan dos veces
h = re.sub(r' src="img/([^"]+)"', lambda m: f' src="{fotos[m[1]]}"' if m[1] in ('h1.webp', 'h_tabla.webp', 'muro.webp') else f' data-f="{m[1]}"', h)
js['config.js'] += "\ndocument.querySelectorAll('img[data-f]').forEach(i => { i.src = FOTOS[i.dataset.f]; });\n"
h = h.replace('<link rel="stylesheet" href="estilo.css">', '<style>' + css + '</style>').replace('href="icono.svg"', f'href="{uri("icono.svg")}"')
h = re.sub(r' srcset="[^"]*" sizes="[^"]*"', '', h)
h = h.replace('<link rel="stylesheet" href="portada.css">', '<style>' + mete(lee('portada.css')) + '</style>')
h = h.replace('<link rel="stylesheet" href="compra.css">', '<style>' + mete(lee('compra.css')) + '</style>')
h = h.replace('<link rel="stylesheet" href="vida.css">', '<style>' + mete(lee('vida.css')) + '</style>')
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + js[m[1]] + '</script>', h)
# el acordeón 3D, que en la web se pide al acercarse, aquí va dentro
dentro = ''.join('<script>' + lee(f).replace('</script', '<\\/script') + '</script>' for f in ('lib/three.min.js', 'lib/modelo.js', 'acordeon.js'))
h = h.replace('<script>' + js['app.js'], dentro + '<script>' + js['app.js'], 1)
assert dentro in h
(R.parent / 'HEYNER RUTAS.html').write_text(h, encoding='utf-8'); print('HEYNER RUTAS.html', len(h) // 1024, 'KB')
