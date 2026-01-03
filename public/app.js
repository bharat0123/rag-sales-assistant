const API_BASE_URL = window.location.origin;

const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const sourcesContainer = document.getElementById('sourcesContainer');
const sourcesList = document.getElementById('sourcesList');

let chatHistory = [];

// Add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // Format message content (support basic markdown-like formatting)
    const formattedContent = formatMessage(content);
    contentDiv.innerHTML = formattedContent;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Format message content (simple markdown-like formatting)
function formatMessage(text) {
    // Convert line breaks to <br>
    let formatted = text.replace(/\n/g, '<br>');
    
    // Convert **text** to <strong>text</strong>
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert *text* to <em>text</em>
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    return formatted;
}

// Show loading indicator
function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message assistant';
    loadingDiv.id = 'loadingMessage';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = '<div class="loading"></div>';
    
    loadingDiv.appendChild(contentDiv);
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Remove loading indicator
function removeLoading() {
    const loadingMessage = document.getElementById('loadingMessage');
    if (loadingMessage) {
        loadingMessage.remove();
    }
}

// Display sources
function displaySources(sources) {
    if (!sources || sources.length === 0) {
        sourcesContainer.style.display = 'none';
        return;
    }

    sourcesContainer.style.display = 'block';
    sourcesList.innerHTML = '';

    sources.forEach((source, index) => {
        const sourceDiv = document.createElement('div');
        sourceDiv.className = 'source-item';
        
        const nameDiv = document.createElement('div');
        nameDiv.className = 'source-name';
        nameDiv.textContent = `📄 ${source.source}`;
        
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'source-category';
        categoryDiv.textContent = `Category: ${source.category || 'General'}`;
        
        sourceDiv.appendChild(nameDiv);
        sourceDiv.appendChild(categoryDiv);
        
        if (source.score !== undefined) {
            const scoreDiv = document.createElement('div');
            scoreDiv.className = 'source-score';
            scoreDiv.textContent = `Relevance: ${(1 - source.score).toFixed(2)}`;
            sourceDiv.appendChild(scoreDiv);
        }
        
        sourcesList.appendChild(sourceDiv);
    });
}

// Send message to API
async function sendMessage(message) {
    try {
        showLoading();
        sendButton.disabled = true;
        messageInput.disabled = true;

        const response = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                chatHistory: chatHistory,
            }),
            credentials: 'same-origin',
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        removeLoading();
        
        // Add assistant response
        addMessage(data.response, false);
        
        // Update chat history
        chatHistory.push({ role: 'user', content: message });
        chatHistory.push({ role: 'assistant', content: data.response });
        
        // Display sources if available
        if (data.sources) {
            displaySources(data.sources);
        }

    } catch (error) {
        removeLoading();
        console.error('Error:', error);
        
        // Provide more helpful error messages
        let errorMessage = 'Sorry, I encountered an error. Please try again.';
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            errorMessage = 'Unable to connect to the server. Please make sure the server is running on ' + API_BASE_URL;
        } else if (error.message.includes('HTTP error')) {
            errorMessage = 'Server error: ' + error.message;
        }
        
        addMessage(errorMessage, false);
    } finally {
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
}

// Handle form submission
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = messageInput.value.trim();
    if (!message) return;

    // Add user message to chat
    addMessage(message, true);
    
    // Clear input
    messageInput.value = '';
    
    // Send message
    await sendMessage(message);
});

// Focus input on load
messageInput.focus();

// Allow Enter to send the message
messageInput.addEventListener('keydown', (e) => {
    // Only submit if Enter is pressed (not Shift+Enter)
    if (e.key === 'Enter' || e.keyCode === 13) {
        // Check if Shift is not pressed
        if (!e.shiftKey) {
            e.preventDefault();
            
            // Only submit if input is not empty and button is not disabled
            const message = messageInput.value.trim();
            if (message && !sendButton.disabled) {
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    }
});
