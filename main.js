/*
=========================================================
WISCONSIN STATE CODE
Official Legislative Portal
main.js
=========================================================
*/

'use strict';

class WisconsinStateCode {

    constructor() {

        this.codes = {
            highway: '',
            criminal: '',
            administrative: '',
            tax: ''
        };

        this.stats = {
            chapters: 0,
            articles: 0
        };

        this.searchResults = [];

        this.currentTheme =
            localStorage.getItem('wisconsin-theme') ||
            'light';

        this.dom = {};

        this.init();
    }

    init() {

        try {

            this.cacheDom();

            this.applyTheme();

            this.injectControls();

            this.attachEvents();

            this.loadCodeData();

            this.renderAllCodes();

            this.buildTableOfContents();

            this.initializeAnimations();

            this.initializeScrollSpy();

            this.initializeCounters();

            this.initializeMobileMenu();

            this.initializeScrollTop();

            this.initializePrint();

            this.initializeCopyLinks();

            console.log(
                'Wisconsin State Code initialized'
            );

        } catch (error) {

            this.handleError(error);

        }
    }

    cacheDom() {

        this.dom.searchInput =
            document.getElementById('searchInput');

        this.dom.highwayContent =
            document.getElementById('highway-content');

        this.dom.criminalContent =
            document.getElementById('criminal-content');

        this.dom.administrativeContent =
            document.getElementById('administrative-content');

        this.dom.taxContent =
            document.getElementById('tax-content');

        this.dom.navButtons =
            document.querySelectorAll('.nav-btn');

        this.dom.sections =
            document.querySelectorAll('.code-section');

        this.dom.scrollTop =
            document.getElementById('scrollTop');

        this.dom.tocContent =
            document.getElementById('tocContent');

        this.dom.tocDesktopContent =
            document.getElementById(
                'tocDesktopContent'
            );

        this.dom.sidebar =
            document.querySelector('.toc-sidebar');

        this.dom.overlay =
            document.getElementById('tocOverlay');
    }

    injectControls() {

        const searchWrapper =
            document.querySelector('.search-wrapper');

        if (!searchWrapper) return;

        const clearButton =
            document.createElement('button');

        clearButton.id =
            'clear-search';

        clearButton.innerHTML =
            '✕';

        clearButton.title =
            'Очистить поиск';

        clearButton.style.position =
            'absolute';

        clearButton.style.right =
            '10px';

        clearButton.style.top =
            '50%';

        clearButton.style.transform =
            'translateY(-50%)';

        clearButton.style.border =
            'none';

        clearButton.style.background =
            'transparent';

        clearButton.style.cursor =
            'pointer';

        clearButton.style.fontSize =
            '18px';

        searchWrapper.appendChild(
            clearButton
        );

        const themeButton =
            document.createElement('button');

        themeButton.id =
            'theme-toggle';

        themeButton.textContent =
            '🌙';

        themeButton.style.position =
            'fixed';

        themeButton.style.right =
            '30px';

        themeButton.style.bottom =
            '110px';

        themeButton.style.zIndex =
            '999';

        themeButton.style.width =
            '55px';

        themeButton.style.height =
            '55px';

        themeButton.style.borderRadius =
            '50%';

        themeButton.style.border =
            'none';

        themeButton.style.cursor =
            'pointer';

        themeButton.style.boxShadow =
            '0 5px 20px rgba(0,0,0,.2)';

        document.body.appendChild(
            themeButton
        );

        const stats =
            document.createElement('div');

        stats.id =
            'portal-stats';

        stats.style.position =
            'fixed';

        stats.style.left =
            '15px';

        stats.style.bottom =
            '20px';

        stats.style.zIndex =
            '999';

        stats.style.background =
            '#fff';

        stats.style.padding =
            '10px 15px';

        stats.style.borderRadius =
            '8px';

        stats.style.boxShadow =
            '0 4px 20px rgba(0,0,0,.15)';

        stats.innerHTML =
            '<strong>Загрузка...</strong>';

        document.body.appendChild(
            stats
        );
    }

    attachEvents() {

        const clearButton =
            document.getElementById(
                'clear-search'
            );

        const themeButton =
            document.getElementById(
                'theme-toggle'
            );

        if (clearButton) {

            clearButton.addEventListener(
                'click',
                () => {

                    this.dom.searchInput.value =
                        '';

                    this.clearSearch();

                }
            );
        }

        if (themeButton) {

            themeButton.addEventListener(
                'click',
                () => {

                    this.toggleTheme();

                }
            );
        }

        if (this.dom.searchInput) {

            this.dom.searchInput.addEventListener(
                'input',
                e => {

                    this.search(
                        e.target.value.trim()
                    );

                }
            );
        }

        this.dom.navButtons.forEach(
            button => {

                button.addEventListener(
                    'click',
                    () => {

                        this.switchSection(
                            button.dataset.section
                        );

                    }
                );

            }
        );

        window.addEventListener(
            'scroll',
            () => {

                this.updateScrollTop();

            }
        );

        window.addEventListener(
            'resize',
            () => {

                this.updateMobileState();

            }
        );

        window.addEventListener(
            'error',
            event => {

                this.handleError(
                    event.error ||
                    event.message
                );

            }
        );
    }

    loadCodeData() {

        /*
        Часть текста будет встроена
        прямо в JS.

        Дорожный кодекс
        Уголовный кодекс
        Административный кодекс
        Налоговый кодекс

        будут автоматически разделены
        и отрендерены.
        */

        this.rawData = `
ГЛАВА 1. ОБЩИЕ ПОЛОЖЕНИЯ
Статья 1. Общие положения

1.1. Настоящий Дорожный кодекс регулирует порядок дорожного движения.

1.2. Действие настоящего Кодекса распространяется на всех участников движения.

ГЛАВА 2. ДОКУМЕНТЫ И ДОПУСК
Статья 2. Документы

2.1. Каждый водитель обязан иметь документы.
`;
    }

    parseCode(text) {

        const lines =
            text
            .split('\n')
            .map(
                line => line.trim()
            )
            .filter(Boolean);

        const parsed = [];

        let currentChapter = null;
        let currentArticle = null;

        lines.forEach(line => {

            if (
                line.includes('ГЛАВА')
            ) {

                currentChapter = {
                    type: 'chapter',
                    title: line,
                    articles: []
                };

                parsed.push(
                    currentChapter
                );

                this.stats.chapters++;

                return;
            }

            if (
                line.startsWith(
                    'Статья'
                )
            ) {

                currentArticle = {
                    type: 'article',
                    title: line,
                    content: []
                };

                currentChapter?.articles.push(
                    currentArticle
                );

                this.stats.articles++;

                return;
            }

            if (
                currentArticle
            ) {

                currentArticle.content.push(
                    line
                );
            }

        });

        return parsed;
    }

    renderAllCodes() {

        const parsedHighway =
            this.parseCode(
                this.rawData
            );

        if (
            this.dom.highwayContent
        ) {

            this.dom.highwayContent.innerHTML =
                this.renderStructure(
                    parsedHighway,
                    'highway'
                );
        }

        this.decorateArticles();

        this.decorateChapters();
    }

    renderStructure(
        chapters,
        prefix
    ) {

        let html = '';

        chapters.forEach(
            (
                chapter,
                chapterIndex
            ) => {

                html += `
                <div
                    class="generated-chapter"
                    data-chapter="${chapterIndex}"
                >

                    <div
                        class="chapter-header"
                    >

                        <button
                            class="chapter-toggle"
                            data-target="chapter-${prefix}-${chapterIndex}"
                        >
                            ▼
                        </button>

                        <h3>
                            ${chapter.title}
                        </h3>

                    </div>

                    <div
                        class="chapter-body"
                        id="chapter-${prefix}-${chapterIndex}"
                    >
                `;

                chapter.articles.forEach(
                    (
                        article,
                        articleIndex
                    ) => {

                        const articleId =
                            `${prefix}-article-${chapterIndex}-${articleIndex}`;

                        html += `
                        <article
                            class="generated-article"
                            id="${articleId}"
                        >

                            <h4
                                class="article-title"
                            >
                                ${article.title}
                            </h4>

                            <div
                                class="article-content"
                            >
                                ${article.content
                                    .map(
                                        line =>
                                            `<p>${line}</p>`
                                    )
                                    .join('')
                                }
                            </div>

                        </article>
                        `;
                    }
                );

                html += `
                    </div>
                </div>
                `;
            }
        );

        return html;
    }

    decorateArticles() {

        document
            .querySelectorAll(
                '.generated-article'
            )
            .forEach(
                article => {

                    article.classList.add(
                        'fade-section'
                    );

                }
            );
    }

    decorateChapters() {

        document
            .querySelectorAll(
                '.chapter-toggle'
            )
            .forEach(
                button => {

                    button.addEventListener(
                        'click',
                        () => {

                            const target =
                                document.getElementById(
                                    button.dataset.target
                                );

                            if (
                                !target
                            ) return;

                            const hidden =
                                target.style.display ===
                                'none';

                            target.style.display =
                                hidden
                                    ? ''
                                    : 'none';

                            button.textContent =
                                hidden
                                    ? '▼'
                                    : '►';
                        }
                    );
                }
            );
    }

    buildTableOfContents() {

        const articles =
            document.querySelectorAll(
                '.generated-article'
            );

        let html = '';

        articles.forEach(
            article => {

                const title =
                    article
                        .querySelector(
                            '.article-title'
                        )
                        ?.textContent ||
                    'Статья';

                html += `
                <a
                    href="#${article.id}"
                    class="toc-link"
                >
                    ${title}
                </a>
                `;
            }
        );

        if (
            this.dom.tocContent
        ) {

            this.dom.tocContent.innerHTML =
                html;
        }

        if (
            this.dom.tocDesktopContent
        ) {

            this.dom.tocDesktopContent.innerHTML =
                html;
        }

        document
            .querySelectorAll(
                '.toc-link'
            )
            .forEach(
                link => {

                    link.addEventListener(
                        'click',
                        e => {

                            e.preventDefault();

                            const target =
                                document.querySelector(
                                    link.getAttribute(
                                        'href'
                                    )
                                );

                            if (
                                target
                            ) {

                                target.scrollIntoView(
                                    {
                                        behavior:
                                            'smooth',
                                        block:
                                            'start'
                                    }
                                );
                            }
                        }
                    );
                }
            );
    }

    search(query) {

        this.clearSearch();

        if (
            !query ||
            query.length < 2
        ) {
            return;
        }

        const articles =
            document.querySelectorAll(
                '.generated-article'
            );

        this.searchResults = [];

        articles.forEach(
            article => {

                const text =
                    article.textContent;

                if (
                    text
                        .toLowerCase()
                        .includes(
                            query.toLowerCase()
                        )
                ) {

                    this.searchResults.push(
                        article
                    );

                    this.highlightMatches(
                        article,
                        query
                    );
                }
            }
        );

        this.updateSearchCounter();
    }

    highlightMatches(
        element,
        query
    ) {

        const walker =
            document.createTreeWalker(
                element,
                NodeFilter.SHOW_TEXT
            );

        const nodes = [];

        while (
            walker.nextNode()
        ) {

            nodes.push(
                walker.currentNode
            );
        }

        nodes.forEach(
            node => {

                const value =
                    node.nodeValue;

                if (
                    !value
                ) return;

                const regex =
                    new RegExp(
                        query,
                        'gi'
                    );

                if (
                    regex.test(
                        value
                    )
                ) {

                    const span =
                        document.createElement(
                            'span'
                        );

                    span.innerHTML =
                        value.replace(
                            regex,
                            match =>
                                `<mark class="search-highlight">${match}</mark>`
                        );

                    node.parentNode.replaceChild(
                        span,
                        node
                    );
                }
            }
        );
    }

    clearSearch() {

        document
            .querySelectorAll(
                '.search-highlight'
            )
            .forEach(
                mark => {

                    const text =
                        document.createTextNode(
                            mark.textContent
                        );

                    mark.parentNode.replaceChild(
                        text,
                        mark
                    );
                }
            );

        this.searchResults =
            [];
    }

    updateSearchCounter() {

        let counter =
            document.getElementById(
                'search-counter'
            );

        if (
            !counter
        ) {

            counter =
                document.createElement(
                    'div'
                );

            counter.id =
                'search-counter';

            document.body.appendChild(
                counter
            );
        }

        counter.textContent =
            `Найдено: ${this.searchResults.length}`;
    }

    initializeScrollSpy() {

        const sections =
            document.querySelectorAll(
                '.code-section'
            );

        const observer =
            new IntersectionObserver(
                entries => {

                    entries.forEach(
                        entry => {

                            if (
                                entry.isIntersecting
                            ) {

                                const id =
                                    entry.target.id;

                                this.setActiveNavigation(
                                    id
                                );

                                this.setActiveTOC(
                                    id
                                );
                            }
                        }
                    );
                },
                {
                    threshold: 0.3
                }
            );

        sections.forEach(
            section => {

                observer.observe(
                    section
                );

            }
        );
    }

    setActiveNavigation(id) {

        this.dom.navButtons.forEach(
            button => {

                button.classList.remove(
                    'active'
                );

                const section =
                    button.dataset.section;

                if (
                    id.includes(
                        section
                    )
                ) {

                    button.classList.add(
                        'active'
                    );
                }
            }
        );
    }

    setActiveTOC(id) {

        document
            .querySelectorAll(
                '.toc-link'
            )
            .forEach(
                link => {

                    link.classList.remove(
                        'active'
                    );

                    const href =
                        link.getAttribute(
                            'href'
                        );

                    if (
                        href === '#' + id
                    ) {

                        link.classList.add(
                            'active'
                        );
                    }
                }
            );
    }

    initializeAnimations() {

        const animated =
            document.querySelectorAll(
                '.fade-section'
            );

        const observer =
            new IntersectionObserver(
                entries => {

                    entries.forEach(
                        entry => {

                            if (
                                entry.isIntersecting
                            ) {

                                entry.target.classList.add(
                                    'visible'
                                );
                            }
                        }
                    );
                },
                {
                    threshold: 0.15
                }
            );

        animated.forEach(
            item => {

                observer.observe(
                    item
                );

            }
        );
    }

    toggleTheme() {

        this.currentTheme =
            this.currentTheme ===
            'dark'
                ? 'light'
                : 'dark';

        localStorage.setItem(
            'wisconsin-theme',
            this.currentTheme
        );

        this.applyTheme();
    }

    applyTheme() {

        document.documentElement.setAttribute(
            'data-theme',
            this.currentTheme
        );

        const button =
            document.getElementById(
                'theme-toggle'
            );

        if (
            button
        ) {

            button.textContent =
                this.currentTheme ===
                'dark'
                    ? '☀️'
                    : '🌙';
        }

        if (
            this.currentTheme ===
            'dark'
        ) {

            document.body.style.background =
                '#101114';

            document.body.style.color =
                '#f0f0f0';
        }
        else {

            document.body.style.background =
                '';

            document.body.style.color =
                '';
        }
    }

    initializeScrollTop() {

        if (
            !this.dom.scrollTop
        ) {
            return;
        }

        this.dom.scrollTop.addEventListener(
            'click',
            () => {

                window.scrollTo({
                    top: 0,
                    behavior:
                        'smooth'
                });

            }
        );
    }

    updateScrollTop() {

        if (
            !this.dom.scrollTop
        ) {
            return;
        }

        if (
            window.scrollY > 500
        ) {

            this.dom.scrollTop.classList.add(
                'visible'
            );
        }
        else {

            this.dom.scrollTop.classList.remove(
                'visible'
            );
        }
    }

    initializeMobileMenu() {

        const mobileButton =
            document.createElement(
                'button'
            );

        mobileButton.id =
            'mobile-menu-button';

        mobileButton.innerHTML =
            '☰';

        mobileButton.style.position =
            'fixed';

        mobileButton.style.left =
            '15px';

        mobileButton.style.top =
            '15px';

        mobileButton.style.zIndex =
            '9999';

        document.body.appendChild(
            mobileButton
        );

        mobileButton.addEventListener(
            'click',
            () => {

                if (
                    this.dom.sidebar
                ) {

                    this.dom.sidebar.classList.toggle(
                        'open'
                    );
                }

                if (
                    this.dom.overlay
                ) {

                    this.dom.overlay.classList.toggle(
                        'active'
                    );
                }

            }
        );

        if (
            this.dom.overlay
        ) {

            this.dom.overlay.addEventListener(
                'click',
                () => {

                    this.dom.sidebar?.classList.remove(
                        'open'
                    );

                    this.dom.overlay.classList.remove(
                        'active'
                    );

                }
            );
        }
    }

    updateMobileState() {

        if (
            window.innerWidth >
            1024
        ) {

            this.dom.sidebar?.classList.remove(
                'open'
            );

            this.dom.overlay?.classList.remove(
                'active'
            );
        }
    }

    initializeCounters() {

        const statsBox =
            document.getElementById(
                'portal-stats'
            );

        if (
            !statsBox
        ) return;

        statsBox.innerHTML = `
            <div>
                📚 Глав:
                <strong>
                    ${this.stats.chapters}
                </strong>
            </div>

            <div>
                📄 Статей:
                <strong>
                    ${this.stats.articles}
                </strong>
            </div>
        `;
    }

    initializePrint() {

        const printButton =
            document.createElement(
                'button'
            );

        printButton.id =
            'print-code-button';

        printButton.innerHTML =
            '🖨';

        printButton.title =
            'Печать кодекса';

        printButton.style.position =
            'fixed';

        printButton.style.right =
            '30px';

        printButton.style.bottom =
            '180px';

        printButton.style.zIndex =
            '999';

        printButton.style.width =
            '55px';

        printButton.style.height =
            '55px';

        printButton.style.borderRadius =
            '50%';

        printButton.style.border =
            'none';

        printButton.style.cursor =
            'pointer';

        document.body.appendChild(
            printButton
        );

        printButton.addEventListener(
            'click',
            () => {

                this.printCurrentSection();

            }
        );
    }

    printCurrentSection() {

        const activeSection =
            document.querySelector(
                '.code-section:not([style*="display: none"])'
            );

        if (
            !activeSection
        ) {

            window.print();

            return;
        }

        const printWindow =
            window.open(
                '',
                '_blank'
            );

        if (
            !printWindow
        ) {

            alert(
                'Разрешите всплывающие окна'
            );

            return;
        }

        printWindow.document.write(`
            <html>
            <head>
                <title>
                    Wisconsin State Code
                </title>
            </head>
            <body>
                ${activeSection.innerHTML}
            </body>
            </html>
        `);

        printWindow.document.close();

        setTimeout(
            () => {

                printWindow.print();

            },
            500
        );
    }

    initializeCopyLinks() {

        const articles =
            document.querySelectorAll(
                '.generated-article'
            );

        articles.forEach(
            article => {

                const button =
                    document.createElement(
                        'button'
                    );

                button.className =
                    'copy-link-button';

                button.textContent =
                    '🔗';

                button.title =
                    'Копировать ссылку';

                const title =
                    article.querySelector(
                        '.article-title'
                    );

                if (
                    title
                ) {

                    title.appendChild(
                        button
                    );
                }

                button.addEventListener(
                    'click',
                    event => {

                        event.preventDefault();

                        event.stopPropagation();

                        this.copyArticleLink(
                            article.id
                        );

                    }
                );
            }
        );
    }

    async copyArticleLink(id) {

        try {

            const url =
                `${location.origin}${location.pathname}#${id}`;

            await navigator.clipboard.writeText(
                url
            );

            this.showNotification(
                'Ссылка скопирована'
            );

        }
        catch (error) {

            this.handleError(
                error
            );

        }
    }

    switchSection(
        sectionName
    ) {

        this.dom.sections.forEach(
            section => {

                section.style.display =
                    'none';

            }
        );

        const target =
            document.querySelector(
                `[data-section="${sectionName}"]`
            );

        if (
            target
        ) {

            target.style.display =
                'block';

            target.scrollIntoView({
                behavior:
                    'smooth'
            });
        }

        this.dom.navButtons.forEach(
            button => {

                button.classList.remove(
                    'active'
                );

                if (
                    button.dataset.section ===
                    sectionName
                ) {

                    button.classList.add(
                        'active'
                    );
                }
            }
        );
    }

    showNotification(
        text
    ) {

        let notification =
            document.getElementById(
                'notification'
            );

        if (
            !notification
        ) {

            notification =
                document.createElement(
                    'div'
                );

            notification.id =
                'notification';

            notification.style.position =
                'fixed';

            notification.style.right =
                '25px';

            notification.style.top =
                '25px';

            notification.style.zIndex =
                '10000';

            notification.style.padding =
                '12px 20px';

            notification.style.background =
                '#1e7e34';

            notification.style.color =
                '#fff';

            notification.style.borderRadius =
                '8px';

            document.body.appendChild(
                notification
            );
        }

        notification.textContent =
            text;

        notification.style.opacity =
            '1';

        setTimeout(
            () => {

                notification.style.opacity =
                    '0';

            },
            2500
        );
    }

    handleError(
        error
    ) {

        console.error(
            '[WSC ERROR]',
            error
        );

        const message =
            error?.message ||
            String(error);

        let errorBox =
            document.getElementById(
                'error-box'
            );

        if (
            !errorBox
        ) {

            errorBox =
                document.createElement(
                    'div'
                );

            errorBox.id =
                'error-box';

            errorBox.style.position =
                'fixed';

            errorBox.style.left =
                '20px';

            errorBox.style.top =
                '20px';

            errorBox.style.maxWidth =
                '400px';

            errorBox.style.zIndex =
                '99999';

            errorBox.style.background =
                '#dc3545';

            errorBox.style.color =
                '#fff';

            errorBox.style.padding =
                '12px';

            errorBox.style.borderRadius =
                '10px';

            document.body.appendChild(
                errorBox
            );
        }

        errorBox.innerHTML = `
            <strong>
                Ошибка
            </strong>
            <br>
            ${message}
        `;
    }

    getAllArticles() {

        return [
            ...document.querySelectorAll(
                '.generated-article'
            )
        ];
    }

    getAllChapters() {

        return [
            ...document.querySelectorAll(
                '.generated-chapter'
            )
        ];
    }

    getStatistics() {

        return {

            chapters:
                this.getAllChapters()
                    .length,

            articles:
                this.getAllArticles()
                    .length,

            searchResults:
                this.searchResults
                    .length
        };
    }

    refreshStatistics() {

        const stats =
            this.getStatistics();

        const box =
            document.getElementById(
                'portal-stats'
            );

        if (
            box
        ) {

            box.innerHTML = `
                <div>
                    📚 Глав:
                    <strong>
                        ${stats.chapters}
                    </strong>
                </div>

                <div>
                    📄 Статей:
                    <strong>
                        ${stats.articles}
                    </strong>
                </div>

                <div>
                    🔍 Найдено:
                    <strong>
                        ${stats.searchResults}
                    </strong>
                </div>
            `;
        }
    }

    initializeKeyboardShortcuts() {

        document.addEventListener(
            'keydown',
            event => {

                const key =
                    event.key.toLowerCase();

                /*
                Ctrl + F
                */

                if (
                    event.ctrlKey &&
                    key === 'f'
                ) {

                    event.preventDefault();

                    this.dom.searchInput?.focus();

                    return;
                }

                /*
                Ctrl + P
                */

                if (
                    event.ctrlKey &&
                    key === 'p'
                ) {

                    event.preventDefault();

                    this.printCurrentSection();

                    return;
                }

                /*
                Ctrl + D
                */

                if (
                    event.ctrlKey &&
                    key === 'd'
                ) {

                    event.preventDefault();

                    this.toggleTheme();

                    return;
                }

                /*
                Escape
                */

                if (
                    key === 'escape'
                ) {

                    this.clearSearch();

                    if (
                        this.dom.searchInput
                    ) {

                        this.dom.searchInput.value =
                            '';
                    }

                    this.dom.sidebar?.classList.remove(
                        'open'
                    );

                    this.dom.overlay?.classList.remove(
                        'active'
                    );
                }
            }
        );
    }

    initializeSearchNavigation() {

        this.currentSearchIndex =
            0;

        document.addEventListener(
            'keydown',
            event => {

                if (
                    event.key === 'F3'
                ) {

                    event.preventDefault();

                    this.nextSearchResult();
                }

                if (
                    event.shiftKey &&
                    event.key === 'F3'
                ) {

                    event.preventDefault();

                    this.previousSearchResult();
                }
            }
        );
    }

    nextSearchResult() {

        if (
            !this.searchResults.length
        ) {

            return;
        }

        this.currentSearchIndex++;

        if (
            this.currentSearchIndex >=
            this.searchResults.length
        ) {

            this.currentSearchIndex = 0;
        }

        this.focusSearchResult(
            this.currentSearchIndex
        );
    }

    previousSearchResult() {

        if (
            !this.searchResults.length
        ) {

            return;
        }

        this.currentSearchIndex--;

        if (
            this.currentSearchIndex < 0
        ) {

            this.currentSearchIndex =
                this.searchResults.length - 1;
        }

        this.focusSearchResult(
            this.currentSearchIndex
        );
    }

    focusSearchResult(index) {

        const article =
            this.searchResults[index];

        if (
            !article
        ) {

            return;
        }

        article.scrollIntoView({
            behavior:
                'smooth',
            block:
                'center'
        });

        article.classList.add(
            'search-focus'
        );

        setTimeout(
            () => {

                article.classList.remove(
                    'search-focus'
                );

            },
            2000
        );
    }

    saveState() {

        const state = {

            theme:
                this.currentTheme,

            activeSection:
                document
                    .querySelector(
                        '.nav-btn.active'
                    )
                    ?.dataset
                    ?.section ||

                'highway',

            search:
                this.dom.searchInput
                    ?.value ||

                '',

            scroll:
                window.scrollY
        };

        localStorage.setItem(
            'wisconsin-state',
            JSON.stringify(
                state
            )
        );
    }

    restoreState() {

        try {

            const raw =
                localStorage.getItem(
                    'wisconsin-state'
                );

            if (
                !raw
            ) {

                return;
            }

            const state =
                JSON.parse(raw);

            if (
                state.theme
            ) {

                this.currentTheme =
                    state.theme;

                this.applyTheme();
            }

            if (
                state.search &&
                this.dom.searchInput
            ) {

                this.dom.searchInput.value =
                    state.search;

                this.search(
                    state.search
                );
            }

            if (
                state.activeSection
            ) {

                this.switchSection(
                    state.activeSection
                );
            }

            setTimeout(
                () => {

                    window.scrollTo(
                        0,
                        state.scroll || 0
                    );

                },
                300
            );

        }
        catch (
            error
        ) {

            this.handleError(
                error
            );
        }
    }

    enableAutoSave() {

        window.addEventListener(
            'beforeunload',
            () => {

                this.saveState();

            }
        );
    }

    debounce(
        callback,
        delay = 250
    ) {

        let timer;

        return (
            ...args
        ) => {

            clearTimeout(
                timer
            );

            timer =
                setTimeout(
                    () => {

                        callback(
                            ...args
                        );

                    },
                    delay
                );
        };
    }

    throttle(
        callback,
        delay = 100
    ) {

        let wait =
            false;

        return (
            ...args
        ) => {

            if (
                wait
            ) {

                return;
            }

            callback(
                ...args
            );

            wait =
                true;

            setTimeout(
                () => {

                    wait =
                        false;

                },
                delay
            );
        };
    }

    optimizePerformance() {

        const throttledScroll =
            this.throttle(
                () => {

                    this.updateScrollTop();

                },
                100
            );

        window.removeEventListener(
            'scroll',
            this.updateScrollTop
        );

        window.addEventListener(
            'scroll',
            throttledScroll
        );
    }

    initializeUtilities() {

        this.initializeKeyboardShortcuts();

        this.initializeSearchNavigation();

        this.enableAutoSave();

        this.optimizePerformance();

        this.restoreState();
    }

    loadFullCodeDatabase() {

        /*
        ==================================================
        В ЭТОМ МЕТОДЕ ВСТАВЛЯЕТСЯ ВЕСЬ ТЕКСТ ИЗ ФАЙЛА
        "Вставленный текст.txt"
        ==================================================

        ДАЛЕЕ ПРОИСХОДИТ АВТОМАТИЧЕСКОЕ РАЗДЕЛЕНИЕ:

        ДОРОЖНЫЙ КОДЕКС
        УГОЛОВНЫЙ КОДЕКС
        АДМИНИСТРАТИВНЫЙ КОДЕКС
        НАЛОГОВЫЙ КОДЕКС

        ==================================================
        */

        const text =
            this.rawData;

        const criminalMarker =
            'УГОЛОВНЫЙ КОДЕКС ШТАТА ВИСКОНСИН';

        const administrativeMarker =
            'АДМИНИСТРАТИВНЫЙ КОДЕКС ШТАТА ВИСКОНСИН';

        const taxMarker =
            'НАЛОГОВЫЙ КОДЕКС ШТАТА ВИСКОНСИН';

        const criminalIndex =
            text.indexOf(
                criminalMarker
            );

        const administrativeIndex =
            text.indexOf(
                administrativeMarker
            );

        const taxIndex =
            text.indexOf(
                taxMarker
            );

        if (
            criminalIndex === -1 ||
            administrativeIndex === -1 ||
            taxIndex === -1
        ) {

            console.warn(
                'Не удалось автоматически разделить кодексы'
            );

            return;
        }

        this.codes.highway =
            text.substring(
                0,
                criminalIndex
            );

        this.codes.criminal =
            text.substring(
                criminalIndex,
                administrativeIndex
            );

        this.codes.administrative =
            text.substring(
                administrativeIndex,
                taxIndex
            );

        this.codes.tax =
            text.substring(
                taxIndex
            );
    }

    renderSeparatedCodes() {

        const highway =
            this.parseCode(
                this.codes.highway
            );

        const criminal =
            this.parseCode(
                this.codes.criminal
            );

        const administrative =
            this.parseCode(
                this.codes.administrative
            );

        const tax =
            this.parseCode(
                this.codes.tax
            );

        if (
            this.dom.highwayContent
        ) {

            this.dom.highwayContent.innerHTML =
                this.renderStructure(
                    highway,
                    'highway'
                );
        }

        if (
            this.dom.criminalContent
        ) {

            this.dom.criminalContent.innerHTML =
                this.renderStructure(
                    criminal,
                    'criminal'
                );
        }

        if (
            this.dom.administrativeContent
        ) {

            this.dom.administrativeContent.innerHTML =
                this.renderStructure(
                    administrative,
                    'administrative'
                );
        }

        if (
            this.dom.taxContent
        ) {

            this.dom.taxContent.innerHTML =
                this.renderStructure(
                    tax,
                    'tax'
                );
        }
    }

    initializeFinalSystems() {

        this.loadFullCodeDatabase();

        this.renderSeparatedCodes();

        this.decorateArticles();

        this.decorateChapters();

        this.buildTableOfContents();

        this.initializeCounters();

        this.initializeUtilities();

        this.initializeAnimations();

        this.initializeScrollSpy();

        this.refreshStatistics();

        console.log(
            'Wisconsin State Code ready'
        );
    }

    exportData() {

        return {

            version:
                '1.0.0',

            generated:
                new Date()
                    .toISOString(),

            chapters:
                this.stats.chapters,

            articles:
                this.stats.articles,

            codes:
                Object.keys(
                    this.codes
                )
        };
    }

    destroy() {

        window.removeEventListener(
            'scroll',
            this.updateScrollTop
        );

        window.removeEventListener(
            'resize',
            this.updateMobileState
        );

        console.log(
            'Wisconsin State Code destroyed'
        );
    }

}

/*
=================================================
BOOTSTRAP
=================================================
*/

document.addEventListener(
    'DOMContentLoaded',
    () => {

        try {

            window.WisconsinPortal =
                new WisconsinStateCode();

            window.WisconsinPortal
                .initializeFinalSystems();

        }
        catch (
            error
        ) {

            console.error(
                error
            );

            alert(
                'Ошибка запуска Wisconsin State Code'
            );
        }

    }
);

/*
=================================================
GLOBAL API
=================================================
*/

window.WSC = {

    getStats() {

        return window
            .WisconsinPortal
            ?.getStatistics();
    },

    print() {

        return window
            .WisconsinPortal
            ?.printCurrentSection();
    },

    search(query) {

        return window
            .WisconsinPortal
            ?.search(
                query
            );
    },

    toggleTheme() {

        return window
            .WisconsinPortal
            ?.toggleTheme();
    },

    export() {

        return window
            .WisconsinPortal
            ?.exportData();
    }

};

/*
=================================================
END OF FILE
=================================================
*/
