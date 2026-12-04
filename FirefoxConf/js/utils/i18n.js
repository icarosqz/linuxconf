(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.utils = root.StartPage.utils || {};

    function resolvePath(source, path) {
        return String(path)
            .split('.')
            .reduce((current, key) => (current && key in current ? current[key] : undefined), source);
    }

    function createI18nService(strings) {
        function get(path) {
            const value = resolvePath(strings, path);
            return value === undefined ? '' : value;
        }

        function applyTranslations(scope) {
            const rootNode = scope || document;

            if (strings.locale) {
                document.documentElement.lang = strings.locale;
            }
            if (strings.pageTitle) {
                document.title = strings.pageTitle;
            }

            rootNode.querySelectorAll('[data-i18n]').forEach((element) => {
                const value = get(element.dataset.i18n);
                if (value !== '') {
                    element.textContent = value;
                }
            });

            rootNode.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
                const value = get(element.dataset.i18nPlaceholder);
                if (value !== '') {
                    element.setAttribute('placeholder', value);
                }
            });

            rootNode.querySelectorAll('[data-i18n-title]').forEach((element) => {
                const value = get(element.dataset.i18nTitle);
                if (value !== '') {
                    element.setAttribute('title', value);
                }
            });

            rootNode.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
                const value = get(element.dataset.i18nAriaLabel);
                if (value !== '') {
                    element.setAttribute('aria-label', value);
                }
            });
        }

        return Object.freeze({
            locale: strings.locale,
            strings,
            get,
            applyTranslations
        });
    }

    root.StartPage.utils.createI18nService = createI18nService;
})(window);
