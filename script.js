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

const STORAGE_KEY = "neonFocusBoardTasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStatsAndProgress() {
  const total = tasks.length;
  const inProgress = tasks.filter((t) => t.status === "inprogress").length;
  const done = tasks.filter((t) => t.status === "done").length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  totalCountEl.textContent = total;
  progressCountEl.textContent = inProgress;
  doneCountEl.textContent = done;

  todoBadge.textContent = tasks.filter((t) => t.status === "todo").length;
  inprogress
