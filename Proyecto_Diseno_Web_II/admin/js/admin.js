/* =========================================================
   LA QUINTA DEL TUNARI - admin.js
   Modulo administrativo completo (sin login)
   ========================================================= */

$(function () {

  /* =======================================================
     UTILIDADES
     ======================================================= */
  function leer(clave) {
    return JSON.parse(localStorage.getItem(clave) || "[]");
  }
  function guardar(clave, datos) {
    localStorage.setItem(clave, JSON.stringify(datos));
  }

  function mostrarToast(mensaje, tipo) {
    tipo = tipo || "ok";
    const $toast = $('<div class="toast"></div>')
      .addClass("toast-" + tipo)
      .text(mensaje);
    $("body").append($toast);
    setTimeout(function () { $toast.addClass("toast-visible"); }, 10);
    setTimeout(function () {
      $toast.removeClass("toast-visible");
      setTimeout(function () { $toast.remove(); }, 300);
    }, 2200);
  }

  function escapar(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function badgeEstado(estado) {
    const mapa = {
      "disponible": "badge-disponible",
      "agotado": "badge-agotado",
      "pendiente": "badge-pendiente",
      "confirmada": "badge-confirmada",
      "cancelada": "badge-cancelada",
      "completada": "badge-completada",
      "activo": "badge-activo",
      "inactivo": "badge-inactivo",
      "activa": "badge-activo",
      "inactiva": "badge-inactivo"
    };
    const clase = mapa[estado] || "badge-inactivo";
    return '<span class="badge ' + clase + '">' + escapar(estado) + "</span>";
  }

  /* =======================================================
     SEED - datos de ejemplo (util para probar)
     ======================================================= */
  function cargarDatosEjemplo() {
    // Servicios (los 6 del catalogo actual)
    const servicios = [
      { codigo: "S001", nombre: "Almuerzo Familiar", categoria: "Gastronomía",
        estado: "disponible", precio: 45.00, cupos: 50,
        descripcion: "Almuerzo completo para 4 personas con entrada, segundo y postre.",
        imagen: "img/servicios/almuerzo.jpeg" },
      { codigo: "S002", nombre: "Parrillada Completa", categoria: "Gastronomía",
        estado: "disponible", precio: 180.00, cupos: 10,
        descripcion: "Parrillada para 4 personas, carbon incluido.",
        imagen: "img/servicios/parrilla.jpeg" },
      { codigo: "S003", nombre: "Acceso Piscina", categoria: "Recreación",
        estado: "disponible", precio: 25.00, cupos: 80,
        descripcion: "Acceso a piscina durante todo el dia.",
        imagen: "img/servicios/piscina.jpeg" },
      { codigo: "S004", nombre: "Paquete Cumpleaños", categoria: "Eventos",
        estado: "disponible", precio: 850.00, cupos: 3,
        descripcion: "Salon decorado, torta, refrigerio y animacion por 3 horas.",
        imagen: "img/servicios/cumpleaños.jpeg" },
      { codigo: "S005", nombre: "Cancha de Futbol", categoria: "Recreación",
        estado: "disponible", precio: 60.00, cupos: 8,
        descripcion: "Alquiler de cancha de grass sintetico por 1 hora.",
        imagen: "img/servicios/futbol.jpeg" },
      { codigo: "S010", nombre: "Paseo a Caballo", categoria: "Recreación",
        estado: "agotado", precio: 40.00, cupos: 0,
        descripcion: "Paseo guiado de 30 minutos por los alrededores.",
        imagen: "img/servicios/paseocaballo.jpeg" }
    ];

    const eventos = [
      { id: "E001", nombre: "Festival gastronomico cochabambino",
        descripcion: "Muestra de platos tipicos de la region.",
        fecha: "2026-12-20", hora: "12:00", precio: 80, cupos: 60,
        estado: "activo", imagen: "img/eventos/festival.jpeg" },
      { id: "E002", nombre: "Domingo familiar",
        descripcion: "Actividades recreativas para toda la familia.",
        fecha: "2026-12-22", hora: "10:00", precio: 50, cupos: 100,
        estado: "activo", imagen: "img/eventos/domingo.jpeg" },
      { id: "E003", nombre: "Musica en vivo",
        descripcion: "Presentacion de grupos locales.",
        fecha: "2026-12-28", hora: "19:00", precio: 60, cupos: 80,
        estado: "activo", imagen: "img/eventos/musica.jpeg" }
    ];

    const promociones = [
      { id: "P001", nombre: "Descuento en almuerzos familiares",
        descripcion: "10% de descuento en almuerzos para grupos de 4 o mas.",
        descuento: 10, fechaInicio: "2026-12-01", fechaFin: "2026-12-31",
        estado: "activa" },
      { id: "P002", nombre: "Paquete piscina y almuerzo",
        descripcion: "Piscina + almuerzo por Bs 60.",
        descuento: 15, fechaInicio: "2026-12-01", fechaFin: "2026-12-31",
        estado: "activa" }
    ];

    // Reservas de ejemplo (para probar dashboard y reportes)
    const reservas = [
      {
        codigo: "R-1001", cliente: "Juan Perez", telefono: "70012345",
        correo: "juan@correo.com", fecha: "2026-12-20", hora: "12:00",
        personas: 4,
        servicios: [
          { codigo: "S001", nombre: "Almuerzo Familiar", precio: 45, cantidad: 2 },
          { codigo: "S003", nombre: "Acceso Piscina", precio: 25, cantidad: 4 }
        ],
        subtotal: 190, descuento: 0, total: 190,
        estado: "pendiente", fechaRegistro: "2026-12-15T10:00:00"
      },
      {
        codigo: "R-1002", cliente: "Maria Lopez", telefono: "70098765",
        correo: "maria@correo.com", fecha: "2026-12-22", hora: "13:00",
        personas: 6,
        servicios: [
          { codigo: "S002", nombre: "Parrillada Completa", precio: 180, cantidad: 1 },
          { codigo: "S004", nombre: "Paquete Cumpleaños", precio: 850, cantidad: 1 }
        ],
        subtotal: 1030, descuento: 103, total: 927,
        estado: "confirmada", fechaRegistro: "2026-12-15T11:00:00"
      },
      {
        codigo: "R-1003", cliente: "Carlos Rojas", telefono: "71234567",
        correo: "carlos@correo.com", fecha: "2026-12-28", hora: "20:00",
        personas: 2,
        servicios: [
          { codigo: "S003", nombre: "Acceso Piscina", precio: 25, cantidad: 2 }
        ],
        subtotal: 50, descuento: 0, total: 50,
        estado: "completada", fechaRegistro: "2026-12-15T12:00:00"
      }
    ];

    guardar("servicios", servicios);
    guardar("eventos", eventos);
    guardar("promociones", promociones);
    guardar("reservas", reservas);
  }

  /* =======================================================
     DASHBOARD
     ======================================================= */
  if ($("#indServicios").length) {

    function pintarDashboard() {
      const servicios = leer("servicios");
      const reservas  = leer("reservas");
      const eventos   = leer("eventos");

      const disponibles = servicios.filter(function (s) {
        return s.estado === "disponible" && parseInt(s.cupos, 10) > 0;
      }).length;
      $("#indServicios").text(disponibles);

      const pendientes = reservas.filter(function (r) {
        return r.estado === "pendiente";
      }).length;
      $("#indPendientes").text(pendientes);

      const activos = eventos.filter(function (ev) {
        return ev.estado === "activo";
      }).length;
      $("#indEventos").text(activos);

      let importe = 0;
      reservas.forEach(function (r) {
        if (r.estado !== "cancelada") importe += parseFloat(r.total || 0);
      });
      $("#indImporte").text("Bs " + importe.toFixed(2));

      const conteo = {};
      reservas.forEach(function (r) {
        if (r.estado === "cancelada") return;
        (r.servicios || []).forEach(function (s) {
          conteo[s.nombre] = (conteo[s.nombre] || 0) + s.cantidad;
        });
      });

      const top = Object.keys(conteo)
        .map(function (k) { return { nombre: k, cantidad: conteo[k] }; })
        .sort(function (a, b) { return b.cantidad - a.cantidad; })
        .slice(0, 5);

      const $lista = $("#listaTopServicios").empty();
      if (top.length === 0) {
        $lista.html("<li>Sin datos aun. Carga datos de ejemplo o registra reservas.</li>");
      } else {
        top.forEach(function (t) {
          $lista.append("<li>" + escapar(t.nombre) + ": <strong>" +
            t.cantidad + "</strong> reservas</li>");
        });
      }
    }

    pintarDashboard();

    $("#btnSeed").on("click", function () {
      cargarDatosEjemplo();
      mostrarToast("Datos de ejemplo cargados", "ok");
      pintarDashboard();
    });

    $("#btnReset").on("click", function () {
      if (confirm("Esto borrara todos los datos de servicios, reservas, eventos y promociones. Continuar?")) {
        localStorage.removeItem("servicios");
        localStorage.removeItem("reservas");
        localStorage.removeItem("eventos");
        localStorage.removeItem("promociones");
        mostrarToast("Datos borrados", "warn");
        pintarDashboard();
      }
    });
  }

  /* =======================================================
     SERVICIOS - CRUD
     ======================================================= */
  if ($("#tablaServicios").length) {

    function pintarServicios() {
      const servicios  = leer("servicios");
      const texto      = ($("#buscarServicio").val() || "").trim().toLowerCase();
      const categoria  = $("#filtroCategoriaAdmin").val() || "";
      const estado     = $("#filtroEstadoAdmin").val() || "";

      const filtrados = servicios.filter(function (s) {
        const okTexto = texto === "" ||
          s.nombre.toLowerCase().indexOf(texto) !== -1 ||
          s.codigo.toLowerCase().indexOf(texto) !== -1;
        const okCat    = categoria === "" || s.categoria === categoria;
        const okEstado = estado === "" || s.estado === estado;
        return okTexto && okCat && okEstado;
      });

      const $tbody = $("#tablaServicios").empty();

      if (filtrados.length === 0) {
        $tbody.append('<tr><td colspan="7" style="text-align:center;padding:1.2rem;color:#888;">' +
          'No hay servicios. Carga datos de ejemplo desde el dashboard o crea uno nuevo.</td></tr>');
        return;
      }

      filtrados.forEach(function (s) {
        $tbody.append(
          "<tr>" +
            "<td>" + escapar(s.codigo) + "</td>" +
            "<td>" + escapar(s.nombre) + "</td>" +
            "<td>" + escapar(s.categoria) + "</td>" +
            "<td>Bs " + parseFloat(s.precio).toFixed(2) + "</td>" +
            "<td>" + parseInt(s.cupos, 10) + "</td>" +
            "<td>" + badgeEstado(s.estado) + "</td>" +
            '<td class="acciones-celda">' +
              '<button class="btn-chico" data-editar="' + escapar(s.codigo) + '">Editar</button>' +
              '<button class="btn-peligro" data-eliminar="' + escapar(s.codigo) + '">Eliminar</button>' +
            "</td>" +
          "</tr>"
        );
      });
    }

    function abrirModalServicio(codigo) {
      $("#modalServicio").fadeIn(150);

      if (codigo) {
        const s = leer("servicios").find(function (x) { return x.codigo === codigo; });
        if (!s) return;

        $("#modalServicioTitulo").text("Editar servicio");
        $("#servicioEditando").val(s.codigo);
        $("#srvCodigo").val(s.codigo).prop("disabled", true);
        $("#srvNombre").val(s.nombre);
        $("#srvCategoria").val(s.categoria);
        $("#srvPrecio").val(s.precio);
        $("#srvCupos").val(s.cupos);
        $("#srvEstado").val(s.estado);
        $("#srvImagen").val(s.imagen);
        $("#srvDescripcion").val(s.descripcion);
      } else {
        $("#modalServicioTitulo").text("Nuevo servicio");
        $("#servicioEditando").val("");
        $("#srvCodigo").val("").prop("disabled", false);
        $("#srvNombre").val("");
        $("#srvCategoria").val("Gastronomía");
        $("#srvPrecio").val("");
        $("#srvCupos").val("");
        $("#srvEstado").val("disponible");
        $("#srvImagen").val("");
        $("#srvDescripcion").val("");
      }
    }

    function cerrarModalServicio() {
      $("#modalServicio").fadeOut(150);
    }

    $("#btnNuevoServicio").on("click", function () { abrirModalServicio(); });
    $("#btnCerrarModalServicio").on("click", cerrarModalServicio);
    $("#modalServicio").on("click", function (e) {
      if (e.target === this) cerrarModalServicio();
    });

    $(document).on("click", "[data-editar]", function () {
      abrirModalServicio($(this).attr("data-editar"));
    });

    $(document).on("click", "[data-eliminar]", function () {
      const codigo = $(this).attr("data-eliminar");
      if (confirm("Eliminar el servicio " + codigo + "?")) {
        const servicios = leer("servicios").filter(function (s) { return s.codigo !== codigo; });
        guardar("servicios", servicios);
        mostrarToast("Servicio eliminado", "warn");
        pintarServicios();
      }
    });

    $("#formServicio").on("submit", function (e) {
      e.preventDefault();

      const editando = $("#servicioEditando").val();
      const codigo   = $("#srvCodigo").val().trim();
      const nombre   = $("#srvNombre").val().trim();
      const precio   = parseFloat($("#srvPrecio").val());
      const cupos    = parseInt($("#srvCupos").val(), 10);

      if (!codigo || !nombre || isNaN(precio) || isNaN(cupos)) {
        mostrarToast("Completa todos los campos obligatorios", "error");
        return;
      }

      const servicio = {
        codigo: codigo,
        nombre: nombre,
        categoria: $("#srvCategoria").val(),
        precio: precio,
        cupos: cupos,
        estado: (cupos === 0) ? "agotado" : $("#srvEstado").val(),
        imagen: $("#srvImagen").val().trim(),
        descripcion: $("#srvDescripcion").val().trim()
      };

      const servicios = leer("servicios");

      if (editando) {
        const idx = servicios.findIndex(function (s) { return s.codigo === editando; });
        if (idx !== -1) servicios[idx] = servicio;
        mostrarToast("Servicio actualizado", "ok");
      } else {
        if (servicios.find(function (s) { return s.codigo === codigo; })) {
          mostrarToast("Ya existe un servicio con ese codigo", "error");
          return;
        }
        servicios.push(servicio);
        mostrarToast("Servicio creado", "ok");
      }

      guardar("servicios", servicios);
      cerrarModalServicio();
      pintarServicios();
    });

    $("#buscarServicio").on("input", pintarServicios);
    $("#filtroCategoriaAdmin").on("change", pintarServicios);
    $("#filtroEstadoAdmin").on("change", pintarServicios);

    pintarServicios();
  }

  /* =======================================================
     RESERVAS
     ======================================================= */
  if ($("#tablaReservas").length) {

    function pintarReservas() {
      const reservas = leer("reservas");
      const texto    = ($("#buscarReserva").val() || "").trim().toLowerCase();
      const estado   = $("#filtroEstadoReserva").val() || "";

      const filtradas = reservas.filter(function (r) {
        const okTexto = texto === "" ||
          (r.codigo || "").toLowerCase().indexOf(texto) !== -1 ||
          (r.cliente || "").toLowerCase().indexOf(texto) !== -1;
        const okEstado = estado === "" || r.estado === estado;
        return okTexto && okEstado;
      });

      const $tbody = $("#tablaReservas").empty();

      if (filtradas.length === 0) {
        $tbody.append('<tr><td colspan="8" style="text-align:center;padding:1.2rem;color:#888;">' +
          'No hay reservas registradas.</td></tr>');
        $("#contadorReservas").text("");
        return;
      }

      filtradas.forEach(function (r) {
        const botones = [];
        botones.push('<button class="btn-chico" data-ver="' + escapar(r.codigo) + '">Ver</button>');
        if (r.estado === "pendiente") {
          botones.push('<button class="btn-chico" data-estado="confirmada" data-cod="' + escapar(r.codigo) + '">Confirmar</button>');
          botones.push('<button class="btn-peligro" data-estado="cancelada" data-cod="' + escapar(r.codigo) + '">Cancelar</button>');
        } else if (r.estado === "confirmada") {
          botones.push('<button class="btn-chico" data-estado="completada" data-cod="' + escapar(r.codigo) + '">Completar</button>');
          botones.push('<button class="btn-peligro" data-estado="cancelada" data-cod="' + escapar(r.codigo) + '">Cancelar</button>');
        }

        $tbody.append(
          "<tr>" +
            "<td>" + escapar(r.codigo) + "</td>" +
            "<td>" + escapar(r.cliente) + "</td>" +
            "<td>" + escapar(r.fecha) + "</td>" +
            "<td>" + escapar(r.hora) + "</td>" +
            "<td>" + (r.personas || "-") + "</td>" +
            "<td>Bs " + parseFloat(r.total || 0).toFixed(2) + "</td>" +
            "<td>" + badgeEstado(r.estado) + "</td>" +
            '<td class="acciones-celda">' + botones.join("") + "</td>" +
          "</tr>"
        );
      });

      $("#contadorReservas").text("Mostrando " + filtradas.length + " de " + reservas.length + " reservas.");
    }

    $(document).on("click", "[data-estado]", function () {
      const codigo    = $(this).attr("data-cod");
      const nuevoEst  = $(this).attr("data-estado");
      const reservas  = leer("reservas");
      const idx = reservas.findIndex(function (r) { return r.codigo === codigo; });
      if (idx !== -1) {
        reservas[idx].estado = nuevoEst;
        guardar("reservas", reservas);
        mostrarToast("Reserva " + codigo + ": " + nuevoEst, "ok");
        pintarReservas();
      }
    });

    $(document).on("click", "[data-ver]", function () {
      const codigo = $(this).attr("data-ver");
      const r = leer("reservas").find(function (x) { return x.codigo === codigo; });
      if (!r) return;

      let html = '<p><strong>Codigo:</strong> ' + escapar(r.codigo) + "</p>";
      html += '<p><strong>Cliente:</strong> ' + escapar(r.cliente) + "</p>";
      html += '<p><strong>Telefono:</strong> ' + escapar(r.telefono || "-") + "</p>";
      html += '<p><strong>Correo:</strong> ' + escapar(r.correo || "-") + "</p>";
      html += '<p><strong>Fecha:</strong> ' + escapar(r.fecha) + " a las " + escapar(r.hora) + "</p>";
      html += '<p><strong>Personas:</strong> ' + (r.personas || "-") + "</p>";
      html += "<p><strong>Servicios:</strong></p>";
      html += '<ul style="margin: .3rem 0 .8rem 1.2rem;">';
      (r.servicios || []).forEach(function (s) {
        html += "<li>" + escapar(s.nombre) + " x" + s.cantidad +
          " - Bs " + (s.precio * s.cantidad).toFixed(2) + "</li>";
      });
      html += "</ul>";
      html += '<p><strong>Subtotal:</strong> Bs ' + parseFloat(r.subtotal || 0).toFixed(2) + "</p>";
      html += '<p><strong>Descuento:</strong> - Bs ' + parseFloat(r.descuento || 0).toFixed(2) + "</p>";
      html += '<p><strong>Total:</strong> Bs ' + parseFloat(r.total || 0).toFixed(2) + "</p>";
      html += '<p><strong>Estado:</strong> ' + badgeEstado(r.estado) + "</p>";

      $("#detalleReservaContenido").html(html);
      $("#modalReserva").fadeIn(150);
    });

    $("#btnCerrarModalReserva").on("click", function () { $("#modalReserva").fadeOut(150); });
    $("#modalReserva").on("click", function (e) {
      if (e.target === this) $("#modalReserva").fadeOut(150);
    });

    $("#buscarReserva").on("input", pintarReservas);
    $("#filtroEstadoReserva").on("change", pintarReservas);
    $("#btnLimpiarFiltrosReserva").on("click", function () {
      $("#buscarReserva").val("");
      $("#filtroEstadoReserva").val("");
      pintarReservas();
    });

    pintarReservas();
  }

  /* =======================================================
     EVENTOS - CRUD
     ======================================================= */
  if ($("#tablaEventos").length) {

    function pintarEventos() {
      const eventos = leer("eventos");
      const $tbody = $("#tablaEventos").empty();

      if (eventos.length === 0) {
        $tbody.append('<tr><td colspan="7" style="text-align:center;padding:1.2rem;color:#888;">' +
          'No hay eventos registrados. Crea uno nuevo.</td></tr>');
        return;
      }

      eventos.forEach(function (ev) {
        $tbody.append(
          "<tr>" +
            "<td>" + escapar(ev.nombre) + "</td>" +
            "<td>" + escapar(ev.fecha) + "</td>" +
            "<td>" + escapar(ev.hora) + "</td>" +
            "<td>Bs " + parseFloat(ev.precio || 0).toFixed(2) + "</td>" +
            "<td>" + (ev.cupos || 0) + "</td>" +
            "<td>" + badgeEstado(ev.estado) + "</td>" +
            '<td class="acciones-celda">' +
              '<button class="btn-chico" data-ev-editar="' + escapar(ev.id) + '">Editar</button>' +
              '<button class="btn-peligro" data-ev-eliminar="' + escapar(ev.id) + '">Eliminar</button>' +
            "</td>" +
          "</tr>"
        );
      });
    }

    function abrirModalEvento(id) {
      $("#modalEvento").fadeIn(150);
      if (id) {
        const ev = leer("eventos").find(function (x) { return x.id === id; });
        if (!ev) return;
        $("#modalEventoTitulo").text("Editar evento");
        $("#eventoEditando").val(ev.id);
        $("#evNombre").val(ev.nombre);
        $("#evFecha").val(ev.fecha);
        $("#evHora").val(ev.hora);
        $("#evPrecio").val(ev.precio);
        $("#evCupos").val(ev.cupos);
        $("#evEstado").val(ev.estado);
        $("#evImagen").val(ev.imagen);
        $("#evDescripcion").val(ev.descripcion);
      } else {
        $("#modalEventoTitulo").text("Nuevo evento");
        $("#eventoEditando").val("");
        $("#evNombre").val("");
        $("#evFecha").val("");
        $("#evHora").val("");
        $("#evPrecio").val("");
        $("#evCupos").val("");
        $("#evEstado").val("activo");
        $("#evImagen").val("");
        $("#evDescripcion").val("");
      }
    }

    function cerrarModalEvento() { $("#modalEvento").fadeOut(150); }

    $("#btnNuevoEvento").on("click", function () { abrirModalEvento(); });
    $("#btnCerrarModalEvento").on("click", cerrarModalEvento);
    $("#modalEvento").on("click", function (e) {
      if (e.target === this) cerrarModalEvento();
    });

    $(document).on("click", "[data-ev-editar]", function () {
      abrirModalEvento($(this).attr("data-ev-editar"));
    });

    $(document).on("click", "[data-ev-eliminar]", function () {
      const id = $(this).attr("data-ev-eliminar");
      if (confirm("Eliminar el evento?")) {
        const eventos = leer("eventos").filter(function (ev) { return ev.id !== id; });
        guardar("eventos", eventos);
        mostrarToast("Evento eliminado", "warn");
        pintarEventos();
      }
    });

    $("#formEvento").on("submit", function (e) {
      e.preventDefault();
      const editando = $("#eventoEditando").val();
      const nombre   = $("#evNombre").val().trim();
      const fecha    = $("#evFecha").val();
      const hora     = $("#evHora").val();

      if (!nombre || !fecha || !hora) {
        mostrarToast("Completa los campos obligatorios", "error");
        return;
      }

      const evento = {
        id: editando || ("E" + Date.now()),
        nombre: nombre,
        fecha: fecha,
        hora: hora,
        precio: parseFloat($("#evPrecio").val()) || 0,
        cupos: parseInt($("#evCupos").val(), 10) || 0,
        estado: $("#evEstado").val(),
        imagen: $("#evImagen").val().trim(),
        descripcion: $("#evDescripcion").val().trim()
      };

      const eventos = leer("eventos");
      if (editando) {
        const idx = eventos.findIndex(function (x) { return x.id === editando; });
        if (idx !== -1) eventos[idx] = evento;
        mostrarToast("Evento actualizado", "ok");
      } else {
        eventos.push(evento);
        mostrarToast("Evento creado", "ok");
      }
      guardar("eventos", eventos);
      cerrarModalEvento();
      pintarEventos();
    });

    pintarEventos();
  }

  /* =======================================================
     PROMOCIONES - CRUD
     ======================================================= */
  if ($("#tablaPromociones").length) {

    function pintarPromociones() {
      const promos = leer("promociones");
      const $tbody = $("#tablaPromociones").empty();

      if (promos.length === 0) {
        $tbody.append('<tr><td colspan="6" style="text-align:center;padding:1.2rem;color:#888;">' +
          'No hay promociones registradas. Crea una nueva.</td></tr>');
        return;
      }

      promos.forEach(function (p) {
        $tbody.append(
          "<tr>" +
            "<td>" + escapar(p.nombre) + "</td>" +
            "<td>" + (p.descuento || 0) + "%</td>" +
            "<td>" + escapar(p.fechaInicio) + "</td>" +
            "<td>" + escapar(p.fechaFin) + "</td>" +
            "<td>" + badgeEstado(p.estado) + "</td>" +
            '<td class="acciones-celda">' +
              '<button class="btn-chico" data-prom-editar="' + escapar(p.id) + '">Editar</button>' +
              '<button class="btn-peligro" data-prom-eliminar="' + escapar(p.id) + '">Eliminar</button>' +
            "</td>" +
          "</tr>"
        );
      });
    }

    function abrirModalPromo(id) {
      $("#modalPromo").fadeIn(150);
      if (id) {
        const p = leer("promociones").find(function (x) { return x.id === id; });
        if (!p) return;
        $("#modalPromoTitulo").text("Editar promocion");
        $("#promoEditando").val(p.id);
        $("#promNombre").val(p.nombre);
        $("#promDescuento").val(p.descuento);
        $("#promInicio").val(p.fechaInicio);
        $("#promFin").val(p.fechaFin);
        $("#promEstado").val(p.estado);
        $("#promDescripcion").val(p.descripcion);
      } else {
        $("#modalPromoTitulo").text("Nueva promocion");
        $("#promoEditando").val("");
        $("#promNombre").val("");
        $("#promDescuento").val("");
        $("#promInicio").val("");
        $("#promFin").val("");
        $("#promEstado").val("activa");
        $("#promDescripcion").val("");
      }
    }

    function cerrarModalPromo() { $("#modalPromo").fadeOut(150); }

    $("#btnNuevaPromo").on("click", function () { abrirModalPromo(); });
    $("#btnCerrarModalPromo").on("click", cerrarModalPromo);
    $("#modalPromo").on("click", function (e) {
      if (e.target === this) cerrarModalPromo();
    });

    $(document).on("click", "[data-prom-editar]", function () {
      abrirModalPromo($(this).attr("data-prom-editar"));
    });

    $(document).on("click", "[data-prom-eliminar]", function () {
      const id = $(this).attr("data-prom-eliminar");
      if (confirm("Eliminar la promocion?")) {
        const promos = leer("promociones").filter(function (p) { return p.id !== id; });
        guardar("promociones", promos);
        mostrarToast("Promocion eliminada", "warn");
        pintarPromociones();
      }
    });

    $("#formPromo").on("submit", function (e) {
      e.preventDefault();
      const editando = $("#promoEditando").val();
      const nombre   = $("#promNombre").val().trim();

      if (!nombre) {
        mostrarToast("El nombre es obligatorio", "error");
        return;
      }

      const promo = {
        id: editando || ("P" + Date.now()),
        nombre: nombre,
        descuento: parseInt($("#promDescuento").val(), 10) || 0,
        fechaInicio: $("#promInicio").val(),
        fechaFin: $("#promFin").val(),
        estado: $("#promEstado").val(),
        descripcion: $("#promDescripcion").val().trim()
      };

      const promos = leer("promociones");
      if (editando) {
        const idx = promos.findIndex(function (x) { return x.id === editando; });
        if (idx !== -1) promos[idx] = promo;
        mostrarToast("Promocion actualizada", "ok");
      } else {
        promos.push(promo);
        mostrarToast("Promocion creada", "ok");
      }
      guardar("promociones", promos);
      cerrarModalPromo();
      pintarPromociones();
    });

    pintarPromociones();
  }

  /* =======================================================
     REPORTES - Chart.js
     ======================================================= */
  if ($("#graficoServicios").length && typeof Chart !== "undefined") {

    const reservas = leer("reservas");

    // 1) Servicios mas reservados
    const conteoServ = {};
    reservas.forEach(function (r) {
      if (r.estado === "cancelada") return;
      (r.servicios || []).forEach(function (s) {
        conteoServ[s.nombre] = (conteoServ[s.nombre] || 0) + s.cantidad;
      });
    });
    const labelsServ = Object.keys(conteoServ);
    const dataServ   = labelsServ.map(function (k) { return conteoServ[k]; });

    new Chart(document.getElementById("graficoServicios"), {
      type: "bar",
      data: {
        labels: labelsServ.length ? labelsServ : ["Sin datos"],
        datasets: [{
          label: "Cantidad reservada",
          data: dataServ.length ? dataServ : [0],
          backgroundColor: "#2e7d32"
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });

    // 2) Estados de las reservas
    const estados = { pendiente: 0, confirmada: 0, cancelada: 0, completada: 0 };
    reservas.forEach(function (r) {
      if (estados[r.estado] !== undefined) estados[r.estado]++;
    });

    new Chart(document.getElementById("graficoEstados"), {
      type: "doughnut",
      data: {
        labels: ["Pendiente", "Confirmada", "Cancelada", "Completada"],
        datasets: [{
          data: [estados.pendiente, estados.confirmada, estados.cancelada, estados.completada],
          backgroundColor: ["#ef6c00", "#1565c0", "#d32f2f", "#2e7d32"]
        }]
      },
      options: { responsive: true }
    });

    // 3) Ingresos por mes
    const ingresosMes = {};
    reservas.forEach(function (r) {
      if (r.estado === "cancelada") return;
      const f = (r.fecha || "").substring(0, 7); // YYYY-MM
      if (!f) return;
      ingresosMes[f] = (ingresosMes[f] || 0) + parseFloat(r.total || 0);
    });
    const labelsMes = Object.keys(ingresosMes).sort();
    const dataMes   = labelsMes.map(function (k) { return ingresosMes[k]; });

    new Chart(document.getElementById("graficoIngresos"), {
      type: "line",
      data: {
        labels: labelsMes.length ? labelsMes : ["Sin datos"],
        datasets: [{
          label: "Ingresos (Bs)",
          data: dataMes.length ? dataMes : [0],
          borderColor: "#2e7d32",
          backgroundColor: "rgba(46,125,50,.15)",
          tension: .3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true } }
      }
    });
  }

});