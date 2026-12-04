(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.services = root.StartPage.services || {};

    function delay(milliseconds) {
        return new Promise((resolve) => setTimeout(resolve, milliseconds));
    }

    function createGeminiClient(geminiConfig, systemInstruction) {
        let history = [];

        function buildEndpoint() {
            const model = encodeURIComponent(geminiConfig.model);
            const key = encodeURIComponent(geminiConfig.apiKey || '');
            return `${geminiConfig.baseUrl}/${model}:generateContent?key=${key}`;
        }

        function clearHistory() {
            history = [];
        }

        async function sendMessage(prompt) {
            const endpoint = buildEndpoint();
            history.push({ role: 'user', parts: [{ text: prompt }] });

            const payload = {
                contents: history,
                systemInstruction: {
                    parts: [{ text: systemInstruction }]
                }
            };

            const delays = geminiConfig.retryDelaysMs;
            for (let attempt = 0; attempt <= delays.length; attempt++) {
                try {
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (!response.ok) {
                        if (response.status === 429 && attempt < delays.length) {
                            await delay(delays[attempt]);
                            continue;
                        }
                        throw new Error(`HTTP ${response.status}`);
                    }

                    const data = await response.json();
                    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (reply) {
                        history.push({ role: 'model', parts: [{ text: reply }] });
                        return { ok: true, text: reply };
                    }
                    throw new Error('Empty response');
                } catch {
                    if (attempt < delays.length) {
                        await delay(delays[attempt]);
                        continue;
                    }
                    history.pop();
                    return { ok: false, text: '' };
                }
            }

            history.pop();
            return { ok: false, text: '' };
        }

        return Object.freeze({
            sendMessage,
            clearHistory
        });
    }

    root.StartPage.services.createGeminiClient = createGeminiClient;
})(window);
