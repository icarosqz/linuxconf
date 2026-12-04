(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.utils = root.StartPage.utils || {};

    function cloneValue(value) {
        if (value === null || typeof value !== 'object') {
            return value;
        }
        return JSON.parse(JSON.stringify(value));
    }

    function createStorageService(storage) {
        function getJson(key, fallback) {
            try {
                const raw = storage.getItem(key);
                if (raw === null) {
                    return cloneValue(fallback);
                }
                const parsed = JSON.parse(raw);
                return parsed === null || parsed === undefined ? cloneValue(fallback) : parsed;
            } catch {
                return cloneValue(fallback);
            }
        }

        function setJson(key, value) {
            try {
                storage.setItem(key, JSON.stringify(value));
                return true;
            } catch {
                return false;
            }
        }

        function getText(key, fallback) {
            try {
                const raw = storage.getItem(key);
                return raw === null ? fallback : raw;
            } catch {
                return fallback;
            }
        }

        function setText(key, value) {
            try {
                storage.setItem(key, String(value));
                return true;
            } catch {
                return false;
            }
        }

        function remove(key) {
            try {
                storage.removeItem(key);
                return true;
            } catch {
                return false;
            }
        }

        return Object.freeze({
            getJson,
            setJson,
            getText,
            setText,
            remove,
            cloneValue
        });
    }

    root.StartPage.utils.createStorageService = createStorageService;
})(window);
