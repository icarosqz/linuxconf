(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function initClock(deps) {
        const { config, strings, dom } = deps;
        const clockConfig = config.clock;
        const greetings = strings.clock.greetings;

        const clockDisplay = dom.byId('clockDisplay');
        const dateDisplay = dom.byId('dateDisplay');
        const greetingText = dom.byId('greetingText');

        function resolveGreeting(hours) {
            if (hours >= clockConfig.morningStartHour && hours < clockConfig.afternoonStartHour) {
                return greetings.morning;
            }
            if (hours >= clockConfig.afternoonStartHour && hours < clockConfig.eveningStartHour) {
                return greetings.afternoon;
            }
            return greetings.evening;
        }

        function render() {
            const now = new Date();
            clockDisplay.textContent = now.toLocaleTimeString(strings.locale, { hour12: false });
            dateDisplay.textContent = now.toLocaleDateString(strings.locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            });
            greetingText.textContent = resolveGreeting(now.getHours());
        }

        render();
        setInterval(render, clockConfig.refreshIntervalMs);
    }

    root.StartPage.features.initClock = initClock;
})(window);
