const body = document.body;
const modeToggle = document.getElementById("modeToggle");
const listTabs = document.getElementById("listTabs");
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const progressBar = document.getElementById("progressBar");
const taskCounter = document.getElementById("taskCounter");
const topInputBox = document.getElementById("topInputBox");

// THEME TOGGLE
modeToggle.onclick = () => {
  body.classList.toggle("dark");
  const dark = body.classList.contains("dark");
  modeToggle.innerHTML = `<i class="ri-${dark?"moon":"sun"}-line"></i> ${dark?"Dark":"Light"} Mode`;
  localStorage.setItem("theme", dark ? "dark" : "light");
};
if(localStorage.getItem("theme") === "dark") {
  body.classList.add("dark");
  modeToggle.innerHTML = `<i class="ri-moon-line"></i> Dark Mode`;
}

// DATA - add Weekly with 7 days
let data = JSON.parse(localStorage.getItem("multiTasks")) || { 
    Work: [], Personal: [], Study: [], Weekly: { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: [] } 
};
let currentList = Object.keys(data)[0]; 

renderTabs();
renderTasks();

// RENDER LIST TABS
function renderTabs() {
    listTabs.innerHTML = "";
    Object.keys(data).forEach(name => {
        const btn = document.createElement("button");
        btn.textContent = name;
        if(name === currentList) btn.classList.add("active");
        btn.onclick = () => { currentList = name; renderTabs(); renderTasks(); };
        listTabs.appendChild(btn);
    });

    const addList = document.createElement("button");
    addList.innerHTML = '<i class="ri-add-line"></i>';
    addList.onclick = () => {
        const name = prompt("New list name:");
        if(name && !data[name]) { data[name] = []; save(); renderTabs(); }
    };
    listTabs.appendChild(addList);

    const delList = document.createElement("button");
    delList.innerHTML = '<i class="ri-delete-bin-6-line"></i>';
    delList.onclick = () => {
        if(Object.keys(data).length === 1){ alert("Cannot delete the last list!"); return; }
        if(confirm(`Delete the list "${currentList}"?`)) {
            delete data[currentList];
            currentList = Object.keys(data)[0];
            save(); renderTabs(); renderTasks();
        }
    };
    listTabs.appendChild(delList);
}

// ADD TASK (normal lists)
addBtn.onclick = addTask;
taskInput.addEventListener("keypress", e => { if(e.key === "Enter") addTask(); });
function addTask() {
    const text = taskInput.value.trim();
    if(!text) return;
    if(currentList === "Weekly") return; // weekly uses per-day inputs
    data[currentList].push({text, completed:false});
    taskInput.value = "";
    save(); renderTasks();
}

// RENDER TASKS
function renderTasks() {
    taskList.innerHTML = "";

    if(currentList === "Weekly") {
        topInputBox.style.display = "none";
        const calendarDiv = document.createElement("div");
        calendarDiv.className = "weekly-calendar";

        Object.keys(data.Weekly).forEach(day => {
            const dayDiv = document.createElement("div");
            dayDiv.className = "weekly-day";

            const dayTitle = document.createElement("h3");
            dayTitle.textContent = day;
            dayDiv.appendChild(dayTitle);

            // Day progress bar
            const dayProgressContainer = document.createElement("div");
            dayProgressContainer.className = "day-progress-container";
            const dayProgressBar = document.createElement("div");
            dayProgressBar.className = "day-progress-bar";
            dayProgressContainer.appendChild(dayProgressBar);
            dayDiv.appendChild(dayProgressContainer);

            const tasks = data.Weekly[day];
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const percent = total ? Math.round((completed / total) * 100) : 0;
            dayProgressBar.style.width = percent + "%";

            // Day input box
            const inputBox = document.createElement("div");
            inputBox.className = "day-input-box";
            const input = document.createElement("input");
            input.placeholder = `Add task for ${day}...`;
            inputBox.appendChild(input);
            const addBtn = document.createElement("button");
            addBtn.textContent = "Add";
            addBtn.onclick = () => {
                const text = input.value.trim();
                if(!text) return;
                data.Weekly[day].push({ text, completed: false });
                input.value = "";
                save(); renderTasks();
            };
            inputBox.appendChild(addBtn);
            dayDiv.appendChild(inputBox);

            // Tasks list
            const ul = document.createElement("ul");
            tasks.forEach((t,i) => {
                const li = document.createElement("li");
                if(t.completed) li.classList.add("completed");
                li.innerHTML = `<span>${t.text}</span>
                  <div>
                    <button class="check-btn" onclick="toggleTask('Weekly','${day}',${i})"><i class="ri-check-line"></i></button>
                    <button class="delete-btn" onclick="deleteTask('Weekly','${day}',${i})"><i class="ri-delete-bin-6-line"></i></button>
                  </div>`;
                ul.appendChild(li);
            });
            dayDiv.appendChild(ul);
            calendarDiv.appendChild(dayDiv);
        });

        taskList.appendChild(calendarDiv);
        progressBar.style.width = "0%";
        taskCounter.textContent = "";
        return;
    }

    // Normal lists
    topInputBox.style.display = "flex";
    data[currentList].forEach((t,i) => {
        const li = document.createElement("li");
        if(t.completed) li.classList.add("completed");
        li.innerHTML = `<span>${t.text}</span>
          <div>
            <button class="check-btn" onclick="toggleTask('${currentList}',${i})"><i class="ri-check-line"></i></button>
            <button class="delete-btn" onclick="deleteTask('${currentList}',${i})"><i class="ri-delete-bin-6-line"></i></button>
          </div>`;
        taskList.appendChild(li);
    });
    updateProgress();
}

// TOGGLE & DELETE TASK
function toggleTask(list,dayOrIndex,i){
    if(list === "Weekly") {
        data.Weekly[dayOrIndex][i].completed = !data.Weekly[dayOrIndex][i].completed;
    } else {
        data[list][dayOrIndex].completed = !data[list][dayOrIndex].completed;
    }
    save(); renderTasks();
}

function deleteTask(list,dayOrIndex,i){
    if(list === "Weekly") {
        data.Weekly[dayOrIndex].splice(i,1);
    } else {
        data[list].splice(i,1);
    }
    save(); renderTasks();
}

// SAVE
function save(){ localStorage.setItem("multiTasks", JSON.stringify(data)); }

// PROGRESS BAR FOR NORMAL LISTS
function updateProgress() {
    if(currentList === "Weekly") return;
    const tasks = data[currentList];
    const total = tasks.length;
    const completed = tasks.filter(t=>t.completed).length;
    const percent = total ? Math.round((completed/total)*100) : 0;
    progressBar.style.width = percent + "%";
    taskCounter.textContent = `${completed} / ${total}`;
}

window.toggleTask = toggleTask;
