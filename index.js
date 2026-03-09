// Skift mellem sider
function showView(viewId, btn) {
    const activeView = document.getElementById(viewId);
    
    // Sikkerhedstjek: Hvis siden ikke findes, så stop her!
    if (!activeView) {
        console.error("Kunne ikke finde sektionen: " + viewId);
        return;
    }

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    
    activeView.classList.add('active');
    btn.classList.add('active');

    if(viewId === 'stats') {
        const bars = activeView.querySelectorAll('.bar');
        bars.forEach(bar => {
            const h = bar.style.height;
            bar.style.height = '0';
            setTimeout(() => { bar.style.height = h; }, 100);
        });
    }
}

// Opdater forside når man ændrer tid
function updateAppSettings() {
    const sleep = document.getElementById('set-sleep').value;
    const wake = document.getElementById('set-wake').value;
    
    document.getElementById('display-sleep').innerText = sleep;
    document.getElementById('display-wake').innerText = wake;
}

function runTimer() {
    const timerElement = document.getElementById('timer');
    const sleepTimeInput = document.getElementById('set-sleep').value; 
    const [h, m] = sleepTimeInput.split(':');
    
    const now = new Date();
    let target = new Date();
    target.setHours(h, m, 0);

    if (now > target) target.setDate(target.getDate() + 1);

    const diff = target - now;
    
    // Brug Math.floor og padStart for at få 00:00:00 format
    const hours = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');

    timerElement.innerText = `Starts in: ${hours}:${mins}:${secs}`;
}

setInterval(runTimer, 1000);
runTimer(); // Kør med det samme

let selectedChallengeType = "";

// Vælg udfordring
function selectChallenge(type) {
    selectedChallengeType = type;
    
    // Fjern 'selected' fra alle
    document.querySelectorAll('.challenge-item').forEach(item => {
        item.classList.remove('selected');
    });

    // Tilføj til den valgte
    document.getElementById(type + '-challenge').classList.add('selected');

    // Hvis det er foto, start kameraet
    if (type === 'photo') {
        startCamera();
    } else {
        stopCamera();
    }
}

// Kamera funktioner
async function startCamera() {
    const video = document.getElementById('video');
    const container = document.getElementById('camera-container');
    container.style.display = "block";

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        video.srcObject = stream;
    } catch (err) {
        alert("Kunne ikke få adgang til kameraet: " + err);
    }
}

function stopCamera() {
    const video = document.getElementById('video');
    const container = document.getElementById('camera-container');
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
    }
    container.style.display = "none";
}

function takePhoto() {
    alert("Photo captured! Challenge locked in.");
    stopCamera();
}

// Opdateret runTimer med alarm-tjek
function runTimer() {
    const timerElement = document.getElementById('timer');
    const sleepTimeInput = document.getElementById('set-sleep').value; 
    const [h, m] = sleepTimeInput.split(':');
    
    const now = new Date();
    let target = new Date();
    target.setHours(h, m, 0);

    if (now > target) target.setDate(target.getDate() + 1);

    const diff = target - now;
    
    // Tjek om alarmen skal gå (diff er mindre end 1 sekund)
    if (diff <= 0 && diff > -2000) {
        triggerAlarm();
    }

    const hours = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');

    timerElement.innerText = `Starts in: ${hours}:${mins}:${secs}`;
}

let alarmHasTriggered = false; // Sikrer at den kun popper op én gang

function triggerAlarm() {
    if (alarmHasTriggered) return; // Stop hvis den allerede er vist
    
    const lockScreen = document.getElementById('lock-screen');
    const timerDisplay = document.getElementById('timer');
    
    // Vis pop-op
    lockScreen.style.display = "flex";
    
    // Gør timeren rød på forsiden
    if (timerDisplay) {
        timerDisplay.style.background = "rgba(239, 68, 68, 0.2)";
        timerDisplay.style.color = "#ef4444";
        timerDisplay.innerText = "ALARM ACTIVE!";
    }

    // Vibration og lydlogik
    if ("vibrate" in navigator) {
        navigator.vibrate([500, 200, 500, 200, 500]);
    }
    
    console.log("ALARM TRICKET: Enheden er nu i Sleep Mode.");
    alarmHasTriggered = true;
}

function closeLockScreen() {
    document.getElementById('lock-screen').style.display = "none";
}