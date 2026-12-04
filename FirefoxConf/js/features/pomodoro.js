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

    function initPomodoro(deps) {
        const { config, strings, storage, dom, audioEngine } = deps;
        const pomodoroConfig = config.pomodoro;
        const storageKey = config.storageKeys.pomodoroStats;
        const text = strings.pomodoro;

        const ring = dom.byId('pomodoroRing');
        const timeDisplay = dom.byId('pomodoroTime');
        const statusDisplay = dom.byId('pomodoroStatus');
        const countBadge = dom.byId('pomodoroCountBadge');
        const toggleButton = dom.byId('pomodoroToggleBtn');
        const resetButton = dom.byId('pomodoroResetBtn');
        const modeButtons = dom.queryAll('.pomodoro-mode-btn');

        const circumference = 2 * Math.PI * pomodoroConfig.ringRadius;
        ring.style.strokeDasharray = `${circumference} ${circumference}`;
        ring.style.strokeDashoffset = '0';

        let currentMode = 'focus';
        let totalSeconds = pomodoroConfig.durationsSeconds.focus;
        let remainingSeconds = totalSeconds;
        let endTimestamp = null;
        let intervalId = null;
        let isRunning = false;

        function loadTodayCount() {
            const stats = storage.getJson(storageKey, {});
            return Number(stats[getLocalDateKey()]) || 0;
        }

        function updateBadge() {
            countBadge.textContent = `🍅 ${loadTodayCount()} ${text.badgeUnit}`;
        }

        function incrementTodayCount() {
            const todayKey = getLocalDateKey();
            const stats = storage.getJson(storageKey, {});
            stats[todayKey] = (Number(stats[todayKey]) || 0) + 1;
            storage.setJson(storageKey, stats);
            updateBadge();
        }

        function updateDisplay() {
            timeDisplay.textContent = formatTime(remainingSeconds);
            const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
            ring.style.strokeDashoffset = String(circumference * (1 - progress));
        }

        function stopTimer() {
            if (intervalId !== null) {
                clearInterval(intervalId);
                intervalId = null;
            }
            isRunning = false;
            endTimestamp = null;
        }

        function setMode(mode) {
            if (!pomodoroConfig.durationsSeconds[mode]) {
                return;
            }

            stopTimer();
            currentMode = mode;
            totalSeconds = pomodoroConfig.durationsSeconds[mode];
            remainingSeconds = totalSeconds;

            modeButtons.forEach((button) => {
                const isSelected = button.dataset.mode === mode;
                button.classList.toggle('bg-purple-600', isSelected);
                button.classList.toggle('text-white', isSelected);
                button.classList.toggle('text-purple-200/70', !isSelected);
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
                updateDisplay();
            }

            isRunning = true;
            endTimestamp = Date.now() + remainingSeconds * 1000;
            toggleButton.textContent = text.controls.pause;
            statusDisplay.textContent = text.modes[currentMode].label;
            intervalId = setInterval(handleTick, pomodoroConfig.tickIntervalMs);
        }

        modeButtons.forEach((button) => {
            button.addEventListener('click', () => setMode(button.dataset.mode));
        });

        toggleButton.addEventListener('click', toggleTimer);
        resetButton.addEventListener('click', () => setMode(currentMode));

        updateBadge();
        setMode('focus');
    }

    root.StartPage.features.initPomodoro = initPomodoro;
})(window);
