# MarcaPlano — sitio del arquitecto, panel y portal del cliente

Sitio web estático de un arquitecto que vende planos. No necesita servidor, base de datos ni compilación:
se publica gratis en GitHub Pages y después se le conecta un dominio propio.

```
index.html          Página pública: servicios, portal, video con IA, formas de pago y cotización por WhatsApp
privacidad.html     Política de privacidad (responsable: José Antonio Schulz Montero)
terminos.html       Términos del servicio
config.js           Nombre, WhatsApp, color, repositorio y huella de la contraseña del panel
panel/              Panel del arquitecto (con contraseña): editor 2D/3D, exportaciones y «Publicar al cliente»
cliente/            Portal del cliente: abre un proyecto con enlace + código (solo ver y comentar)
proyectos/          Proyectos publicados, cifrados (demo.json = ejemplo, código CASA-DEMO)
editor/             Código del editor que usan el panel y el portal (css/, js/, lib/)
favicon.svg, share.jpg
assets/             Estilos y scripts de la página pública (Taste Skill, MIT) — no editar
.nojekyll           Para que GitHub Pages publique todo tal cual
```

## Cómo funciona

1. **El cliente cotiza** en la página: tipo de proyecto, comuna, metros, rango de presupuesto y pago
   al contado o en cuotas (3, 6 o 12). Al enviar se abre WhatsApp con el mensaje escrito al número del arquitecto.
2. **El arquitecto entra al panel** (`/panel/`) con su contraseña y dibuja el proyecto.
3. **Publica una versión** con «Publicar al cliente»: se genera `proyectos/<id>.json` cifrado
   (AES-GCM, clave derivada del código de acceso) y un enlace `…/cliente/?p=<id>` que se manda por WhatsApp.
4. **El cliente mira y comenta** en `/cliente/`: plano 2D por piso, 3D, vista realista, todas las versiones,
   y los botones «Comentar» y «Aprobar versión», que abren WhatsApp al arquitecto. No puede editar nada.

## El editor (panel)

- Muros con alto y espesor, habitaciones, puertas (abatir, corredera, portón) y ventanas que se encajan en el muro.
- **Pisos**: hasta 4 plantas; el piso de abajo se ve como guía al dibujar el de arriba; en 3D se apilan con losa.
- Recintos con superficie, cotas automáticas, medición, grilla con ajuste, capas, deshacer/rehacer.
- Catálogo: dormitorio, living, comedor, cocina (encimera, lavaplatos, refrigerador), baño (WC, vanitorio, ducha,
  tina), logia, clóset, escalera, quincho, piscina, terrazas, pasto, árboles y autos.
- **Datos del proyecto**: propietario, dirección, comuna, rol SII, arquitecto y n.º de lámina, más el
  cuadro de superficies por piso, ocupación de suelo y constructibilidad.
- **Exportaciones**: plano a escala en PDF (A3, escala 1:50 a 1:500 con cajetín), **DXF para AutoCAD**
  (metros; capas MUROS, PUERTAS, VENTANAS, RECINTOS, TEXTOS, MOBILIARIO, EXTERIOR, TERRENO), lámina PNG
  con cajetín, archivo del proyecto (.json) e imagen 3D desde la vista Realista.
- Las vistas 3D y realistas son simulaciones para conversar el diseño; los planos válidos son los firmados.

## Contraseña del panel

- La contraseña inicial se entrega aparte (no está escrita en ningún archivo: `config.js` solo guarda su huella PBKDF2).
- Se cambia en el panel con el botón del **candado**. Si GitHub está conectado, el panel actualiza `config.js`
  solo; si no, muestra la línea para pegar en `config.js`. Ese botón también cierra la sesión.
- El token de GitHub se guarda **cifrado con la contraseña** en el navegador del arquitecto.
- Es una protección de acceso, no un servidor: lo que realmente protege los proyectos es el cifrado
  y que nadie más tenga el token de GitHub.

## Video recorrido con IA

La página ofrece un video recorrido de la casa generado con inteligencia artificial a partir del anteproyecto.
Se hace con **Higgsfield** (higgsfield.ai), que convierte imágenes en video con varios modelos (Kling, Veo,
Seedance, Wan). Cada generación es un clip corto, así que el recorrido se arma con varias tomas: llegada,
living, cocina, patio. Como imágenes de partida sirven las capturas del panel (vista Realista → «Capturar imagen»)
o un render del arquitecto. El video se entrega al
cliente por WhatsApp o en el portal. Los términos ya dicen que es una representación ilustrativa.

## Fotos de la página

Son fotos de Unsplash (licencia gratuita, uso comercial permitido) que se cargan desde su servidor:
Frames For Your Heart, Salman Saqib, Pedro Miranda, Michael Brown, Daniel McCullough, Caroline Badran,
GN Group, Minh Pham, Felix y Clay Banks. Para cambiarlas, busca `images.unsplash.com` en `index.html`
y reemplaza el código `photo-…` por el de otra foto, o pon una foto propia en una carpeta `img/`.
Lo ideal es reemplazarlas por fotos de obras reales del arquitecto.

## Publicarlo en GitHub Pages

Está en el repositorio `tszenit/marcaplano`, rama `main`. Para activarlo: **Settings → Pages →
Deploy from a branch → `main` / `(root)` → Save**. Queda en `https://tszenit.github.io/marcaplano/`.

### Para que la dirección sea `marcaplano.github.io`

GitHub solo da `nombre.github.io` a una **cuenta u organización** que se llame así:

1. Crea una organización gratis llamada `marcaplano` (github.com → **+ → New organization → Free**).
2. En `tszenit/marcaplano`: **Settings → General → Danger Zone → Transfer** → a `marcaplano`.
3. Ya en la organización, **Settings → General → Repository name** → `marcaplano.github.io`.
4. **Settings → Pages → `main` / `(root)`**. Queda en `https://marcaplano.github.io/`.
5. En `config.js` cambia `github: { owner: 'marcaplano', repo: 'marcaplano.github.io', … }`.

### Publicar con un clic desde el panel

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access*: solo este repositorio. *Permissions → Contents: Read and write*. Ponle vencimiento.
3. En el panel: «Publicar al cliente» → «Conectar GitHub» → pega el token → «Probar conexión» → «Guardar».

Sin token, «Publicar» descarga `<id>.json` y hay que subirlo a mano a la carpeta `proyectos/`.

## Al vender la web a un arquitecto

| Qué | Dónde |
|---|---|
| Nombre del estudio, WhatsApp, color, repositorio | `config.js` |
| Nombre y número en los textos | `index.html`, `privacidad.html`, `terminos.html`: reemplaza `MarcaPlano`, `56974345004` y `+56 9 7434 5004` |
| Responsable de los datos y de los términos | `privacidad.html` y `terminos.html`: busca `José Antonio Schulz Montero` |
| Contraseña del panel | Botón del candado en el panel (entrégale la actual y que la cambie) |
| Horario, comuna, servicios, cuotas, preguntas | `index.html` |
| Fotos | `index.html` (ver «Fotos de la página») |
| Proyecto de ejemplo | `proyectos/demo.json` (bórralo si no lo quiere) |

## Dominio propio (lo compra el arquitecto después)

1. Inscribe el dominio en **nic.cl** a nombre del arquitecto.
2. En el repositorio: **Settings → Pages → Custom domain** → `suestudio.cl`; activa *Enforce HTTPS*.
3. Apunta el dominio a GitHub Pages: registros `A` a `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153` y `CNAME www` → `<usuario>.github.io`.
4. En `config.js` pon `siteUrl: 'https://suestudio.cl/'`.
5. En `index.html` agrega el `<link rel="canonical">` (hay un comentario donde va) y cambia `og:image`
   a la URL completa de `share.jpg`.

## Probarlo en tu computador

```bash
python3 -m http.server 8080
# http://localhost:8080  ·  /panel/  ·  /cliente/?p=demo
```

## Licencias

Ver `THIRD_PARTY_LICENSES.md`: React, three.js, htm y Taste Skill permiten uso comercial;
conserva ese archivo al entregar o vender el sitio.
