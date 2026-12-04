(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function getInitials(name) {
        return String(name || '').trim().slice(0, 2).toUpperCase();
    }

    function initShortcuts(deps) {
        const { config, strings, storage, dom, sanitizer } = deps;
        const text = strings.quickAccess;
        const defaults = config.shortcuts.defaults;
        const storageKey = config.storageKeys.shortcuts;

        const grid = dom.byId('shortcutsGrid');
        const modal = dom.byId('shortcutsModal');
        const editorList = dom.byId('shortcutsEditorList');
        const openBtn = dom.byId('openShortcutsModalBtn');
        const closeBtn = dom.byId('closeShortcutsModalBtn');
        const cancelBtn = dom.byId('cancelShortcutsBtn');
        const saveBtn = dom.byId('saveShortcutsBtn');
        const resetBtn = dom.byId('resetShortcutsBtn');

        function loadShortcuts() {
            const saved = storage.getJson(storageKey, defaults);
            if (!Array.isArray(saved) || saved.length !== defaults.length) {
                return storage.cloneValue(defaults);
            }
            return saved.map((item, index) => ({
                name: String(item?.name || defaults[index].name),
                url: sanitizer.normalizeHttpUrl(item?.url, defaults[index].url),
                color: String(item?.color || defaults[index].color)
            }));
        }

        let shortcuts = loadShortcuts();

        function persistShortcuts() {
            storage.setJson(storageKey, shortcuts);
        }

        function createShortcutCard(item) {
            const hostname = sanitizer.extractHostname(item.url);
            const faviconUrl = hostname
                ? `${config.shortcuts.faviconEndpoint}${encodeURIComponent(hostname)}`
                : '';

            const fallbackBadge = dom.createElement('div', {
                className: 'w-full h-full items-center justify-center text-sm font-bold text-white',
                text: getInitials(item.name),
                style: {
                    display: faviconUrl ? 'none' : 'flex',
                    backgroundColor: item.color || config.shortcuts.defaultFallbackColor
                }
            });

            const iconChildren = [];
            if (faviconUrl) {
                const iconImg = dom.createElement('img', {
                    className: 'w-7 h-7 object-contain',
                    attrs: {
                        src: faviconUrl,
                        alt: item.name
                    },
                    events: {
                        error: () => {
                            iconImg.style.display = 'none';
                            fallbackBadge.style.display = 'flex';
                        }
                    }
                });
                iconChildren.push(iconImg);
            }
            iconChildren.push(fallbackBadge);

            const iconWrapper = dom.createElement(
                'div',
                {
                    className: 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blueberry-950/60 border border-blueberry-400/20 group-hover:border-blueberry-400/65 group-hover:scale-105 group-hover:shadow-[0_0_18px_rgba(82,148,226,0.32)] flex items-center justify-center overflow-hidden transition-all relative'
                },
                iconChildren
            );

            const label = dom.createElement('span', {
                className: 'text-xs text-blueberry-100/85 group-hover:text-white text-center leading-tight line-clamp-1 w-full',
                text: item.name
            });

            return dom.createElement(
                'a',
                {
                    className: 'group flex flex-col items-center justify-center gap-2 p-2 rounded-2xl hover:bg-blueberry-500/15 transition-all duration-200',
                    attrs: {
                        href: item.url,
                        target: '_blank',
                        rel: 'noopener noreferrer',
                        title: `${item.name} (${item.url})`
                    }
                },
                [iconWrapper, label]
            );
        }

        function renderGrid() {
            dom.clearElement(grid);
            const fragment = document.createDocumentFragment();
            shortcuts.forEach((item) => {
                fragment.appendChild(createShortcutCard(item));
            });
            grid.appendChild(fragment);
        }

        function closeModal() {
            modal.classList.add('hidden');
        }

        function openModal() {
            dom.clearElement(editorList);
            const fragment = document.createDocumentFragment();

            shortcuts.forEach((item, index) => {
                const indexBadge = dom.createElement('span', {
                    className: 'text-[10px] font-bold text-blueberry-300/60 w-4',
                    text: `#${index + 1}`
                });

                const nameInput = dom.createElement('input', {
                    className: 'flex-1 glass-input rounded-lg px-2.5 py-1 text-xs text-white',
                    attrs: {
                        type: 'text',
                        placeholder: text.namePlaceholder
                    },
                    dataset: {
                        index,
                        field: 'name'
                    },
                    props: {
                        value: item.name
                    }
                });

                const headerRow = dom.createElement(
                    'div',
                    { className: 'flex items-center gap-2' },
                    [indexBadge, nameInput]
                );

                const urlInput = dom.createElement('input', {
                    className: 'w-full glass-input rounded-lg px-2.5 py-1 text-xs text-blueberry-200',
                    attrs: {
                        type: 'url',
                        placeholder: text.urlPlaceholder
                    },
                    dataset: {
                        index,
                        field: 'url'
                    },
                    props: {
                        value: item.url
                    }
                });

                const card = dom.createElement(
                    'div',
                    { className: 'bg-white/5 border border-blueberry-400/15 rounded-xl p-2.5 flex flex-col gap-1.5' },
                    [headerRow, urlInput]
                );

                fragment.appendChild(card);
            });

            editorList.appendChild(fragment);
            modal.classList.remove('hidden');
        }

        function saveChanges() {
            dom.queryAll('input', editorList).forEach((input) => {
                const index = parseInt(input.dataset.index, 10);
                const field = input.dataset.field;
                if (Number.isNaN(index) || !shortcuts[index]) {
                    return;
                }

                const rawValue = input.value.trim();
                if (field === 'url') {
                    shortcuts[index].url = sanitizer.normalizeHttpUrl(rawValue, defaults[index].url);
                } else if (field === 'name') {
                    shortcuts[index].name = rawValue || defaults[index].name;
                }
            });

            persistShortcuts();
            renderGrid();
            closeModal();
        }

        function resetToDefaults() {
            shortcuts = storage.cloneValue(defaults);
            persistShortcuts();
            renderGrid();
            openModal();
        }

        openBtn.addEventListener('click', openModal);
        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);
        saveBtn.addEventListener('click', saveChanges);
        resetBtn.addEventListener('click', resetToDefaults);

        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
                closeModal();
            }
        });

        renderGrid();
    }

    root.StartPage.features.initShortcuts = initShortcuts;
})(window);
