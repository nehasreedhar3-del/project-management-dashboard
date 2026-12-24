const API_URL = "/projects/";
const TASK_API_URL = "/tasks/";
const ANALYTICS_API_URL = "/analytics/dashboard";

// Project elements
const projectList = document.getElementById("projectList");
const projectForm = document.getElementById("projectForm");
const projectModal = document.getElementById("projectModal");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

// Task elements
const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskModal = document.getElementById("taskModal");

// Application data
let allProjects = [];
let allTasks = [];
let selectedProject = null;


// ==========================================
// PROJECT MANAGEMENT
// ==========================================

// Load all projects
async function loadProjects() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load projects");
        }

        allProjects = await response.json();

        displayProjects();
        updateStatistics();

    } catch (error) {
        projectList.innerHTML =
            '<p class="empty-message">Unable to load projects. Please refresh.</p>';

        console.error(error);
    }
}


// Display projects
function displayProjects() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;

    const filteredProjects = allProjects.filter(project => {
        const matchesSearch =
            project.name.toLowerCase().includes(searchTerm) ||
            (project.description || "").toLowerCase().includes(searchTerm);

        const matchesStatus =
            selectedStatus === "all" || project.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    projectList.innerHTML = "";

    if (filteredProjects.length === 0) {
        projectList.innerHTML =
            '<p class="empty-message">No matching projects found.</p>';
        return;
    }

    filteredProjects.forEach(project => {
        const card = document.createElement("div");
        card.className = "project-card";

        card.innerHTML = `
            <h3>${escapeHTML(project.name)}</h3>

            <p>${escapeHTML(project.description || "No description provided.")}</p>

            <div class="project-card-footer">

                <span class="status ${escapeHTML(project.status)}">
                    ${escapeHTML(formatStatus(project.status))}
                </span>

                <div class="project-actions">

                    <button
                        class="view-tasks-button"
                        onclick="openTaskView(${project.id})"
                    >
                        View Tasks
                    </button>

                    <button onclick="editProject(${project.id})">
                        Edit
                    </button>

                    <button onclick="deleteProject(${project.id})">
                        Delete
                    </button>

                </div>

            </div>
        `;

        projectList.appendChild(card);
    });
}


// Update project statistics
function updateStatistics() {
    document.getElementById("totalProjects").textContent =
        allProjects.length;

    document.getElementById("activeProjects").textContent =
        allProjects.filter(project => project.status === "active").length;

    document.getElementById("completedProjects").textContent =
        allProjects.filter(project => project.status === "completed").length;
}


// Create project modal
function openCreateModal() {
    projectForm.reset();

    document.getElementById("projectId").value = "";
    document.getElementById("modalTitle").textContent = "Create New Project";
    document.getElementById("submitButton").textContent = "Create Project";

    projectModal.classList.add("show");
}


// Edit project
async function editProject(projectId) {
    try {
        const response = await fetch(`${API_URL}${projectId}`);

        if (!response.ok) {
            throw new Error("Could not retrieve project");
        }

        const project = await response.json();

        document.getElementById("projectId").value = project.id;
        document.getElementById("projectName").value = project.name;
        document.getElementById("projectDescription").value =
            project.description || "";
        document.getElementById("projectStatus").value = project.status;

        document.getElementById("modalTitle").textContent = "Edit Project";
        document.getElementById("submitButton").textContent = "Save Changes";

        projectModal.classList.add("show");

    } catch (error) {
        alert("Unable to load project details.");
        console.error(error);
    }
}


// Save project
projectForm.addEventListener("submit", async event => {
    event.preventDefault();

    const projectId = document.getElementById("projectId").value;

    const project = {
        name: document.getElementById("projectName").value.trim(),
        description: document.getElementById("projectDescription").value.trim(),
        status: document.getElementById("projectStatus").value
    };

    if (!project.name) {
        alert("Please enter a project name.");
        return;
    }

    const method = projectId ? "PUT" : "POST";
    const url = projectId ? `${API_URL}${projectId}` : API_URL;

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(project)
        });

        if (!response.ok) {
            throw new Error("Could not save project");
        }

        closeProjectModal();
        projectForm.reset();

        await loadProjects();

    } catch (error) {
        alert("Unable to save project.");
        console.error(error);
    }
});


// Delete project
async function deleteProject(projectId) {
    const confirmed = confirm(
        "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}${projectId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete project");
        }

        await loadProjects();
        await loadDashboardAnalytics();

    } catch (error) {
        alert("Unable to delete project.");
        console.error(error);
    }
}


// Close project modal
function closeProjectModal() {
    projectModal.classList.remove("show");
}


// ==========================================
// DASHBOARD ANALYTICS
// ==========================================

// Load dashboard-wide task analytics
async function loadDashboardAnalytics() {
    try {
        const response = await fetch(ANALYTICS_API_URL);

        if (!response.ok) {
            throw new Error("Could not load dashboard analytics");
        }

        const data = await response.json();

        document.getElementById("analyticsTotalTasks").textContent =
            data.total_tasks;

        document.getElementById("analyticsPendingTasks").textContent =
            data.pending_tasks;

        document.getElementById("analyticsOverdueTasks").textContent =
            data.overdue_tasks;

        document.getElementById("analyticsCompletionRate").textContent =
            `${data.completion_rate}%`;

    } catch (error) {
        console.error("Analytics error:", error);

        document.getElementById("analyticsTotalTasks").textContent = "—";
        document.getElementById("analyticsPendingTasks").textContent = "—";
        document.getElementById("analyticsOverdueTasks").textContent = "—";
        document.getElementById("analyticsCompletionRate").textContent = "—";
    }
}


// ==========================================
// TASK MANAGEMENT
// ==========================================


// Open task view for a selected project
async function openTaskView(projectId) {
    selectedProject = allProjects.find(
        project => project.id === projectId
    );

    if (!selectedProject) {
        alert("Project not found.");
        return;
    }

    document.getElementById("dashboardView").hidden = true;
    document.getElementById("taskView").hidden = false;

    document.getElementById("pageTitle").textContent = "Project Tasks";

    document.getElementById("selectedProjectName").textContent =
        selectedProject.name;

    document.getElementById("selectedProjectDescription").textContent =
        selectedProject.description || "Manage tasks for this project.";

    document.getElementById("taskStatusFilter").value = "all";
    document.getElementById("taskPriorityFilter").value = "all";
    document.getElementById("taskSort").value = "default";

    await loadTasks();
}


// Return to dashboard
function backToDashboard() {
    document.getElementById("taskView").hidden = true;
    document.getElementById("dashboardView").hidden = false;

    document.getElementById("pageTitle").textContent = "Dashboard";

    selectedProject = null;
    allTasks = [];

    loadDashboardAnalytics();
}


// Load tasks belonging to selected project
async function loadTasks() {
    if (!selectedProject) return;

    taskList.innerHTML =
        '<p class="loading-message">Loading tasks...</p>';

    try {
        const response = await fetch(
            `${TASK_API_URL}?project_id=${selectedProject.id}`
        );

        if (!response.ok) {
            throw new Error("Could not load tasks");
        }

        allTasks = await response.json();

        displayTasks();
        updateTaskStatistics();

    } catch (error) {
        taskList.innerHTML =
            '<p class="empty-message">Unable to load tasks. Please try again.</p>';

        console.error(error);
    }
}


// Display, filter and sort tasks
function displayTasks() {
    const selectedStatus =
        document.getElementById("taskStatusFilter").value;

    const selectedPriority =
        document.getElementById("taskPriorityFilter").value;

    const selectedSort =
        document.getElementById("taskSort").value;

    let filteredTasks = allTasks.filter(task => {
        const matchesStatus =
            selectedStatus === "all" || task.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "all" || task.priority === selectedPriority;

        return matchesStatus && matchesPriority;
    });

    // Sort tasks without changing the original task data
    filteredTasks = [...filteredTasks];

    if (selectedSort === "title") {
        filteredTasks.sort((a, b) =>
            a.title.localeCompare(b.title, undefined, {
                sensitivity: "base"
            })
        );
    }

    else if (selectedSort === "due_date") {
        filteredTasks.sort((a, b) => {
            if (!a.due_date && !b.due_date) return 0;
            if (!a.due_date) return 1;
            if (!b.due_date) return -1;

            return a.due_date.localeCompare(b.due_date);
        });
    }

    else if (selectedSort === "priority") {
        const priorityOrder = {
            high: 3,
            medium: 2,
            low: 1
        };

        filteredTasks.sort((a, b) =>
            priorityOrder[b.priority] - priorityOrder[a.priority]
        );
    }

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks found.</p>';
        return;
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        const dueDate = task.due_date
            ? new Date(`${task.due_date}T00:00:00`).toLocaleDateString()
            : "No due date";

        card.innerHTML = `
            <div class="task-card-header">

                <div>
                    <h3>${escapeHTML(task.title)}</h3>

                    <p>
                        ${escapeHTML(
                            task.description || "No description provided."
                        )}
                    </p>
                </div>

            </div>

            <div class="task-meta">

                <span class="task-badge task-status ${escapeHTML(task.status)}">
                    ${escapeHTML(formatStatus(task.status))}
                </span>

                <span class="task-badge task-priority ${escapeHTML(task.priority)}">
                    ${escapeHTML(formatStatus(task.priority))} Priority
                </span>

                <span class="task-due-date">
                    Due: ${escapeHTML(dueDate)}
                </span>

            </div>

            <div class="task-actions">

                <button onclick="editTask(${task.id})">
                    Edit
                </button>

                <button onclick="deleteTask(${task.id})">
                    Delete
                </button>

            </div>
        `;

        taskList.appendChild(card);
    });
}


// Update task statistics and project progress
function updateTaskStatistics() {
    const total = allTasks.length;

    const completed = allTasks.filter(
        task => task.status === "completed"
    ).length;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("projectProgress").textContent =
        `${progress}%`;
}


// Open create task modal
function openCreateTaskModal() {
    if (!selectedProject) return;

    taskForm.reset();

    document.getElementById("taskId").value = "";

    document.getElementById("taskModalTitle").textContent =
        "Create New Task";

    document.getElementById("taskSubmitButton").textContent =
        "Create Task";

    document.getElementById("taskStatus").value = "todo";
    document.getElementById("taskPriority").value = "medium";

    taskModal.classList.add("show");
}


// Edit task
async function editTask(taskId) {
    try {
        const response = await fetch(`${TASK_API_URL}${taskId}`);

        if (!response.ok) {
            throw new Error("Could not retrieve task");
        }

        const task = await response.json();

        document.getElementById("taskId").value = task.id;
        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value =
            task.description || "";
        document.getElementById("taskStatus").value = task.status;
        document.getElementById("taskPriority").value = task.priority;
        document.getElementById("taskDueDate").value =
            task.due_date || "";

        document.getElementById("taskModalTitle").textContent =
            "Edit Task";

        document.getElementById("taskSubmitButton").textContent =
            "Save Changes";

        taskModal.classList.add("show");

    } catch (error) {
        alert("Unable to load task details.");
        console.error(error);
    }
}


// Create or update task
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!selectedProject) return;

    const taskId = document.getElementById("taskId").value;

    const task = {
        title: document.getElementById("taskTitle").value.trim(),

        description:
            document.getElementById("taskDescription").value.trim(),

        status: document.getElementById("taskStatus").value,

        priority: document.getElementById("taskPriority").value,

        due_date:
            document.getElementById("taskDueDate").value || null
    };

    if (!task.title) {
        alert("Please enter a task title.");
        return;
    }

    const method = taskId ? "PUT" : "POST";

    const url = taskId
        ? `${TASK_API_URL}${taskId}`
        : `${TASK_API_URL}project/${selectedProject.id}`;

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(task)
        });

        if (!response.ok) {
            throw new Error("Could not save task");
        }

        closeTaskModal();

        await loadTasks();
        await loadDashboardAnalytics();

    } catch (error) {
        alert("Unable to save task.");
        console.error(error);
    }
});


// Delete task
async function deleteTask(taskId) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${TASK_API_URL}${taskId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete task");
        }

        await loadTasks();
        await loadDashboardAnalytics();

    } catch (error) {
        alert("Unable to delete task.");
        console.error(error);
    }
}


// Close task modal
function closeTaskModal() {
    taskModal.classList.remove("show");
}


// ==========================================
// GENERAL UTILITIES
// ==========================================


// Escape HTML to prevent unsafe HTML insertion
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


// Format status and priority labels
function formatStatus(value) {
    return value.replace("_", " ").replace(/\b\w/g, letter =>
        letter.toUpperCase()
    );
}


// ==========================================
// EVENT LISTENERS
// ==========================================


// Project modal
document.getElementById("openModal").addEventListener(
    "click",
    openCreateModal
);

document.getElementById("closeModal").addEventListener(
    "click",
    closeProjectModal
);

document.getElementById("cancelModal").addEventListener(
    "click",
    closeProjectModal
);

projectModal.addEventListener("click", event => {
    if (event.target === projectModal) {
        closeProjectModal();
    }
});


// Task modal
document.getElementById("openTaskModal").addEventListener(
    "click",
    openCreateTaskModal
);

document.getElementById("closeTaskModal").addEventListener(
    "click",
    closeTaskModal
);

document.getElementById("cancelTaskModal").addEventListener(
    "click",
    closeTaskModal
);

taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        closeTaskModal();
    }
});


// Dashboard navigation
document.getElementById("backToDashboard").addEventListener(
    "click",
    backToDashboard
);


// Project search and filtering
searchInput.addEventListener("input", displayProjects);

statusFilter.addEventListener("change", displayProjects);


// Task filtering and sorting
document.getElementById("taskStatusFilter").addEventListener(
    "change",
    displayTasks
);

document.getElementById("taskPriorityFilter").addEventListener(
    "change",
    displayTasks
);

document.getElementById("taskSort").addEventListener(
    "change",
    displayTasks
);


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

loadProjects();
loadDashboardAnalytics();
