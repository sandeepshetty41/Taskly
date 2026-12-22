
// ======================================
// TASKLY - TASK MANAGEMENT APPLICATION
// ======================================

// HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");

const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressBar = document.getElementById("progressBar");
const progressPercentage = document.getElementById("progressPercentage");

const sidebarTotal = document.getElementById("sidebarTotal");
const sidebarPending = document.getElementById("sidebarPending");

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");
const taskCountLabel = document.getElementById("taskCountLabel");
const currentDate = document.getElementById("currentDate");


// ======================================
// LOAD EXISTING TASKS
// ======================================

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks;
    }
} catch (error) {
    console.error("Unable to load saved tasks:", error);
}

let editingTaskId = null;


// ======================================
// HELPER FUNCTIONS
// ======================================

function getPriority(task) {
    return ["high", "medium", "low"].includes(task.priority)
        ? task.priority
        : "medium";
}

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// ======================================
// CURRENT DATE
// ======================================

currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// ======================================
// ADD AND UPDATE TASK
// ======================================

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = taskInput.value.trim();
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value;

    if (!name) return;

    if (editingTaskId !== null) {

        const task = tasks.find(t => t.id === editingTaskId);

        if (task) {
            task.name = name;
            task.priority = priority;
            task.dueDate = dueDate;
        }

    } else {

        const newTask = {
            id: Date.now(),
            name: name,
            priority: priority,
            dueDate: dueDate,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    resetForm();
    displayTasks();

});


// ======================================
// EDIT TASK
// ======================================

function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingTaskId = id;

    taskInput.value = task.name || "";
    priorityInput.value = getPriority(task);
    dueDateInput.value = task.dueDate || "";

    formTitle.textContent = "Edit task";
    submitButton.textContent = "Save changes";

    cancelEditButton.classList.remove("hidden");

    taskInput.focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ======================================
// RESET FORM
// ======================================

function resetForm() {

    taskForm.reset();

    editingTaskId = null;

    formTitle.textContent = "Create a task";
    submitButton.textContent = "+ Add task";

    priorityInput.value = "medium";

    cancelEditButton.classList.add("hidden");
}

cancelEditButton.addEventListener("click", resetForm);


// ======================================
// COMPLETE TASK
// ======================================

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    displayTasks();
}


// ======================================
// DELETE TASK
// ======================================

function deleteTask(id) {

    tasks = tasks.filter(t => t.id !== id);

    if (editingTaskId === id) {
        resetForm();
    }

    saveTasks();
    displayTasks();
}


// ======================================
// UPDATE DASHBOARD
// ======================================

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(t => t.completed).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    sidebarTotal.textContent = total;
    sidebarPending.textContent = pending;

    progressPercentage.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";
}


// ======================================
// FILTER TASKS
// ======================================

function getFilteredTasks() {

    const searchText = searchInput.value.toLowerCase().trim();

    const filter = filterInput.value;

    const today = getToday();

    return tasks.filter(task => {

        const name = String(task.name || "").toLowerCase();

        const matchesSearch = name.includes(searchText);

        const priority = getPriority(task);

        let matchesFilter = true;

        switch (filter) {

            case "pending":
                matchesFilter = !task.completed;
                break;

            case "completed":
                matchesFilter = !!task.completed;
                break;

            case "high":
            case "medium":
            case "low":
                matchesFilter = priority === filter;
                break;

            case "overdue":
                matchesFilter =
                    !task.completed &&
                    Boolean(task.dueDate) &&
                    task.dueDate < today;
                break;
        }

        return matchesSearch && matchesFilter;

    });
}


// ======================================
// DISPLAY TASKS
// ======================================

function displayTasks() {

    taskList.innerHTML = "";

    updateStats();

    const filteredTasks = getFilteredTasks();

    // Pending tasks first
    filteredTasks.sort((a, b) => {
        return Number(!!a.completed) - Number(!!b.completed);
    });

    taskCountLabel.textContent =
        `${filteredTasks.length} task${filteredTasks.length !== 1 ? "s" : ""}`;

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("li");

        emptyMessage.className = "empty-message";

        emptyMessage.textContent = tasks.length === 0
            ? "No tasks yet. Create your first task."
            : "No matching tasks found.";

        taskList.appendChild(emptyMessage);

        return;
    }

    filteredTasks.forEach(task => {

        // Main task container
        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        // Task information
        const taskInfo = document.createElement("div");

        taskInfo.className = "task-info";

        // Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = !!task.completed;

        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // Task details
        const details = document.createElement("div");

        details.className = "task-details";

        const name = document.createElement("p");

        name.className = "task-name";
        name.textContent = task.name || "Untitled task";

        // Task metadata
        const meta = document.createElement("div");

        meta.className = "task-meta";

        // Priority
        const priorityValue = getPriority(task);

        const priority = document.createElement("span");

        priority.className = `priority ${priorityValue}`;

        priority.textContent =
            priorityValue.charAt(0).toUpperCase() +
            priorityValue.slice(1) +
            " priority";

        meta.appendChild(priority);

        // Due date
        if (task.dueDate) {

            const dateLabel = document.createElement("span");

            dateLabel.className = "due-date";

            const formattedDate = formatDate(task.dueDate);

            if (!task.completed && task.dueDate < getToday()) {

                dateLabel.classList.add("overdue");

                dateLabel.textContent = `Overdue · ${formattedDate}`;

            } else {

                dateLabel.textContent = `Due · ${formattedDate}`;

            }

            meta.appendChild(dateLabel);
        }

        details.appendChild(name);
        details.appendChild(meta);

        taskInfo.appendChild(checkbox);
        taskInfo.appendChild(details);

        // Action buttons
        const actions = document.createElement("div");

        actions.className = "task-actions";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(taskInfo);
        li.appendChild(actions);

        taskList.appendChild(li);

    });
}


// ======================================
// SEARCH
// ======================================

searchInput.addEventListener("input", displayTasks);


// ======================================
// FILTER DROPDOWN
// ======================================

filterInput.addEventListener("change", function () {

    updateActiveNavigation(filterInput.value);

    displayTasks();

});


// ======================================
// SIDEBAR NAVIGATION
// ======================================

function updateActiveNavigation(filter) {

    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );

    });

    const titles = {
        all: ["All tasks", "Keep track of everything that matters."],
        pending: ["Pending tasks", "Things that still need your attention."],
        completed: ["Completed tasks", "Look at everything you have finished."],
        overdue: ["Overdue tasks", "Tasks that have passed their due date."],
        high: ["High priority", "Your most important tasks."],
        medium: ["Medium priority", "Tasks with normal priority."],
        low: ["Low priority", "Tasks that can wait."]
    };

    const selected = titles[filter] || titles.all;

    pageTitle.textContent = selected[0];
    pageSubtitle.textContent = selected[1];
}

document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", function () {

        const selectedFilter = this.dataset.filter;

        filterInput.value = selectedFilter;

        updateActiveNavigation(selectedFilter);

        displayTasks();

    });

});


// ======================================
// LIGHT AND DARK MODE
// ======================================

function applyTheme(theme) {

    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);

    themeIcon.textContent = isDark ? "☀" : "☾";

    themeText.textContent = isDark
        ? "Light appearance"
        : "Dark appearance";
}

// Load previously saved theme
const savedTheme = localStorage.getItem("theme");

applyTheme(savedTheme === "dark" ? "dark" : "light");

// Toggle theme
themeToggle.addEventListener("click", function () {

    const isDark = document.body.classList.contains("dark-mode");

    const newTheme = isDark ? "light" : "dark";

    applyTheme(newTheme);

    localStorage.setItem("theme", newTheme);

});


// ======================================
// INITIAL APPLICATION LOAD
// ======================================

updateActiveNavigation("all");

displayTasks();

