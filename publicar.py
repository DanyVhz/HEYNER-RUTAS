"""Prepara la web para publicarla: python3 publicar.py https://direccion.de.la.web  ->  dist/

Copia web/ y completa lo que necesita la dirección final: imagen para compartir,
dirección canónica, datos del negocio, mapa del sitio y robots.txt."""
import pathlib
import shutil
import sys

R = pathlib.Path(__file__).parent
# Mientras sea una prueba, se pide a los buscadores que no la muestren. Pon False cuando Heyner dé el visto bueno.
PRUEBA = True
if len(sys.argv) != 2 or not sys.argv[1].startswith('https://'):
    sys.exit('Uso: python3 publicar.py https://direccion.de.la.web')
url = sys.argv[1].rstrip('/') + '/'
dist = R / 'dist'
shutil.rmtree(dist, ignore_errors=True)
shutil.copytree(R / 'web', dist, ignore=shutil.ignore_patterns('empaquetar.py', '__pycache__'))


def cambia(texto, antes, despues):
    if texto.count(antes) != 1:
        sys.exit(f'No encuentro una sola vez: {antes}')
    return texto.replace(antes, despues)


p = dist / 'index.html'
h = p.read_text(encoding='utf-8')
h = cambia(h, 'property="og:image" content="og.jpg"', f'property="og:image" content="{url}og.jpg"')
h = cambia(h, '<meta property="og:type" content="website">',
           f'<meta property="og:type" content="website"><meta property="og:url" content="{url}"><link rel="canonical" href="{url}">')
h = cambia(h, '"@type":"LocalBusiness","name":"Heyner Rutas"',
           f'"@type":"LocalBusiness","name":"Heyner Rutas","url":"{url}","image":"{url}og.jpg"')
if PRUEBA:
    h = cambia(h, '<title>', '<meta name="robots" content="noindex">\n<title>')
p.write_text(h, encoding='utf-8')
e = dist / '404.html'
e.write_text(cambia(e.read_text(encoding='utf-8'), '<head>', f'<head><base href="{url}">'), encoding='utf-8')
(dist / 'sitemap.xml').write_text(
    f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{url}</loc></url></urlset>', encoding='utf-8')
(dist / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {url}sitemap.xml\n', encoding='utf-8')
print('Lista en dist/ para', url)
