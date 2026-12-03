# Piedra Azul Larimar · Proyecto final de Diseño de Páginas y Aplicaciones Web I

Sitio web de cuatro páginas con HTML5 semántico, CSS externo, catálogo dinámico generado con XML + XSLT y validación de formulario.

## Estructura

```
piedra-azul-larimar/
├── index.html        Inicio
├── about.html        Nosotros (incluye tabla accesible)
├── catalog.html      Catálogo generado desde datos.xml con XSLT
├── contact.html      Formulario con validación
├── css/styles.css    Hoja de estilos externa (variables, Flexbox, Grid, responsive, animaciones)
├── js/main.js        Menú móvil, carga XSLT y validación del formulario
├── datos.xml         7 registros de productos
├── catalogo.dtd      DTD que valida datos.xml
└── catalogo.xsl      Hoja XSLT que genera el catálogo
```

## Probar en local

El catálogo carga archivos con `fetch`, así que no funciona abriendo el HTML con doble clic. Usa un servidor local:

```bash
cd piedra-azul-larimar
python -m http.server 8000
```

Luego abre `http://localhost:8000` en el navegador.

## Validar el XML contra el DTD

```bash
xmllint --noout --dtdvalid catalogo.dtd datos.xml
```

Si el resultado es `datos.xml validates`, el XML cumple el DTD. Esa salida sirve como evidencia para la sustentación.

## Publicar en GitHub Pages

1. Crea un repositorio público en GitHub, por ejemplo `piedra-azul-larimar`.
2. Sube todos los archivos a la raíz del repositorio (no dentro de una subcarpeta).
3. Ve a **Settings → Pages**, selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
4. Espera un par de minutos y abre el enlace que aparece, con el formato `https://tu-usuario.github.io/piedra-azul-larimar/`.
5. Navega las cuatro páginas y el catálogo en línea para confirmar que todo funciona.
6. Haz commits frecuentes durante el desarrollo: son evidencia del proceso.

## Checklist de la rúbrica

- [ ] Etiquetas semánticas en las 4 páginas (`header`, `nav`, `main`, `section`, `article`, `footer`)
- [ ] Formulario con validación nativa y JavaScript, mensajes de error claros
- [ ] Tabla con `thead`, `tbody`, `scope` y `caption`
- [ ] CSS externo con variables en `:root`
- [ ] Flexbox y Grid en el layout
- [ ] Responsive con 3 breakpoints (600px, 900px, 1200px)
- [ ] Transiciones y animaciones CSS
- [ ] `datos.xml` con 7 registros, validado contra `catalogo.dtd`
- [ ] Catálogo generado con `catalogo.xsl`
- [ ] Sitio publicado en GitHub Pages, con todos los enlaces internos funcionando

## Guion sugerido para el video (3 minutos)

1. **0:00 – 0:30** Presentación: nombre, carrera, nombre del proyecto y una frase sobre la idea.
2. **0:30 – 1:20** Recorrido por la página de inicio y la de Nosotros, mostrando la tabla accesible y las variables CSS en `styles.css`.
3. **1:20 – 2:10** Catálogo: explica que `datos.xml` guarda los datos, `catalogo.xsl` define cómo se muestran y `main.js` las une.
4. **2:10 – 2:40** Formulario: envía datos inválidos para mostrar los mensajes, luego uno válido.
5. **2:40 – 3:00** Responsive: reduce la ventana o usa las herramientas de desarrollador para mostrar móvil y escritorio, y cierra con el enlace de GitHub Pages.

Antes de entregar, abre el enlace del video y el de GitHub Pages en una ventana de incógnito.

Sitio publicado con GitHub Pages. Catálogo: https://jreynosomarte19-a11y.github.io/-piedra-azul-larimar/catalog.html
