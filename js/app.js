/* ===== e-Learner App JS ===== */

let displayedBooks = [];
let currentFilter = 'all';
let currentSearch = '';
let loadCount = 8;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderBooks();
  initScrollNav();
  autoResizeTextarea();
});

// ===== NAVBAR SCROLL =====
function initScrollNav() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ===== SMOOTH SCROLL =====
function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

// ===== MOBILE MENU =====
document.getElementById('hamburger')?.addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('open');
});
function closeMobile() { document.getElementById('mobileMenu').classList.remove('open'); }

// ===== RENDER BOOKS =====
function renderBooks() {
  let filtered = window.ALL_BOOKS.filter(b => {
    const matchCat = currentFilter === 'all' || b.category === currentFilter;
    const matchSearch = b.title.toLowerCase().includes(currentSearch) ||
                        b.author.toLowerCase().includes(currentSearch) ||
                        b.category.toLowerCase().includes(currentSearch);
    return matchCat && matchSearch;
  });

  displayedBooks = filtered.slice(0, loadCount);
  const grid = document.getElementById('booksGrid');
  if (!grid) return;

  if (displayedBooks.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text2);padding:60px 0;">
      <div style="font-size:3rem;margin-bottom:12px;">📭</div>
      <p>No books found. Try a different search or category.</p>
    </div>`;
    return;
  }

  grid.innerHTML = displayedBooks.map((b, i) => `
    <div class="book-card" onclick="openBookModal(${b.id})" style="animation-delay:${i * 0.05}s">
      <div class="book-cover" style="background:${b.color}">
        <span>${b.emoji}</span>
      </div>
      <div class="book-info">
        <div class="book-category">${b.category.replace('-',' ')}</div>
        <div class="book-title">${b.title}</div>
        <div class="book-author">by ${b.author}</div>
        <div class="book-meta">
          <span class="book-rating">⭐ ${b.rating}</span>
          <span class="book-pages">${b.pages} pages</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== SEARCH =====
function searchBooks(val) {
  currentSearch = val.toLowerCase();
  loadCount = 8;
  renderBooks();
}

// ===== FILTER TABS =====
function filterBooksTab(el, cat) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  currentFilter = cat;
  loadCount = 8;
  renderBooks();
}

// ===== FILTER FROM CATEGORY CARD =====
function filterBooks(cat) {
  currentFilter = cat;
  loadCount = 8;
  document.getElementById('searchInput').value = '';
  currentSearch = '';
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.tab')?.classList.add('active');
  renderBooks();
  scrollTo('library');
}

// ===== LOAD MORE =====
function loadMoreBooks() {
  loadCount += 8;
  renderBooks();
}

// ===== BOOK MODAL =====
function openBookModal(id) {
  const book = window.ALL_BOOKS.find(b => b.id === id);
  if (!book) return;
  const content = document.getElementById('bookModalContent');
  content.innerHTML = `
    <div class="book-modal-inner">
      <div class="book-modal-cover" style="background:${book.color}">
        <span style="font-size:3.5rem">${book.emoji}</span>
      </div>
      <div class="book-modal-info">
        <div class="book-category">${book.category.replace('-',' ')}</div>
        <h2>${book.title}</h2>
        <p class="author" style="color:var(--text2);margin-bottom:12px">by ${book.author}</p>
        <p style="color:var(--accent)">⭐ ${book.rating} &nbsp;·&nbsp; ${book.pages} pages</p>
        <p class="desc" style="margin-top:16px">${book.desc}</p>
        <div class="book-modal-actions" style="margin-top:20px">
          <button class="btn-primary" onclick="showToast('📖 Opening reader...')">Read Now</button>
          <button class="btn-outline" onclick="showToast('📥 Added to your library!')">Save Book</button>
        </div>
      </div>
    </div>
  `;
  openModal('bookModal');
}

// ===== MODALS =====
function openModal(id) { document.getElementById(id)?.classList.add('open'); document.body.style.overflow='hidden'; }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); document.body.style.overflow=''; }
function switchModal(from, to) { closeModal(from); setTimeout(() => openModal(to), 200); }

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); document.body.style.overflow=''; }
});

// ===== AUTH FAKE =====
function fakeLogin() { closeModal('loginModal'); showToast('✅ Logged in successfully! Welcome back.'); }
function fakeSignup() { closeModal('signupModal'); showToast('🎉 Account created! Welcome to e-Learner!'); }

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ===== AI CHAT =====
const SYSTEM_PROMPT = `You are e-Learner AI, a knowledgeable and enthusiastic AI librarian assistant for the e-Learner platform — an AI-powered e-library web application.

Your personality: warm, knowledgeable, encouraging, and passionate about books and learning. You help users discover books, plan learning journeys, and understand complex topics through reading.

Your capabilities:
- Recommend books by topic, skill level, and learning goal
- Suggest structured learning paths (beginner → intermediate → expert)
- Summarize what a book is about and who it's for
- Compare different books or authors
- Suggest books based on mood or interest
- Explain why certain books are highly rated

When recommending books, always include:
1. Book title + author
2. Why it's recommended for the user's goal
3. Skill level (beginner/intermediate/advanced)
4. A brief description of what the reader will learn

Keep responses concise, friendly, and structured. Use emojis sparingly for warmth.`;

let chatHistory = [];

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const msg = input.value.trim();
  if (!msg) return;

  appendMsg(msg, 'user');
  input.value = '';
  input.style.height = 'auto';
  chatHistory.push({ role: 'user', content: msg });

  sendBtn.disabled = true;
  const typingEl = showTyping();

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: chatHistory
      })
    });

    const data = await response.json();
    typingEl.remove();

    if (data.content && data.content[0]) {
      const reply = data.content[0].text;
      appendMsg(reply, 'ai');
      chatHistory.push({ role: 'assistant', content: reply });
    } else {
      appendMsg("Sorry, I couldn't get a response. Please try again!", 'ai');
    }
  } catch (err) {
    typingEl.remove();
    appendMsg("Connection error. Please check your network and try again.", 'ai');
    console.error(err);
  }

  sendBtn.disabled = false;
}

function appendMsg(text, type) {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `msg ${type === 'ai' ? 'ai-msg' : 'user-msg'}`;

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Convert markdown-like text to HTML
  const formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  div.innerHTML = `
    <div class="msg-avatar">${type === 'ai' ? '🤖' : '👤'}</div>
    <div class="msg-bubble">
      <p>${formatted}</p>
      <span class="msg-time">${now}</span>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'msg ai-msg';
  div.id = 'typingIndicator';
  div.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function clearChat() {
  chatHistory = [];
  const msgs = document.getElementById('chatMessages');
  msgs.innerHTML = `
    <div class="msg ai-msg">
      <div class="msg-avatar">🤖</div>
      <div class="msg-bubble">
        <p>Hello! I'm your AI librarian powered by Claude. Ask me for book recommendations, reading paths, or anything about learning a new subject!</p>
        <span class="msg-time">Just now</span>
      </div>
    </div>
  `;
}

function setPrompt(el) {
  const text = el.textContent.replace(/^[^\s]+\s/, '').trim(); // remove emoji
  document.getElementById('chatInput').value = text;
  document.getElementById('chatInput').focus();
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

// Auto resize textarea
function autoResizeTextarea() {
  const ta = document.getElementById('chatInput');
  if (!ta) return;
  ta.addEventListener('input', () => {
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
  });
}
