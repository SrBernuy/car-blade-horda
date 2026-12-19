"""JEFES -> b_<id> (6 frames, andar) y b_<id>_atk (4 frames, bucle de ataque). Dibujo 2D a pixel sobre cuerpo.py/pix.py.
Los dibujos estan en j_a.py (devorador, alcalde, raiz), j_b.py (hidra, coloso, triturador), j_c.py (magma, kaiju), j_d.py (parca, vacio).
Uso: python arte/jefes.py [filtro]"""
import enbase
for m in ('j_a', 'j_b', 'j_c', 'j_d'):
    try: __import__(m)
    except ModuleNotFoundError as e:
        if e.name != m: raise
if __name__ == '__main__': enbase.generar(enbase.JREG)
