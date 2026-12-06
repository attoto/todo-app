"use strict";

// 1.localStorageからデータを取得

let users = JSON.parse(localStorage.getItem("users")) || [];
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentUserId = JSON.parse(localStorage.getItem("currentUserId"));

if (!users.some((user) => user.id === currentUserId)) {
  currentUserId = null;
}

// 2.保存処理

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function saveSession() {
  localStorage.setItem("currentUserId", JSON.stringify(currentUserId));
}

// 3.現在のユーザーを取得

function getCurrentUser() {
  return users.find((user) => user.id === currentUserId);
}

// 4.画面表示

function renderScreen() {
  const authSection = document.getElementById("auth-section");
  const todoSection = document.getElementById("todo-section");

  if (currentUserId === null) {
    authSection.hidden = false;
    todoSection.hidden = true;
  } else {
    authSection.hidden = true;
    todoSection.hidden = false;

    document.getElementById("user-email").textContent =
      `ログイン中：${getCurrentUser().email}`;

    renderTodos();
  }
}

// 5.ユーザー登録

document.getElementById("register-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document
    .getElementById("register-email")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("register-password").value;

  const message = document.getElementById("auth-message");

  if (users.some((user) => user.email === email)) {
    message.textContent = "このメールアドレスは既に登録されています。";
    return;
  }

  const newUser = {
    id: Date.now(),
    email: email,
    password: password,
  };

  users.push(newUser);
  currentUserId = newUser.id;

  saveUsers();
  saveSession();

  document.getElementById("register-form").reset();
  message.textContent = "";

  renderScreen();
});

// 6.ログイン

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document
    .getElementById("login-email")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("login-password").value;

  const message = document.getElementById("auth-message");

  const user = users.find(
    (user) => user.email === email && user.password === password,
  );

  if (!user) {
    message.textContent = "メールアドレスまたはパスワードが違います。";
    return;
  }

  currentUserId = user.id;

  saveSession();

  document.getElementById("login-form").reset();
  message.textContent = "";

  renderScreen();
});

// 7.ログアウト

document.getElementById("logout").addEventListener("click", () => {
  if (!confirm("ログアウトしますか？")) {
    return;
  }

  currentUserId = null;

  saveSession();
  renderScreen();
});

// 8.Todoを1件教示

function renderTodo(todo) {
  const li = document.createElement("li");

  if (todo.isCompleted) {
    li.classList.add("completed");
  }

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.isCompleted;

  checkbox.addEventListener("change", () => {
    todo.isCompleted = checkbox.checked;

    saveTodos();
    renderTodos();
  });

  const span = document.createElement("span");
  span.textContent = todo.title;

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "x";
  deleteButton.setAttribute("aria-label", "Todoを削除");

  deleteButton.addEventListener("click", () => {
    todos = todos.filter((item) => item.id !== todo.id);

    saveTodos();
    renderTodos();
  });

  li.append(checkbox, span, deleteButton);

  document.getElementById("todos").appendChild(li);
}

// 9.Todo一覧を表示

function renderTodos() {
  const todoList = document.getElementById("todos");

  todoList.replaceChildren();

  const currentTodos = todos.filter((todo) => todo.userId === currentUserId);

  currentTodos.forEach((todo) => {
    renderTodo(todo);
  });
}

// 10.Todo追加

document.getElementById("add-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const titleInput = document.getElementById("todo-title");
  const title = titleInput.value.trim();

  if (title === "") {
    return;
  }

  const newTodo = {
    id: Date.now(),
    userId: currentUserId,
    title: title,
    isCompleted: false,
  };

  todos.push(newTodo);

  saveTodos();
  renderTodos();

  titleInput.value = "";
});

// 11.完了済みTodoを一括削除

document.getElementById("purge").addEventListener("click", () => {
  if (!confirm("完了済みのTodoを削除しますか？")) {
    return;
  }

  todos = todos.filter(
    (todo) => todo.userId !== currentUserId || !todo.isCompleted,
  );

  saveTodos();
  renderTodos();
});

// 12.アカウント削除

document.getElementById("delete-account").addEventListener("click", () => {
  if (!confirm("アカウントとTodoをすべて削除しますか？")) {
    return;
  }

  users = users.filter((user) => user.id !== currentUserId);

  todos = todos.filter((todo) => todo.userId !== currentUserId);

  currentUserId = null;

  saveUsers();
  saveTodos();
  saveSession();

  renderScreen();
});

// 13.パスワード表示・非表示切り替え

const toggleButtons = document.querySelectorAll(".toggle-password");

toggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const passwordInput = document.getElementById(targetId);

    if (passwordInput.type === "password") {
      // パスワードを表示
      passwordInput.type = "text";
      button.classList.remove("is-hidden");
      button.setAttribute("aria-label", "パスワードを隠す");
    } else {
      // パスワードを非表示
      passwordInput.type = "password";
      button.classList.add("is-hidden");
      button.setAttribute("aria-label", "パスワードを表示");
    }
  });
});

// 14.初期画面表示

renderScreen();
