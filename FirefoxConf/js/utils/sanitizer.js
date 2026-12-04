(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.utils = root.StartPage.utils || {};

    const SAFE_PROTOCOLS = new Set(['http:', 'https:']);

    function isHttpUrl(value) {
        try {
            const parsed = new URL(value);
            return SAFE_PROTOCOLS.has(parsed.protocol);
        } catch {
            return false;
        }
    }

    function normalizeHttpUrl(rawUrl, fallbackUrl) {
        const trimmed = String(rawUrl || '').trim();
        if (!trimmed) {
            return fallbackUrl;
        }

        const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
            ? trimmed
            : `https://${trimmed}`;

        return isHttpUrl(candidate) ? candidate : fallbackUrl;
    }

    function extractHostname(url) {
        try {
            const parsed = new URL(url);
            return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.hostname : '';
        } catch {
            return '';
        }
    }

    function appendInlineFormatted(container, line) {
        const pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
        let lastIndex = 0;
        let match;

        while ((match = pattern.exec(line)) !== null) {
            if (match.index > lastIndex) {
                container.appendChild(document.createTextNode(line.slice(lastIndex, match.index)));
            }

            const token = match[0];
            if (token.startsWith('`')) {
                const code = document.createElement('code');
                code.className = 'bg-black/40 px-1 py-0.5 rounded text-[11px] font-mono text-blueberry-200';
                code.textContent = token.slice(1, -1);
                container.appendChild(code);
            } else {
                const strong = document.createElement('strong');
                strong.className = 'font-semibold text-white';
                strong.textContent = token.slice(2, -2);
                container.appendChild(strong);
            }

            lastIndex = pattern.lastIndex;
        }

        if (lastIndex < line.length) {
            container.appendChild(document.createTextNode(line.slice(lastIndex)));
        }
    }

    function appendTextWithBreaks(container, segment) {
        const lines = segment.split('\n');
        lines.forEach((line, index) => {
            appendInlineFormatted(container, line);
            if (index < lines.length - 1) {
                container.appendChild(document.createElement('br'));
            }
        });
    }

    function formatMarkdownToFragment(text) {
        const fragment = document.createDocumentFragment();
        const input = String(text || '');
        const codeBlockPattern = /```(?:[a-zA-Z0-9_-]+\n)?([\s\S]*?)```/g;
        let lastIndex = 0;
        let match;

        while ((match = codeBlockPattern.exec(input)) !== null) {
            if (match.index > lastIndex) {
                appendTextWithBreaks(fragment, input.slice(lastIndex, match.index));
            }

            const pre = document.createElement('pre');
            pre.className = 'bg-black/40 border border-blueberry-400/20 rounded-lg p-2 my-1.5 overflow-x-auto text-[11px] font-mono text-blueberry-100';
            const code = document.createElement('code');
            code.textContent = match[1].trimEnd();
            pre.appendChild(code);
            fragment.appendChild(pre);

            lastIndex = codeBlockPattern.lastIndex;
        }

        if (lastIndex < input.length) {
            appendTextWithBreaks(fragment, input.slice(lastIndex));
        }

        return fragment;
    }

    root.StartPage.utils.sanitizer = Object.freeze({
        isHttpUrl,
        normalizeHttpUrl,
        extractHostname,
        formatMarkdownToFragment
    });
})(window);
