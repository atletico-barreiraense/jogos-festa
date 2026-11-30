# ============================================================
# Gera todos os ícones do app a partir do desenho (desenho.py).
# Rode na pasta do projeto:  python3 scripts/logo/gerar.py
# Precisa de: Python com Pillow (pip install pillow) e o Playwright do projeto.
# ============================================================
import os, subprocess, tempfile
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
RES = os.path.join(RAIZ, 'android', 'app', 'src', 'main', 'res')
TMP = tempfile.mkdtemp()

def svg(nome, fundo, vidro, escala, cantos=False):
    caminho = os.path.join(TMP, nome)
    subprocess.run(['python3', os.path.join(AQUI, 'desenho.py'), str(fundo), str(vidro), str(escala), caminho], check=True)
    if cantos:  # cantos arredondados (ícone da aba do navegador)
        s = open(caminho).read()
        s = s.replace('width="1024" height="1024">', 'width="1024" height="1024"><clipPath id="canto"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#canto)">', 1)
        open(caminho, 'w').write(s.replace('</svg>', '</g></svg>'))
    return caminho

def png(entrada, saida, tamanho, transparente=False):
    args = ['node', os.path.join(AQUI, 'renderizar.cjs'), entrada, saida, str(tamanho)] + (['1'] if transparente else [])
    subprocess.run(args, check=True, cwd=RAIZ)

completa = svg('completa.svg', 1, 1, 1)
# Site e PWA
for nome, tam in [('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)]:
    png(completa, os.path.join(RAIZ, 'public', 'icons', nome), tam)
png(svg('maskable.svg', 1, 1, 0.85), os.path.join(RAIZ, 'public', 'icons', 'maskable-512.png'), 512)
# Só o vidro (fundo transparente), para o topo da tela inicial: o app já tem o fundo colorido.
# A sombra fica por conta do CSS (.logo-app), para não ser cortada na borda da imagem.
vidro = open(svg('vidro.svg', 0, 1, 1.55)).read().replace(' filter="url(#sombra)"', '')
open(os.path.join(RAIZ, 'public', 'icons', 'logo-vidro.svg'), 'w').write(vidro)
fav = svg('favicon.svg', 1, 1, 1.2, cantos=True)
open(os.path.join(RAIZ, 'public', 'favicon.svg'), 'w').write(open(fav).read())

# Android: ícone em duas camadas (fundo + frente) e ícones antigos (quadrado e redondo)
grande, frente, fundo = (os.path.join(TMP, n) for n in ('grande.png', 'frente.png', 'fundo.png'))
png(completa, grande, 1024)
png(svg('frente.svg', 0, 1, 0.8), frente, 1024, transparente=True)
png(svg('fundo.svg', 1, 0, 1), fundo, 1024)
g, fr, fu = Image.open(grande).convert('RGBA'), Image.open(frente).convert('RGBA'), Image.open(fundo).convert('RGB')
for pasta, k in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items():
    destino = os.path.join(RES, f'mipmap-{pasta}')
    f, n = int(108 * k), int(48 * k)
    fr.resize((f, f), Image.LANCZOS).save(os.path.join(destino, 'ic_launcher_foreground.png'))
    fu.resize((f, f), Image.LANCZOS).save(os.path.join(destino, 'ic_launcher_background.png'))
    big = 4 * n
    img = g.resize((big, big), Image.LANCZOS)
    for nome, forma in [('ic_launcher', 'quadrado'), ('ic_launcher_round', 'redondo')]:
        mascara = Image.new('L', (big, big), 0)
        d = ImageDraw.Draw(mascara)
        if forma == 'quadrado': d.rounded_rectangle((0, 0, big - 1, big - 1), radius=int(big * .22), fill=255)
        else: d.ellipse((0, 0, big - 1, big - 1), fill=255)
        saida = Image.new('RGBA', (big, big), (0, 0, 0, 0))
        saida.paste(img, (0, 0), mascara)
        saida.resize((n, n), Image.LANCZOS).save(os.path.join(destino, f'{nome}.png'))
print('Ícones gerados!')
