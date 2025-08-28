/* === Transición suave entre páginas del menú === */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) Al cargar la página: hacer fade-in
  const makeVisible = () => {
    if (prefersReduced) return; // sin animaciones por accesibilidad
    // Usamos requestAnimationFrame para asegurar un primer paint sin parpadeo
    requestAnimationFrame(() => {
      document.body.classList.add('fade-ready');
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', makeVisible, { once: true });
  } else {
    makeVisible();
  }

  // 2) Interceptar clics en el menú principal para hacer fade-out antes de navegar
  const navLinks = document.querySelectorAll('a.header__menu');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Ignorar externos, anclas, o nueva pestaña
      if (link.target === '_blank' || link.origin !== location.origin) return;
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) return;

      // Evitar recargar la misma página
      const current = location.pathname.split('/').pop() || 'index.html';
      if (href === current) return;

      // Evitar animaciones si el usuario prefiere reducir movimiento
      if (prefersReduced) return;

      // Prevenir la navegación inmediata y animar salida
      e.preventDefault();
      document.body.classList.add('fade-out');

      // Cuando termine la transición de opacidad, navega
      const onEnd = (ev) => {
        if (ev.propertyName !== 'opacity') return;
        document.body.removeEventListener('transitionend', onEnd);
        window.location.href = link.href;
      };
      document.body.addEventListener('transitionend', onEnd);
    });
  });

  // 3) Fallback: si el navegador dispara unload, aseguramos que el body está en salida
  window.addEventListener('beforeunload', () => {
    if (!prefersReduced) document.body.classList.add('fade-out');
  });
})();
