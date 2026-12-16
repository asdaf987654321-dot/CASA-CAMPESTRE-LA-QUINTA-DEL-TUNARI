/* =========================================================
   LA QUINTA DEL TUNARI - javascript.js
   RF01: Búsqueda y filtros dinámicos (HU02)
   RF02 + RF03 + RF04: Reserva, cantidades y totales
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

  /* =======================================================
     RF02 + RF03 + RF04 - RESERVA, CANTIDADES Y TOTALES
     ======================================================= */

  let reserva = JSON.parse(localStorage.getItem('reserva')) || [];

  // RF02: Agregar servicio a la reserva
  $(document).on('click', '.btn-agregar', function (e) {
    e.stopPropagation();
    const $c = $(this).closest('.card');
    const codigo = $c.attr('data-codigo');
    const cupos = parseInt($c.attr('data-cupos'), 10);
    const estado = $c.attr('data-estado');

    if (estado === 'agotado' || cupos <= 0) {
      alert('Este servicio está agotado.');
      return;
    }

    const existente = reserva.find(i => i.codigo === codigo);
    if (existente) {
      if (existente.cantidad < cupos) existente.cantidad++;
      else { alert('No puedes superar los cupos disponibles.'); return; }
    } else {
      reserva.push({
        codigo: codigo,
        nombre: $c.attr('data-nombre'),
        precio: parseFloat($c.attr('data-precio')),
        cupos: cupos,
        cantidad: 1
      });
    }
    renderReserva();
  });

  // Render de la reserva
  function renderReserva() {
    const $lista = $('#listaReserva').empty();

    if (reserva.length === 0) {
      $lista.html('<p>Tu reserva está vacía.</p>');
    } else {
      reserva.forEach((item, i) => {
        $lista.append(`
          <div class="item-reserva" data-index="${i}">
            <strong>${item.nombre} (${item.codigo})</strong>
            <span>Precio unitario: Bs ${item.precio.toFixed(2)}</span>
            <div>
              <button class="menos">−</button>
              <span class="num">${item.cantidad}</span>
              <button class="mas">+</button>
            </div>
            <span>Bs ${(item.precio * item.cantidad).toFixed(2)}</span>
            <button class="eliminar">🗑 Eliminar</button>
          </div>`);
      });
    }
    recalcular();
  }

  // ⭐ RF04: Cálculo de subtotal, descuento y total
  function recalcular() {
    let subtotal = 0;
    reserva.forEach(i => subtotal += i.precio * i.cantidad);

    const descuento = subtotal > 500 ? subtotal * 0.10 : 0;
    const total = subtotal - descuento;
    const cantidadTotal = reserva.reduce((a, b) => a + b.cantidad, 0);

    $('#subtotal').text('Bs ' + subtotal.toFixed(2));
    $('#descuento').text('- Bs ' + descuento.toFixed(2));
    $('#total').text('Bs ' + total.toFixed(2));
    $('#contadorPanel').text(cantidadTotal);
    $('#contadorReserva').text(cantidadTotal);

    localStorage.setItem('reserva', JSON.stringify(reserva));
  }

  // RF03: Ajustar cantidades
  $(document).on('click', '.mas', function () {
    const i = $(this).closest('.item-reserva').data('index');
    if (reserva[i].cantidad < reserva[i].cupos) {
      reserva[i].cantidad++;
      renderReserva();
    } else {
      alert('No puedes superar los cupos disponibles.');
    }
  });

  $(document).on('click', '.menos', function () {
    const i = $(this).closest('.item-reserva').data('index');
    if (reserva[i].cantidad > 1) reserva[i].cantidad--;
    else reserva.splice(i, 1);
    renderReserva();
  });

  $(document).on('click', '.eliminar', function () {
    const i = $(this).closest('.item-reserva').data('index');
    reserva.splice(i, 1);
    renderReserva();
  });

  // Inicializar
  renderReserva();

});