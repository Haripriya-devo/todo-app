const api = '/api/todos';

async function fetchTodos(){
  try {
    const res = await fetch(api);
    const todos = await res.json();
    const list = document.getElementById('todo-list');
    list.innerHTML = '';
    todos.forEach(t => {
      const li = document.createElement('li');
      li.className = t.done ? 'done' : '';
      li.innerHTML = `
        <div>
          <strong>${escapeHtml(t.title)}</strong><br/>
          <small>${escapeHtml(t.description || '')}</small>
        </div>
        <div>
          <button onclick="toggle(${t.id}, ${t.done})">${t.done ? 'Undo' : 'Done'}</button>
          <button onclick="del(${t.id})">Delete</button>
        </div>`;
      list.appendChild(li);
    });
  } catch(err) {
    console.error('Fetch error', err);
  }
}

document.getElementById('todo-form').addEventListener('submit', async e => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  if (!title) return alert('Title required');
  await fetch(api, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({title, description, done:false}) });
  document.getElementById('title').value='';
  document.getElementById('description').value='';
  fetchTodos();
});

async function toggle(id, done){
  const r = await fetch(`${api}/${id}`);
  if (!r.ok) return alert('Item not found');
  const t = await r.json();
  t.done = !t.done;
  await fetch(`${api}/${id}`, { method: 'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(t) });
  fetchTodos();
}

async function del(id){
  if (!confirm('Delete this todo?')) return;
  await fetch(`${api}/${id}`, { method: 'DELETE' });
  fetchTodos();
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

// initial load
fetchTodos();
