'use strict';

const qs = (selector, root = document) => root?.querySelector(selector) || null;
const qsa = (selector, root = document) => Array.from(root?.querySelectorAll(selector) || []);

function setActiveSection(sectionId) {
    qsa('.sidebar-links a[data-section]').forEach((link) => {
        if (link.dataset.section === sectionId) {
            link.setAttribute('aria-current', 'location');
        } else if (link.getAttribute('aria-current') === 'location') {
            link.removeAttribute('aria-current');
        }
    });
}

function initYear() {
    const year = qs('#year');
    if (year) year.textContent = String(new Date().getFullYear());
}

function initTheme() {
    const toggle = qs('#themeToggle');
    const icon = qs('.theme-icon', toggle);
    const label = qs('.theme-label', toggle);
    const themeColor = qs('meta[name="theme-color"]');
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
    let theme;

    try {
        theme = localStorage.getItem('theme');
    } catch {
        theme = null;
    }

    if (theme !== 'light' && theme !== 'dark') {
        theme = systemTheme.matches ? 'light' : 'dark';
    }

    const applyTheme = (nextTheme, persist = false) => {
        theme = nextTheme;
        document.documentElement.dataset.theme = theme;
        if (icon) icon.textContent = theme === 'dark' ? '🌙' : '☀️';
        if (label) label.textContent = theme === 'dark' ? 'Oscuro' : 'Claro';
        if (toggle) toggle.setAttribute('aria-pressed', String(theme === 'dark'));
        if (themeColor) themeColor.content = theme === 'dark' ? '#151515' : '#fff8e8';

        if (persist) {
            try {
                localStorage.setItem('theme', theme);
            } catch {
                if (toggle) toggle.title = 'El tema cambió, pero no se pudo guardar la preferencia.';
            }
        }
    };

    applyTheme(theme);
    if (toggle) {
        toggle.addEventListener('click', () => {
            applyTheme(theme === 'dark' ? 'light' : 'dark', true);
        });
    }
}

function initSidebar() {
    const sidebar = qs('#sidebar');
    const menuToggle = qs('#menuToggle');
    const closeButton = qs('#sidebarClose');
    const overlay = qs('#overlay');
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    if (!sidebar || !menuToggle) return;

    let openingButton = null;
    const setClosed = (restoreFocus = false) => {
        sidebar.classList.remove('active');
        sidebar.inert = mediaQuery.matches;
        if (overlay) overlay.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        if (restoreFocus) menuToggle.focus();
    };

    const openSidebar = () => {
        openingButton = menuToggle;
        sidebar.inert = false;
        sidebar.classList.add('active');
        if (overlay) overlay.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        qs('.sidebar-links a', sidebar)?.focus();
    };

    const closeSidebar = (restoreFocus = false) => {
        setClosed(restoreFocus && openingButton === menuToggle);
        openingButton = null;
    };

    const syncViewport = () => {
        if (!mediaQuery.matches) {
            sidebar.classList.remove('active');
            sidebar.inert = false;
            if (overlay) overlay.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        } else if (!sidebar.classList.contains('active')) {
            sidebar.inert = true;
        }
    };

    menuToggle.addEventListener('click', openSidebar);
    if (closeButton) closeButton.addEventListener('click', () => closeSidebar(true));
    if (overlay) overlay.addEventListener('click', () => closeSidebar());
    qsa('.sidebar-links a', sidebar).forEach((link) => {
        link.addEventListener('click', () => {
            const sectionId = link.dataset.section;
            if (sectionId) setActiveSection(sectionId);
            if (mediaQuery.matches) closeSidebar();
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && mediaQuery.matches && sidebar.classList.contains('active')) {
            closeSidebar(true);
        }
    });

    mediaQuery.addEventListener('change', syncViewport);
    syncViewport();
}

function initScrollSpy() {
    const navLinks = qsa('.sidebar-links a[data-section]');
    const sections = qsa('[data-presentation-section]');

    if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

    const sectionObserver = new IntersectionObserver(
        (observedSections) => {
            const visibleSections = observedSections.filter((observed) => observed.isIntersecting);
            if (!visibleSections.length) return;
            visibleSections.sort((first, second) =>
                Math.abs(first.boundingClientRect.top) - Math.abs(second.boundingClientRect.top)
            );
            setActiveSection(visibleSections[0].target.id);
        },
        { rootMargin: '-10% 0px -70% 0px', threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
}

function initPresentation() {
    const controls = qs('#presentationControls');
    const sections = qsa('[data-presentation-section]');
    const startButton = qs('#startPresentation');
    const previousButton = qs('#previousSection');
    const nextButton = qs('#nextSection');
    const exitButton = qs('#exitPresentation');
    const status = qs('#presentationStatus');
    if (!controls || !sections.length) return;

    let currentIndex = 0;
    let previousScrollPosition = 0;

    const showSection = (requestedIndex) => {
        currentIndex = Math.max(0, Math.min(requestedIndex, sections.length - 1));
        const currentSection = sections[currentIndex];
        sections.forEach((section, index) => {
            section.classList.toggle('presentation-current', index === currentIndex);
        });
        setActiveSection(currentSection.id);
        if (status) {
            const heading = qs('h1, h2', currentSection);
            status.textContent = `${currentIndex + 1} de ${sections.length}: ${heading ? heading.textContent : currentSection.id}`;
        }
        if (previousButton) previousButton.disabled = currentIndex === 0;
        if (nextButton) nextButton.disabled = currentIndex === sections.length - 1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const endPresentation = () => {
        document.body.classList.remove('presentation-mode');
        controls.hidden = true;
        sections.forEach((section) => section.classList.remove('presentation-current'));
        window.scrollTo({ top: previousScrollPosition, behavior: 'smooth' });
        if (startButton) startButton.focus();
    };

    const beginPresentation = () => {
        previousScrollPosition = window.scrollY;
        document.body.classList.add('presentation-mode');
        controls.hidden = false;
        showSection(0);
        if (previousButton) previousButton.focus();
    };

    if (startButton) startButton.addEventListener('click', beginPresentation);
    if (previousButton) previousButton.addEventListener('click', () => showSection(currentIndex - 1));
    if (nextButton) nextButton.addEventListener('click', () => showSection(currentIndex + 1));
    if (exitButton) exitButton.addEventListener('click', endPresentation);

    document.addEventListener('keydown', (event) => {
        if (!document.body.classList.contains('presentation-mode')) return;
        if (event.key === 'Escape') {
            endPresentation();
            return;
        }

        const target = event.target;
        if (target instanceof Element && target.closest('textarea, input, [contenteditable]:not([contenteditable="false"])')) {
            return;
        }
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            showSection(currentIndex + 1);
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showSection(currentIndex - 1);
        }
    });
}

function initDevlog() {
    const container = qs('#devlogEntries');
    const form = qs('#devlogForm');
    const input = qs('#devlogInput');
    const status = qs('#devlogStatus');
    const devlog = qs('.devlog');
    if (!container || !form || !input || !devlog) return;

    const storageKey = `devlog:${devlog.dataset.project || 'default'}`;
    const initialNotes = qsa('.devlog-entry', container).map((entry) => ({
        date: qs('.entry-date', entry)?.textContent.trim() || '',
        text: qs('.entry-text', entry)?.textContent.trim() || ''
    }));
    let newNotes = [];
    const normalizeNote = (text) => text.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\b(el|la|los|las|de|del|un|una)\b/g, '')
        .replace(/[^a-z0-9]/g, '');

    try {
        const storedValue = localStorage.getItem(storageKey);
        if (storedValue) {
            const parsedNotes = JSON.parse(storedValue);
            if (!Array.isArray(parsedNotes) || parsedNotes.some((note) =>
                !note || typeof note.text !== 'string' || typeof note.date !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(note.date)
            )) {
                throw new TypeError('Formato de bitácora no válido.');
            }
            newNotes = parsedNotes.filter((note) => !initialNotes.some((initialNote) =>
                initialNote.date === note.date &&
                normalizeNote(initialNote.text).slice(0, 64) === normalizeNote(note.text).slice(0, 64)
            ));
        }
    } catch {
        if (status) status.textContent = 'No se pudieron leer las notas guardadas; se muestran las entradas del portafolio.';
    }

    const renderNotes = () => {
        container.replaceChildren();
        [...newNotes, ...initialNotes].forEach((note) => {
            const item = document.createElement('div');
            item.className = 'devlog-entry';
            const date = document.createElement('span');
            date.className = 'entry-date';
            date.textContent = note.date;
            const text = document.createElement('p');
            text.className = 'entry-text';
            text.textContent = note.text;
            item.append(date, text);
            container.append(item);
        });
    };

    renderNotes();
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
            input.focus();
            return;
        }

        newNotes.unshift({ date: new Date().toISOString().slice(0, 10), text });
        renderNotes();
        input.value = '';
        try {
            localStorage.setItem(storageKey, JSON.stringify(newNotes));
            if (status) status.textContent = 'Nota agregada y guardada en este navegador.';
        } catch {
            if (status) status.textContent = 'Nota agregada en esta página, pero el navegador no pudo guardarla.';
        }
    });
}

function initMetacognition() {
    const form = qs('.metacognition-form');
    const status = qs('#metacognitionStatus');
    if (!form) return;

    const fields = qsa('textarea', form);
    try {
        const savedAnswers = localStorage.getItem('metacognition-answers');
        if (savedAnswers) {
            const parsedAnswers = JSON.parse(savedAnswers);
            if (!parsedAnswers || typeof parsedAnswers !== 'object' || Array.isArray(parsedAnswers)) {
                throw new TypeError('Formato de respuestas no válido.');
            }
            fields.forEach((field) => {
                if (typeof parsedAnswers[field.name] === 'string') {
                    field.value = parsedAnswers[field.name];
                }
            });
        }
    } catch {
        if (status) status.textContent = 'No se pudieron restaurar las respuestas guardadas.';
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const answers = Object.fromEntries(fields.map((field) => [field.name, field.value]));
        try {
            localStorage.setItem('metacognition-answers', JSON.stringify(answers));
            if (status) status.textContent = 'Respuestas guardadas en este navegador.';
        } catch {
            if (status) status.textContent = 'No se pudieron guardar las respuestas en este navegador.';
        }
    });
}

function initReveal() {
    const revealElements = qsa('.reveal');
    if (!revealElements.length) return;
    if (!('IntersectionObserver' in window)) {
        revealElements.forEach((element) => element.classList.add('revealed'));
        return;
    }

    const revealObserver = new IntersectionObserver((observedElements, observer) => {
        observedElements.forEach((observed) => {
            if (observed.isIntersecting) {
                observed.target.classList.add('revealed');
                observer.unobserve(observed.target);
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach((element) => revealObserver.observe(element));
}

document.addEventListener('DOMContentLoaded', () => {
    initYear();
    initTheme();
    initSidebar();
    initScrollSpy();
    initPresentation();
    initDevlog();
    initMetacognition();
    initReveal();
});
