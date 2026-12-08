const API_URL = "/projects/";

const projectList = document.getElementById("projectList");
const projectForm = document.getElementById("projectForm");
const projectModal = document.getElementById("projectModal");


// Load projects
async function loadProjects() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load projects");
        }

        const projects = await response.json();

        displayProjects(projects);
        updateStatistics(projects);

    } catch (error) {
        projectList.innerHTML =
            '<p class="empty-message">Unable to load projects. Please refresh.</p>';

        console.error(error);
    }
}


// Display project cards
function displayProjects(projects) {
    projectList.innerHTML = "";

    if (projects.length === 0) {
        projectList.innerHTML =
            '<p class="empty-message">No projects yet. Create your first project!</p>';
        return;
    }

    projects.forEach(project => {
        const card = document.createElement("div");
        card.className = "project-card";

        card.innerHTML = `
            <h3>${escapeHTML(project.name)}</h3>
            <p>${escapeHTML(project.description || "No description provided.")}</p>

            <div class="project-card-footer">
                <span class="status ${project.status}">
                    ${escapeHTML(formatStatus(project.status))}
                </span>

                <div class="project-actions">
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


// Escape HTML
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


// Format status
function formatStatus(status) {
    return status.replace("_", " ").replace(/\b\w/g, letter =>
        letter.toUpperCase()
    );
}


// Update statistics
function updateStatistics(projects) {
    document.getElementById("totalProjects").textContent = projects.length;

    document.getElementById("activeProjects").textContent =
        projects.filter(project => project.status === "active").length;

    document.getElementById("completedProjects").textContent =
        projects.filter(project => project.status === "completed").length;
}


// Open modal for creating a project
function openCreateModal() {
    projectForm.reset();

    document.getElementById("projectId").value = "";
    document.getElementById("modalTitle").textContent = "Create New Project";
    document.getElementById("submitButton").textContent = "Create Project";

    projectModal.classList.add("show");
}


// Open modal with existing project details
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


// Create or update project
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
            method: method,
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
        loadProjects();

    } catch (error) {
        alert("Unable to save project.");
        console.error(error);
    }
});


// Delete project
async function deleteProject(projectId) {
    const confirmed = confirm("Are you sure you want to delete this project?");

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}${projectId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete project");
        }

        loadProjects();

    } catch (error) {
        alert("Unable to delete project.");
        console.error(error);
    }
}


// Modal controls
document.getElementById("openModal").addEventListener("click", openCreateModal);

document.getElementById("closeModal").addEventListener(
    "click",
    closeProjectModal
);

document.getElementById("cancelModal").addEventListener(
    "click",
    closeProjectModal
);


function closeProjectModal() {
    projectModal.classList.remove("show");
}


// Close modal when clicking outside
projectModal.addEventListener("click", event => {
    if (event.target === projectModal) {
        closeProjectModal();
    }
});


// Initial load
loadProjects();
