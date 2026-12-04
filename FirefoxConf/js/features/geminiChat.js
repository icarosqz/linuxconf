(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function initGeminiChat(deps) {
        const { strings, dom, sanitizer, geminiClient } = deps;
        const text = strings.geminiChat;

        const messagesContainer = dom.byId('chatMessages');
        const form = dom.byId('chatForm');
        const input = dom.byId('chatInput');
        const loadingIndicator = dom.byId('chatLoading');
        const sendButton = dom.byId('chatSendBtn');
        const clearButton = dom.byId('clearChatBtn');

        function renderSystemNotice(message) {
            dom.clearElement(messagesContainer);
            messagesContainer.appendChild(
                dom.createElement('div', {
                    className: 'bg-purple-500/15 border border-purple-400/20 rounded-xl rounded-tl-sm p-2.5 text-purple-100/90 text-xs leading-relaxed',
                    text: message
                })
            );
        }

        function appendMessage(role, content) {
            const className = role === 'user'
                ? 'ml-6 bg-purple-600/35 border border-purple-400/30 rounded-xl rounded-tr-sm p-2.5 text-white text-xs leading-relaxed'
                : 'mr-4 bg-white/[0.06] border border-purple-400/15 rounded-xl rounded-tl-sm p-2.5 text-purple-100 text-xs leading-relaxed';

            const bubble = dom.createElement('div', { className });
            bubble.appendChild(sanitizer.formatMarkdownToFragment(content));
            messagesContainer.appendChild(bubble);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function setPendingState(isPending) {
            input.disabled = isPending;
            sendButton.disabled = isPending;
            loadingIndicator.classList.toggle('hidden', !isPending);
        }

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const prompt = input.value.trim();
            if (!prompt) {
                return;
            }

            appendMessage('user', prompt);
            input.value = '';
            setPendingState(true);

            const result = await geminiClient.sendMessage(prompt);

            setPendingState(false);
            appendMessage('model', result.ok ? result.text : text.errorMessage);
            input.focus();
        });

        clearButton.addEventListener('click', () => {
            geminiClient.clearHistory();
            renderSystemNotice(text.clearedMessage);
        });

        renderSystemNotice(text.welcomeMessage);
    }

    root.StartPage.features.initGeminiChat = initGeminiChat;
})(window);
