(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function getLocalDateKey() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function formatTime(seconds) {
        const safeSeconds = Math.max(0, seconds);
        const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
        const remainder = String(safeSeconds % 60).padStart(2, '0');
        return `${minutes}:${remainder}`;
    }

    function clampMinutes(value, fallback, minMinutes, maxMinutes) {
        const parsed = parseInt(value, 10);
        if (!Number.isFinite(parsed)) {
            return fallback;
        }
        return Math.min(maxMinutes, Math.max(minMinutes, parsed));
    }

    function initPomodoro(deps) {
        const { config, strings, storage, dom, audioEngine } = deps;
        const pomodoroConfig = config.pomodoro;
        const statsStorageKey = config.storageKeys.pomodoroStats;
        const configStorageKey = config.storageKeys.pomodoroConfig;
        const text = strings.pomodoro;
        const baseTitle = strings.pageTitle;

        const ring = dom.byId('pomodoroRing');
        const timeDisplay = dom.byId('pomodoroTime');
        const statusDisplay = dom.byId('pomodoroStatus');
        const countBadge = dom.byId('pomodoroCountBadge');
        const toggleButton = dom.byId('pomodoroToggleBtn');
        const resetButton = dom.byId('pomodoroResetBtn');
        const modeButtons = dom.queryAll('.pomodoro-mode-btn');

        const settingsModal = dom.byId('pomodoroSettingsModal');
        const openSettingsBtn = dom.byId('openPomodoroSettingsBtn');
        const closeSettingsBtn = dom.byId('closePomodoroSettingsBtn');
        const cancelSettingsBtn = dom.byId('cancelPomodoroSettingsBtn');
        const saveSettingsBtn = dom.byId('savePomodoroSettingsBtn');
        const resetSettingsBtn = dom.byId('resetPomodoroSettingsBtn');
        const focusInput = dom.byId('pomodoroFocusInput');
        const shortInput = dom.byId('pomodoroShortInput');
        const longInput = dom.byId('pomodoroLongInput');

        const circumference = 2 * Math.PI * pomodoroConfig.ringRadius;
        ring.style.strokeDasharray = `${circumference} ${circumference}`;
        ring.style.strokeDashoffset = '0';

        function loadMinutesConfig() {
            const defaults = pomodoroConfig.defaultMinutes;
            const saved = storage.getJson(configStorageKey, defaults);
            return {
                focus: clampMinutes(saved?.focus, defaults.focus, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes),
                short: clampMinutes(saved?.short, defaults.short, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes),
                long: clampMinutes(saved?.long, defaults.long, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes)
            };
        }

        let modeMinutes = loadMinutesConfig();
        let currentMode = 'focus';
        let totalSeconds = modeMinutes.focus * 60;
        let remainingSeconds = totalSeconds;
        let endTimestamp = null;
        let intervalId = null;
        let isRunning = false;

        function updatePageTitle() {
            document.title = isRunning
                ? `${baseTitle} (${formatTime(remainingSeconds)})`
                : baseTitle;
        }

        function updateModeLabels() {
            modeButtons.forEach((button) => {
                const mode = button.dataset.mode;
                const modeText = text.modes[mode];
                if (modeText && modeMinutes[mode]) {
                    button.textContent = `${modeText.shortName} ${modeMinutes[mode]}${text.minuteSuffix}`;
                }
            });
        }

        function loadTodayCount() {
            const stats = storage.getJson(statsStorageKey, {});
            return Number(stats[getLocalDateKey()]) || 0;
        }

        function updateBadge() {
            countBadge.textContent = `🍅 ${loadTodayCount()} ${text.badgeUnit}`;
        }

        function incrementTodayCount() {
            const todayKey = getLocalDateKey();
            const stats = storage.getJson(statsStorageKey, {});
            stats[todayKey] = (Number(stats[todayKey]) || 0) + 1;
            storage.setJson(statsStorageKey, stats);
            updateBadge();
        }

        function updateDisplay() {
            timeDisplay.textContent = formatTime(remainingSeconds);
            const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
            ring.style.strokeDashoffset = String(circumference * (1 - progress));
            updatePageTitle();
        }

        function stopTimer() {
            if (intervalId !== null) {
                clearInterval(intervalId);
                intervalId = null;
            }
            isRunning = false;
            endTimestamp = null;
            updatePageTitle();
        }

        function setMode(mode) {
            if (!modeMinutes[mode]) {
                return;
            }

            stopTimer();
            currentMode = mode;
            totalSeconds = modeMinutes[mode] * 60;
            remainingSeconds = totalSeconds;

            modeButtons.forEach((button) => {
                const isSelected = button.dataset.mode === mode;
                button.classList.toggle('bg-blueberry-500', isSelected);
                button.classList.toggle('text-white', isSelected);
                button.classList.toggle('text-blueberry-200/70', !isSelected);
            });

            toggleButton.textContent = text.controls.start;
            statusDisplay.textContent = text.status.ready;
            updateDisplay();
        }

        function handleTick() {
            if (!isRunning || endTimestamp === null) {
                return;
            }

            const nextRemaining = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
            if (nextRemaining !== remainingSeconds) {
                remainingSeconds = nextRemaining;
                updateDisplay();
            }

            if (remainingSeconds <= 0) {
                stopTimer();
                toggleButton.textContent = text.controls.start;
                statusDisplay.textContent = text.status.completed;
                audioEngine.playChime();
                if (currentMode === 'focus') {
                    incrementTodayCount();
                }
            }
        }

        function toggleTimer() {
            if (isRunning) {
                handleTick();
                stopTimer();
                toggleButton.textContent = text.controls.resume;
                statusDisplay.textContent = text.status.paused;
                return;
            }

            if (remainingSeconds <= 0) {
                remainingSeconds = totalSeconds;
            }

            isRunning = true;
            endTimestamp = Date.now() + remainingSeconds * 1000;
            toggleButton.textContent = text.controls.pause;
            statusDisplay.textContent = text.modes[currentMode].label;
            updateDisplay();
            intervalId = setInterval(handleTick, pomodoroConfig.tickIntervalMs);
        }

        function closeSettingsModal() {
            settingsModal.classList.add('hidden');
        }

        function openSettingsModal() {
            focusInput.value = String(modeMinutes.focus);
            shortInput.value = String(modeMinutes.short);
            longInput.value = String(modeMinutes.long);
            settingsModal.classList.remove('hidden');
        }

        function saveSettings() {
            const defaults = pomodoroConfig.defaultMinutes;
            modeMinutes = {
                focus: clampMinutes(focusInput.value, defaults.focus, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes),
                short: clampMinutes(shortInput.value, defaults.short, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes),
                long: clampMinutes(longInput.value, defaults.long, pomodoroConfig.minMinutes, pomodoroConfig.maxMinutes)
            };
            storage.setJson(configStorageKey, modeMinutes);
            updateModeLabels();
            setMode(currentMode);
            closeSettingsModal();
        }

        function resetSettings() {
            modeMinutes = storage.cloneValue(pomodoroConfig.defaultMinutes);
            storage.setJson(configStorageKey, modeMinutes);
            updateModeLabels();
            setMode(currentMode);
            openSettingsModal();
        }

        modeButtons.forEach((button) => {
            button.addEventListener('click', () => setMode(button.dataset.mode));
        });

        toggleButton.addEventListener('click', toggleTimer);
        resetButton.addEventListener('click', () => setMode(currentMode));

        openSettingsBtn.addEventListener('click', openSettingsModal);
        closeSettingsBtn.addEventListener('click', closeSettingsModal);
        cancelSettingsBtn.addEventListener('click', closeSettingsModal);
        saveSettingsBtn.addEventListener('click', saveSettings);
        resetSettingsBtn.addEventListener('click', resetSettings);

        settingsModal.addEventListener('click', (event) => {
            if (event.target === settingsModal) {
                closeSettingsModal();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !settingsModal.classList.contains('hidden')) {
                closeSettingsModal();
            }
        });

        updateModeLabels();
        updateBadge();
        setMode('focus');
    }

    root.StartPage.features.initPomodoro = initPomodoro;
})(window);
