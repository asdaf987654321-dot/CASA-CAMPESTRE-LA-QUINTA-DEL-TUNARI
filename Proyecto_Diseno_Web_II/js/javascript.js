$(document).ready(function () {


    /* parte parq muestre usuario activo*/
  const usuarioActivo = JSON.parse(localStorage.getItem('usuarioActivo')) || null;

  if (usuarioActivo) {
    $('#usuarioInfo').html('<i class="bi bi-person-circle"></i> ' + usuarioActivo.nombre);
  } else {
    $('#usuarioInfo').html('<i class="bi bi-person-circle"></i> Invitado');
  }

  if (usuarioActivo && usuarioActivo.rol === 'admin') {
    $('#btnAdminHeader').show();
    $('#btnMiReservaHeader').hide();
  } else {
    $('#btnAdminHeader').hide();
    $('#btnMiReservaHeader').show();
  }

  /* cierre de sesion*/
  $('#btnCerrarSesion').on('click', function () {
    if (confirm('¿Cerrar sesión?')) {
      localStorage.removeItem('usuarioActivo');
      const enCliente = window.location.pathname.indexOf('/cliente/') !== -1;
      window.location.href = enCliente ? '../login/login.html' : 'login/login.html';
    }
  });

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

  let reserva = JSON.parse(localStorage.getItem('reserva')) || [];

  function mostrarToast(mensaje, tipo) {
    tipo = tipo || "ok";
    const $toast = $('<div class="toast"></div>')
      .addClass("toast-" + tipo)
      .text(mensaje);
    $('body').append($toast);
    setTimeout(function () { $toast.addClass("toast-visible"); }, 10);
    setTimeout(function () {
      $toast.removeClass("toast-visible");
      setTimeout(function () { $toast.remove(); }, 300);
    }, 2200);
  }

  function actualizarBotones() {
    $('#gridServicios .card').each(function () {
      const $card  = $(this);
      const codigo = $card.attr('data-codigo');
      const cupos  = parseInt($card.attr('data-cupos'), 10) || 0;
      const estado = $card.attr('data-estado');
      const $btn   = $card.find('.btn-agregar');

      if (estado === 'agotado' || cupos === 0) {
        $btn.prop('disabled', true).text('Agotado');
        return;
      }

      const enReserva = reserva.find(function (i) { return i.codigo === codigo; });
      if (enReserva && enReserva.cantidad >= cupos) {
        $btn.prop('disabled', true).text('Cupo maximo alcanzado');
      } else {
        $btn.prop('disabled', false).text('+ Agregar');
      }
    });
  }

  $(document).on('click', '.btn-agregar', function (e) {
    e.stopPropagation();
    const $btn   = $(this);
    const $c     = $btn.closest('.card');
    const codigo = $c.attr('data-codigo');
    const cupos  = parseInt($c.attr('data-cupos'), 10) || 0;
    const estado = $c.attr('data-estado');

    if (estado === 'agotado' || cupos <= 0) {
      mostrarToast('Este servicio esta agotado', 'error');
      return;
    }

    const existente = reserva.find(function (i) { return i.codigo === codigo; });

    if (existente) {
      if (existente.cantidad >= cupos) {
        mostrarToast('Ya alcanzaste el maximo de cupos', 'warn');
        return;
      }
      existente.cantidad++;
      mostrarToast(existente.nombre + ' (x' + existente.cantidad + ')', 'ok');
    } else {
      reserva.push({
        codigo: codigo,
        nombre: $c.attr('data-nombre'),
        precio: parseFloat($c.attr('data-precio')),
        cupos: cupos,
        cantidad: 1
      });
      mostrarToast($c.attr('data-nombre') + ' agregado', 'ok');
    }

    const textoOriginal = $btn.text();
    $btn.text('Agregado').prop('disabled', true);
    setTimeout(function () {
      $btn.text(textoOriginal).prop('disabled', false);
      actualizarBotones();
    }, 900);

    renderReserva();
  });

  /* ---------- Render de la reserva ---------- */
  function renderReserva() {
    // Si no hay panel de reserva en esta página (ej. catalogo.html), solo actualizamos contador y guardamos
    if ($('#listaReserva').length === 0) {
      const totalHeader = reserva.reduce(function (a, b) { return a + b.cantidad; }, 0);
      $('#contadorReserva').text(totalHeader);
      localStorage.setItem('reserva', JSON.stringify(reserva));
      return;
    }

    const $lista = $('#listaReserva').empty();

    if (reserva.length === 0) {
      $lista.html('<p>Tu reserva esta vacia.</p>');
    } else {
      reserva.forEach(function (item, i) {
        $lista.append(
          '<div class="item-reserva" data-index="' + i + '">' +
            '<strong>' + item.nombre + ' (' + item.codigo + ')</strong>' +
            '<span>Precio unitario: Bs ' + item.precio.toFixed(2) + '</span>' +
            '<div>' +
              '<button class="menos">-</button>' +
              '<span class="num">' + item.cantidad + '</span>' +
              '<button class="mas">+</button>' +
            '</div>' +
            '<span>Bs ' + (item.precio * item.cantidad).toFixed(2) + '</span>' +
            '<button class="eliminar">Eliminar</button>' +
          '</div>'
        );
      });
    }
    recalcular();
    actualizarBotones();
  }

  function recalcular() {
    let subtotal = 0;
    reserva.forEach(function (i) { subtotal += i.precio * i.cantidad; });

    const descuento = subtotal > 500 ? subtotal * 0.10 : 0;
    const total = subtotal - descuento;
    const cantidadTotal = reserva.reduce(function (a, b) { return a + b.cantidad; }, 0);

    if ($('#subtotal').length) $('#subtotal').text('Bs ' + subtotal.toFixed(2));
    if ($('#descuento').length) $('#descuento').text('- Bs ' + descuento.toFixed(2));
    if ($('#total').length) $('#total').text('Bs ' + total.toFixed(2));
    if ($('#contadorPanel').length) $('#contadorPanel').text(cantidadTotal);
    $('#contadorReserva').text(cantidadTotal);

    localStorage.setItem('reserva', JSON.stringify(reserva));
  }

  $(document).on('click', '.mas', function () {
    const i = $(this).closest('.item-reserva').data('index');
    if (reserva[i].cantidad < reserva[i].cupos) {
      reserva[i].cantidad++;
      renderReserva();
    } else {
      mostrarToast('No puedes superar los cupos disponibles', 'warn');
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

  /* ---------- Confirmar y Vaciar reserva ---------- */
  $(document).on('click', '#btnVaciarReserva', function () {
    if (reserva.length === 0) {
      mostrarToast('Tu reserva ya esta vacia', 'warn');
      return;
    }
    reserva = [];
    localStorage.setItem('reserva', JSON.stringify(reserva));
    renderReserva();
    $('#mensajeConfirmacion').addClass('oculto').empty();
    mostrarToast('Reserva vaciada', 'ok');
  });

  $(document).on('click', '#btnConfirmarReserva', function () {
    if (reserva.length === 0) {
      mostrarToast('Agrega al menos un servicio antes de confirmar', 'warn');
      return;
    }

    const totalTexto = $('#total').text();
    const cantidadTotal = reserva.reduce(function (a, b) { return a + b.cantidad; }, 0);

    const html =
      '<h3><i class="bi bi-check-circle-fill"></i> ¡Reserva confirmada!</h3>' +
      '<p>Gracias por tu reserva. Hemos registrado <strong>' + cantidadTotal +
      '</strong> item(s) por un total de <strong>' + totalTexto + '</strong>.</p>' +
      '<p>Nos pondremos en contacto contigo para coordinar el pago y la fecha.</p>';

    $('#mensajeConfirmacion').removeClass('oculto').html(html);
    mostrarToast('¡Reserva confirmada!', 'ok');
  });

  /* ---------- Inicializar reserva en la página actual ---------- */
  renderReserva();

  // CARRUSEL 
  const $heroCarousel = $('#heroCarousel');

  if ($heroCarousel.length > 0) {
    const $slides = $heroCarousel.find('.slide');
    const totalSlides = $slides.length;
    let actual = 0;
    let intervalo;
    for (let i = 0; i < totalSlides; i++) {
      $('#carouselIndicators').append(
        '<button class="indicator' + (i === 0 ? ' active' : '') + '" data-index="' + i + '"></button>'
      );
    }
    const $indicadores = $('#carouselIndicators .indicator');

    function mostrarSlide(index) {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      actual = index;

      $slides.removeClass('active').eq(actual).addClass('active');
      $indicadores.removeClass('active').eq(actual).addClass('active');
    }

    function siguiente() { mostrarSlide(actual + 1); }
    function anterior()  { mostrarSlide(actual - 1); }

    $('#nextSlide').on('click', function () {
      siguiente();
      reiniciarAuto();
    });

    $('#prevSlide').on('click', function () {
      anterior();
      reiniciarAuto();
    });

    $indicadores.on('click', function () {
      mostrarSlide($(this).data('index'));
      reiniciarAuto();
    });

    function iniciarAuto() {
      intervalo = setInterval(siguiente, 5000);
    }

    function reiniciarAuto() {
      clearInterval(intervalo);
      iniciarAuto();
    }

    iniciarAuto();
  }

  const reservaHeader = JSON.parse(localStorage.getItem('reserva')) || [];
  const totalHeader = reservaHeader.reduce((a, b) => a + b.cantidad, 0);
  $('#contadorReserva').text(totalHeader);

});