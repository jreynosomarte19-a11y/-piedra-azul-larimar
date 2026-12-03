/* ==========================================================
   Piedra Azul Larimar · Comportamiento del sitio
   - Menú móvil
   - Catálogo: lee el XML (incrustado o datos.xml) y arma las tarjetas
   - Validación del formulario de contacto
   ========================================================== */
(function () {
  'use strict';

  const LIMITE_MENSAJE = 500;

  const reglas = {
    nombre: (v) => (v.trim().length >= 3 ? '' : 'Escribe al menos 3 caracteres.'),
    correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? ''
      : 'Ingresa un correo válido, por ejemplo nombre@dominio.com.'),
    telefono: (v) => (v === '' || /^[0-9+()\-\s]{7,20}$/.test(v)
      ? ''
      : 'Usa solo números, espacios, +, - o paréntesis (7 a 20 caracteres).'),
    asunto: (v) => (v ? '' : 'Selecciona un asunto.'),
    mensaje: (v) => {
      const largo = v.trim().length;
      if (largo < 10) return 'El mensaje debe tener al menos 10 caracteres.';
      if (largo > LIMITE_MENSAJE) return `El mensaje no puede superar ${LIMITE_MENSAJE} caracteres.`;
      return '';
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    initAnio();
    initCatalogo();
    initFormulario();
  });

  /* ---------- Menú ---------- */
  function initMenu() {
    const boton = document.querySelector('.menu-toggle');
    const nav = document.getElementById('menu-principal');
    if (!boton || !nav) return;

    boton.addEventListener('click', () => {
      const abierto = nav.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
    });
  }

  /* ---------- Año del pie ---------- */
  function initAnio() {
    const el = document.getElementById('anio');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- Catálogo ---------- */
  async function initCatalogo() {
    const contenedor = document.getElementById('catalogo');
    if (!contenedor) return;
    // El catálogo está escrito directamente en catalog.html para funcionar
    // también en GitHub Pages sin depender de peticiones XML o XSLT.
    if (contenedor.querySelector('.tarjeta')) return;

    try {
      const textoXml = await obtenerTexto('datos', 'datos.xml');
      const xml = new DOMParser().parseFromString(textoXml, 'application/xml');

      if (xml.getElementsByTagName('parsererror').length > 0) {
        throw new Error('Los datos del catálogo tienen errores de sintaxis.');
      }

      renderizarCatalogo(xml, contenedor);
      contenedor.setAttribute('aria-busy', 'false');
    } catch (error) {
      const aviso = document.createElement('p');
      aviso.className = 'error';
      if (window.location.protocol === 'file:') {
        aviso.textContent = 'El catálogo no se pudo cargar. Abre la página desde tu sitio web o usa un servidor local.';
      } else {
        aviso.textContent = 'No fue posible cargar el catálogo. ' + error.message;
      }
      contenedor.replaceChildren(aviso);
      contenedor.setAttribute('aria-busy', 'false');
    }
  }

  function renderizarCatalogo(xml, contenedor) {
    const productos = Array.from(xml.getElementsByTagName('producto'));
    const disponibles = productos.filter((p) => textoDe(p, 'disponible') === 'si').length;

    const resumen = document.createElement('p');
    resumen.className = 'resumen';
    resumen.textContent = `Mostrando ${productos.length} piezas (${disponibles} disponibles)`;

    const tarjetas = productos.map(crearTarjeta);
    contenedor.replaceChildren(resumen, ...tarjetas);
  }

  function crearTarjeta(producto) {
    const disponible = textoDe(producto, 'disponible') === 'si';
    const precioEl = producto.getElementsByTagName('precio')[0];
    const moneda = precioEl ? precioEl.getAttribute('moneda') : '';

    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta';
    tarjeta.id = producto.getAttribute('id') || '';

    tarjeta.appendChild(crearEl('span', 'badge', textoDe(producto, 'categoria')));
    tarjeta.appendChild(crearEl('h3', '', textoDe(producto, 'nombre')));
    tarjeta.appendChild(crearEl('p', 'material', textoDe(producto, 'material')));
    tarjeta.appendChild(crearEl('p', 'descripcion', textoDe(producto, 'descripcion')));

    const pie = document.createElement('footer');
    pie.appendChild(crearEl('span', 'precio', `${moneda} ${textoDe(producto, 'precio')}`.trim()));
    pie.appendChild(disponible
      ? crearEl('span', 'disponible', 'Disponible')
      : crearEl('span', 'agotado', 'Agotado'));
    tarjeta.appendChild(pie);

    return tarjeta;
  }

  function crearEl(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    el.textContent = texto;
    return el;
  }

  function textoDe(padre, etiqueta) {
    const el = padre.getElementsByTagName(etiqueta)[0];
    return el ? el.textContent.trim() : '';
  }

  /* Usa el XML incrustado en la página; si no existe, lo pide al servidor. */
  function obtenerTexto(idIncrustado, ruta) {
    const incrustado = document.getElementById(idIncrustado);
    if (incrustado) return Promise.resolve(incrustado.textContent.trim());
    return cargarTexto(ruta);
  }

  async function cargarTexto(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se encontró ${ruta}.`);
    return respuesta.text();
  }

  /* ---------- Formulario de contacto ---------- */
  function initFormulario() {
    const form = document.getElementById('form-contacto');
    if (!form) return;

    const estado = document.getElementById('estado-form');
    const mensaje = document.getElementById('mensaje');
    const contador = document.getElementById('contador');
    const campos = Array.from(form.querySelectorAll('input[name], select[name], textarea[name]'));

    mensaje.addEventListener('input', () => {
      contador.textContent = `${mensaje.value.length} / ${LIMITE_MENSAJE}`;
    });

    campos.forEach((campo) => {
      campo.addEventListener('blur', () => validarCampo(campo));
      campo.addEventListener('input', () => {
        if (campo.getAttribute('aria-invalid') === 'true') validarCampo(campo);
      });
    });

    form.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const resultados = campos.map((campo) => validarCampo(campo));
      if (!resultados.every(Boolean)) {
        const primerError = campos.find((c) => c.getAttribute('aria-invalid') === 'true');
        estado.textContent = 'Revisa los campos marcados en rojo.';
        estado.className = 'estado fallo';
        if (primerError) primerError.focus();
        return;
      }

      // Envío simulado: aquí conectarías un servicio real (Formspree, backend, etc.).
      estado.textContent = 'Gracias, tu mensaje fue enviado. Te responderemos pronto.';
      estado.className = 'estado ok';
      form.reset();
      contador.textContent = `0 / ${LIMITE_MENSAJE}`;
      campos.forEach((c) => c.removeAttribute('aria-invalid'));
    });

    function validarCampo(campo) {
      const regla = reglas[campo.name];
      const error = regla ? regla(campo.value) : '';
      const span = document.getElementById('err-' + campo.name);

      campo.setAttribute('aria-invalid', String(Boolean(error)));
      if (span) span.textContent = error;
      return !error;
    }
  }
})();
