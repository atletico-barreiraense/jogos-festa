# Desenho da logo "vidro líquido" em SVG. Uso: python3 desenho.py <fundo 0/1> <vidro+desenho 0/1> <escala> <saida.svg>
import sys
fundo, azulejo, escala, saida = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]

defs = '''
<defs>
  <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#2a1260"/><stop offset=".55" stop-color="#140a33"/><stop offset="1" stop-color="#0d0822"/>
  </linearGradient>
  <radialGradient id="o1" cx="18%" cy="16%" r="52%"><stop offset="0" stop-color="#8b5cf6" stop-opacity="1"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
  <radialGradient id="o2" cx="90%" cy="20%" r="46%"><stop offset="0" stop-color="#ec4899" stop-opacity=".95"/><stop offset="1" stop-color="#ec4899" stop-opacity="0"/></radialGradient>
  <radialGradient id="o3" cx="12%" cy="92%" r="48%"><stop offset="0" stop-color="#22d3ee" stop-opacity=".75"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
  <radialGradient id="o4" cx="92%" cy="90%" r="46%"><stop offset="0" stop-color="#f97316" stop-opacity=".8"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>

  <linearGradient id="vidro" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/>
  </linearGradient>
  <linearGradient id="borda" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="reflexo" x1="0" y1="0" x2="1" y2="1">
    <stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <filter id="sombra" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="28" stdDeviation="34" flood-color="#050018" flood-opacity=".6"/>
  </filter>
  <filter id="brilho" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#2a0050" flood-opacity=".45"/>
  </filter>

  <linearGradient id="cone" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#f59e0b"/>
  </linearGradient>
  <linearGradient id="fita1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
  <linearGradient id="fita2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#67e8f9"/><stop offset="1" stop-color="#06b6d4"/></linearGradient>
  <linearGradient id="fita3" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
  <clipPath id="clipCone"><path d="M300 742 L452 446 A96 34 45 0 1 588 582 Z"/></clipPath>
</defs>'''

fundo_svg = '''
<rect width="1024" height="1024" fill="url(#base)"/>
<rect width="1024" height="1024" fill="url(#o1)"/>
<rect width="1024" height="1024" fill="url(#o2)"/>
<rect width="1024" height="1024" fill="url(#o3)"/>
<rect width="1024" height="1024" fill="url(#o4)"/>'''

azulejo_svg = '''
<g filter="url(#sombra)">
  <rect x="192" y="192" width="640" height="640" rx="168" fill="url(#vidro)"/>
</g>
<rect x="192" y="192" width="640" height="640" rx="168" fill="url(#reflexo)"/>
<rect x="194" y="194" width="636" height="636" rx="166" fill="none" stroke="url(#borda)" stroke-width="5"/>'''

# Lança-confete desenhado em vetor
simbolo = '''
<g filter="url(#brilho)" transform="translate(-26 4)">
  <!-- fitas saindo -->
  <path d="M548 478 C 572 400, 640 430, 640 356 S 700 286, 742 300" fill="none" stroke="url(#fita1)" stroke-width="30" stroke-linecap="round"/>
  <path d="M582 548 C 640 520, 660 594, 712 572 S 762 506, 796 516" fill="none" stroke="url(#fita2)" stroke-width="30" stroke-linecap="round"/>
  <path d="M520 452 C 500 380, 540 330, 500 268" fill="none" stroke="url(#fita3)" stroke-width="26" stroke-linecap="round"/>
  <!-- cone -->
  <path d="M300 742 L452 446 A96 34 45 0 1 588 582 Z" fill="url(#cone)"/>
  <g clip-path="url(#clipCone)" fill="#f97316" opacity=".55">
    <rect x="300" y="600" width="400" height="30" transform="rotate(45 500 615) translate(-60 -60)"/>
    <rect x="300" y="600" width="400" height="30" transform="rotate(45 500 615) translate(-60 -150)"/>
    <rect x="300" y="600" width="400" height="30" transform="rotate(45 500 615) translate(-60 30)"/>
  </g>
  <path d="M300 742 L452 446" stroke="#fff" stroke-opacity=".55" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="520" cy="514" rx="96" ry="34" transform="rotate(45 520 514)" fill="#b45309"/>
  <ellipse cx="520" cy="514" rx="80" ry="24" transform="rotate(45 520 514)" fill="#7c2d12"/>
  <!-- confetes -->
  <circle cx="690" cy="430" r="20" fill="#fbbf24"/>
  <circle cx="420" cy="330" r="17" fill="#22d3ee"/>
  <circle cx="780" cy="410" r="14" fill="#fff"/>
  <circle cx="610" cy="290" r="13" fill="#f472b6"/>
  <rect x="740" y="640" width="34" height="34" rx="8" fill="#a78bfa" transform="rotate(25 757 657)"/>
  <rect x="356" y="420" width="30" height="30" rx="7" fill="#f472b6" transform="rotate(-20 371 435)"/>
  <rect x="660" y="660" width="26" height="26" rx="6" fill="#fbbf24" transform="rotate(40 673 673)"/>
  <rect x="560" y="250" width="26" height="26" rx="6" fill="#67e8f9" transform="rotate(15 573 263)"/>
</g>'''

conteudo = (azulejo_svg + simbolo) if azulejo else ''  # azulejo=0: só o fundo
s = 1024
inner = f'<g transform="translate({s/2} {s/2}) scale({escala}) translate({-s/2} {-s/2})">{conteudo}</g>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">{defs}{fundo_svg if fundo else ""}{inner}</svg>'
open(saida, 'w').write(svg)
