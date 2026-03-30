const API = "http://localhost:5000/api";
let token = localStorage.getItem("token");

// -------- AUTH --------
async function register() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  alert("Registered! Please login.");
  window.location.href = "login.html";
}

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "index.html";
  } else {
    alert("Login failed");
  }
}

// -------- TASKS --------
async function loadTasks() {
  if (!token) return window.location.href = "login.html";
  const res = await fetch(`${API}/tasks`, {
    headers: { "Authorization": token }
  });
  const tasks = await res.json()
  console.log(tasks)

  const list = document.getElementById("taskList");
  list.innerHTML = "";
  tasks.forEach(t => {
    const li = document.createElement("li");

    // Task text
    const span = document.createElement("span");
    span.textContent = t.text + (t.completed ? " ✅" : "");
    span.style.cursor = "pointer";
    span.onclick = () => toggleTask(t);
    li.appendChild(span);

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.style.marginLeft = "10px";
    editBtn.onclick = () => editTask(t);
    li.appendChild(editBtn);

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.style.marginLeft = "5px";
    delBtn.onclick = () => deleteTask(t._id);
    li.appendChild(delBtn);

    list.appendChild(li);
  });
}

async function addTask() {
  const text = document.getElementById("taskInput").value;
  if (!text.trim()) return alert("Task cannot be empty");

  await fetch(`${API}/tasks`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": token 
    },
    body: JSON.stringify({ text })
  });
  document.getElementById("taskInput").value = "";
  loadTasks();
}

async function toggleTask(task) {
  await fetch(`${API}/tasks/${task._id}`, {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": token 
    },
    body: JSON.stringify({ text: task.text, completed: !task.completed })
  });
  loadTasks();
}

async function editTask(task) {
  const newText = prompt("Edit task:", task.text);
  if (newText && newText.trim()) {
    await fetch(`${API}/tasks/${task._id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": token 
      },
      body: JSON.stringify({ text: newText, completed: task.completed })
    });
    loadTasks();
  }
}

async function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    await fetch(`${API}/tasks/${id}`, {
      method: "DELETE",
      headers: { "Authorization": token }
    });
    loadTasks();
  }
}

if (window.location.pathname.endsWith("index.html")) {
  loadTasks();
}

function logout() {
  localStorage.removeItem("token");
  window.location.href = "register.html";
}
