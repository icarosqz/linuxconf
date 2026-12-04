(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    const TRASH_ICON_PATHS = Object.freeze([
        'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
    ]);

    function createTodoId() {
        if (root.crypto && typeof root.crypto.randomUUID === 'function') {
            return root.crypto.randomUUID();
        }
        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    function initTodoList(deps) {
        const { config, strings, storage, dom } = deps;
        const storageKey = config.storageKeys.todos;
        const text = strings.todoList;

        const form = dom.byId('todoForm');
        const input = dom.byId('todoInput');
        const list = dom.byId('todoList');
        const stats = dom.byId('todoStats');

        let todos = storage.getJson(storageKey, []);
        if (!Array.isArray(todos)) {
            todos = [];
        }

        function saveTodos() {
            storage.setJson(storageKey, todos);
        }

        function formatStats() {
            const completedCount = todos.filter((item) => item.done).length;
            const pendingCount = todos.length - completedCount;
            const pendingWord = pendingCount === 1 ? text.pendingSingular : text.pendingPlural;
            const completedWord = completedCount === 1 ? text.completedSingular : text.completedPlural;
            return `${pendingCount} ${pendingWord}${text.statsSeparator}${completedCount} ${completedWord}`;
        }

        function createTodoItem(todo) {
            const checkbox = dom.createElement('input', {
                className: 'w-4 h-4 rounded accent-blueberry-500 cursor-pointer shrink-0',
                attrs: { type: 'checkbox' },
                props: { checked: Boolean(todo.done) },
                events: {
                    change: () => {
                        todo.done = !todo.done;
                        saveTodos();
                        render();
                    }
                }
            });

            const labelText = dom.createElement('span', {
                className: `text-sm truncate transition-all ${todo.done ? 'line-through text-blueberry-300/40' : 'text-blueberry-50'}`,
                text: todo.text
            });

            const label = dom.createElement(
                'label',
                { className: 'flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer' },
                [checkbox, labelText]
            );

            const deleteButton = dom.createElement(
                'button',
                {
                    className: 'delete-todo-btn opacity-60 group-hover:opacity-100 p-1 rounded-lg text-blueberry-300/70 hover:text-rose-400 hover:bg-rose-500/10 transition-all',
                    attrs: {
                        type: 'button',
                        title: text.deleteTitle,
                        'aria-label': text.deleteTitle
                    },
                    events: {
                        click: () => {
                            todos = todos.filter((item) => item.id !== todo.id);
                            saveTodos();
                            render();
                        }
                    }
                },
                [dom.createSvgIcon(TRASH_ICON_PATHS, 'w-4 h-4')]
            );

            return dom.createElement(
                'li',
                {
                    className: 'group flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-blueberry-400/10 transition-all'
                },
                [label, deleteButton]
            );
        }

        function render() {
            dom.clearElement(list);
            stats.textContent = formatStats();

            if (todos.length === 0) {
                list.appendChild(
                    dom.createElement('li', {
                        className: 'text-center text-xs text-blueberry-300/45 py-6',
                        text: text.emptyState
                    })
                );
                return;
            }

            const fragment = document.createDocumentFragment();
            todos.forEach((todo) => {
                fragment.appendChild(createTodoItem(todo));
            });
            list.appendChild(fragment);
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = input.value.trim();
            if (!value) {
                return;
            }
            todos.unshift({
                id: createTodoId(),
                text: value,
                done: false
            });
            saveTodos();
            render();
            input.value = '';
        });

        render();
    }

    root.StartPage.features.initTodoList = initTodoList;
})(window);
