/* =========================================================
   LA QUINTA DEL TUNARI - app.js
   Búsqueda y filtros dinámicos (RF01 - HU02)
   ========================================================= */

$(document).ready(function () {

  const $tarjetas      = $("#gridServicios .card");
  const $filtroTexto   = $("#filtroTexto");
  const $filtroCat     = $("#filtroCategoria");
  const $filtroEstado  = $("#filtroEstado");
  const $filtroPrecio  = $("#filtroPrecio");
  const $contador      = $("#contadorResultados");
  const $sinResult     = $("#sinResultados");
  const totalServicios = $tarjetas.length;

  function aplicarFiltros() {
    const texto     = ($filtroTexto.val() || "").trim().toLowerCase();
    const categoria = $filtroCat.val() || "";
    const estado    = $filtroEstado.val() || "";
    const rango     = $filtroPrecio.val() || "";

    let visibles = 0;

    $tarjetas.each(function () {
      const $card = $(this);

      const codigo = ($card.attr("data-codigo")    || "").toLowerCase();
      const nombre = ($card.attr("data-nombre")    || "").toLowerCase();
      const cat    = ($card.attr("data-categoria") || "");
      const est    = ($card.attr("data-estado")    || "");
      const precio = parseFloat($card.attr("data-precio")) || 0;

      const okTexto = texto === "" ||
                      nombre.indexOf(texto) !== -1 ||
                      codigo.indexOf(texto) !== -1;

      const okCat    = categoria === "" || cat === categoria;
      const okEstado = estado === ""    || est === estado;

      let okPrecio = true;
      if (rango !== "") {
        const partes = rango.split("-");
        const min = parseFloat(partes[0]);
        const max = parseFloat(partes[1]);
        okPrecio = precio >= min && precio <= max;
      }

      if (okTexto && okCat && okEstado && okPrecio) {
        $card.removeClass("oculto");
        visibles++;
      } else {
        $card.addClass("oculto");
      }
    });

    if (visibles === 0) {
      $sinResult.removeClass("oculto");
      $contador.text("No se encontraron servicios.");
    } else {
      $sinResult.addClass("oculto");
      $contador.text("Mostrando " + visibles + " de " + totalServicios + " servicios.");
    }
  }

  $filtroTexto.on("input", aplicarFiltros);
  $filtroCat.on("change", aplicarFiltros);
  $filtroEstado.on("change", aplicarFiltros);
  $filtroPrecio.on("change", aplicarFiltros);

  function limpiarFiltros() {
    $filtroTexto.val("");
    $filtroCat.val("");
    $filtroEstado.val("");
    $filtroPrecio.val("");
    aplicarFiltros();
  }

  $("#btnLimpiarFiltros").on("click", limpiarFiltros);
  $("#btnRestablecer").on("click", limpiarFiltros);

  aplicarFiltros();
});