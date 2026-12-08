chrome.storage.sync.get(['keywords', 'whitelist'], (data) => {
    const keywords = data.keywords || [];
    const whitelist = data.whitelist || [];
    const currentDomain = window.location.hostname; // Extracts just the domain, ignoring all the long URL parameters

    // Stop immediately if the site isn't whitelisted or if there are no keywords
    if (!whitelist.includes(currentDomain) || keywords.length === 0) return;

    // Scan initially and watch for dynamic page changes (common on job boards)
    let timeout;
    const observer = new MutationObserver(() => {
        clearTimeout(timeout);
        timeout = setTimeout(() => scanAndHighlight(keywords), 800); // 800ms delay ensures page finishes loading
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => scanAndHighlight(keywords), 800);
});

let globalFoundWords = new Set();

function scanAndHighlight(keywords) {
    // Creates a regex for exact whole words (the \b tags ensure exact match) and 'gi' makes it case-insensitive
    const escapedKeywords = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`\\b(${escapedKeywords.join('|')})\\b`, 'gi');
    
    const treeWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    const nodesToReplace = [];

    // Find all text nodes that contain a match
    while (treeWalker.nextNode()) {
        const node = treeWalker.currentNode;
        // Skip code blocks, styling, and text we've already highlighted
        if (node.parentElement && ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(node.parentElement.tagName)) continue;
        if (node.parentElement && node.parentElement.classList.contains('dealbreaker-highlight')) continue;
        
        if (regex.test(node.nodeValue)) {
            nodesToReplace.push(node);
        }
    }

    // Replace the text nodes with highlighted spans
    nodesToReplace.forEach(node => {
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        regex.lastIndex = 0; 
        let match;
        
        while ((match = regex.exec(node.nodeValue)) !== null) {
            globalFoundWords.add(match[0].toLowerCase()); 
            
            fragment.appendChild(document.createTextNode(node.nodeValue.substring(lastIndex, match.index)));
            
            const span = document.createElement('span');
            span.style.backgroundColor = 'red';
            span.style.color = 'white';
            span.style.fontWeight = 'bold';
            span.style.padding = '0 3px';
            span.style.borderRadius = '2px';
            span.classList.add('dealbreaker-highlight');
            span.textContent = match[0];
            
            fragment.appendChild(span);
            lastIndex = regex.lastIndex;
        }
        fragment.appendChild(document.createTextNode(node.nodeValue.substring(lastIndex)));
        node.parentNode.replaceChild(fragment, node);
    });

    if (globalFoundWords.size > 0) {
        showBanner(Array.from(globalFoundWords));
    }
}

function showBanner(words) {
    let banner = document.getElementById('dealbreaker-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'dealbreaker-banner';
        banner.style.position = 'fixed';
        banner.style.top = '0';
        banner.style.left = '0';
        banner.style.width = '100%';
        banner.style.backgroundColor = 'crimson';
        banner.style.color = 'white';
        banner.style.textAlign = 'center';
        banner.style.padding = '15px';
        banner.style.zIndex = '2147483647'; // Ensures it sits above all other website elements
        banner.style.fontWeight = '';
        banner.style.fontSize = '25px';
        banner.style.boxShadow = '0px 4px 10px rgba(0,0,0,0.5)';
        document.body.appendChild(banner);
    }
    banner.textContent = `🚨 KEYWORDS FOUND: ${words.join(', ').toUpperCase()} 🚨`;
}