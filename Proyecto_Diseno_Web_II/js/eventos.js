/* =========================================================
   EVENTOS Y PROMOCIONES - eventos.js
   ========================================================= */

$(document).ready(function () {

  const esEventos = $('#gridEventos').length > 0;
  const esPromos  = $('#gridPromos').length  > 0;
  if (!esEventos && !esPromos) return;

  const $grid         = esEventos ? $('#gridEventos') : $('#gridPromos');
  const $tarjetas     = $grid.find('.card-evento');
  const $filtroTexto  = esEventos ? $('#filtroTextoEvento')  : $('#filtroTextoPromo');
  const $filtroEstado = esEventos ? $('#filtroEstadoEvento') : $('#filtroEstadoPromo');
  const $contador     = esEventos ? $('#contadorEventos')    : $('#contadorPromos');
  const $sinResult    = esEventos ? $('#sinResultadosEvento'): $('#sinResultadosPromo');
  const $btnLimpiar   = esEventos ? $('#btnLimpiarFiltrosEvento') : $('#btnLimpiarFiltrosPromo');
  const $btnRestable  = esEventos ? $('#btnRestablecerEvento'): $('#btnRestablecerPromo');
  const totalItems    = $tarjetas.length;

  /* ---------- Filtros ---------- */
  function aplicarFiltros() {
    const texto  = ($filtroTexto.val() || '').trim().toLowerCase();
    const estado = $filtroEstado.val() || '';
    let visibles = 0;

    $tarjetas.each(function () {
      const $c = $(this);
      const nombre = ($c.attr('data-nombre') || '').toLowerCase();
      const est    = $c.attr('data-estado') || '';

      const okTexto  = texto === '' || nombre.indexOf(texto) !== -1;
      const okEstado = estado === '' || est === estado;

      if (okTexto && okEstado) {
        $c.removeClass('oculto');
        visibles++;
      } else {
        $c.addClass('oculto');
      }
    });

    if (visibles === 0) {
      $sinResult.removeClass('oculto');
      $contador.text('No se encontraron resultados.');
    } else {
      $sinResult.addClass('oculto');
      $contador.text('Mostrando ' + visibles + ' de ' + totalItems + ' elementos.');
    }
  }

  $filtroTexto.on('input', aplicarFiltros);
  $filtroEstado.on('change', aplicarFiltros);

  function limpiarFiltros() {
    $filtroTexto.val('');
    $filtroEstado.val('');
    aplicarFiltros();
  }
  $btnLimpiar.on('click', limpiarFiltros);
  $btnRestable.on('click', limpiarFiltros);
  aplicarFiltros();

  /* ---------- Reserva (comparte localStorage con javascript.js) ---------- */
  let reserva = JSON.parse(localStorage.getItem('reserva')) || [];

  function mostrarToast(mensaje, tipo) {
    tipo = tipo || 'ok';
    const $toast = $('<div class="toast"></div>')
      .addClass('toast-' + tipo)
      .text(mensaje);
    $('body').append($toast);
    setTimeout(function () { $toast.addClass('toast-visible'); }, 10);
    setTimeout(function () {
      $toast.removeClass('toast-visible');
      setTimeout(function () { $toast.remove(); }, 300);
    }, 2200);
  }

  function guardarYActualizarContador() {
    localStorage.setItem('reserva', JSON.stringify(reserva));
    const total = reserva.reduce(function (a, b) { return a + b.cantidad; }, 0);
    $('#contadorReserva').text(total);
  }

  function actualizarBotones() {
    $tarjetas.each(function () {
      const $c     = $(this);
      const codigo = $c.attr('data-codigo');
      const cupos  = parseInt($c.attr('data-cupos'), 10) || 0;
      const estado = $c.attr('data-estado');
      const $btn   = $c.find('.btn-agregar-evento');

      if (estado === 'agotado' || estado === 'finalizado' || cupos === 0) {
        $btn.prop('disabled', true).text(estado === 'finalizado' ? 'Finalizado' : 'Agotado');
        return;
      }

      const enReserva = reserva.find(function (i) { return i.codigo === codigo; });
      if (enReserva && enReserva.cantidad >= cupos) {
        $btn.prop('disabled', true).text('Cupo máximo alcanzado');
      } else {
        $btn.prop('disabled', false).text('＋ Agregar a mi reserva');
      }
    });
  }

  $(document).on('click', '.btn-agregar-evento', function (e) {
    e.stopPropagation();
    const $btn   = $(this);
    const $c     = $btn.closest('.card-evento');
    const codigo = $c.attr('data-codigo');
    const cupos  = parseInt($c.attr('data-cupos'), 10) || 0;
    const estado = $c.attr('data-estado');

    if (estado === 'agotado' || estado === 'finalizado' || cupos <= 0) {
      mostrarToast('Este elemento no está disponible', 'error');
      return;
    }

    const existente = reserva.find(function (i) { return i.codigo === codigo; });

    if (existente) {
      if (existente.cantidad >= cupos) {
        mostrarToast('Ya alcanzaste el máximo de cupos', 'warn');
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

    guardarYActualizarContador();
  });

  actualizarBotones();
  guardarYActualizarContador();
});