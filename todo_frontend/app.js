const BASE_URL = "http://127.0.0.1:8000";
let currentEditingStatus = false;

const getAuthHeader = () => {
    const credentials = localStorage.getItem("user_creds");
    return credentials ? { 'Authorization': 'Basic ' + btoa(credentials) } : {};
};

// --- AUTH LOGIC ---
function toggleAuth() {
    document.getElementById('login-form').classList.toggle('hidden');
    document.getElementById('reg-form').classList.toggle('hidden');
    const title = document.getElementById('auth-title');
    title.innerText = title.innerText === "Login" ? "Register" : "Login";
}

async function handleLogin() {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;
    const response = await fetch(`${BASE_URL}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
    });
    if (response.ok) {
        localStorage.setItem("user_creds", `${user}:${pass}`);
        window.location.href = "dashboard.html";
    } else { alert("Invalid credentials"); }
}

async function handleRegister() {
    const data = {
        username: document.getElementById('reg-user').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-pass').value
    };
    const response = await fetch(`${BASE_URL}/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (response.ok) { alert("Success! Please Login"); toggleAuth(); }
}

// --- TASK CRUD ---
async function fetchTasks() {
    const response = await fetch(`${BASE_URL}/task/`, { headers: getAuthHeader() });
    const tasks = await response.json();
    const list = document.getElementById('task-list');
    
    if (tasks.length === 0) {
        list.innerHTML = "<p style='text-align:center; color:var(--text-sub);'>No tasks found.</p>";
        return;
    }

    list.innerHTML = tasks.map((t, index) => `
        <div class="task-item" style="border-left: 6px solid ${t.priority == '3' ? '#f43f5e' : t.priority == '2' ? '#fbbf24' : '#10b981'}; animation-delay: ${index * 0.05}s">
            <div class="task-info">
                <input type="checkbox" ${t.completed_status ? 'checked' : ''} 
                    onchange="toggleTaskQuick(${t.id}, ${t.completed_status}, '${t.title}', '${t.category}', '${t.priority}')">
                <div style="${t.completed_status ? 'text-decoration: line-through; opacity: 0.5;' : ''}">
                    <strong>${t.title}</strong>
                    <small>${t.category} • Priority ${t.priority}</small>
                </div>
            </div>
            <div class="task-actions">
                ${!t.completed_status ? `
                    <button onclick="openEditModal(${t.id}, '${t.title}', '${t.category}', '${t.priority}', ${t.completed_status})" 
                            class="edit-btn">Edit</button>
                ` : ''}
                
                <button onclick="deleteTask(${t.id})" class="delete-btn">Delete</button>
            </div>
        </div>
    `).join('');
}

async function createTask() {
    const title = document.getElementById('task-title').value;
    if(!title) return alert("Title is required");
    await fetch(`${BASE_URL}/task/`, {
        method: 'POST',
        headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title, 
            category: document.getElementById('task-category').value,
            priority: document.getElementById('task-priority').value,
            completed_status: false
        })
    });
    document.getElementById('task-title').value = "";
    fetchTasks();
}

// --- UPDATE LOGIC ---
currentEditingStatus = false; // To preserve the checkbox state during update

// 1. Function to trigger the popup
function openEditModal(id, title, category, priority, status) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-title').value = title;
    document.getElementById('edit-category').value = category;
    document.getElementById('edit-priority').value = priority;
    currentEditingStatus = status; // Keep the status so we don't accidentally reset it
    
    document.getElementById('edit-modal').classList.remove('hidden');
}

// 2. Function to close the popup
function closeModal() {
    document.getElementById('edit-modal').classList.add('hidden');
}

// 3. Function to save changes
async function submitUpdate() {
    const id = document.getElementById('edit-id').value;
    const body = {
        title: document.getElementById('edit-title').value,
        category: document.getElementById('edit-category').value,
        priority: document.getElementById('edit-priority').value,
        completed_status: currentEditingStatus
    };

    const response = await fetch(`${BASE_URL}/task/${id}/`, {
        method: 'PUT',
        headers: { 
            ...getAuthHeader(), 
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify(body)
    });

    if (response.ok) {
        closeModal();
        fetchTasks(); // Refresh list
    } else {
        alert("Could not update task.");
    }
}

async function toggleTaskQuick(id, status, title, category, priority) {
    await fetch(`${BASE_URL}/task/${id}/`, {
        method: 'PUT',
        headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, category, priority, completed_status: !status })
    });
    fetchTasks();
}

async function deleteTask(id) {
    if(confirm("Are you sure?")) {
        await fetch(`${BASE_URL}/task/${id}/`, { method: 'DELETE', headers: getAuthHeader() });
        fetchTasks();
    }
}

function logout() { localStorage.clear(); window.location.href = "index.html"; }