(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};

    root.StartPage.CONFIG = Object.freeze({
        storageKeys: Object.freeze({
            shortcuts: 'ff_start_shortcuts_v1',
            searchHistory: 'ff_start_search_history_v1',
            notes: 'ff_start_notes_v1',
            todos: 'ff_start_todos_v1',
            pomodoroStats: 'ff_start_pomo_stats_v1',
            soundVolume: 'ff_start_sound_volume_v1'
        }),
        shortcuts: Object.freeze({
            defaultFallbackColor: '#7c3aed',
            faviconEndpoint: 'https://www.google.com/s2/favicons?sz=64&domain=',
            defaults: Object.freeze([
                Object.freeze({ name: 'Teams', url: 'https://teams.microsoft.com', color: '#5b5fc7' }),
                Object.freeze({ name: 'Jira', url: 'https://www.atlassian.com/software/jira', color: '#2684ff' }),
                Object.freeze({ name: 'AWS', url: 'https://console.aws.amazon.com', color: '#ff9900' }),
                Object.freeze({ name: 'Figma', url: 'https://www.figma.com', color: '#a259ff' }),
                Object.freeze({ name: 'Sigaa', url: 'https://sigaa.ufcg.edu.br', color: '#3b82f6' }),
                Object.freeze({ name: 'Classroom', url: 'https://classroom.google.com', color: '#10b981' }),
                Object.freeze({ name: 'GM1', url: 'https://mail.google.com/mail/u/0/', color: '#ea4335' }),
                Object.freeze({ name: 'GM2', url: 'https://mail.google.com/mail/u/1/', color: '#fbbc05' }),
                Object.freeze({ name: 'PMail', url: 'https://mail.proton.me', color: '#6d4aff' }),
                Object.freeze({ name: 'GitHub', url: 'https://github.com', color: '#94a3b8' }),
                Object.freeze({ name: 'Gemini', url: 'https://gemini.google.com', color: '#8b5cf6' }),
                Object.freeze({ name: 'PDrive', url: 'https://drive.proton.me', color: '#9333ea' }),
                Object.freeze({ name: 'DeepSeek', url: 'https://chat.deepseek.com', color: '#38bdf8' }),
                Object.freeze({ name: 'WhatsApp', url: 'https://web.whatsapp.com', color: '#25d366' }),
                Object.freeze({ name: 'YouTube', url: 'https://www.youtube.com', color: '#ef4444' }),
                Object.freeze({ name: 'SharePoint | OneDrive', url: 'https://www.office.com/launch/onedrive', color: '#0ea5e9' })
            ])
        }),
        search: Object.freeze({
            maxHistoryItems: 50,
            maxVisibleHistoryItems: 12,
            engines: Object.freeze({
                duckduckgo: 'https://duckduckgo.com/?q=',
                twitter: 'https://x.com/search?q=',
                marketplace: 'https://www.facebook.com/marketplace/search/?query=',
                googleWeb: 'https://www.google.com/search?udm=14&q='
            }),
            lens: Object.freeze({
                homeUrl: 'https://lens.google.com/',
                uploadByUrlEndpoint: 'https://lens.google.com/uploadbyurl?url='
            })
        }),
        clock: Object.freeze({
            refreshIntervalMs: 1000,
            morningStartHour: 5,
            afternoonStartHour: 12,
            eveningStartHour: 18
        }),
        scratchpad: Object.freeze({
            savedIndicatorDurationMs: 1400
        }),
        audio: Object.freeze({
            defaultVolume: 0.35,
            bufferDurationSeconds: 3,
            filterCutoffsHz: Object.freeze({
                brown: 500,
                rain: 1200,
                white: 3500
            }),
            chimeFrequenciesHz: Object.freeze([523.25, 659.25, 783.99]),
            chimeStepSeconds: 0.16,
            chimeDurationSeconds: 0.65
        }),
        gemini: Object.freeze({
            apiKey: '',
            model: 'gemini-3-flash-preview',
            baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
            retryDelaysMs: Object.freeze([1000, 2000, 4000, 8000, 16000])
        }),
        pomodoro: Object.freeze({
            ringRadius: 68,
            tickIntervalMs: 250,
            durationsSeconds: Object.freeze({
                focus: 25 * 60,
                short: 5 * 60,
                long: 15 * 60
            })
        })
    });
})(window);
