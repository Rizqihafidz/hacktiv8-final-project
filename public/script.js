const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = form.querySelector('button[type="submit"]');

const conversationHistory = [];
const MAX_TURNS = 20;

marked.setOptions({ breaks: true, gfm: true });

const WELCOME_TEXT = `Halo! Saya **AskBuana**, asisten edukasi industri kayu dan plywood Indonesia.

Anda bisa bertanya tentang:
- Proses produksi plywood (peeling, drying, hot pressing, dsb.)
- Spesies kayu yang dipakai pabrik plywood (sengon, meranti, akasia...)
- Standar mutu, sertifikasi (SVLK/FSC), atau pasar ekspor
- Mesin, teknologi, dan karier di industri kayu

Silakan mulai dari pertanyaan apa pun yang ingin Anda pelajari.`;

appendMessage('bot', WELCOME_TEXT);

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });

  input.value = '';
  setFormDisabled(true);

  const placeholder = appendBotPlaceholder();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();

    if (data && data.result) {
      placeholder.textEl.innerHTML = renderBotText(data.result);
      placeholder.msg.classList.remove('loading');
      conversationHistory.push({ role: 'model', text: data.result });
      trimHistory();
    } else {
      placeholder.textEl.textContent = 'Sorry, no response received.';
      placeholder.msg.classList.remove('loading');
      conversationHistory.pop();
    }
  } catch (err) {
    placeholder.textEl.textContent = 'Failed to get response from server.';
    placeholder.msg.classList.remove('loading');
    conversationHistory.pop();
  } finally {
    setFormDisabled(false);
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  const textEl = document.createElement('div');
  textEl.classList.add('text');
  if (sender === 'bot') {
    textEl.innerHTML = renderBotText(text);
  } else {
    textEl.textContent = text;
  }

  const timeEl = document.createElement('div');
  timeEl.classList.add('time');
  timeEl.textContent = formatTime();

  msg.appendChild(textEl);
  msg.appendChild(timeEl);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function appendBotPlaceholder() {
  const msg = document.createElement('div');
  msg.classList.add('message', 'bot', 'loading');

  const textEl = document.createElement('div');
  textEl.classList.add('text');
  textEl.textContent = 'Thinking...';

  const timeEl = document.createElement('div');
  timeEl.classList.add('time');
  timeEl.textContent = formatTime();

  msg.appendChild(textEl);
  msg.appendChild(timeEl);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return { msg, textEl };
}

function formatTime(d = new Date()) {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function renderBotText(text) {
  return DOMPurify.sanitize(marked.parse(text));
}

function setFormDisabled(disabled) {
  input.disabled = disabled;
  submitBtn.disabled = disabled;
}

function trimHistory() {
  while (conversationHistory.length > MAX_TURNS * 2) {
    conversationHistory.splice(0, 2);
  }
}
