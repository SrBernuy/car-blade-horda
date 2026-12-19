"""ENEMIGOS basicos -> e_<id> (6 frames, bucle). Dibujo 2D a pixel (cuerpo.py/pix.py): poligonos angulosos y mapas de pixel.
Los dibujos estan en en_a.py (mundos 0-1), en_b.py (2-3), en_c.py (4-5), en_d.py (6-7), en_e.py (8-9).
Uso: python arte/enemigos.py [filtro]"""
import enbase
for m in ('en_a', 'en_b', 'en_c', 'en_d', 'en_e'):
    try: __import__(m)
    except ModuleNotFoundError as e:
        if e.name != m: raise
if __name__ == '__main__': enbase.generar()
