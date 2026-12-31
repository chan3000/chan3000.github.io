// Runs in <head> so the theme is set before the page is painted.
(function () {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  root.dataset.theme = saved || (system.matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    const label = () => {
      const text = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', text);
      button.title = text;
    };
    button.hidden = false;
    label();
    button.addEventListener('click', () => {
      saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = saved;
      try { localStorage.setItem('theme', saved); } catch (e) {}
      label();
    });
    system.addEventListener('change', () => {
      if (saved) return;
      root.dataset.theme = system.matches ? 'dark' : 'light';
      label();
    });

    // Highlight the section being read.
    const links = [...document.querySelectorAll('nav a')];
    const sections = links.map((a) => document.querySelector(a.hash));
    const update = () => {
      const atEnd = innerHeight + scrollY >= root.scrollHeight - 2 && scrollY > 0;
      let current = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top < innerHeight / 3) current = i;
      });
      if (scrollY < 10) current = 0;
      if (atEnd) current = sections.length - 1;
      links.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });
})();
