(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function initScratchpad(deps) {
        const { config, storage, dom } = deps;
        const storageKey = config.storageKeys.notes;
        const indicatorDuration = config.scratchpad.savedIndicatorDurationMs;

        const scratchpad = dom.byId('scratchpad');
        const savedIndicator = dom.byId('notesSavedIndicator');
        let hideIndicatorTimer = null;

        scratchpad.value = storage.getText(storageKey, '');

        scratchpad.addEventListener('input', () => {
            storage.setText(storageKey, scratchpad.value);
            savedIndicator.classList.remove('opacity-0');
            clearTimeout(hideIndicatorTimer);
            hideIndicatorTimer = setTimeout(() => {
                savedIndicator.classList.add('opacity-0');
            }, indicatorDuration);
        });
    }

    root.StartPage.features.initScratchpad = initScratchpad;
})(window);
