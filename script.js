document.getElementById('add-goal').addEventListener('click', function() {
    const goalText = prompt("Enter your new learning goal:");
    if (goalText && goalText.trim() !== "") {
        const goalList = document.getElementById('goal-list');
        const newGoal = document.createElement('li');
        newGoal.textContent = goalText;
        goalList.appendChild(newGoal);
    }
});