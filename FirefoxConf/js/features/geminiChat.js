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

        function appendMessage(role, content) {
            const className = role === 'user'
                ? 'ml-6 bg-blueberry-500/30 border border-blueberry-400/35 rounded-xl rounded-tr-sm p-2.5 text-white text-xs leading-relaxed'
                : 'mr-4 bg-white/[0.06] border border-blueberry-400/15 rounded-xl rounded-tl-sm p-2.5 text-blueberry-100 text-xs leading-relaxed';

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
            dom.clearElement(messagesContainer);
        });

        dom.clearElement(messagesContainer);
    }

    root.StartPage.features.initGeminiChat = initGeminiChat;
})(window);
