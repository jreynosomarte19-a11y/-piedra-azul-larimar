<?xml version="1.0" encoding="UTF-8"?>
<!-- Hoja XSLT: transforma datos.xml en tarjetas del catálogo -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/catalogo">
    <p class="resumen">
      Mostrando <xsl:value-of select="count(producto)"/> piezas
      (<xsl:value-of select="count(producto[disponible='si'])"/> disponibles)
    </p>

    <xsl:for-each select="producto">
      <article class="tarjeta" id="{@id}">
        <span class="badge"><xsl:value-of select="categoria"/></span>
        <h3><xsl:value-of select="nombre"/></h3>
        <p class="material"><xsl:value-of select="material"/></p>
        <p class="descripcion"><xsl:value-of select="descripcion"/></p>
        <footer>
          <span class="precio">
            <xsl:value-of select="precio/@moneda"/>
            <xsl:text> </xsl:text>
            <xsl:value-of select="precio"/>
          </span>
          <xsl:choose>
            <xsl:when test="disponible='si'">
              <span class="disponible">Disponible</span>
            </xsl:when>
            <xsl:otherwise>
              <span class="agotado">Agotado</span>
            </xsl:otherwise>
          </xsl:choose>
        </footer>
      </article>
    </xsl:for-each>
  </xsl:template>
</xsl:stylesheet>
