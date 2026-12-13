const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.tab-section');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    navButtons.forEach(b => b.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatBox = document.getElementById('chatBox');

function appendMessage(text, isUser = false) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = isUser ? 'Դու' : 'Ա';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = text.replace(/\n/g, '<br>');

  msgDiv.appendChild(avatar);
  msgDiv.appendChild(bubble);
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return bubble;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  appendMessage(text, true);
  userInput.value = '';

  const loadingBubble = appendMessage('Առածիկը մտածում է...', false);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    loadingBubble.innerHTML = (data.reply || data.error).replace(/\n/g, '<br>');
  } catch (err) {
    loadingBubble.textContent = 'Կապի սխալ տեղի ունեցավ։';
  }
});

function fillPrompt(text) {
  userInput.value = text;
  userInput.focus();
}

function switchToChatWith(prefixText) {
  document.querySelector('[data-tab="chat"]').click();
  fillPrompt(prefixText);
}

function checkAnswer(btn, isCorrect) {
  const feedback = document.getElementById('quizFeedback');
  if (isCorrect) {
    btn.style.background = '#dcfce7';
    btn.style.borderColor = '#16a34a';
    feedback.style.color = '#16a34a';
    feedback.textContent = 'Ճիշտ է։ Ամբողջական տարբերակն է՝ «Մեկը բոլորի համար [է], բոլորը՝ մեկի համար [են]»։';
  } else {
    btn.style.background = '#fee2e2';
    btn.style.borderColor = '#dc2626';
    feedback.style.color = '#dc2626';
    feedback.textContent = 'Փորձիր նորից․ ուշադրություն դարձրու նախադասության երկրորդ մասին։';
  }
}