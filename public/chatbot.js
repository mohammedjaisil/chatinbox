/**
 * Connect Inbox - Embeddable Chatbot Widget
 * Standalone JavaScript file for live chat integration
 * No dependencies required
 */

(function () {
    'use strict';

    const config = window.chatbotConfig || {};
    const websiteId = config.websiteId;
    const supabaseUrl = config.supabaseUrl;
    const supabaseKey = config.supabaseKey;

    if (!websiteId || !supabaseUrl || !supabaseKey) {
        console.error('Connect Inbox: Missing configuration. Please provide websiteId, supabaseUrl, and supabaseKey.');
        return;
    }

    let isOpen = false;
    let conversationId = null;
    let messages = [];
    let subscription = null;

    // Generate or retrieve session ID
    function getSessionId() {
        let sessionId = localStorage.getItem('chatbot_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('chatbot_session_id', sessionId);
        }
        return sessionId;
    }

    // Supabase REST API helper
    async function supabaseRequest(endpoint, options = {}) {
        const response = await fetch(`${supabaseUrl}/rest/v1/${endpoint}`, {
            ...options,
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation',
                ...options.headers,
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    // Get or create conversation
    async function getConversation() {
        if (conversationId) return conversationId;

        const sessionId = getSessionId();

        try {
            // Check for existing conversation
            const conversations = await supabaseRequest(
                `conversations?platform_conversation_id=eq.${sessionId}&select=*`
            );

            if (conversations && conversations.length > 0) {
                conversationId = conversations[0].id;
                return conversationId;
            }

            // Get livechat integration for this website
            const integrations = await supabaseRequest(
                `integrations?website_id=eq.${websiteId}&type=eq.livechat&select=*`
            );

            if (!integrations || integrations.length === 0) {
                throw new Error('Live chat integration not configured');
            }

            // Create new conversation
            const newConversation = await supabaseRequest('conversations', {
                method: 'POST',
                body: JSON.stringify({
                    website_id: websiteId,
                    integration_id: integrations[0].id,
                    platform_conversation_id: sessionId,
                    customer_name: 'Website Visitor',
                    status: 'open',
                }),
            });

            conversationId = newConversation[0].id;
            return conversationId;
        } catch (error) {
            console.error('Error getting conversation:', error);
            return null;
        }
    }

    // Load messages
    async function loadMessages() {
        const convId = await getConversation();
        if (!convId) return;

        try {
            const msgs = await supabaseRequest(
                `messages?conversation_id=eq.${convId}&order=created_at.asc&select=*`
            );
            messages = msgs || [];
            renderMessages();
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }

    // Send message
    async function sendMessage(content) {
        const convId = await getConversation();
        if (!convId || !content.trim()) return;

        try {
            const newMessage = {
                conversation_id: convId,
                content: content.trim(),
                content_type: 'text',
                is_outbound: false,
                status: 'sent',
                sender_name: 'Visitor',
            };

            const result = await supabaseRequest('messages', {
                method: 'POST',
                body: JSON.stringify(newMessage),
            });

            if (result && result.length > 0) {
                messages.push(result[0]);
                renderMessages();
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    }

    // Subscribe to new messages
    function subscribeToMessages() {
        if (!conversationId || subscription) return;

        // Polling fallback (Supabase Realtime requires WebSocket)
        subscription = setInterval(async () => {
            if (!isOpen || !conversationId) return;

            try {
                const lastMessageTime = messages.length > 0
                    ? messages[messages.length - 1].created_at
                    : new Date(0).toISOString();

                const newMsgs = await supabaseRequest(
                    `messages?conversation_id=eq.${conversationId}&created_at=gt.${lastMessageTime}&order=created_at.asc&select=*`
                );

                if (newMsgs && newMsgs.length > 0) {
                    messages.push(...newMsgs);
                    renderMessages();
                }
            } catch (error) {
                console.error('Error fetching new messages:', error);
            }
        }, 3000);
    }

    // Render messages
    function renderMessages() {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;

        container.innerHTML = messages.map(msg => `
      <div class="chatbot-message ${msg.is_outbound ? 'outbound' : 'inbound'}">
        <div class="chatbot-message-content">${escapeHtml(msg.content)}</div>
        <div class="chatbot-message-time">${formatTime(msg.created_at)}</div>
      </div>
    `).join('');

        container.scrollTop = container.scrollHeight;
    }

    // Utility functions
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Toggle chat window
    function toggleChat() {
        isOpen = !isOpen;
        const widget = document.getElementById('chatbot-widget');
        const window = document.getElementById('chatbot-window');

        if (isOpen) {
            window.style.display = 'flex';
            widget.classList.add('open');
            loadMessages();
            subscribeToMessages();
        } else {
            window.style.display = 'none';
            widget.classList.remove('open');
            if (subscription) {
                clearInterval(subscription);
                subscription = null;
            }
        }
    }

    // Handle input
    function handleInput(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const input = document.getElementById('chatbot-input');
            const message = input.value;
            if (message.trim()) {
                sendMessage(message);
                input.value = '';
            }
        }
    }

    // Create widget HTML
    function createWidget() {
        const widget = document.createElement('div');
        widget.id = 'chatbot-widget';
        widget.innerHTML = `
      <div id="chatbot-window">
        <div class="chatbot-header">
          <h3>Chat with us</h3>
          <button id="chatbot-close" aria-label="Close chat">&times;</button>
        </div>
        <div id="chatbot-messages"></div>
        <div class="chatbot-input-container">
          <input 
            type="text" 
            id="chatbot-input" 
            placeholder="Type a message..." 
            autocomplete="off"
          />
          <button id="chatbot-send" aria-label="Send message">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 10l16-8-6 16-2-8-8-2z"/>
            </svg>
          </button>
        </div>
      </div>
      <button id="chatbot-toggle" aria-label="Open chat">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </button>
    `;

        document.body.appendChild(widget);

        // Event listeners
        document.getElementById('chatbot-toggle').addEventListener('click', toggleChat);
        document.getElementById('chatbot-close').addEventListener('click', toggleChat);
        document.getElementById('chatbot-input').addEventListener('keypress', handleInput);
        document.getElementById('chatbot-send').addEventListener('click', () => {
            const input = document.getElementById('chatbot-input');
            const message = input.value;
            if (message.trim()) {
                sendMessage(message);
                input.value = '';
            }
        });
    }

    // Initialize widget when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createWidget);
    } else {
        createWidget();
    }
})();
