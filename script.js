(function () {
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

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  let tasks = loadTasks();

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      // تجاهل أي خطأ في التخزين لو المتصفح قافله
    }
  }

  function updateStatsAndProgress() {
    const total = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "inprogress").length;
    const done = tasks.filter((t) => t.status === "done").length;
    const todoCount = tasks.filter((t) => t.status === "todo").length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    if (totalCountEl) totalCountEl.textContent = total;
    if (progressCountEl) progressCountEl.textContent = inProgress;
    if (doneCountEl) doneCountEl.textContent = done;

    if (todoBadge) todoBadge.textContent = todoCount;
    if (inprogressBadge) inprogressBadge.textContent = inProgress;
    if (doneBadge) doneBadge.textContent = done;

    if (progressPercentEl) progressPercentEl.textContent = `${percent}%`;
    if (progressFillEl) progressFillEl.style.width = `${percent}%`;

    if (progressNoteEl) {
      if (total === 0) {
        progressNoteEl.textContent = "ابدئي بإضافة أول مهمة عشان تشوفي تقدمك النهاردة.";
      } else if (percent === 100) {
        progressNoteEl.textContent = "عاش جداً! خلصتي كل مهامك بنجاح 🎉";
      } else if (percent >= 50) {
        progressNoteEl.textContent = "ماشية ممتاز! فاضلك خطوات بسيطة وتقفلي اليوم.";
      } else {
        progressNoteEl.textContent = "بداية قوية، ركزي على مهمة واحدة وكمّلي.";
      }
    }
  }

  function moveTask(taskId, newStatus) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, status: newStatus } : task
    );
    saveTasks();
    renderBoard();
  }

  function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderBoard();
  }

  function startEditTask(cardEl, task) {
    cardEl.innerHTML = "";

    const input = document.createElement("input");
    input.type = "text";
    input.value = task.title;
    input.className = "edit-input";

    const controls = document.createElement("div");
    controls.className = "task-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "action-btn btn-move";
    saveBtn.textContent = "حفظ";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "action-btn btn-delete";
    cancelBtn.textContent = "إلغاء";

    function commitEdit() {
      const trimmed = input.value.trim();
      if (trimmed) {
        tasks = tasks.map((t) =>
          t.id === task.id ? { ...t, title: trimmed } : t
        );
        saveTasks();
      }
      renderBoard();
    }

    saveBtn.addEventListener("click", commitEdit);
    cancelBtn.addEventListener("click", renderBoard);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commitEdit();
      }
    });

    controls.appendChild(saveBtn);
    controls.appendChild(cancelBtn);
    cardEl.appendChild(input);
    cardEl.appendChild(controls);
    input.focus();
  }

  function createTaskCard(task) {
    const li = document.createElement("li");
    li.className = "task-card";

    const topRow = document.createElement("div");
    topRow.className = "task-top";

    const titleEl = document.createElement("span");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    const badgeEl = document.createElement("span");
    badgeEl.className = `priority-badge ${
      task.priority === "high" ? "badge-high" : "badge-normal"
    }`;
    badgeEl.textContent = task.priority === "high" ? "عاجلة" : "عادية";

    topRow.appendChild(titleEl);
    topRow.appendChild(badgeEl);

    const actionsRow = document.createElement("div");
    actionsRow.className = "task-actions";

    const moveGroup = document.createElement("div");
    moveGroup.className = "move-btns";

    if (task.status === "todo") {
      const toProgressBtn = document.createElement("button");
      toProgressBtn.type = "button";
      toProgressBtn.className = "action-btn btn-move";
      toProgressBtn.textContent = "بدء ←";
      toProgressBtn.addEventListener("click", () => moveTask(task.id, "inprogress"));
      moveGroup.appendChild(toProgressBtn);
    } else if (task.status === "inprogress") {
      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "action-btn btn-edit";
      backBtn.textContent = "→ للتنفيذ";
      backBtn.addEventListener("click", () => moveTask(task.id, "todo"));

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "action-btn btn-move";
      doneBtn.textContent = "إتمام ✓";
      doneBtn.addEventListener("click", () => moveTask(task.id, "done"));

      moveGroup.appendChild(backBtn);
      moveGroup.appendChild(doneBtn);
    } else if (task.status === "done") {
      const reopenBtn = document.createElement("button");
      reopenBtn.type = "button";
      reopenBtn.className = "action-btn btn-edit";
      reopenBtn.textContent = "إعادة فتح";
      reopenBtn.addEventListener("click", () => moveTask(task.id, "todo"));
      moveGroup.appendChild(reopenBtn);
    }

    const sideGroup = document.createElement("div");
    sideGroup.className = "move-btns";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn btn-edit";
    editBtn.textContent = "تعديل";
    editBtn.addEventListener("click", () => startEditTask(li, task));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "action-btn btn-delete";
    delBtn.textContent = "حذف";
    delBtn.addEventListener("click", () => deleteTask(task.id));

    sideGroup.appendChild(editBtn);
    sideGroup.appendChild(delBtn);

    actionsRow.appendChild(moveGroup);
    actionsRow.appendChild(sideGroup);

    li.appendChild(topRow);
    li.appendChild(actionsRow);

    return li;
  }

  function renderEmptyPlaceholder(listEl, text) {
    if (!listEl) return;
    const empty = document.createElement("li");
    empty.className = "empty-col";
    empty.textContent = text;
    listEl.appendChild(empty);
  }

  function renderBoard() {
    if (!todoList || !inprogressList || !doneList) return;

    todoList.innerHTML = "";
    inprogressList.innerHTML = "";
    doneList.innerHTML = "";

    const todoTasks = tasks.filter((t) => t.status === "todo");
    const progressTasks = tasks.filter((t) => t.status === "inprogress");
    const doneTasks = tasks.filter((t) => t.status === "done");

    if (todoTasks.length === 0) {
      renderEmptyPlaceholder(todoList, "لا توجد مهام قيد الانتظار");
    } else {
      todoTasks.forEach((task) => todoList.appendChild(createTaskCard(task)));
    }

    if (progressTasks.length === 0) {
      renderEmptyPlaceholder(inprogressList, "ابدئي مهمة من للتنفيذ");
    } else {
      progressTasks.forEach((task) => inprogressList.appendChild(createTaskCard(task)));
    }

    if (doneTasks.length === 0) {
      renderEmptyPlaceholder(doneList, "المهام المكتملة هتظهر هنا");
    } else {
      doneTasks.forEach((task) => doneList.appendChild(createTaskCard(task)));
    }

    updateStatsAndProgress();
  }

  function addTask() {
    if (!taskInput) return;
    const title = taskInput.value.trim();
    if (!title) {
      taskInput.focus();
      return;
    }

    const priority = prioritySelect ? prioritySelect.value : "normal";
    const newTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      priority,
      status: "todo"
    };

    tasks.unshift(newTask);
    taskInput.value = "";
    taskInput.focus();
    saveTasks();
    renderBoard();
  }

  if (addBtn) {
    addBtn.addEventListener("click", addTask);
  }

  if (taskInput) {
    taskInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addTask();
      }
    });
  }

  renderBoard();
})();
