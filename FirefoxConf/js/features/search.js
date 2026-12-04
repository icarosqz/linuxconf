(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function initSearch(deps) {
        const { config, strings, storage, dom, sanitizer } = deps;
        const storageKey = config.storageKeys.searchHistory;
        const searchConfig = config.search;
        const historyStrings = strings.search.history;

        const historyContainer = dom.byId('historySearchContainer');
        const historyInput = dom.byId('historySearchInput');
        const historyDropdown = dom.byId('historyDropdown');
        const lensForm = dom.byId('lensForm');
        const lensInput = dom.byId('lensInput');

        let searchHistory = storage.getJson(storageKey, []);
        if (!Array.isArray(searchHistory)) {
            searchHistory = [];
        }

        function openExternalTab(url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }

        function addSearchHistory(engineName, query, fullUrl) {
            if (!query) {
                return;
            }

            const normalizedQuery = query.toLowerCase();
            searchHistory = searchHistory.filter(
                (entry) => !(entry.engine === engineName && String(entry.query).toLowerCase() === normalizedQuery)
            );

            searchHistory.unshift({
                engine: engineName,
                query,
                url: fullUrl,
                date: new Date().toLocaleTimeString(strings.locale, {
                    hour: '2-digit',
                    minute: '2-digit'
                })
            });

            if (searchHistory.length > searchConfig.maxHistoryItems) {
                searchHistory.length = searchConfig.maxHistoryItems;
            }

            storage.setJson(storageKey, searchHistory);
        }

        function renderEmptyState() {
            const message = searchHistory.length === 0
                ? historyStrings.emptyAll
                : historyStrings.emptyFiltered;

            const tipParagraph = dom.createElement(
                'p',
                { className: 'mt-1 text-[10px] text-purple-400/70' },
                [
                    historyStrings.tipPrefix,
                    dom.createElement('strong', { text: historyStrings.tipKey }),
                    historyStrings.tipSuffix
                ]
            );

            const wrapper = dom.createElement(
                'div',
                { className: 'p-3 text-center text-xs text-purple-300/60' },
                [message, tipParagraph]
            );

            historyDropdown.appendChild(wrapper);
        }

        function renderHistoryDropdown(filterText) {
            const term = String(filterText || '').trim().toLowerCase();
            const filtered = searchHistory.filter(
                (item) =>
                    String(item.query).toLowerCase().includes(term) ||
                    String(item.engine).toLowerCase().includes(term)
            );

            dom.clearElement(historyDropdown);

            if (filtered.length === 0) {
                renderEmptyState();
                return;
            }

            const fragment = document.createDocumentFragment();
            filtered.slice(0, searchConfig.maxVisibleHistoryItems).forEach((item) => {
                if (!sanitizer.isHttpUrl(item.url)) {
                    return;
                }

                const engineBadge = dom.createElement('span', {
                    className: 'px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-200 text-[10px] shrink-0',
                    text: item.engine
                });

                const queryLabel = dom.createElement('span', {
                    className: 'text-purple-50 truncate',
                    text: item.query
                });

                const leftGroup = dom.createElement(
                    'div',
                    { className: 'flex items-center gap-2 min-w-0' },
                    [engineBadge, queryLabel]
                );

                const timeLabel = dom.createElement('span', {
                    className: 'text-[10px] text-purple-300/50 shrink-0',
                    text: item.date
                });

                const row = dom.createElement(
                    'a',
                    {
                        className: 'flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-purple-500/20 text-xs transition-colors',
                        attrs: {
                            href: item.url,
                            target: '_blank',
                            rel: 'noopener noreferrer'
                        }
                    },
                    [leftGroup, timeLabel]
                );

                fragment.appendChild(row);
            });

            const clearButton = dom.createElement('button', {
                className: 'text-[10px] text-rose-300/80 hover:text-rose-200 px-2 py-1',
                text: historyStrings.clearButton,
                attrs: { type: 'button' },
                events: {
                    click: (event) => {
                        event.stopPropagation();
                        searchHistory = [];
                        storage.remove(storageKey);
                        renderHistoryDropdown(historyInput.value);
                    }
                }
            });

            const footer = dom.createElement(
                'div',
                { className: 'mt-1 pt-1 border-t border-purple-400/15 flex justify-end' },
                [clearButton]
            );

            fragment.appendChild(footer);
            historyDropdown.appendChild(fragment);
        }

        dom.queryAll('.search-form').forEach((form) => {
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                const input = form.querySelector('input');
                const query = input.value.trim();
                if (!query) {
                    return;
                }

                const engineKey = form.dataset.engineKey;
                const baseUrl = searchConfig.engines[engineKey];
                const engineStrings = strings.search.engines[engineKey];
                if (!baseUrl || !engineStrings) {
                    return;
                }

                const fullUrl = baseUrl + encodeURIComponent(query);
                addSearchHistory(engineStrings.name, query, fullUrl);
                openExternalTab(fullUrl);
                input.value = '';
            });
        });

        lensForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = lensInput.value.trim();

            if (value && sanitizer.isHttpUrl(value)) {
                const fullUrl = `${searchConfig.lens.uploadByUrlEndpoint}${encodeURIComponent(value)}`;
                addSearchHistory(strings.search.lens.name, value, fullUrl);
                openExternalTab(fullUrl);
            } else {
                openExternalTab(searchConfig.lens.homeUrl);
            }

            lensInput.value = '';
        });

        function showHistoryDropdown() {
            renderHistoryDropdown(historyInput.value);
            historyDropdown.classList.remove('hidden');
        }

        historyInput.addEventListener('focus', showHistoryDropdown);
        historyInput.addEventListener('input', showHistoryDropdown);

        document.addEventListener('click', (event) => {
            if (!historyContainer.contains(event.target)) {
                historyDropdown.classList.add('hidden');
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                historyDropdown.classList.add('hidden');
            }
        });
    }

    root.StartPage.features.initSearch = initSearch;
})(window);
