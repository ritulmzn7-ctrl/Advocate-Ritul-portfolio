(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation' : 'Open navigation'
      );
    });

    navigation.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  document.querySelectorAll('[data-year]').forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  document.querySelectorAll('[data-filter]').forEach(input => {
    const type = input.dataset.filter;
    const grid = document.querySelector(`[data-grid="${type}"]`);
    const empty = document.querySelector(`[data-empty="${type}"]`);

    if (!grid) return;

    const cards = [...grid.children];

    if (type !== 'articles' || !document.querySelector('.articles-page')) {
      input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        let count = 0;

        cards.forEach(card => {
          const matches = (card.dataset.search || card.innerText)
            .toLowerCase().includes(query);

          card.hidden = !matches;
          if (matches) count++;
        });

        if (empty) empty.hidden = count !== 0;
      });

      return;
    }

    const categoryButtons = [
      ...document.querySelectorAll('[data-category-filter]')
    ];

    const clearButton = document.querySelector('[data-clear-filters]');
    const resultsCount = document.querySelector('[data-results-count]');

    const categoryFor = card => {
      const subject = (card.querySelector('p')?.textContent || '')
        .toLowerCase();

      if (
        subject.includes('artificial intelligence') ||
        subject.includes('ai investigations') ||
        subject.includes('ai ethics') ||
        subject.includes('legal accountability')
      ) return 'ai';

      if (
        subject.includes('corporate') ||
        subject.includes('competition') ||
        subject.includes('banking')
      ) return 'corporate';

      if (
        subject.includes('cyber') ||
        subject.includes('deepfake') ||
        subject.includes('data protection') ||
        subject.includes('privacy') ||
        subject.includes('dpdp')
      ) return 'cyber';

      if (
        subject.includes('evidence') ||
        subject.includes('constitutional') ||
        subject.includes('judicial')
      ) return 'evidence';

      return 'society';
    };

    cards.forEach(card => {
      card.dataset.category = categoryFor(card);
    });

    const categoryCounts = {};

    cards.forEach(card => {
      const category = card.dataset.category;
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });

    document.querySelectorAll('[data-category-count]').forEach(element => {
      const category = element.dataset.categoryCount;
      const count = categoryCounts[category] || 0;
      element.textContent = `${count} publication${count === 1 ? '' : 's'} · Explore ↗`;
    });

    let activeCategory = 'all';

    const applyFilters = () => {
      const query = input.value.trim().toLowerCase();
      let visibleCount = 0;

      cards.forEach(card => {
        const text = (
          (card.dataset.search || '') + ' ' + card.innerText
        ).toLowerCase();

        const matchesText = text.includes(query);
        const matchesCategory =
          activeCategory === 'all' ||
          card.dataset.category === activeCategory;

        const visible = matchesText && matchesCategory;

        card.hidden = !visible;
        if (visible) visibleCount++;
      });

      if (empty) empty.hidden = visibleCount !== 0;

      if (resultsCount) {
        resultsCount.textContent =
          `Showing ${visibleCount} of ${cards.length} publications`;
      }

      categoryButtons.forEach(button => {
        const selected = button.dataset.categoryFilter === activeCategory;
        button.setAttribute('aria-pressed', String(selected));
      });
    };

    input.addEventListener('input', applyFilters);

    categoryButtons.forEach(button => {
      button.addEventListener('click', () => {
        activeCategory = button.dataset.categoryFilter;
        applyFilters();

        document.querySelector('.listing')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      });
    });

    if (clearButton) {
      clearButton.addEventListener('click', () => {
        input.value = '';
        activeCategory = 'all';
        applyFilters();
        input.focus();
      });
    }

    applyFilters();
  });
})();
