class GameObjects {
    static getPlatforms(canvas) {
        const elements = document.querySelectorAll(
            '.platform, h2.home-heading-platform, .home-platform-text'
        );

        return Array.from(elements).flatMap(element => {
            const bounds = element.classList.contains('platform--element-box')
                ? GameObjects.getElementBounds(element)
                : GameObjects.getTextBounds(element);
            return bounds ? [{ element, ...bounds }] : [];
        });
    }

    static getCheckpoints() {
        return GameObjects.getTextElements('div.checkpoint');
    }

    static getWalls() {
        return GameObjects.getBoxElements('.wall');
    }

    static getObstacles() {
        return GameObjects.getBoxElements('.obstacle');
    }

    static getTextElements(selector) {
        const elements = document.querySelectorAll(selector);

        return Array.from(elements).flatMap(element => {
            const bounds = GameObjects.getTextBounds(element);
            return bounds ? [{ element, ...bounds }] : [];
        });
    }

    static getBoxElements(selector) {
        const elements = document.querySelectorAll(selector);

        return Array.from(elements).flatMap(element => {
            const bounds = GameObjects.getElementBounds(element);
            return bounds ? [{ element, ...bounds }] : [];
        });
    }

    static getElementBounds(element) {
        const rect = element.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {
            return null;
        }

        return {
            x: rect.left + window.scrollX,
            y: rect.top + window.scrollY,
            width: rect.width,
            height: rect.height
        };
    }

    static getTextBounds(element) {
        const textRange = document.createRange();
        const textNodes = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT
        );
        const textRects = [];

        while (textNodes.nextNode()) {
            const textNode = textNodes.currentNode;
            const text = textNode.textContent ?? '';
            const trimmedText = text.trim();

            if (!trimmedText) {
                continue;
            }

            const startOffset = text.indexOf(trimmedText);
            textRange.setStart(textNode, startOffset);
            textRange.setEnd(textNode, startOffset + trimmedText.length);
            textRects.push(...textRange.getClientRects());
        }

        if (textRects.length === 0) {
            return null;
        }

        const left = Math.min(...textRects.map(rect => rect.left));
        const top = Math.min(...textRects.map(rect => rect.top));
        const right = Math.max(...textRects.map(rect => rect.right));
        const bottom = Math.max(...textRects.map(rect => rect.bottom));

        return {
            x: left + window.scrollX,
            y: top + window.scrollY,
            width: right - left,
            height: bottom - top
        };
    }
}