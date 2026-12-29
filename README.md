# Milo

Juego 3D para el navegador. Eres Milo, un perro salchicha chocolate que aprende trucos con el cuerpo y le devuelve la alegría a su casa.

Esta es la primera versión jugable: una zona (la casa), tres trucos, cinco galletas escondidas y una partida de unos 5 a 10 minutos.

## Publicarlo en GitHub Pages

1. Crea un repositorio público, por ejemplo `milo-juego`.
2. Sube **el contenido** de esta carpeta, con `index.html` en la raíz.
3. Entra en **Settings → Pages**. En *Source* elige *Deploy from a branch*, luego `main` y `/ (root)`, y guarda.
4. En uno o dos minutos el juego estará en `https://sandroramirez.github.io/milo-juego/`.

Con la terminal, después de crear el repositorio vacío:

```bash
git init -b main
git add .
git commit -m "Primera versión jugable de Milo"
git remote add origin https://github.com/sandroramirez/milo-juego.git
git push -u origin main
```

## Probarlo en tu computadora

Abrir `index.html` con doble clic no funciona: el navegador bloquea los archivos sueltos. Usa un servidor local:

```bash
python3 -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Controles

| Acción | Teclado | Celular | Mando |
| --- | --- | --- | --- |
| Moverse | W A S D o flechas | Palanca, lado izquierdo | Palanca izquierda |
| Cámara | Arrastrar con el ratón | Arrastrar, lado derecho | Palanca derecha |
| Correr | Mayús | Palanca al tope | Gatillo derecho |
| Agacharse | C | Agacharse | B |
| Hocico arriba | Q | Arriba | LB |
| Oler | E | Oler | RB |
| Dar la pata | F | Pata | X |
| Ladrar | Espacio | Ladrar | A |

Sentarse es agacharse con el hocico arriba. Las teclas se cambian en la pausa (Esc).

## Carpetas

- `index.html`: página, menús e indicadores.
- `src/`: el juego.
  - `milo.js` mueve el esqueleto: patas, lomo, orejas, cola y gestos.
  - `pelaje.js` dibuja el pelo.
  - `mundo.js` tiene la casa, los choques y los objetos.
  - `historia.js` tiene la historia, los trucos y la abuela.
  - `control.js` y `sonido.js` se ocupan de los controles y del audio.
- `assets/`: modelos y luz ya calculada.
- `blender/`: `milo.blend`, `casa.blend` y los programas que los generan.
- `lib/`: Three.js 0.187.0 (licencia MIT).
- `pruebas/`: partidas automáticas con Playwright.

## Cambiar a Milo en Blender

1. Abre `blender/milo.blend` con Blender 5.2 LTS.
2. Edita la malla o los colores. **No cambies los nombres de los huesos ni de los materiales:** el juego los busca por nombre.
3. Exporta a `assets/milo.glb` como glTF binario, con colores de vértice y esqueleto.

Para regenerar todo desde el código (sobrescribe los `.blend`):

```bash
pip install bpy==5.2.6 numpy scipy scikit-image pillow opencv-python
cd blender
python3 texturas.py
python3 build_milo.py
python3 build_casa.py 2048 56   # calcula la luz: unos 6 minutos con 2 núcleos
python3 luces.py
```

Los modelos, texturas, sonidos y música son propios y se generan con este código. Las fuentes se cargan de Google Fonts; sin conexión, el juego usa las del sistema.
