(function (root) {
    'use strict';

    function bootstrap() {
        const app = root.StartPage;
        const config = app.CONFIG;
        const strings = app.STRINGS;
        const dom = app.utils.dom;
        const sanitizer = app.utils.sanitizer;
        const storage = app.utils.createStorageService(root.localStorage);
        const i18n = app.utils.createI18nService(strings);
        const audioEngine = app.services.createAudioEngine(config.audio);
        const geminiClient = app.services.createGeminiClient(
            config.gemini,
            strings.geminiChat.systemInstruction
        );

        i18n.applyTranslations(document);

        const sharedDeps = Object.freeze({
            config,
            strings,
            storage,
            dom,
            sanitizer,
            audioEngine,
            geminiClient
        });

        app.features.initShortcuts(sharedDeps);
        app.features.initSearch(sharedDeps);
        app.features.initClock(sharedDeps);
        app.features.initScratchpad(sharedDeps);
        app.features.initFocusSounds(sharedDeps);
        app.features.initTodoList(sharedDeps);
        app.features.initGeminiChat(sharedDeps);
        app.features.initPomodoro(sharedDeps);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})(window);
