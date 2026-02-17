let items = JSON.parse(localStorage.getItem('books')) || [];
let editingId = null;

const form = document.getElementById('bookForm');
const bookList = document.getElementById('bookList');
const statsBlock = document.getElementById('stats');

function save() {
    localStorage.setItem('books', JSON.stringify(items));
    render();
}

function render() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filter = document.getElementById('filterStatus').value;
    const sort = document.getElementById('sortValue').value;

    let displayItems = items.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search);
        const matchesFilter = filter === 'все' || item.status === filter;
        return matchesSearch && matchesFilter;
    });

    displayItems.sort((a, b) => sort === 'asc' ? a.value - b.value : b.value - a.value);

    bookList.innerHTML = displayItems.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.title}</td>
            <td>${item.category}</td>
            <td>${item.value}</td>
            <td>${item.status}</td>
            <td>
                <button class="btn-edit" onclick="editItem(${item.id})">✏️</button>
                <button class="btn-delete" onclick="deleteItem(${item.id})">🗑️</button>
            </td>
        </tr>
    `).join('');

    updateStats();
}

function updateStats() {
    const total = items.length;
    const avgYear = total ? Math.round(items.reduce((sum, i) => sum + Number(i.value), 0) / total) : 0;
    const active = items.filter(i => i.status === 'в наличии').length;
    const issued = items.filter(i => i.status === 'выдана').length;
    const archived = items.filter(i => i.status === 'списана').length;

    statsBlock.innerHTML = `
        <span>Всего: ${total}</span>
        <span>В наличии: ${active} | Выдано: ${issued} | Списано: ${archived}</span>
    `;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    if (!title) return alert("Введите название!"); 

    const newItem = {
        id: editingId || Date.now(),
        title,
        category: document.getElementById('category').value,
        value: document.getElementById('value').value,
        status: document.getElementById('status').value
    };

    if (editingId) {
        items = items.map(i => i.id === editingId ? newItem : i);
        editingId = null;
        document.getElementById('submitBtn').textContent = 'Сохранить';
    } else {
        items.push(newItem);
    }

    form.reset();
    save();
});

window.deleteItem = (id) => {
    if (confirm('Удалить эту книгу?')) {
        items = items.filter(i => i.id !== id);
        save();
    }
};

window.editItem = (id) => {
    const item = items.find(i => i.id === id);
    document.getElementById('title').value = item.title;
    document.getElementById('category').value = item.category;
    document.getElementById('value').value = item.value;
    document.getElementById('status').value = item.status;
    editingId = id;
    document.getElementById('submitBtn').textContent = 'Обновить';
};

document.getElementById('resetBtn').onclick = () => {
    editingId = null;
    form.reset();
    document.getElementById('submitBtn').textContent = 'Сохранить';
};

document.getElementById('searchInput').oninput = render;
document.getElementById('filterStatus').onchange = render;
document.getElementById('sortValue').onchange = render;

render();