const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
// Maintain a history of the conversation to send to the backend.
// The Gemini API uses this context to provide more relevant responses.
const chatHistory = [];
/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user's message to the chat box and history
  appendMessage('user', userMessage);
  chatHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessageElement = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the user's message to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Send the entire conversation history
        messages: chatHistory,
      }),
    });

    if (!response.ok) {
      // If response is not 2xx, throw an error to be caught by the catch block
      // Try to get the error message from the response body
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // 4. Replace "Thinking..." with the AI's reply or an error message
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;
      // Add the AI's response to the history for the next request
      // The Gemini API expects the role to be 'model' for its responses.
      chatHistory.push({ role: 'model', content: data.result });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Fetch error:', error);
    // 5. Handle network errors or failed requests
    thinkingMessageElement.textContent = `Error: ${error.message}`;
  }
});
