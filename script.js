// --- DOM Elements ---
const arrayContainer = document.getElementById('array-container');
const targetInput = document.getElementById('target-input');
const searchBtn = document.getElementById('search-btn');
const resetBtn = document.getElementById('reset-btn');
const muteBtn = document.getElementById('mute-btn');
const statusLog = document.getElementById('status-log');
const formulaDisplay = document.getElementById('formula-display').querySelector('.value');
const speedSlider = document.getElementById('speed-slider');

// --- Icon SVGs ---
const ICONS = {
    low: `<svg class="pointer-icon" style="color: var(--warning-color);" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z" clip-rule="evenodd"></path></svg>`,
    high: `<svg class="pointer-icon" style="color: var(--danger-color);" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707a1 1 0 00-1.414-1.414L10 10.586 7.707 8.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3z" clip-rule="evenodd"></path></svg>`,
    mid: `<svg class="pointer-icon" style="color: white;" fill="currentColor" viewBox="0 0 20 20"><path d="M9 9a2 2 0 114 0 2 2 0 01-4 0z"></path><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a4 4 0 00-3.446 6.032l-2.261 2.26a1 1 0 101.414 1.414l2.26-2.26A4 4 0 1011 5z" clip-rule="evenodd"></path></svg>`,
    speaker: `<svg fill="currentColor" viewBox="0 0 20 20"><path d="M5 7a1 1 0 00-2 0v6a1 1 0 102 0V7zM10 5a1 1 0 00-2 0v10a1 1 0 102 0V5zM15 3a1 1 0 00-2 0v14a1 1 0 102 0V3z"></path></svg>`,
    speakerMuted: `<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>`
};

// --- State & Data ---
const sampleArray = [11, 22, 33, 44, 55, 66, 77, 88, 99, 110, 121, 132];
let DELAY_MS = 500;
let isMuted = false;
let logEntryCounter = 0;

// --- Helper Functions ---
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function cleanTextForSpeech(text) {
    let cleanedText = text.replace(/(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g, '');
    cleanedText = cleanedText.replace(/<\/?[^>]+(>|$)/g, ""); 
    return cleanedText.replace(/\s+/g, ' ').trim();
}

function speak(text, elementId) {
    return new Promise(resolve => {
        if (isMuted || !text) {
            resolve();
            return;
        }
        
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanTextForSpeech(text));
        const logEntry = document.getElementById(elementId);

        utterance.onstart = () => logEntry.classList.add('highlight-speech');
        utterance.onend = () => {
            logEntry.classList.remove('highlight-speech');
            resolve();
        };
        utterance.onerror = () => {
            logEntry.classList.remove('highlight-speech');
            resolve(); 
        };

        window.speechSynthesis.speak(utterance);
    });
}

function renderArray() {
    arrayContainer.innerHTML = '';
    sampleArray.forEach((num) => {
        const elWrapper = document.createElement('div');
        elWrapper.classList.add('array-element');
        elWrapper.innerHTML = `<div class="pointers"></div><span class="value">${num}</span>`;
        arrayContainer.appendChild(elWrapper);
    });
}

function updatePointers(lowIdx, highIdx, midIdx = -1) {
    const elements = document.querySelectorAll('.array-element');
    elements.forEach(el => el.querySelector('.pointers').innerHTML = '');
    if (lowIdx > -1) elements[lowIdx].querySelector('.pointers').innerHTML += ICONS.low;
    if (highIdx > -1) elements[highIdx].querySelector('.pointers').innerHTML += ICONS.high;
    if (midIdx > -1) {
        if(midIdx === lowIdx) elements[midIdx].querySelector('.pointers').innerHTML = ''; 
        if(midIdx === highIdx) elements[midIdx].querySelector('.pointers').innerHTML = ''; 
        elements[midIdx].querySelector('.pointers').innerHTML += ICONS.mid;
    }
}

async function logAndPause(message) {
    logEntryCounter++;
    const entryId = `log-entry-${logEntryCounter}`;
    const p = document.createElement('p');
    p.id = entryId;
    p.innerHTML = message;
    statusLog.appendChild(p);
    statusLog.scrollTop = statusLog.scrollHeight;
    
    await speak(message, entryId);
    await sleep(DELAY_MS);
}

function logMessage(message) {
    logEntryCounter++;
    const entryId = `log-entry-${logEntryCounter}`;
    const p = document.createElement('p');
    p.id = entryId;
    p.innerHTML = message;
    statusLog.appendChild(p);
    statusLog.scrollTop = statusLog.scrollHeight;
    speak(message, entryId);
}

function toggleMute() {
    isMuted = !isMuted;
    muteBtn.innerHTML = isMuted ? ICONS.speakerMuted : ICONS.speaker;
    muteBtn.style.backgroundColor = isMuted ? 'var(--danger-color)' : 'var(--success-color)';
    if (isMuted) window.speechSynthesis.cancel();
}

function resetSimulation() {
    window.speechSynthesis.cancel();
    renderArray();
    statusLog.innerHTML = `<p>Welcome! Enter a number and click 'Search' to begin.</p>`;
    formulaDisplay.textContent = 'mid = floor((low + high) / 2)';
    targetInput.value = '';
    searchBtn.disabled = false;
}

// --- Main Simulation Logic ---
async function binarySearchVisual() {
    searchBtn.disabled = true;
    statusLog.innerHTML = '';
    logEntryCounter = 0;
    renderArray();
    await sleep(250);

    const target = parseInt(targetInput.value);
    if (isNaN(target)) {
        logMessage("❌ Error: Please enter a valid number.");
        searchBtn.disabled = false;
        return;
    }

    logMessage(`🚀 Starting search for target: <strong>${target}</strong>`);
    
    let low = 0;
    let high = sampleArray.length - 1;
    let elements = document.querySelectorAll('.array-element');

    while (low <= high) {
        elements.forEach(el => el.classList.remove('mid'));
        updatePointers(low, high);
        formulaDisplay.innerHTML = `mid = floor((<span style="color: var(--warning-color);">${low}</span> + <span style="color: var(--danger-color);">${high}</span>) / 2)`;
        
        await logAndPause(`\n🔢 Current search range is from index ${low} to ${high}.`);

        let mid = Math.floor((low + high) / 2);
        updatePointers(low, high, mid);
        elements[mid].classList.add('mid');
        let guess = sampleArray[mid];
        formulaDisplay.innerHTML = `mid = floor((${low} + ${high}) / 2) = <strong>${mid}</strong>`;

        await logAndPause(`-> Guessing the midpoint at index ${mid}, which has a value of ${guess}.`);
        
        if (guess === target) {
            logMessage(`✅ Success! Found target ${target} at index ${mid}.`);
            elements[mid].classList.add('found');
            updatePointers(-1, -1, mid);
            searchBtn.disabled = false;
            return;
        } 
        
        let message;
        if (guess < target) {
            message = `-> ${guess} is less than ${target}. Discarding the left half.`;
            for (let i = low; i <= mid; i++) elements[i].classList.add('inactive');
            low = mid + 1;
        } else {
            message = `-> ${guess} is greater than ${target}. Discarding the right half.`;
            for (let i = mid; i <= high; i++) elements[i].classList.add('inactive');
            high = mid - 1;
        }
        await logAndPause(message);
    }

    logMessage(`\n❌ Target ${target} was not found in the array.`);
    updatePointers(-1, -1);
    searchBtn.disabled = false;
}

// --- Event Listeners & Initial Setup ---
searchBtn.addEventListener('click', binarySearchVisual);
resetBtn.addEventListener('click', resetSimulation);
muteBtn.addEventListener('click', toggleMute);
speedSlider.addEventListener('input', (e) => {
    DELAY_MS = parseInt(e.target.value);
});

window.addEventListener('load', () => {
    renderArray();
    muteBtn.innerHTML = isMuted ? ICONS.speakerMuted : ICONS.speaker;
    muteBtn.style.backgroundColor = isMuted ? 'var(--danger-color)' : 'var(--success-color)';
});