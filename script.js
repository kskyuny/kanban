const DEFAULT_DATA = {
  columns: [
    { id: 'todo-list',        cards: ['디자인 시안 작성', '요구사항 분석', '데이터베이스 설계'] },
    { id: 'in-progress-list', cards: ['API 개발', '프론트엔드 구현'] },
    { id: 'done-list',        cards: ['프로젝트 킥오프'] },
  ]
};

// ── Supabase DB 저장/불러오기 ─────────────────────────────────
async function saveToStorage() {
  if (!currentUser) return;
  const data = {
    columns: [...document.querySelectorAll('.card-list')].map(list => ({
      id: list.id,
      cards: [...list.querySelectorAll('.card')].map(c => c.querySelector('p').textContent)
    }))
  };
  await supabaseClient
    .from('user_boards')
    .upsert({ user_id: currentUser.id, board_data: data, updated_at: new Date().toISOString() });
}

async function loadFromStorage() {
  if (!currentUser) return null;
  const { data, error } = await supabaseClient
    .from('user_boards')
    .select('board_data')
    .eq('user_id', currentUser.id)
    .single();
  if (error || !data) return null;
  return data.board_data;
}

// ── DOM Helpers ───────────────────────────────────────────────
function updateCounts() {
  document.querySelectorAll('.column').forEach(col => {
    col.querySelector('.card-count').textContent = col.querySelectorAll('.card').length;
  });
}

function createPlaceholder() {
  const el = document.createElement('div');
  el.classList.add('drop-placeholder');
  return el;
}

function addDeleteButton(card) {
  if (card.querySelector('.delete-btn')) return;
  const btn = document.createElement('button');
  btn.classList.add('delete-btn');
  btn.setAttribute('aria-label', '카드 삭제');
  btn.textContent = '✕';
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    card.remove();
    updateCounts();
    await saveToStorage();
  });
  card.appendChild(btn);
}

function createCard(text) {
  const card = document.createElement('div');
  card.classList.add('card');
  const p = document.createElement('p');
  p.textContent = text;
  card.appendChild(p);
  addDeleteButton(card);
  setupMouseDrag(card);
  setupTouchDrag(card);
  return card;
}

function clearBoard() {
  document.querySelectorAll('.card-list').forEach(list => {
    list.innerHTML = '';
  });
  updateCounts();
}

// ── 마우스 Drag & Drop ────────────────────────────────────────
let draggingCard = null;
let placeholder = null;

function setupMouseDrag(card) {
  card.setAttribute('draggable', 'true');

  card.addEventListener('dragstart', (e) => {
    draggingCard = card;
    placeholder = createPlaceholder();
    setTimeout(() => card.classList.add('dragging'), 0);
    e.dataTransfer.effectAllowed = 'move';
  });

  card.addEventListener('dragend', async () => {
    card.classList.remove('dragging');
    placeholder?.remove();
    placeholder = null;
    draggingCard = null;
    document.querySelectorAll('.card-list').forEach(l => l.classList.remove('drag-over-list'));
    document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
    updateCounts();
    await saveToStorage();
  });
}

function getCardAfterElement(container, y) {
  const cards = [...container.querySelectorAll('.card:not(.dragging)')];
  return cards.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) return { offset, element: child };
    return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function setupColumnDrop(column) {
  const cardList = column.querySelector('.card-list');

  column.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!draggingCard) return;
    column.classList.add('drag-over');
    cardList.classList.add('drag-over-list');
    const after = getCardAfterElement(cardList, e.clientY);
    after ? cardList.insertBefore(placeholder, after) : cardList.appendChild(placeholder);
  });

  column.addEventListener('dragleave', (e) => {
    if (!column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
      cardList.classList.remove('drag-over-list');
      placeholder?.remove();
    }
  });

  column.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (!draggingCard || !placeholder) return;
    cardList.insertBefore(draggingCard, placeholder);
    placeholder.remove();
    column.classList.remove('drag-over');
    cardList.classList.remove('drag-over-list');
    updateCounts();
    await saveToStorage();
  });
}

// ── 터치 Drag & Drop ──────────────────────────────────────────
let touchCard = null;
let touchGhost = null;
let touchPH = null;
let touchOffsetX = 0;
let touchOffsetY = 0;

function setupTouchDrag(card) {
  card.addEventListener('touchstart', onTouchStart, { passive: false });
}

function onTouchStart(e) {
  if (e.target.classList.contains('delete-btn')) return;
  const card = e.currentTarget;
  const touch = e.touches[0];
  const rect = card.getBoundingClientRect();

  touchCard = card;
  touchOffsetX = touch.clientX - rect.left;
  touchOffsetY = touch.clientY - rect.top;

  touchPH = createPlaceholder();
  touchPH.style.height = rect.height + 'px';
  card.parentNode.insertBefore(touchPH, card);

  touchGhost = document.createElement('div');
  touchGhost.classList.add('touch-ghost');
  touchGhost.style.width = rect.width + 'px';
  touchGhost.style.left = (touch.clientX - touchOffsetX) + 'px';
  touchGhost.style.top  = (touch.clientY - touchOffsetY) + 'px';
  touchGhost.innerHTML  = `<p>${card.querySelector('p').textContent}</p>`;
  document.body.appendChild(touchGhost);

  card.classList.add('dragging');

  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('touchend',    onTouchEnd, { once: true });
  document.addEventListener('touchcancel', onTouchEnd, { once: true });
}

function onTouchMove(e) {
  e.preventDefault();
  if (!touchCard) return;
  const touch = e.touches[0];

  touchGhost.style.left = (touch.clientX - touchOffsetX) + 'px';
  touchGhost.style.top  = (touch.clientY - touchOffsetY) + 'px';

  touchGhost.style.visibility = 'hidden';
  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  touchGhost.style.visibility = '';

  const targetList = el?.closest('.card-list');
  if (!targetList) return;

  document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
  document.querySelectorAll('.card-list').forEach(l => l.classList.remove('drag-over-list'));
  targetList.closest('.column').classList.add('drag-over');
  targetList.classList.add('drag-over-list');

  const cards = [...targetList.querySelectorAll('.card:not(.dragging)')];
  const after = cards.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = touch.clientY - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) return { offset, element: child };
    return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;

  after ? targetList.insertBefore(touchPH, after) : targetList.appendChild(touchPH);
}

async function onTouchEnd() {
  document.removeEventListener('touchmove', onTouchMove);
  if (!touchCard) return;

  if (touchPH.parentNode) touchPH.parentNode.insertBefore(touchCard, touchPH);

  touchCard.classList.remove('dragging');
  touchGhost.remove();
  touchPH.remove();
  document.querySelectorAll('.column').forEach(c => c.classList.remove('drag-over'));
  document.querySelectorAll('.card-list').forEach(l => l.classList.remove('drag-over-list'));

  touchCard = null;
  touchGhost = null;
  touchPH = null;

  updateCounts();
  await saveToStorage();
}

// ── 모달 ──────────────────────────────────────────────────────
let activeListId = null;

const overlay    = document.getElementById('modal-overlay');
const cardInput  = document.getElementById('card-input');
const confirmBtn = document.getElementById('modal-confirm');
const cancelBtn  = document.getElementById('modal-cancel');

document.querySelectorAll('.add-card-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeListId = btn.dataset.column;
    cardInput.value = '';
    overlay.classList.add('active');
    setTimeout(() => cardInput.focus(), 100);
  });
});

function closeModal() {
  overlay.classList.remove('active');
  activeListId = null;
}

confirmBtn.addEventListener('click', async () => {
  const text = cardInput.value.trim();
  if (!text) return;
  const list = document.getElementById(activeListId);
  list.appendChild(createCard(text));
  updateCounts();
  await saveToStorage();
  closeModal();
});

cancelBtn.addEventListener('click', closeModal);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
cardInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); confirmBtn.click(); }
  if (e.key === 'Escape') closeModal();
});

// ── 보드 초기화 (auth.js의 onAuthStateChange에서 호출) ────────
async function initBoard() {
  clearBoard();
  const data = await loadFromStorage() || DEFAULT_DATA;
  data.columns.forEach(({ id, cards }) => {
    const list = document.getElementById(id);
    if (!list) return;
    cards.forEach(text => list.appendChild(createCard(text)));
  });
  document.querySelectorAll('.column').forEach(setupColumnDrop);
  updateCounts();
}
