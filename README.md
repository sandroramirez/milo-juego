# Milo

Juego 3D para el navegador. Eres Milo, un perro salchicha chocolate que aprende trucos con el cuerpo y le devuelve la alegría a su casa.

Cuatro capítulos jugables y veinte galletas escondidas:

1. **La casa.** Despierta la atención de la abuela, aprende a sentarte y encuentra tu correa por el olor.
2. **El jardín.** Despierta a Tyrion, tu hermano, un pitbull color chocolate, juega con él, pasa bajo el seto, desentierra su cuerda y devuelvan juntos el agua a la fuente.
3. **El parque.** Lucía y Mateo se pelearon porque el viento rompió su cometa. Cambia entre Milo y Tyrion, reúne los tres pedazos en el orden que quieras, haz que los niños se reconcilien y vuelve a volarla.
4. **La fiesta secreta.** La familia le esconde a Milo su cumpleaños. Huele de cerca, mezcla olores y recuerda travesuras para descubrirlo. Se entra a la fiesta fingiendo sorpresa o saliendo disparado, y queda un secreto para la noche. Termina con el regalo, un juguete prestado, la falda de la abuela, la foto y una siesta al atardecer.

El avance y las galletas se guardan desde el jardín. Al terminar un capítulo se pasa caminando al siguiente: la puerta de la casa y el portón azul del jardín. La portada permite continuar o elegir capítulo; cada uno se abre al terminar el anterior. En la pausa hay una pista por galleta. Las diez de la casa y el jardín dan un pañuelo a cada perro; las diez del parque, gafas de piloto.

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
| Cambiar de perro (parque) | R | Cambiar | Y |
| Cambiar la vista | V o rueda | Lupa o pellizco | |

Los trucos salen de combinar posturas:

- **Sentarse:** agacharse + hocico arriba.
- **Invitar a jugar:** agacharse + pata.
- **Excavar:** oler + pata.
- **Morder la pelota:** oler junto a ella. Ladrar la suelta.
- **Llamar al otro perro (parque):** ladrar.
- **Reptar:** agacharse y avanzar.

Las teclas se cambian en la pausa (Esc).

## Carpetas

- `index.html`: página, menús e indicadores.
- `src/`: el juego.
  - `milo.js` mueve el esqueleto de los dos perros: patas, lomo, orejas, cola y gestos.
  - `hermano.js` decide qué hace Tyrion.
  - `pelaje.js` da el brillo y el contorno del pelo; `humanos.js`, la piel, la tela y el pelo de las personas.
  - `mundo.js` tiene la casa, los choques y los objetos.
  - `jardin.js` tiene el pasto, las hojas, las flores, el agua y el cielo.
  - `historia.js` tiene el capítulo 1; `capitulo2.js`, el 2.
  - `fase2.js` tiene el capítulo 4 y `cosas.js`, los objetos de la fiesta.
  - `post.js` da el acabado de imagen: desenfoque de fondo, resplandor, viñeta y color.
  - `control.js` y `sonido.js` se ocupan de los controles y del audio.
- `assets/`: modelos y luz ya calculada.
- `blender/`: `milo.blend`, `hermano.blend`, `casa.blend`, `jardin.blend` y los programas que los generan.
- `lib/`: Three.js 0.187.0 (licencia MIT).
- `assets/musica_*.mp3`: cinco piezas propias (la de la fiesta parte de la melodía tradicional de cumpleaños, de 1893) tocadas con muestras CC0 de VSCO 2 Community Edition (Versilian Studios) y la guitarra española de FreePats.
- `assets/canto_*.mp3`: la melodía del cumpleaños (1893, dominio público) tocada con esas mismas muestras.
- `assets/pasos.mp3`: pisadas hechas con sonidos CC0 de Kenney (Impact Sounds).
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
python3 perro.py milo
python3 perro.py hermano   # escultura, texturas de 2048 y esqueleto: unos 6 minutos cada perro
python3 build_casa.py 2048 56     # calcula la luz: varios minutos
python3 build_jardin.py 2048 56   # calcula la luz: varios minutos
python3 luces.py
```

Los modelos, texturas, sonidos y música son propios y se generan con este código. Las fuentes se cargan de Google Fonts; sin conexión, el juego usa las del sistema.
