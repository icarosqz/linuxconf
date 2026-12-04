(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function initSearch(deps) {
        const { config, dom, sanitizer } = deps;
        const searchConfig = config.search;

        const lensForm = dom.byId('lensForm');
        const lensInput = dom.byId('lensInput');

        function openExternalTab(url) {
            window.open(url, '_blank', 'noopener,noreferrer');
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
                if (!baseUrl) {
                    return;
                }

                openExternalTab(baseUrl + encodeURIComponent(query));
                input.value = '';
            });
        });

        lensForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = lensInput.value.trim();

            if (value && sanitizer.isHttpUrl(value)) {
                openExternalTab(`${searchConfig.lens.uploadByUrlEndpoint}${encodeURIComponent(value)}`);
            } else {
                openExternalTab(searchConfig.lens.homeUrl);
            }

            lensInput.value = '';
        });
    }

    root.StartPage.features.initSearch = initSearch;
})(window);
