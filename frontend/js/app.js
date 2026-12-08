const API_URL = "/projects/";

const projectList = document.getElementById("projectList");
const projectForm = document.getElementById("projectForm");
const projectModal = document.getElementById("projectModal");


// Load projects from the backend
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

        const safeName = escapeHTML(project.name);
        const safeDescription = escapeHTML(
            project.description || "No description provided."
        );

        card.innerHTML = `
            <h3>${safeName}</h3>

            <p>${safeDescription}</p>

            <div class="project-card-footer">
                <span class="status ${project.status}">
                    ${escapeHTML(formatStatus(project.status))}
                </span>

                <div class="project-actions">
                    <button onclick="toggleStatus(${project.id}, '${project.status}')">
                        Update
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


// Prevent user input from being interpreted as HTML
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


// Format project status
function formatStatus(status) {
    return status.replace("_", " ").replace(/\b\w/g, letter =>
        letter.toUpperCase()
    );
}


// Update dashboard statistics
function updateStatistics(projects) {
    document.getElementById("totalProjects").textContent = projects.length;

    document.getElementById("activeProjects").textContent =
        projects.filter(project => project.status === "active").length;

    document.getElementById("completedProjects").textContent =
        projects.filter(project => project.status === "completed").length;
}


// Create a new project
projectForm.addEventListener("submit", async event => {
    event.preventDefault();

    const project = {
        name: document.getElementById("projectName").value.trim(),
        description: document.getElementById("projectDescription").value.trim(),
        status: document.getElementById("projectStatus").value
    };

    if (!project.name) {
        alert("Please enter a project name.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(project)
        });

        if (!response.ok) {
            throw new Error("Could not create project");
        }

        projectForm.reset();
        closeProjectModal();
        loadProjects();

    } catch (error) {
        alert("Unable to create project.");
        console.error(error);
    }
});


// Update project status
async function toggleStatus(projectId, currentStatus) {
    const nextStatus = currentStatus === "completed"
        ? "active"
        : "completed";

    try {
        const response = await fetch(`${API_URL}${projectId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: nextStatus
            })
        });

        if (!response.ok) {
            throw new Error("Could not update project");
        }

        loadProjects();

    } catch (error) {
        alert("Unable to update project.");
        console.error(error);
    }
}


// Delete a project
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
document.getElementById("openModal").addEventListener("click", () => {
    projectModal.classList.add("show");
});

document.getElementById("closeModal").addEventListener("click", closeProjectModal);

document.getElementById("cancelModal").addEventListener("click", closeProjectModal);

function closeProjectModal() {
    projectModal.classList.remove("show");
}


// Close modal when clicking outside it
projectModal.addEventListener("click", event => {
    if (event.target === projectModal) {
        closeProjectModal();
    }
});


// Load projects when the page opens
loadProjects();
