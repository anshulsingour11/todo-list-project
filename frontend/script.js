const API_URL = "http://localhost:5000/api/tasks";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const clearBtn = document.getElementById("clearBtn");

let tasks = [];

// Load tasks from MySQL through backend
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to load tasks");

        tasks = await response.json();
        displayTasks();

    } catch (error) {
        console.error("Loading Error:", error);
        alert("Backend connection failed!");
    }
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);

        const span = document.createElement("span");
        span.textContent = task.title;
        span.className = "task-text";

        if (task.completed) {
            span.classList.add("completed");
        }

        checkbox.addEventListener("change", async () => {
          checkbox.addEventListener("change", async () => {
    try {
        const response = await fetch(
            `${API_URL}/${task.id}/complete`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    completed: checkbox.checked
                })
            }
        );

        if (!response.ok) throw new Error("Update failed");

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Status update failed!");
    }
});
        });

        const actions = document.createElement("div");
        actions.className = "actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", async () => {
            const newTask = prompt("Edit your task:", task.title);

            if (newTask && newTask.trim()) {
                try {
                    const response = await fetch(`${API_URL}/${task.id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ title: newTask.trim() })
                    });

                    if (!response.ok) throw new Error("Update failed");
                    await loadTasks();
                } catch (error) {
                    alert("Task update failed!");
                    console.error(error);
                }
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", async () => {
            try {
                const response = await fetch(`${API_URL}/${task.id}`, {
                    method: "DELETE"
                });

                if (!response.ok) throw new Error("Delete failed");
                await loadTasks();
            } catch (error) {
                alert("Task delete failed!");
                console.error(error);
            }
        });

        actions.append(editBtn, deleteBtn);
        li.append(checkbox, span, actions);
        taskList.appendChild(li);
    });

    totalTasks.textContent = "Total Tasks: " + tasks.length;

    const completed = tasks.filter(task => task.completed).length;
    completedTasks.textContent = "Completed: " + completed;
}

// Add task to MySQL
async function addTask() {
    const taskText = taskInput.value.trim();

    if (!taskText) {
        alert("Please enter a task!");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: taskText })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Failed to add task");
        }

        taskInput.value = "";
        await loadTasks();

    } catch (error) {
        console.error("Add Error:", error);
        alert("Task could not be saved!");
    }
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        addTask();
    }
});

// Clear all tasks
clearBtn.addEventListener("click", async () => {
    if (confirm("Are you sure you want to delete all tasks?")) {
        try {
            for (const task of tasks) {
                const response = await fetch(`${API_URL}/${task.id}`, {
                    method: "DELETE"
                });

                if (!response.ok) throw new Error("Delete failed");
            }

            await loadTasks();

        } catch (error) {
            console.error(error);
            alert("Could not clear all tasks!");
        }
    }
});

// Start application
loadTasks();