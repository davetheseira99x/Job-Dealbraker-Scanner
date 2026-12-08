document.addEventListener('DOMContentLoaded', () => {
    const keywordInput = document.getElementById('new-keyword');
    const addBtn = document.getElementById('add-btn');
    const keywordList = document.getElementById('keyword-list');
    const keywordCount = document.getElementById('keyword-count');
    const whitelistBtn = document.getElementById('whitelist-btn');
    const statusMsg = document.getElementById('status');
    const whitelistShortcuts = document.getElementById('whitelist-shortcuts');

    // Load data on startup
    chrome.storage.sync.get(['keywords'], (data) => {
        const keywords = data.keywords || [];
        keywords.forEach(addKeywordToList);
        updateKeywordCount();
    });
    renderWhitelist();

    // Add new keyword
    addBtn.addEventListener('click', () => {
        const word = keywordInput.value.trim().toLowerCase();
        if (word) {
            chrome.storage.sync.get(['keywords'], (data) => {
                const keywords = data.keywords || [];
                if (!keywords.includes(word)) {
                    keywords.push(word);
                    chrome.storage.sync.set({ keywords: keywords }, () => {
                        addKeywordToList(word);
                        keywordInput.value = '';
                        updateKeywordCount();
                    });
                }
            });
        }
    });

    // Add current domain
    whitelistBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (!tabs[0] || !tabs[0].url) return;
            try {
                const url = new URL(tabs[0].url);
                const domain = url.hostname;
                
                chrome.storage.sync.get(['whitelist'], (data) => {
                    const whitelist = data.whitelist || [];
                    if (!whitelist.includes(domain)) {
                        whitelist.push(domain);
                        chrome.storage.sync.set({ whitelist: whitelist }, () => {
                            statusMsg.textContent = `Added ${getShortName(domain)}!`;
                            statusMsg.style.display = 'block';
                            renderWhitelist(); 
                            setTimeout(() => statusMsg.style.display = 'none', 3000);
                        });
                    } else {
                        statusMsg.textContent = `Already active.`;
                        statusMsg.style.display = 'block';
                        setTimeout(() => statusMsg.style.display = 'none', 3000);
                    }
                });
            } catch (e) {
                // Fails silently if trying to add a blank tab
            }
        });
    });

    // Updates the number next to "Manage Dealbreakers (X)"
    function updateKeywordCount() {
        chrome.storage.sync.get(['keywords'], (data) => {
            const count = (data.keywords || []).length;
            keywordCount.textContent = count;
        });
    }

    function addKeywordToList(word) {
        const li = document.createElement('li');
        li.textContent = word;
        
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'X';
        removeBtn.className = 'remove-keyword-btn';
        removeBtn.onclick = () => {
            chrome.storage.sync.get(['keywords'], (data) => {
                const keywords = data.keywords.filter(k => k !== word);
                chrome.storage.sync.set({ keywords: keywords }, () => {
                    li.remove();
                    updateKeywordCount();
                });
            });
        };
        
        li.appendChild(removeBtn);
        keywordList.appendChild(li);
    }

    // Helper: Turns "my.jobstreet.com" into "Jobstreet"
    function getShortName(domain) {
        const parts = domain.replace('www.', '').split('.');
        if (parts.length > 1) {
            const name = parts[0]; 
            return name.charAt(0).toUpperCase() + name.slice(1);
        }
        return domain;
    }

    function renderWhitelist() {
        whitelistShortcuts.innerHTML = ''; 
        chrome.storage.sync.get(['whitelist'], (data) => {
            const whitelist = data.whitelist || [];
            
            whitelist.forEach(domain => {
                const li = document.createElement('li');
                li.className = 'shortcut-card';
                
                // Automatically fetch the domain's official favicon
                const icon = document.createElement('img');
                icon.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
                icon.alt = domain;
                
                const label = document.createElement('span');
                label.textContent = getShortName(domain);
                
                // Open new tab when clicking the card
                li.onclick = (e) => {
                    if (e.target.className !== 'remove-domain-btn') {
                        chrome.tabs.create({ url: `https://${domain}` });
                    }
                };

                // Hidden red X that appears on hover
                const removeBtn = document.createElement('button');
                removeBtn.textContent = '✕';
                removeBtn.className = 'remove-domain-btn';
                removeBtn.title = 'Remove ' + label.textContent;
                removeBtn.onclick = (e) => {
                    e.stopPropagation(); // Prevents the click from also opening the tab
                    chrome.storage.sync.get(['whitelist'], (data) => {
                        const newWhitelist = data.whitelist.filter(d => d !== domain);
                        chrome.storage.sync.set({ whitelist: newWhitelist }, () => {
                            renderWhitelist(); 
                        });
                    });
                };

                li.appendChild(removeBtn);
                li.appendChild(icon);
                li.appendChild(label);
                whitelistShortcuts.appendChild(li);
            });
        });
    }
});