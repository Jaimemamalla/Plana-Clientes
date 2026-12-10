/* La mancha amarilla de Planax sigue al ratón.

   Va en su propio archivo y no depende de anime.js: si planax-live.js se cae o
   la librería no carga, la mancha sigue funcionando.

   Dos cosas que condicionan el cómo:

   · El halo ya tiene una animación CSS (floatGlowY) que anima transform, y una
     animación CSS gana a un transform puesto por JS. Así que al tomar el mando
     se le pone la clase "sigue", que apaga esa animación. Si este archivo no
     se carga, o el ratón no vale (móvil), o el usuario pidió menos movimiento,
     la animación de siempre se queda y nadie nota nada.

   · No se persigue al cursor en seco: el halo va detrás con retardo. Pegado al
     ratón parece un error; con inercia parece que lo atrae. */
(function () {
  var seccion = document.getElementById('planax');
  if (!seccion) return;

  var halo = seccion.querySelector('.px-bg .glow.y');
  if (!halo) return;

  /* Sin ratón de verdad (táctil) no hay nada que seguir, y si han pedido menos
     movimiento no se les impone otro. En ambos casos se deja el vaivén de CSS. */
  var fino = matchMedia('(pointer: fine)').matches;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fino || quieto) return;

  halo.classList.add('sigue');

  var destinoX = 0, destinoY = 0;   // a dónde queremos llegar
  var x = 0, y = 0;                 // dónde está ahora
  var dentro = false;
  var animando = false;

  /* El centro en reposo: con left:50% y translateX(-50%), el centro cae justo
     en offsetLeft. offsetTop/offsetLeft no cuentan los transform, que es
     precisamente lo que hace falta aquí. */
  function centroEnReposo() {
    return { x: halo.offsetLeft, y: halo.offsetTop + halo.offsetHeight / 2 };
  }

  function alMover(e) {
    var caja = seccion.getBoundingClientRect();
    var reposo = centroEnReposo();
    destinoX = (e.clientX - caja.left) - reposo.x;
    destinoY = (e.clientY - caja.top) - reposo.y;
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  }

  function paso() {
    /* Interpolación simple: cada fotograma recorre un 7% de lo que falta. Da
       una estela larga y suave sin tener que calcular muelles. */
    x += (destinoX - x) * 0.07;
    y += (destinoY - y) * 0.07;
    halo.style.transform = 'translate(calc(-50% + ' + x.toFixed(1) + 'px),' + y.toFixed(1) + 'px)';

    var lejos = Math.abs(destinoX - x) > 0.5 || Math.abs(destinoY - y) > 0.5;
    if (lejos || dentro) requestAnimationFrame(paso);
    else { animando = false; halo.style.transform = ''; }   // ya en su sitio: se suelta
  }

  seccion.addEventListener('pointerenter', function () { dentro = true; });
  seccion.addEventListener('pointermove', alMover);
  seccion.addEventListener('pointerleave', function () {
    /* Al salir vuelve despacio a su sitio en vez de saltar. */
    dentro = false;
    destinoX = 0;
    destinoY = 0;
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  });
})();
