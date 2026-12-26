const STORAGE_KEY = 'daily-todos-v1';

const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const emptyState = document.querySelector('#empty-state');
const countLabel = document.querySelector('#task-count');
const clearButton = document.querySelector('#clear-completed');
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const dateLabel = document.querySelector('#today-date');

let todos = readTodos();
let currentFilter = 'all';

function readTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved)
      ? saved.filter((todo) => todo && typeof todo.id === 'string' && typeof todo.text === 'string' && typeof todo.completed === 'boolean')
      : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function getVisibleTodos() {
  if (currentFilter === 'active') return todos.filter((todo) => !todo.completed);
  if (currentFilter === 'completed') return todos.filter((todo) => todo.completed);
  return todos;
}

function render() {
  const visibleTodos = getVisibleTodos();
  list.replaceChildren();

  visibleTodos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = `todo-item${todo.completed ? ' is-completed' : ''}`;

    const check = document.createElement('button');
    check.className = 'check-button';
    check.type = 'button';
    check.setAttribute('aria-label', todo.completed ? `標記「${todo.text}」為未完成` : `完成「${todo.text}」`);
    check.setAttribute('aria-pressed', String(todo.completed));
    check.addEventListener('click', () => toggleTodo(todo.id));

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const remove = document.createElement('button');
    remove.className = 'delete-button';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `刪除「${todo.text}」`);
    remove.addEventListener('click', () => deleteTodo(todo.id));

    item.append(check, text, remove);
    list.append(item);
  });

  const activeCount = todos.filter((todo) => !todo.completed).length;
  emptyState.hidden = visibleTodos.length > 0;
  list.hidden = visibleTodos.length === 0;
  countLabel.textContent = activeCount === 0
    ? (todos.length === 0 ? '目前沒有待辦事項' : '所有事項都完成了')
    : `還有 ${activeCount} 件待完成`;
  clearButton.disabled = !todos.some((todo) => todo.completed);
}

function addTodo(text) {
  todos.unshift({ id: crypto.randomUUID(), text, completed: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity('輸入待辦事項');
    input.reportValidity();
    input.focus();
    return;
  }
  input.setCustomValidity('');
  addTodo(text);
  input.value = '';
  input.focus();
});

input.addEventListener('input', () => {
  input.setCustomValidity('');
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle('is-active', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
    render();
  });
});

clearButton.addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

dateLabel.textContent = new Intl.DateTimeFormat('zh-TW', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
}).format(new Date());

render();
