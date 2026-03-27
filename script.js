const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Check if running via file:// protocol
if (window.location.protocol === 'file:') {
    const errorMsg = "It looks like you're opening this file directly. Please access it via http://localhost:3000 to connect to the server.";
    console.error(errorMsg);
    appendMessage('bot', errorMsg);
    userInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.style.opacity = '0.5';
    sendBtn.style.cursor = 'not-allowed';
}

function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'You' : 'Spidey';
    
    const content = document.createElement('div');
    content.className = 'content';
    content.textContent = text;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatBox.appendChild(messageDiv);
    
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function handleSendMessage() {
    const text = userInput.value.trim();
    if (!text) return;
    
    appendMessage('user', text);
    userInput.value = '';
    
    // Show typing indicator
    const typingId = 'typing-' + Date.now();
    appendMessage('bot', '...');
    const lastMsg = chatBox.lastElementChild.querySelector('.content');
    lastMsg.id = typingId;
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        
        const data = await response.json();
        if (data.reply) {
            lastMsg.textContent = data.reply;
        } else if (data.error) {
            lastMsg.textContent = "Error: " + data.error;
        } else {
            console.error('Unexpected response:', data);
            lastMsg.textContent = "Sorry, I received an unexpected response from the server.";
        }
    } catch (error) {
        console.error('Fetch error:', error);
        lastMsg.textContent = "Connection error. Make sure the Flask server is running on http://localhost:3000";
    }
}

sendBtn.addEventListener('click', handleSendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
});
