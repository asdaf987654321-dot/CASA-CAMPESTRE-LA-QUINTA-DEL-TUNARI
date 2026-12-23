$(document).ready(function () {
  const ADMIN_EMAIL = 'admin@laquintadeltunari.com';
  const ADMIN_PASS  = 'admin123';

  function registrarUsuario(e) {
    if (e) e.preventDefault();

    const nombre   = $('#regNombre').val().trim();
    const email    = $('#regEmail').val().trim().toLowerCase();
    const telefono = $('#regTelefono').val().trim();
    const pass     = $('#regPassword').val().trim();
    const pass2    = $('#regPassword2').val().trim();

    if (!nombre || !email || !telefono || !pass || !pass2) {
      alert('Completa todos los campos.');
      return;
    }
    if (pass.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (pass !== pass2) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    if (usuarios.some(u => u.email === email)) {
      alert('Ese correo ya está registrado.');
      return;
    }

    usuarios.push({ nombre, email, telefono, password: pass, rol: 'cliente' });
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert('¡Registro exitoso! Ahora inicia sesión.');
    window.location.href = 'login.html';
  }

  $('#formRegistro').on('submit', registrarUsuario);

  $('#formRegistro input').on('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      registrarUsuario(e);
    }
  });

  $('#regPassword').on('input', function () {
    const len = $(this).val().length;
    const $msg = $('#msgRegPassword');

    if (len < 8) {
      $msg.text('La contraseña es demasiado corta, solo tiene: ' + len + ' caracteres')
          .css('color', '#d32f2f');
    } else {
      $msg.text('La cantidad de caracteres es correcta').css('color', '#2e7d32');
    }
  });

  $('#btnMostrarReg').on('click', function () {
    const $input = $('#regPassword');
    if ($input.attr('type') === 'password') {
      $input.attr('type', 'text');
      $(this).text('Ocultar');
    } else {
      $input.attr('type', 'password');
      $(this).text('Mostrar');
    }
  });

  function iniciarSesion(e) {
    if (e) e.preventDefault();

    const email = $('#loginEmail').val().trim().toLowerCase();
    const pass  = $('#loginPassword').val().trim();

    if (!email || !pass) {
      alert('Completa todos los campos.');
      return;
    }

    // parte que compara si es el admin
    if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
      localStorage.setItem('usuarioActivo', JSON.stringify({
        nombre: 'Administrador',
        email: ADMIN_EMAIL,
        rol: 'admin'
      }));
      alert('¡Bienvenido Administrador!');
      window.location.href = '../admin/dashboard.html';
      return;
    }

    // parte que compara si es un cliente registrado
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const user = usuarios.find(u => u.email === email && u.password === pass);

    if (!user) {
      mostrarMensajeLogin(
        'No tienes cuenta o los datos son incorrectos. <a href="registro.html">Regístrate aquí</a>'
      );
      return;
    }

    localStorage.setItem('usuarioActivo', JSON.stringify(user));

    if ($('#recordarme').is(':checked')) {
      localStorage.setItem('recordarme', 'true');
    } else {
      localStorage.removeItem('recordarme');
    }

    alert('¡Bienvenido, ' + user.nombre + '!');
    window.location.href = '../index.html';
  }

  $('#formLogin').on('submit', iniciarSesion);

  $('#formLogin input').on('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      iniciarSesion(e);
    }
  });
  function mostrarMensajeLogin(html) {
    if ($('#loginMensaje').length === 0) {
      $('#formLogin').prepend('<p id="loginMensaje" class="login-mensaje"></p>');
    }
    $('#loginMensaje').html(html).slideDown(200);
  }

});