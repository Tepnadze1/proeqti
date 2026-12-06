// ==========================================================
// main.js — ოთხი პატარა ფუნქცია:
//   1) header ქვემოთ სქროლისას იმალება, ზევით სქროლისას ჩნდება
//   2) .peak ბარათი სქროლისას ნელა ტრიალდება შენსკენ (და უკან)
//   3) [data-reveal] სათაურები ქვემოდან ამოდიან, [data-fade] პარაგრაფები ნელა ჩნდებიან
//   4) მობილური მენიუს გახსნა/დახურვა
// ==========================================================
(() => {
  'use strict';

  const header = document.querySelector('.header');
  const toggle = document.querySelector('.header__toggle');
  const menu = document.querySelector('#site-menu');
  const peak = document.querySelector('.peak');

  // ვისაც სისტემაში ანიმაციები გამორთული აქვს
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lastY = window.scrollY;
  let ticking = false; // რომ scroll-ზე ზედმეტად ხშირად არ გაეშვას

  // --- 1 + 2: ყველაფერი, რაც სქროლზე რეაგირებს ---
  function onScroll() {
    const y = window.scrollY;

    // 1) header: ქვემოთ სქროლისას (და 80px-ის შემდეგ) იმალება, ზევით — ჩნდება
    if (!header.classList.contains('is-open')) {
      header.classList.toggle('is-hidden', y > lastY && y > 80);
    }
    lastY = y;

    // 2) Peak ბარათი: p = 0 (ბარათი გვერდზეა მობრუნებული და უჩინარია)
    //    p = 1 (სექციის ცენტრი ეკრანის ცენტრშია → ბარათი პირდაპირ გიყურებს).
    //    ზევით სქროლისას p მცირდება და ბარათი იგივენაირად უკან ბრუნდება.
    if (peak) {
      let p = 1;
      if (!reduceMotion) {
        const rect = peak.getBoundingClientRect();
        const vh = window.innerHeight;
        p = (vh - rect.top) / ((vh + rect.height) / 2);
        p = Math.max(0, Math.min(1, p));
      }
      peak.style.setProperty('--p', p.toFixed(3));
    }

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  // --- 3: ტექსტების ამოსვლა (სათაურები ამოდიან, პარაგრაფები ნელა ჩნდებიან) ---
  const items = document.querySelectorAll('[data-reveal], [data-fade]');

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible'); // CSS-ი ამოიყვანს ზევით
            observer.unobserve(entry.target);          // ერთხელ საკმარისია
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add('is-visible'));
  }

  // --- 4: მობილური მენიუ ---
  function setMenu(open) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));

  // ბმულზე დაჭერისას მენიუ იხურება
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  // დიდ ეკრანზე გადასვლისას მობილური მენიუ დაიხუროს
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });
})();