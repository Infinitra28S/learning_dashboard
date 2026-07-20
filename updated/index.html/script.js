// ===== THEME TOGGLE =====
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Load saved theme
if (localStorage.getItem('theme') === 'dark') {
    body.classList.add('dark-mode');
    themeToggle.textContent = '☀️ Light Mode';
}

themeToggle.addEventListener('click', function() {
    body.classList.toggle('dark-mode');
    if (body.classList.contains('dark-mode')) {
        themeToggle.textContent = '☀️ Light Mode';
        localStorage.setItem('theme', 'dark');
    } else {
        themeToggle.textContent = '🌙 Dark Mode';
        localStorage.setItem('theme', 'light');
    }
});

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

function sendBrowserNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, options);
    }
}

// ===== POMODORO TIMER =====
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let timerInterval;
let isWorkSession = true;

const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const timerStatus = document.getElementById('timer-status');

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

startBtn.addEventListener('click', function() {
    if (!isRunning) {
        isRunning = true;
        timerInterval = setInterval(function() {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                // Switch between work and break
                isWorkSession = !isWorkSession;
                timeLeft = isWorkSession ? 25 * 60 : 5 * 60;
                timerStatus.textContent = isWorkSession ? 'Work Session - 25 minutes' : 'Break Time - 5 minutes';
                updateTimerDisplay();
                
                const message = isWorkSession ? '✅ Break over! Time to work!' : '🎉 Work session complete! Take a break!';
                showNotification(message, 'info');
                sendBrowserNotification('Pomodoro Timer', { body: message });
            }
        }, 1000);
    }
});

pauseBtn.addEventListener('click', function() {
    isRunning = false;
    clearInterval(timerInterval);
});

resetBtn.addEventListener('click', function() {
    isRunning = false;
    clearInterval(timerInterval);
    timeLeft = 25 * 60;
    isWorkSession = true;
    timerStatus.textContent = 'Work Session - 25 minutes';
    updateTimerDisplay();
});

// ===== REMINDERS SYSTEM =====
const reminderText = document.getElementById('reminder-text');
const reminderTime = document.getElementById('reminder-time');
const addReminderBtn = document.getElementById('add-reminder');
const reminderList = document.getElementById('reminder-list');
let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
let reminderCheckInterval;

function saveReminders() {
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

function renderReminders() {
    reminderList.innerHTML = '';
    reminders.forEach((reminder, index) => {
        const reminderItem = document.createElement('div');
        reminderItem.className = 'reminder-item';
        reminderItem.innerHTML = `
            <span>${reminder.text}</span>
            <span class="reminder-time">${reminder.time}</span>
            <button class="reminder-delete" data-index="${index}">Delete</button>
        `;
        reminderList.appendChild(reminderItem);
    });
    
    // Add delete event listeners
    document.querySelectorAll('.reminder-delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = this.getAttribute('data-index');
            reminders.splice(index, 1);
            saveReminders();
            renderReminders();
            showNotification('Reminder deleted!', 'info');
        });
    });
}

addReminderBtn.addEventListener('click', function() {
    const text = reminderText.value.trim();
    const time = reminderTime.value;
    
    if (!text) {
        showNotification('Please enter a reminder text!', 'error');
        return;
    }
    
    if (!time) {
        showNotification('Please select a time!', 'error');
        return;
    }
    
    reminders.push({ text, time });
    saveReminders();
    renderReminders();
    reminderText.value = '';
    reminderTime.value = '';
    showNotification('✅ Reminder added!', 'success');
});

// Check reminders every minute
function checkReminders() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    reminders.forEach((reminder, index) => {
        if (reminder.time === currentTime && !reminder.notified) {
            showNotification(`🔔 Reminder: ${reminder.text}`, 'info');
            sendBrowserNotification('Reminder', { body: reminder.text });
            reminder.notified = true;
            saveReminders();
        }
    });
    
    // Reset notified flag at midnight
    if (currentTime === '00:00') {
        reminders.forEach(reminder => reminder.notified = false);
        saveReminders();
    }
}

reminderCheckInterval = setInterval(checkReminders, 60000); // Check every minute

// Initial render
renderReminders();

// ===== GOALS MANAGEMENT =====
const goalList = document.getElementById('goal-list');
const addGoalBtn = document.getElementById('add-goal');
const completedCount = document.getElementById('completed-count');
const totalCount = document.getElementById('total-count');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

function updateProgress() {
    const checkboxes = document.querySelectorAll('.goal-checkbox');
    const completed = document.querySelectorAll('.goal-checkbox:checked').length;
    const total = checkboxes.length;
    
    completedCount.textContent = completed;
    totalCount.textContent = total;
    
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    progressFill.style.width = percentage + '%';
    progressText.textContent = Math.round(percentage) + '% Complete';
}

// Add event listeners to existing checkboxes
document.querySelectorAll('.goal-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        this.closest('.goal-item').classList.toggle('completed');
        updateProgress();
        if (this.checked) {
            showNotification('🎉 Goal completed!', 'success');
        }
    });
});

// Add event listeners to delete buttons
document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        this.closest('.goal-item').remove();
        updateProgress();
        showNotification('Goal removed!', 'info');
    });
});

// Add new goal
addGoalBtn.addEventListener('click', function() {
    const goalText = prompt("Enter your new learning goal:");
    if (goalText && goalText.trim() !== "") {
        const newGoal = document.createElement('li');
        newGoal.className = 'goal-item';
        newGoal.innerHTML = `
            <input type="checkbox" class="goal-checkbox">
            <span class="goal-text">${goalText}</span>
            <span class="tick-mark">✓</span>
            <button class="delete-btn">❌</button>
        `;
        goalList.appendChild(newGoal);
        
        // Add event listeners to new checkbox and delete button
        newGoal.querySelector('.goal-checkbox').addEventListener('change', function() {
            newGoal.classList.toggle('completed');
            updateProgress();
            if (this.checked) {
                showNotification('🎉 Goal completed!', 'success');
            }
        });
        
        newGoal.querySelector('.delete-btn').addEventListener('click', function() {
            newGoal.remove();
            updateProgress();
            showNotification('Goal removed!', 'info');
        });
        
        updateProgress();
        showNotification('✅ New goal added!', 'success');
    }
});

// Initialize progress on page load
updateProgress();