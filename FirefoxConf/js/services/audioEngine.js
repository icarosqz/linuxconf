(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.services = root.StartPage.services || {};

    function fillWhiteNoise(channelData) {
        for (let index = 0; index < channelData.length; index++) {
            channelData[index] = (Math.random() * 2 - 1) * 0.25;
        }
    }

    function fillBrownNoise(channelData) {
        let lastOutput = 0.0;
        for (let index = 0; index < channelData.length; index++) {
            const white = Math.random() * 2 - 1;
            channelData[index] = (lastOutput + 0.02 * white) / 1.02;
            lastOutput = channelData[index];
            channelData[index] *= 2.8;
        }
    }

    function fillRainNoise(channelData) {
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;

        for (let index = 0; index < channelData.length; index++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            channelData[index] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
            b6 = white * 0.115926;
        }
    }

    const NOISE_GENERATORS = Object.freeze({
        white: fillWhiteNoise,
        brown: fillBrownNoise,
        rain: fillRainNoise
    });

    function createAudioEngine(audioConfig) {
        let audioContext = null;
        let currentSource = null;
        let masterGain = null;
        let activeTrack = null;
        let currentVolume = audioConfig.defaultVolume;

        function ensureContext() {
            const AudioContextClass = root.AudioContext || root.webkitAudioContext;
            if (!AudioContextClass) {
                return null;
            }
            if (!audioContext) {
                audioContext = new AudioContextClass();
            }
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            return audioContext;
        }

        function stopNoise() {
            if (currentSource) {
                try {
                    currentSource.stop();
                } catch {}
                currentSource.disconnect();
                currentSource = null;
            }
            activeTrack = null;
        }

        function playNoise(trackType) {
            const generator = NOISE_GENERATORS[trackType];
            if (!generator) {
                return null;
            }

            if (activeTrack === trackType) {
                stopNoise();
                return null;
            }

            stopNoise();

            const ctx = ensureContext();
            if (!ctx) {
                return null;
            }

            const bufferSize = ctx.sampleRate * audioConfig.bufferDurationSeconds;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            generator(buffer.getChannelData(0));

            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = audioConfig.filterCutoffsHz[trackType] || 3500;

            masterGain = ctx.createGain();
            masterGain.gain.value = currentVolume;

            source.connect(filter);
            filter.connect(masterGain);
            masterGain.connect(ctx.destination);
            source.start();

            currentSource = source;
            activeTrack = trackType;
            return activeTrack;
        }

        function setVolume(volume) {
            const numericVolume = Number(volume);
            if (!Number.isFinite(numericVolume)) {
                return;
            }
            currentVolume = Math.min(1, Math.max(0, numericVolume));
            if (masterGain) {
                masterGain.gain.value = currentVolume;
            }
        }

        function getActiveTrack() {
            return activeTrack;
        }

        function playChime() {
            try {
                const ctx = ensureContext();
                if (!ctx) {
                    return;
                }

                audioConfig.chimeFrequenciesHz.forEach((frequency, index) => {
                    const startTime = ctx.currentTime + index * audioConfig.chimeStepSeconds;
                    const oscillator = ctx.createOscillator();
                    const gain = ctx.createGain();

                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(frequency, startTime);

                    gain.gain.setValueAtTime(0.001, startTime);
                    gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

                    oscillator.connect(gain);
                    gain.connect(ctx.destination);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + audioConfig.chimeDurationSeconds);
                });
            } catch {}
        }

        return Object.freeze({
            playNoise,
            stopNoise,
            setVolume,
            getActiveTrack,
            playChime
        });
    }

    root.StartPage.services.createAudioEngine = createAudioEngine;
})(window);
