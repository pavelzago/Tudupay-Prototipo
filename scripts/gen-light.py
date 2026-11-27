#!/usr/bin/env python3
"""
Genera src/theme-light.css: equivalencias del tema Light (variables de Figma, modo "Light")
para las clases de Tailwind con color fijo (bg-[#...], text-[#...], border-[#...], sombras).
Uso: python3 scripts/gen-light.py   (volver a correr cuando se agreguen colores nuevos)
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'

BG = {
    '#4c556e33': '#ffffff99', '#4c556e4d': '#4c556e14', '#4c556e80': '#c5ccd8', '#4c556e66': '#4c556e1f',
    '#4c556e99': '#ffffffcc', '#4c556e3d': '#ffffffb3', '#4c556e1a': '#ffffffd9', '#4c556e': '#bfc7db',
    '#041225': '#ffffff', '#071d3c': '#ffffff', '#11233d': '#ffffff', '#1c2a40': '#ffffff',
    '#087261': '#0eb599', '#0eb5994d': '#0eb59933', '#3d42512b': '#ffffff99',
    '#000e3547': '#18213a33', '#460c0fb0': '#fceeee', '#8d353533': '#fceeee', '#8d35354d': '#fceeee',
    '#8d353566': '#f8d7d8', '#8d353580': '#f8d7d8', '#ffb7003b': '#fff1cc', '#b786011a': '#fff4d6',
    '#b7860145': '#fff1cc', '#b7860133': '#fff1cc', '#cef3d73b': '#dff4e5', '#9e72cd59': '#eee3fa',
    '#ff9b773b': '#ffe6d9', '#77fdff3b': '#d7f5f1', '#11479280': '#dbe9fb', '#11479266': '#1147921a',
    '#e052564d': '#fceeee', '#ea868933': '#fceeee', '#2eefcf1a': '#0eb5991a', '#4c556e0d': '#4c556e0d',
}
TEXT = {
    '#2eefcf': '#087261', '#b5f9e9': '#087261', '#b8dbff': '#114792', '#ffefc2': '#7a5901',
    '#90e0a5': '#1b5f2d', '#fabf98': '#a3480f', '#f0e2ff': '#5b2d8f', '#98faeb': '#087261',
    '#11e4c1': '#087261', '#e05256': '#bf2227', '#656d81': '#4c556e', '#4c556e': '#8891a7',
    '#bfc7db66': '#09090c66', '#fee49a': '#7a5901', '#ea8689': '#bf2227', '#9aa2b6': '#4c556e',
    '#8891a7': '#656d81', '#f5f8ff': '#181a20', '#edf2fd': '#2c2f3a', '#bfc7db': '#4c556e',
    '#a6eabb': '#1b5f2d', '#cef3d7': '#1b5f2d', '#2c2f3a': '#2c2f3a',
}
BORDER = {
    '#2c2f3a4d': '#ffffff', '#4c556e': '#bfc7db', '#4c556e4d': '#ffffff', '#4c556e66': '#bfc7db',
    '#edf2fd': '#bfc7db', '#8891a7': '#656d81', '#656d81': '#656d81', '#0eb5991a': '#0eb5994d',
    '#bfc7db': '#bfc7db',
}
SHADOW = {'#041225': '#bfc7db66', '#000000': '#bfc7db66'}

CLASS_RE = re.compile(r'(?<![\w:-])((?:[a-z-]+:)*)(bg|text|border(?:-[trblxy])?|from|to|shadow|drop-shadow)-\[([^\]\s]*#[0-9a-fA-F]{3,8}[^\]\s]*)\]')


def esc(cls: str) -> str:
    return re.sub(r'([\[\]#/.:()%,!&>*+~=\'"])', r'\\\1', cls)


def swap(value: str, table: dict) -> str | None:
    hexes = re.findall(r'#[0-9a-fA-F]{3,8}', value)
    out, changed = value, False
    for h in hexes:
        k = h.lower()
        if k in table:
            out = out.replace(h, table[k])
            changed = True
    return out if changed else None


def css_value(v: str) -> str:
    return v.replace('_', ' ')


rules = {}
for f in sorted([*SRC.rglob('*.tsx'), *SRC.rglob('*.ts')]):
    for m in CLASS_RE.finditer(f.read_text()):
        variants, prop, val = m.group(1), m.group(2), m.group(3)
        if variants and variants not in ('active:',):
            continue
        cls = f'{variants}{prop}-[{val}]'
        selector = f'.{esc(cls)}'
        if variants == 'active:':
            selector += ':active'
        decl = None
        if prop in ('bg', 'from', 'to'):
            if val.startswith('#'):
                new = swap(val, BG)
                if new:
                    decl = f'background-color: {new}' if prop == 'bg' else None
                    if prop in ('from', 'to'):
                        decl = f'--tw-gradient-{prop}: {new}'
        elif prop == 'text':
            if val.startswith('#') or val.startswith('color:'):
                new = swap(val, TEXT)
                if new:
                    decl = f'color: {new.replace("color:", "")}'
        elif prop.startswith('border'):
            new = swap(val, BORDER)
            if new and val.startswith('#'):
                decl = f'border-color: {new}'
        elif prop == 'shadow':
            new = swap(val, SHADOW)
            if new:
                decl = f'box-shadow: {css_value(new)}'
        elif prop == 'drop-shadow':
            new = swap(val, SHADOW)
            if new:
                decl = f'filter: drop-shadow({css_value(new)})'
        if decl:
            rules[selector] = decl

lines = [
    '/* Generado por scripts/gen-light.py — no editar a mano. */',
    '/* Tema Light: equivalencias de las clases con color fijo (variables de Figma, modo Light). */',
]
for sel, decl in sorted(rules.items()):
    lines.append(f':root[data-theme="light"] {sel} {{ {decl} !important; }}')
(SRC / 'theme-light.css').write_text('\n'.join(lines) + '\n')
print(f'{len(rules)} reglas → src/theme-light.css')
