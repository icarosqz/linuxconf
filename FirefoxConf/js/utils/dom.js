(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.utils = root.StartPage.utils || {};

    const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

    function byId(id) {
        return document.getElementById(id);
    }

    function queryAll(selector, scope) {
        return Array.from((scope || document).querySelectorAll(selector));
    }

    function clearElement(element) {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    }

    function createElement(tag, options, children) {
        const element = document.createElement(tag);
        const config = options || {};

        if (config.className) {
            element.className = config.className;
        }
        if (config.text !== undefined) {
            element.textContent = config.text;
        }
        if (config.attrs) {
            Object.entries(config.attrs).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    element.setAttribute(key, String(value));
                }
            });
        }
        if (config.dataset) {
            Object.entries(config.dataset).forEach(([key, value]) => {
                element.dataset[key] = String(value);
            });
        }
        if (config.props) {
            Object.entries(config.props).forEach(([key, value]) => {
                element[key] = value;
            });
        }
        if (config.style) {
            Object.entries(config.style).forEach(([key, value]) => {
                element.style[key] = value;
            });
        }
        if (config.events) {
            Object.entries(config.events).forEach(([eventName, handler]) => {
                element.addEventListener(eventName, handler);
            });
        }

        if (Array.isArray(children)) {
            children.forEach((child) => {
                if (child === null || child === undefined) {
                    return;
                }
                if (typeof child === 'string') {
                    element.appendChild(document.createTextNode(child));
                } else {
                    element.appendChild(child);
                }
            });
        }

        return element;
    }

    function createSvgIcon(paths, className) {
        const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
        svg.setAttribute('class', className || 'w-4 h-4');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('viewBox', '0 0 24 24');

        paths.forEach((d) => {
            const path = document.createElementNS(SVG_NAMESPACE, 'path');
            path.setAttribute('stroke-linecap', 'round');
            path.setAttribute('stroke-linejoin', 'round');
            path.setAttribute('stroke-width', '2');
            path.setAttribute('d', d);
            svg.appendChild(path);
        });

        return svg;
    }

    root.StartPage.utils.dom = Object.freeze({
        byId,
        queryAll,
        clearElement,
        createElement,
        createSvgIcon
    });
})(window);
