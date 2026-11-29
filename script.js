window.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "neonFocusBoardTasks_v1";

  const taskInput = document.getElementById("taskInput");
  const prioritySelect = document.getElementById("prioritySelect");
  const addBtn = document.getElementById("addBtn");

  const todoList = document.getElementById("todoList");
  const inprogressList = document.getElementById("inprogressList");
  const doneList = document.getElementById("doneList");

  const totalCountEl = document.getElementById("totalCount");
  const progressCountEl = document.getElementById("progressCount");
  const doneCountEl = document.getElementById("doneCount");

  const todoBadge = document.getElementById("todoBadge");
  const inprogressBadge = document.getElementById("inprogressBadge");
  const doneBadge = document.getElementById("doneBadge");

  const progressPercentEl = document.getElementById("progressPercent");
  const progressFillEl = document.getElementById("progressFill");
  const progressNoteEl = document.getElementById("progressMotivation");

  let tasks = [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    tasks = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(tasks)) tasks = [];
  } catch (e) {
    tasks = [];
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {}
  }

  function updateUI() {
    const total = tasks.length;
    const active = tasks.filter((t) => t.status === "inprogress").length;
    const done = tasks.filter((t) => t.status === "done").length;
    const todo = tasks.filter((t) => t.status === "todo").length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    if (totalCountEl) totalCountEl.textContent = total;
    if (progressCountEl) progressCountEl.textContent = active;
    if (doneCountEl) doneCountEl.textContent = done;

    if (todoBadge) todoBadge.textContent = todo;
    if (inprogressBadge) inprogressBadge.textContent = active;
    if (doneBadge) doneBadge.textContent = done;

    if (progressPercentEl) progressPercentEl.textContent = pct + "%";
    if (progressFillEl) progressFillEl.style.width = pct + "%";

    if (progressNoteEl) {
      if (total === 0) {
        progressNoteEl.textContent = "ابدئي بإضافة أول مهمة عشان تشوفي تقدمك النهاردة.";
      } else if (pct === 100) {
        progressNoteEl.textContent = "عاش جداً! خلصتي كل مهامك بنجاح 🎉";
      } else {
        progressNoteEl.textContent = "ممتازة، كمّلي خطوة ورا خطوة!";
      }
    }

    renderColumn(todoList, tasks.filter((t) => t.status === "todo"), "لا توجد مهام قيد الانتظار");
    renderColumn(inprogressList, tasks.filter((t) => t.status === "inprogress"), "ابدئي مهمة من للتنفيذ");
    renderColumn(doneList, tasks.filter((t) => t.status === "done"), "المهام المكتملة هتظهر هنا");
  }

  function renderColumn(listEl, items, emptyText) {
    if (!listEl) return;
    listEl.innerHTML = "";

    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "empty-col";
      li.textContent = emptyText;
      listEl.appendChild(li);
      return;
    }

    items.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-card";

      const top = document.createElement("div");
      top.className = "task-top";

      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = task.title;

      const badge = document.createElement("span");
      badge.className = "priority-badge " + (task.priority === "high" ? "badge-high" : "badge-normal");
      badge.textContent = task.priority === "high" ? "عاجلة" : "عادية";

      top.appendChild(title);
      top.appendChild(badge);

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const moveBox = document.createElement("div");
      moveBox.className = "move-btns";

      if (task.status === "todo") {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "action-btn btn-move";
        b.textContent = "بدء ←";
        b.onclick = function () {
          task.status = "inprogress";
          save();
          updateUI();
        };
        moveBox.appendChild(b);
      } else if (task.status === "inprogress") {
        const b1 = document.createElement("button");
        b1.type = "button";
        b1.className = "action-btn btn-edit";
        b1.textContent = "→ للتنفيذ";
        b1.onclick = function () {
          task.status = "todo";
          save();
          updateUI();
        };

        const b2 = document.createElement("button");
        b2.type = "button";
        b2.className = "action-btn btn-move";
        b2.textContent = "إتمام ✓";
        b2.onclick = function () {
          task.status = "done";
          save();
          updateUI();
        };
        moveBox.appendChild(b1);
        moveBox.appendChild(b2);
      } else {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "action-btn btn-edit";
        b.textContent = "إعادة فتح";
        b.onclick = function () {
          task.status = "todo";
          save();
          updateUI();
        };
        moveBox.appendChild(b);
      }

      const sideBox = document.createElement("div");
      sideBox.className = "move-btns";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "action-btn btn-edit";
      editBtn.textContent = "تعديل";
      editBtn.onclick = function () {
        const updated = prompt("عدّلي نص المهمة:", task.title);
        if (updated && updated.trim()) {
          task.title = updated.trim();
          save();
          updateUI();
        }
      };

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "action-btn btn-delete";
      delBtn.textContent = "حذف";
      delBtn.onclick = function () {
        tasks = tasks.filter((t) => t.id !== task.id);
        save();
        updateUI();
      };

      sideBox.appendChild(editBtn);
      sideBox.appendChild(delBtn);

      actions.appendChild(moveBox);
      actions.appendChild(sideBox);

      li.appendChild(top);
      li.appendChild(actions);
      listEl.appendChild(li);
    });
  }

  function handleAdd() {
    if (!taskInput) return;
    const text = taskInput.value.trim();
    if (!text) {
      alert("اكتبي اسم المهمة الأول");
      return;
    }

    tasks.unshift({
      id: String(Date.now()) + "_" + Math.random().toString(16).slice(2),
      title: text,
      priority: prioritySelect ? prioritySelect.value : "normal",
      status: "todo"
    });

    taskInput.value = "";
    save();
    updateUI();
  }

  if (addBtn) {
    addBtn.addEventListener("click", handleAdd);
  }

  if (taskInput) {
    taskInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdd();
      }
    });
  }

  updateUI();
});
