function siteText(source, language = document.documentElement.lang) {
  const key = source.trim().replace(/\s+/g, ' ');
  return language === 'en' && Object.hasOwn(englishText, key) ? englishText[key] : source;
}

(() => {
  const root = document.documentElement;
  const controls = document.querySelectorAll('.language-toggle');
  const messages = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement.closest('script, style, template, svg, .language-toggle')) continue;
    const source = node.data;
    const english = siteText(source, 'en');
    if (source === english) continue;
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    messages.push(language => {
      node.data = language === 'en' ? leading + english + trailing : source;
    });
  }

  const attributes = ['alt', 'title', 'aria-label', 'placeholder', 'data-title', 'data-description', 'content'];
  for (const element of document.querySelectorAll('[alt], [title], [aria-label], [placeholder], [data-title], [data-description], meta[name="description"]')) {
    if (element.matches('.language-toggle')) continue;
    for (const attribute of attributes) {
      const source = element.getAttribute(attribute);
      if (source === null || siteText(source, 'en') === source) continue;
      messages.push(language => element.setAttribute(attribute, siteText(source, language)));
    }
  }

  const title = document.title;
  function applyLanguage(language) {
    root.lang = language;
    document.title = siteText(title, language);
    messages.forEach(update => update(language));
    const nextLanguage = language === 'en' ? 'tr' : 'en';
    controls.forEach(button => {
      button.textContent = nextLanguage.toUpperCase();
      button.lang = language;
      button.setAttribute('aria-label', language === 'en' ? 'Switch to Turkish' : 'İngilizceye geç');
    });
  }

  function savedLanguage() {
    try {
      return localStorage.getItem('language') === 'en' ? 'en' : 'tr';
    } catch {
      return root.lang;
    }
  }

  controls.forEach(button => {
    button.addEventListener('click', () => {
      const language = root.lang === 'en' ? 'tr' : 'en';
      try {
        localStorage.setItem('language', language);
      } catch {
        // Language switching still works on this page without storage.
      }
      applyLanguage(language);
    });
  });

  applyLanguage(savedLanguage());
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyLanguage(savedLanguage());
  });
  window.addEventListener('storage', event => {
    if (event.key === 'language' || event.key === null) applyLanguage(savedLanguage());
  });
})();
