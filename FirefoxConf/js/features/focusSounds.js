(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    const PLAY_SYMBOL = '▶';
    const PAUSE_SYMBOL = '⏸';

    function initFocusSounds(deps) {
        const { config, strings, storage, dom, audioEngine } = deps;
        const soundStrings = strings.focusSounds;
        const volumeKey = config.storageKeys.soundVolume;

        const volumeSlider = dom.byId('soundVolume');
        const activeSoundLabel = dom.byId('activeSoundLabel');
        const soundButtons = dom.queryAll('.sound-btn');

        const savedVolume = parseFloat(storage.getText(volumeKey, String(config.audio.defaultVolume)));
        const initialVolume = Number.isFinite(savedVolume) ? savedVolume : config.audio.defaultVolume;
        volumeSlider.value = String(initialVolume);
        audioEngine.setVolume(initialVolume);

        function updateUi(activeTrack) {
            soundButtons.forEach((button) => {
                const isActive = button.dataset.sound === activeTrack;
                const icon = button.querySelector('.sound-icon');
                button.classList.toggle('bg-blueberry-500/30', isActive);
                button.classList.toggle('border-blueberry-400/60', isActive);
                if (icon) {
                    icon.textContent = isActive ? PAUSE_SYMBOL : PLAY_SYMBOL;
                }
            });

            if (activeTrack && soundStrings.tracks[activeTrack]) {
                activeSoundLabel.textContent = `${soundStrings.statusPlayingPrefix}${soundStrings.tracks[activeTrack]}`;
            } else {
                activeSoundLabel.textContent = soundStrings.statusPaused;
            }
        }

        soundButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const activeTrack = audioEngine.playNoise(button.dataset.sound);
                updateUi(activeTrack);
            });
        });

        volumeSlider.addEventListener('input', () => {
            const volume = parseFloat(volumeSlider.value);
            audioEngine.setVolume(volume);
            storage.setText(volumeKey, volume);
        });

        updateUi(audioEngine.getActiveTrack());
    }

    root.StartPage.features.initFocusSounds = initFocusSounds;
})(window);
