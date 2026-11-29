const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const container = document.querySelector(".container");

let currentFilter = "all";
let tasks = JSON.parse(localStorage.getItem("myDailyTasks")) || [];

const filterGroup = document.createElement("div");
filterGroup.className = "filter-group";

const filters = [
  { key: "all", label: "الكل" },
  { key: "active", label: "النشطة" },
  { key: "completed", label: "المكتملة" }
];

const filterButtons = {};

filters.forEach((f) => {
  const btn = document.createElement("button");
  btn.textContent = f.label;
  btn.type = "button";

  btn.addEventListener("click", function () {
    currentFilter = f.key;
    updateFilterButtons();
    renderTasks();
  });

  filterButtons[f.key] = btn;
  filterGroup.appendChild(btn);
});

const counterEl = document.createElement("p");
counterEl.id = "taskCounter";

const clearCompletedBtn = document.createElement("button");
clearCompletedBtn.textContent = "مسح المكتمل";
clearCompletedBtn.type = "button";
clearCompletedBtn.style.marginTop = "12px";
clearCompletedBtn.style.padding = "9px 16px";
clearCompletedBtn.style.border = "none";
clearCompletedBtn.style.borderRadius = "12px";
clearCompletedBtn.style.background = "linear-gradient(135deg, #ede9fe, #fce7f3)";
clearCompletedBtn.style.color = "#6d28d9";
clearCompletedBtn.style.fontWeight = "700";
clearCompletedBtn.style.cursor = "pointer";
clearCompletedBtn.style.fontSize = "13px";

container.insertBefore(filterGroup, taskList);
container.insertBefore(counterEl, taskList);
container.appendChild(clearCompletedBtn);

function updateFilterButtons() {
  Object.keys(filterButtons).forEach((key) => {
    const isActive = key === currentFilter;
    filterButtons[key].style.background = isActive
      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
      : "transparent";
    filterButtons[key].style.color = isActive ? "#ffffff" : "#4b5563";
  });
}

function saveTasks() {
  localStorage.setItem("myDailyTasks", JSON.stringify(tasks));
}

function updateCounter() {
  const remaining = tasks.filter((task) => !task.completed).length;
  counterEl.textContent = `المهام المتبقية: ${remaining}`;
}

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filteredTasks.forEach((task) => {
    const realIndex = tasks.indexOf(task);

    const li = document.createElement("li");
    if (task.completed) {
      li.classList.add("completed");
    }

    const span = document.createElement("span");
    span.textContent = task.text;

    span.addEventListener("click", function () {
      tasks[realIndex].completed = !tasks[realIndex].completed;
      saveTasks();
      renderTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "حذف";
    deleteBtn.className = "delete-btn";
    deleteBtn.type = "button";

    deleteBtn.addEventListener("click", function () {
      tasks.splice(realIndex, 1);
      saveTasks();
      renderTasks();
    });

    li.appendChild(span);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });

  updateCounter();
}

function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  tasks.push({ text: text, completed: false });
  taskInput.value = "";
  taskInput.focus();
  saveTasks();
  renderTasks();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    addTask();
  }
});

clearCompletedBtn.addEventListener("click", function () {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

updateFilterButtons();
renderTasks();
