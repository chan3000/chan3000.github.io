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

    // Highlight the section being read, or the one just picked from the menu.
    const links = [...document.querySelectorAll('nav a')];
    const sections = links.map((a) => document.querySelector(a.hash));
    let picked = links.findIndex((a) => a.hash === location.hash);

    const sectionInView = () => {
      const end = root.scrollHeight - innerHeight;
      // The last sections may be too close to the page end to reach the top of
      // the window, so keep some scroll distance for each of them.
      const gap = Math.min(120, end / sections.length);
      const starts = sections.map((s, i) => Math.min(
        s.getBoundingClientRect().top + scrollY - 120,
        end - gap * (sections.length - i)
      ));
      let current = 0;
      starts.forEach((y, i) => { if (scrollY > 0 && scrollY >= y) current = i; });
      return current;
    };
    const update = () => {
      const current = picked >= 0 ? picked : sectionInView();
      links.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    links.forEach((a, i) => a.addEventListener('click', () => { picked = i; update(); }));
    addEventListener('hashchange', () => {
      picked = links.findIndex((a) => a.hash === location.hash);
      update();
    });

    // A menu choice holds until the visitor scrolls by hand.
    const release = () => { picked = -1; };
    const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
    addEventListener('wheel', release, { passive: true });
    addEventListener('touchmove', release, { passive: true });
    addEventListener('keydown', (e) => { if (scrollKeys.includes(e.key)) release(); });
    addEventListener('mousedown', (e) => { if (e.target === root) release(); }); // scrollbar

    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });
})();
