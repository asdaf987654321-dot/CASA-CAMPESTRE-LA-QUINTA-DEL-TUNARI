/* =========================================================
   LA QUINTA DEL TUNARI - app.js
   Búsqueda y filtros dinámicos (RF01 - HU02)
   ========================================================= */

$(document).ready(function () {

  // ---------- Referencias ----------
  const $tarjetas      = $("#gridServicios .card");
  const $filtroTexto   = $("#filtroTexto");
  const $filtroCat     = $("#filtroCategoria");
  const $filtroEstado  = $("#filtroEstado");
  const $filtroPrecio  = $("#filtroPrecio");
  const $contador      = $("#contadorResultados");
  const $sinResult     = $("#sinResultados");
  const totalServicios = $tarjetas.length;

  // ---------- Función principal de filtrado ----------
  function aplicarFiltros() {
    const texto     = $filtroTexto.val().trim().toLowerCase();
    const categoria = $filtroCat.val();
    const estado    = $filtroEstado.val();
    const rango     = $filtroPrecio.val();

    let visibles = 0;

    $tarjetas.each(function () {
      const $card = $(this);

      const codigo  = ($card.data("codigo")    || "").toString().toLowerCase();
      const nombre  = ($card.data("nombre")    || "").toString().toLowerCase();
      const cat     = ($card.data("categoria") || "").toString();
      const est     = ($card.data("estado")    || "").toString();
      const precio  = parseFloat($card.data("precio")) || 0;

      // 1) Texto: nombre o código
      const okTexto = texto === "" ||
                      nombre.includes(texto) ||
                      codigo.includes(texto);

      // 2) Categoría
      const okCat = categoria === "" || cat === categoria;

      // 3) Estado
      const okEstado = estado === "" || est === estado;

      // 4) Rango de precios
      let okPrecio = true;
      if (rango !== "") {
        const [min, max] = rango.split("-").map(Number);
        okPrecio = precio >= min && precio <= max;
      }

      // Mostrar u ocultar
      if (okTexto && okCat && okEstado && okPrecio) {
        $card.removeClass("oculto");
        visibles++;
      } else {
        $card.addClass("oculto");
      }
    });

    // Contador y mensaje vacío
    if (visibles === 0) {
      $sinResult.removeClass("oculto");
      $contador.text("No se encontraron servicios.");
    } else {
      $sinResult.addClass("oculto");
      $contador.text(`Mostrando ${visibles} de ${totalServicios} servicios.`);
    }
  }

  // ---------- Eventos dinámicos ----------
  $filtroTexto.on("input", aplicarFiltros);       // búsqueda en tiempo real
  $filtroCat.on("change", aplicarFiltros);
  $filtroEstado.on("change", aplicarFiltros);
  $filtroPrecio.on("change", aplicarFiltros);

  // ---------- Limpiar filtros ----------
  function limpiarFiltros() {
    $filtroTexto.val("");
    $filtroCat.val("");
    $filtroEstado.val("");
    $filtroPrecio.val("");
    aplicarFiltros();
  }

  $("#btnLimpiarFiltros").on("click", limpiarFiltros);
  $("#btnRestablecer").on("click", limpiarFiltros);

  // ---------- Inicialización ----------
  aplicarFiltros();

});