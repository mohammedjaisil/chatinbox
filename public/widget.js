(function () {
    // 1. Get configuration
    var script = document.currentScript || document.getElementById('mw');
    // Default to localhost if not provided, but mostly we need the website ID
    var websiteId = null;

    // Try to parse from init call if available, or just from script tag attributes if we added support
    // The previous implementation used mw('init', { id: ... }), so we need to intercept that.

    var AppUrl = script ? new URL(script.src).origin : 'http://localhost:3002'; // Fallback to dev port

    function initWidget(config) {
        if (!config || !config.id) {
            console.error('Connect Inbox: Config ID missing');
            return;
        }
        websiteId = config.id;
        injectIframe();
    }

    // Intercept 'mw' function
    var queue = window['ConnectInbox'] || 'mw';
    var existingMq = window[queue];

    window[queue] = function () {
        var args = Array.prototype.slice.call(arguments);
        if (args[0] === 'init') {
            initWidget(args[1]);
        } else if (existingMq) {
            existingMq.apply(window, args);
        }
    };

    // Process API calls that happened before we loaded
    if (existingMq && existingMq.q) {
        existingMq.q.forEach(function (args) {
            if (args[0] === 'init') {
                initWidget(args[1]);
            }
        });
    }

    function injectIframe() {
        if (document.getElementById('connect-inbox-widget-frame')) return;

        var iframe = document.createElement('iframe');
        iframe.id = 'connect-inbox-widget-frame';
        iframe.src = AppUrl + '/widget?websiteId=' + websiteId;

        // Styles
        iframe.style.position = 'fixed';
        iframe.style.bottom = '20px';
        iframe.style.right = '20px';
        iframe.style.width = '380px'; // Default open width
        iframe.style.height = '550px'; // Default open height
        iframe.style.border = 'none';
        iframe.style.zIndex = '999999';
        iframe.style.colorScheme = 'normal'; // Fix for dark mode sites
        iframe.style.background = 'transparent'; // Ensure no background on the iframe itself
        iframe.style.transition = 'width 0.3s ease, height 0.3s ease'; // Smooth transition
        iframe.style.boxShadow = 'none'; // No shadow on the iframe box itself

        document.body.appendChild(iframe);

        // Listen for resize messages
        window.addEventListener('message', function (event) {
            // Validate origin if possible, or just check structure
            // if (event.origin !== AppUrl) return; 

            if (event.data.type === 'resize') {
                if (event.data.isOpen) {
                    iframe.style.width = '450px';
                    iframe.style.height = '650px';
                    // Optional: add max-width/height for mobile
                    if (window.innerWidth < 480) {
                        iframe.style.width = '100%';
                        iframe.style.height = '100%';
                        iframe.style.bottom = '0';
                        iframe.style.right = '0';
                    }
                } else {
                    iframe.style.width = '80px';
                    iframe.style.height = '80px';
                    // Reset mobile styles just in case
                    iframe.style.bottom = '20px';
                    iframe.style.right = '20px';
                }
            }
        });
    }

})();
