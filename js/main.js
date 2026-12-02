/* ==========================================================
   Piedra Azul Larimar · Comportamiento del sitio
   - Menú móvil
   - Carga del catálogo XML + XSLT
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

  /* ---------- Catálogo dinámico ---------- */
  async function initCatalogo() {
    const contenedor = document.getElementById('catalogo');
    if (!contenedor) return;

    try {
      // Usa los datos incrustados en la página; si no existen, los pide al servidor.
      const [xmlTexto, xslTexto] = await Promise.all([
        obtenerTexto('datos', 'datos.xml'),
        obtenerTexto('estilo-xsl', 'catalogo.xsl')
      ]);

      const parser = new DOMParser();
      const xml = parser.parseFromString(xmlTexto, 'application/xml');
      const xsl = parser.parseFromString(xslTexto, 'application/xml');

      if (xml.querySelector('parsererror') || xsl.querySelector('parsererror')) {
        throw new Error('El XML o la hoja XSLT tienen errores de sintaxis.');
      }

      const procesador = new XSLTProcessor();
      procesador.importStylesheet(xsl);
      const fragmento = procesador.transformToFragment(xml, document);

      contenedor.replaceChildren(fragmento);
      contenedor.setAttribute('aria-busy', 'false');
    } catch (error) {
      const aviso = document.createElement('p');
      aviso.className = 'error';
      if (window.location.protocol === 'file:') {
        aviso.textContent = 'El catálogo no se puede abrir con doble clic. Súbelo a tu sitio web (GitHub Pages) o usa un servidor local.';
      } else {
        aviso.textContent = 'No fue posible cargar el catálogo. ' + error.message;
      }
      contenedor.replaceChildren(aviso);
      contenedor.setAttribute('aria-busy', 'false');
    }
  }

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
