/* =========================================================
   EVENTOS Y PROMOCIONES - eventos.js
   - Eventos: filtros + modal detalle (sin reservas)
   - Promociones: filtros + agregar a reserva (localStorage)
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

  /* =======================================================
     FILTROS
     ======================================================= */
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

  /* =======================================================
     RESERVA (SOLO PROMOCIONES)
     ======================================================= */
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
    if (!esPromos) return; // solo promociones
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
    if (!esPromos) return; // eventos no agregan a reserva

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

  if (esPromos) {
    actualizarBotones();
    guardarYActualizarContador();
  }

  /* =======================================================
     MODAL DETALLE (SOLO EVENTOS)
     ======================================================= */
  if (esEventos) {
    $grid.on('click', '.card-evento', function () {
      const $c = $(this);

      const codigo      = $c.attr('data-codigo') || '';
      const nombre      = $c.attr('data-nombre') || '';
      const estado      = $c.attr('data-estado') || '';
      const fecha       = $c.attr('data-fecha') || '';
      const precio      = parseFloat($c.attr('data-precio')) || 0;
      const cupos       = $c.attr('data-cupos') || '0';
      const imagen      = $c.attr('data-imagen') || $c.find('img').attr('src') || '';
      const descripcion = $c.attr('data-descripcion') || '';

      let fechaFmt = fecha;
      if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        const p = fecha.split('-');
        fechaFmt = p[2] + '/' + p[1] + '/' + p[0];
      }

      const precioTexto = precio === 0 ? 'Gratis' : 'Bs ' + precio.toFixed(2);

      $('#modalEventoImg').attr('src', imagen).attr('alt', nombre);
      $('#modalEventoNombre').text(nombre);
      $('#modalEventoMeta').text('Código: ' + codigo + ' · Fecha: ' + fechaFmt + ' · Estado: ' + estado);
      $('#modalEventoDesc').text(descripcion);
      $('#modalEventoPrecio').text(precioTexto);
      $('#modalEventoCupos').text('Cupos disponibles: ' + cupos);
      $('#modalEventoDetalle').addClass('visible');
    });

    $('#btnCerrarModalEvento').on('click', function () {
      $('#modalEventoDetalle').removeClass('visible');
    });

    $('#modalEventoDetalle').on('click', function (e) {
      if (e.target === this) $(this).removeClass('visible');
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape') $('#modalEventoDetalle').removeClass('visible');
    });
  }

});