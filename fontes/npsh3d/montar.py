#!/usr/bin/env python3
"""Recoloca a geometria da bomba e a cena 3D (esta pasta) dentro de simulacoes.html.
Uso: python3 fontes/npsh3d/montar.py"""
import pathlib,re
d=pathlib.Path(__file__).parent; h=d.parent.parent/'simulacoes.html'; s=h.read_text()
def troca(nome,txt):
    global s
    a,b=f'/*NPSH3D-{nome}-INICIO*/',f'/*NPSH3D-{nome}-FIM*/'; assert s.count(a)==1 and s.count(b)==1,nome
    s=s[:s.index(a)+len(a)]+'\n'+txt.strip()+'\n'+s[s.index(b):]
troca('GEO','window.BOMBA_GEO='+(d/'bomba_geo.json').read_text()+';'); troca('CENA',(d/'cena3d.js').read_text())
h.write_text(s); print(len(s)//1024,'KB')
