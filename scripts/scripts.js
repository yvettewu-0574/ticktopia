
/* SOUND EFFECTS */

const AudioContextClass =
  window.AudioContext || window.webkitAudioContext;

const audioContext = AudioContextClass
  ? new AudioContextClass()
  : null;

const soundFiles = {
  next: "sounds/drop_003.ogg",
  quit: "sounds/drop_004.ogg",
  play: "sounds/confirmation_001.ogg",
  start: "sounds/switch_002.ogg",
  stop: "sounds/switch_004.ogg",
  help: "sounds/select_006.ogg",
  correct: "sounds/maximize_008.ogg",
  report: "sounds/maximize_007.ogg",
  home: "sounds/drop_002.ogg",
  soundOn: "sounds/select_005.ogg"
};

let soundEnabled = true;

const soundBuffers = {};

const activeSounds = new Set();

const soundVolume = audioContext
  ? audioContext.createGain()
  : null;


/* SOUND VOLUME */

if (soundVolume) {
  soundVolume.gain.value = 0.4;
  soundVolume.connect(audioContext.destination);
}


/* PRELOAD AND DECODE SOUNDS */

async function loadSound(name) {

  if (!audioContext) {
    return;
  }

  try {

    const response = await fetch(soundFiles[name]);

    if (!response.ok) {
      throw new Error("Sound file not found");
    }

    const audioData = await response.arrayBuffer();

    soundBuffers[name] =
      await audioContext.decodeAudioData(audioData);

  } catch (error) {

    console.log("Unable to load sound:", name, error);

  }

}


function loadSounds() {

  return Promise.all(
    Object.keys(soundFiles).map(loadSound)
  );

}

const soundsReady = loadSounds();


/* ACTIVATE AUDIO */

function activateAudio() {

  if (
    audioContext &&
    audioContext.state !== "running"
  ) {

    return audioContext.resume().catch(function() {});

  }

  return Promise.resolve();

}

document.addEventListener("pointerdown", activateAudio);

document.addEventListener("keydown", activateAudio);


/* PLAY SOUND */

function playSound(name) {

  if (
    !soundEnabled ||
    !audioContext ||
    !soundBuffers[name]
  ) {

    return;

  }

  activateAudio();

  const source = audioContext.createBufferSource();

  source.buffer = soundBuffers[name];

  source.connect(soundVolume);

  activeSounds.add(source);

  source.onended = function() {

    activeSounds.delete(source);

    source.disconnect();

  };

  source.start(0);

}


/* STOP ALL SOUNDS */

function stopAllSounds() {

  activeSounds.forEach(function(source) {

    try {

      source.stop();

    } catch (error) {}

  });

  activeSounds.clear();

}


/* PRELOAD SOUND ICONS */

const soundOnIcon = new Image();

soundOnIcon.src = "images/sound-on.png";

const soundOffIcon = new Image();

soundOffIcon.src = "images/sound-off.png";


/* SOUND TOGGLE */

const soundButtons =
  document.querySelectorAll(".sound-button");


function updateSoundButtons() {

  for (let i = 0; i < soundButtons.length; i++) {

    const soundIcon = soundButtons[i].querySelector("img");

    if (soundIcon) {

      soundIcon.src = soundEnabled
        ? "images/sound-on.png"
        : "images/sound-off.png";

    }

    soundButtons[i].setAttribute(
      "aria-pressed",
      String(!soundEnabled)
    );

    soundButtons[i].setAttribute(
      "aria-label",
      "Mute sound effects"
    );

    soundButtons[i].title = soundEnabled
      ? "Turn sound off"
      : "Turn sound on";

  }

}


for (let i = 0; i < soundButtons.length; i++) {

  soundButtons[i].addEventListener("click", function() {

    soundEnabled = !soundEnabled;

    if (soundEnabled) {

      playSound("soundOn");

    } else {

      stopAllSounds();

    }

    updateSoundButtons();

  });

}

updateSoundButtons();


/* GAME DATA */

let currentLevel = 1;
let currentPage = "home";
let activePopup = "";

let targets = [5, 5, 8, 8, 10];
let times = [0, 0, 0, 0, 0];
let differences = [0, 0, 0, 0, 0];

let levelNames = [
  "Inner Clock",
  "Playback Speed",
  "Twisted Clock",
  "Sand Clock",
  "Color Hunt"
];

let startTime = 0;
let timerInterval;
let running = false;

let speed = 1;

let sandDuration = 0;
let sandReady = false;
let sandWatching = false;
let sandAnimation;

let colorCount = 0;
let targetColor = "red";
let requiredClicks = 5;
let level5Score = 0;
let targetPosition = -1;


/* UPDATE TEXT */

function updateText(id, value) {

  const element = document.getElementById(id);

  if (element) {

    element.textContent = value;

  }

}


/* FORMAT TIME DIFFERENCE */

function formatDifference(difference) {

  let differenceText = difference.toFixed(1) + "s";

  if (difference > 0) {

    differenceText = "+" + differenceText;

  }

  return differenceText;

}


/* PAGE NAVIGATION */

function showPage(pageId) {

  const pages = document.querySelectorAll(".page");

  for (let i = 0; i < pages.length; i++) {

    pages[i].style.display = "none";

  }

  document.getElementById(pageId).style.display = "block";

  currentPage = pageId;

  window.scrollTo(0, 0);

}


/* POPUPS */

function showPopup(popupId) {

  closePopups();

  document.getElementById(popupId).style.display = "flex";

  activePopup = popupId;

}


function closePopups() {

  const popups = document.querySelectorAll(".popup");

  for (let i = 0; i < popups.length; i++) {

    popups[i].style.display = "none";

  }

  activePopup = "";

}


const closeButtons = document.querySelectorAll(".close-button");

for (let i = 0; i < closeButtons.length; i++) {

  closeButtons[i].addEventListener("click", function() {

    playSound("next");

    closePopups();

  });

}


document.getElementById("help-home").addEventListener("click", function() {

  playSound("help");

  showPopup("how-to-play");

});


for (let i = 1; i <= 5; i++) {

  document.getElementById("help" + i).addEventListener("click", function() {

    playSound("help");

    showPopup("instruction" + i);

  });

}


/* START GAME */

document.getElementById("play-button").addEventListener("click", function() {

  playSound("play");

  currentLevel = 1;

  setupLevel(1);

  showPage("level1");

  showPopup("instruction1");

});


/* SET UP LEVEL */

function setupLevel(level) {

  running = false;
  sandReady = false;
  sandWatching = false;

  clearInterval(timerInterval);

  cancelAnimationFrame(sandAnimation);

  document.getElementById("timer" + level).textContent = "00:00";

  document.getElementById("timer" + level).style.opacity = "1";

  document.getElementById("start" + level).style.display = "inline-block";

  document.getElementById("stop" + level).style.display = "none";


  /* LEVEL 1 */

  if (level === 1) {

    targets[0] = Math.floor(Math.random() * 6) + 5;

  }


  /* LEVEL 2 */

  if (level === 2) {

    let speeds = [0.5, 2, 3];

    let randomIndex = Math.floor(Math.random() * speeds.length);

    speed = speeds[randomIndex];

    if (speed === 0.5) {

      targets[1] = Math.floor(Math.random() * 3) + 5;

    } else {

      targets[1] = Math.floor(Math.random() * 6) + 5;

    }

    updateText("speed2", speed.toFixed(1));

  }


  /* LEVEL 3 */

  if (level === 3) {

    targets[2] = Math.floor(Math.random() * 8) + 8;

    document.querySelector(".clock-hand").style.transform =
      "rotate(0deg)";

  }


  /* LEVEL 4 */

  if (level === 4) {

    sandDuration = Math.floor(Math.random() * 8) + 8;

    targets[3] = sandDuration;

    updateText("timer4", "00:00");

    updateText("start4", "START →");

    document.getElementById("start4").disabled = false;

    updateSandStatus("ready");

    resetHourglass();

  }


  /* LEVEL 5 */

  if (level === 5) {

    targets[4] = Math.floor(Math.random() * 6) + 10;

    colorCount = 0;

    level5Score = 0;

    targetPosition = -1;


    /* REQUIRED CLICKS BASED ON TARGET TIME */

    requiredClicks = Math.ceil(targets[4] / 2);

    updateText("color-count", colorCount);

    updateText("required-clicks", requiredClicks);


    /* RANDOM TARGET COLOR */

    if (Math.random() < 0.5) {

      targetColor = "red";

      updateText("target-color", "Red");

    } else {

      targetColor = "blue";

      updateText("target-color", "Blue");

    }

    const colorLabel = document.getElementById("target-color");

    colorLabel.className = targetColor;

    createColors();

  }


  /* DISPLAY TARGET EXCEPT LEVEL 4 */

  if (level !== 4) {

    updateText("target" + level, targets[level - 1]);

  }

}


/* START TIMER */

function startTimer(level) {

  if (running || activePopup !== "") {

    return;

  }

  running = true;

  startTime = Date.now();

  playSound("start");

  document.getElementById("start" + level).style.display = "none";

  document.getElementById("stop" + level).style.display = "inline-block";

  document.getElementById("timer" + level).textContent = "00:00";

  document.getElementById("timer" + level).style.opacity = "1";


  /* SHOW SAND CLOCK TIMER */

  if (level === 4) {

    updateSandStatus("timing");

  }


  /* ENABLE COLOR SQUARES */

  if (level === 5) {

    const squares = document.querySelectorAll(".color-square");

    for (let i = 0; i < squares.length; i++) {

      squares[i].disabled = false;

    }

  }


  /* UPDATE TIMER */

  timerInterval = setInterval(function() {

    let realTime = (Date.now() - startTime) / 1000;

    let displayedTime = realTime;


    /* LEVEL 2 SPEED */

    if (level === 2) {

      displayedTime = realTime * speed;

    }


    /* DISPLAY TIME */

    updateText("timer" + level, displayedTime.toFixed(2));


    /* FADE TIMER */

    if (realTime > 2) {

      document.getElementById("timer" + level).style.opacity = "0";

    }


    /* LEVEL 3 CLOCK HAND */

    if (level === 3) {

      let degrees = realTime * 18;

      document.querySelector(".clock-hand").style.transform =
        "rotate(" + degrees + "deg)";

    }

  }, 50);

}


/* STOP TIMER */

function stopTimer(level) {

  if (!running || activePopup !== "") {

    return;

  }

  running = false;

  clearInterval(timerInterval);

  let realTime = (Date.now() - startTime) / 1000;

  playSound("stop");

  let playerTime = realTime;


  /* LEVEL 2 SPEED */

  if (level === 2) {

    playerTime = realTime * speed;

  }

  times[level - 1] = playerTime;

  differences[level - 1] = playerTime - targets[level - 1];


  /* LEVEL 5 SCORE */

  if (level === 5) {

    const squares = document.querySelectorAll(".color-square");

    for (let i = 0; i < squares.length; i++) {

      squares[i].disabled = true;

    }

    calculateLevel5Score();

  }

  showResult(level);

}


/* LEVEL RESULTS */

function showResult(level) {

  let playerTime = times[level - 1];

  let difference = differences[level - 1];

  updateText("time" + level, playerTime.toFixed(1) + "s");

  updateText("result-target" + level, targets[level - 1]);

  updateText("difference" + level, formatDifference(difference));


  /* LEVEL 5 RESULT */

  if (level === 5) {

    let taskCompletion = Math.min(colorCount / requiredClicks, 1) * 100;

    updateText("result-clicks", colorCount);

    updateText("result-required-clicks", requiredClicks);

    updateText("task-completion", Math.round(taskCompletion) + "%");

    updateText("level5-score", Math.round(level5Score) + "%");

  }

  showPage("result" + level);

}


/* START AND STOP BUTTONS */

for (let i = 1; i <= 5; i++) {

  document.getElementById("start" + i).addEventListener("click", function() {

    if (activePopup !== "") {

      return;

    }

    if (i === 4 && !sandReady) {

      watchSand();

    } else {

      startTimer(i);

    }

  });


  document.getElementById("stop" + i).addEventListener("click", function() {

    stopTimer(i);

  });

}


/* LEVEL 4: SAND CLOCK */


/* UPDATE SAND CLOCK STATUS */

function updateSandStatus(stage) {

  const status = document.getElementById("sand-status");

  const timerBox = document.getElementById("sand-timer");


  /* BEFORE WATCHING THE HOURGLASS */

  if (stage === "ready") {

    status.textContent = "Press START to watch the sand.";

    status.hidden = false;

    timerBox.hidden = true;

  }


  /* WHILE WATCHING THE HOURGLASS */

  else if (stage === "watching") {

    status.textContent = "Watch the hourglass...";

    status.hidden = false;

    timerBox.hidden = true;

  }


  /* AFTER THE HOURGLASS FINISHES */

  else if (stage === "finished") {

    status.textContent = "Try to recreate the same duration.";

    status.hidden = false;

    timerBox.hidden = true;

  }


  /* WHILE RECREATING THE DURATION */

  else if (stage === "timing") {

    status.hidden = true;

    timerBox.hidden = false;

  }

}


/* RESET HOURGLASS */

function resetHourglass() {

  const sandTop = document.getElementById("sand-top");

  const sandBottom = document.getElementById("sand-bottom");

  const sandStream = document.getElementById("sand-stream");

  sandTop.setAttribute("y", "32");

  sandTop.setAttribute("height", "98");

  sandBottom.setAttribute(
    "d",
    "M 35 235 L 35 235 L 100 235 L 165 235 L 165 235 Z"
  );

  sandStream.style.opacity = "0";

}


/* UPDATE SAND ANIMATION */

function updateHourglass(progress, elapsed) {

  const sandTop = document.getElementById("sand-top");

  const sandBottom = document.getElementById("sand-bottom");

  const sandStream = document.getElementById("sand-stream");

  const grains = document.querySelectorAll(".sand-grain");


  /* UPPER SAND */

  let topY = 32 + 98 * (1 - Math.sqrt(1 - progress));

  let topHeight = 130 - topY;

  sandTop.setAttribute("y", topY);

  sandTop.setAttribute("height", Math.max(0, topHeight));


  /* LOWER SAND */

  let bottomHeight = 65 * Math.sqrt(progress);

  let bottomPeak = 235 - bottomHeight;

  let bottomSide = 235 - bottomHeight * 0.75;

  let bottomShape =
    "M 35 235 " +
    "L 35 " + bottomSide + " " +
    "L 100 " + bottomPeak + " " +
    "L 165 " + bottomSide + " " +
    "L 165 235 Z";

  sandBottom.setAttribute("d", bottomShape);


  /* FALLING SAND */

  if (progress < 1) {

    sandStream.style.opacity = "1";

    for (let i = 0; i < grains.length; i++) {

      let grainY = 135 + ((elapsed * 0.12 + i * 17) % 100);

      grains[i].setAttribute("y", grainY);

      if (grainY >= bottomPeak) {

        grains[i].style.opacity = "0";

      } else {

        grains[i].style.opacity = "1";

      }

    }

  } else {

    sandStream.style.opacity = "0";

  }

}


/* WATCH THE HOURGLASS */

function watchSand() {

  if (sandWatching || activePopup !== "") {

    return;

  }

  sandWatching = true;

  sandReady = false;

  const startButton = document.getElementById("start4");

  const timer = document.getElementById("timer4");

  resetHourglass();

  startButton.disabled = true;

  startButton.textContent = "WATCHING...";

  updateSandStatus("watching");

  let watchStart = performance.now();

  playSound("start");


  /* ANIMATE SAND */

  function animateSand(now) {

    let elapsed = Math.max(0, now - watchStart);

    let progress = elapsed / (sandDuration * 1000);

    if (progress > 1) {

      progress = 1;

    }

    updateHourglass(progress, elapsed);


    /* CONTINUE ANIMATION */

    if (progress < 1 && sandWatching) {

      sandAnimation = requestAnimationFrame(animateSand);

    } else if (sandWatching) {

      sandWatching = false;

      sandReady = true;

      document.getElementById("sand-stream").style.opacity = "0";

      timer.textContent = "00:00";

      timer.style.opacity = "1";

      startButton.disabled = false;

      startButton.textContent = "START →";

      updateSandStatus("finished");

    }

  }

  sandAnimation = requestAnimationFrame(animateSand);

}


/* LEVEL 5: COLOR HUNT */


/* CREATE EIGHT COLOR SQUARES */

function createColors() {

  const colorGame = document.getElementById("color-game");

  colorGame.innerHTML = "";


  /* CHECK TASK COMPLETION */

  if (colorCount >= requiredClicks) {

    showColorComplete();

    return;

  }


  /* SELECT A NEW TARGET POSITION */

  let newPosition = Math.floor(Math.random() * 8);

  while (newPosition === targetPosition) {

    newPosition = Math.floor(Math.random() * 8);

  }

  targetPosition = newPosition;


  /* SELECT DISTRACTOR COLOR */

  let distractorColor;

  if (targetColor === "red") {

    distractorColor = "blue";

  } else {

    distractorColor = "red";

  }


  /* CREATE EIGHT SQUARES */

  for (let i = 0; i < 8; i++) {

    const square = document.createElement("button");

    let squareColor;


    /* ONLY ONE TARGET COLOR */

    if (i === targetPosition) {

      squareColor = targetColor;

    } else {

      squareColor = distractorColor;

    }

    square.className = "color-square " + squareColor;

    square.type = "button";

    square.disabled = !running;

    square.setAttribute("aria-label", squareColor + " square");


    /* CLICK TARGET COLOR */

    square.addEventListener("click", function(event) {

      if (
        running &&
        activePopup === "" &&
        squareColor === targetColor &&
        colorCount < requiredClicks
      ) {

        playSound("correct");

        colorCount++;

        updateText("color-count", colorCount);


        /* CHECK TASK COMPLETION */

        if (colorCount >= requiredClicks) {

          showColorComplete();

          if (event.detail === 0) {

            document.getElementById("stop5").focus();

          }

        } else {

          createColors();

          if (event.detail === 0) {

            colorGame.children[i].focus();

          }

        }

      }

    });

    colorGame.appendChild(square);

  }

}


/* SHOW TASK COMPLETE MESSAGE */

function showColorComplete() {

  const colorGame = document.getElementById("color-game");

  colorGame.innerHTML = `
    <div class="color-complete" role="status">

      <h3>✓ TASK COMPLETE!</h3>

      <p>Keep tracking the time...</p>

    </div>
  `;

}


/* CALCULATE TIMING ACCURACY */

function calculateAccuracy(index) {

  let error = Math.abs(differences[index]);

  let accuracy = 100 - (error / targets[index] * 100);

  if (accuracy < 0) {

    accuracy = 0;

  }

  return accuracy;

}


/* CALCULATE LEVEL 5 SCORE */

function calculateLevel5Score() {

  let timeAccuracy = calculateAccuracy(4);

  let taskCompletion = colorCount / requiredClicks;

  if (taskCompletion > 1) {

    taskCompletion = 1;

  }

  level5Score = timeAccuracy * taskCompletion;

}


/* NEXT LEVEL */

for (let i = 1; i <= 4; i++) {

  document.getElementById("next" + i).addEventListener("click", function() {

    playSound("next");

    currentLevel = i + 1;

    setupLevel(currentLevel);

    showPage("level" + currentLevel);

    showPopup("instruction" + currentLevel);

  });

}


/* FINAL REPORT */

document.getElementById("see-results").addEventListener("click", function() {

  showFinalReport();

});


function showFinalReport() {

  let totalAccuracy = 0;

  let totalDifference = 0;

  let totalAbsoluteError = 0;

  let scores = [];

  const bars = document.querySelectorAll(".score-bar");


  /* CALCULATE LEVEL PERFORMANCE */

  for (let i = 0; i < 5; i++) {

    let accuracy = calculateAccuracy(i);


    /* COMBINED SCORE FOR LEVEL 5 */

    if (i === 4) {

      accuracy = level5Score;

    }

    scores.push(accuracy);

    totalAccuracy += accuracy;

    totalDifference += differences[i];

    totalAbsoluteError += Math.abs(differences[i]);


    /* DISPLAY SCORES */

    updateText("summary" + (i + 1), Math.round(accuracy) + "%");

    updateText(
      "summary-error" + (i + 1),
      formatDifference(differences[i])
    );

    bars[i].style.width = accuracy + "%";

    if (accuracy === 0) {

      bars[i].style.visibility = "hidden";

    } else {

      bars[i].style.visibility = "visible";

    }

  }


  /* DISPLAY COLOR HUNT RESULTS */

  updateText("summary-clicks", colorCount);

  updateText("summary-required-clicks", requiredClicks);


  /* OVERALL SCORE */

  let overallAccuracy = totalAccuracy / 5;

  updateText("accuracy", Math.round(overallAccuracy) + "%");


  /* AVERAGE TIME DIFFERENCE */

  let averageDifference = totalDifference / 5;

  let averageError = totalAbsoluteError / 5;


  /* STRONGEST AND WEAKEST LEVELS */

  let strongestLevel = 0;

  let weakestLevel = 0;

  for (let i = 1; i < scores.length; i++) {

    if (scores[i] > scores[strongestLevel]) {

      strongestLevel = i;

    }

    if (scores[i] < scores[weakestLevel]) {

      weakestLevel = i;

    }

  }

  updateText("strongest-level", levelNames[strongestLevel]);

  updateText("weakest-level", levelNames[weakestLevel]);

  updateText("average-error", averageError.toFixed(1) + "s");


  /* TIMING TENDENCY */

  let earlyCount = 0;

  let lateCount = 0;

  for (let i = 0; i < differences.length; i++) {

    if (differences[i] < -0.5) {

      earlyCount++;

    } else if (differences[i] > 0.5) {

      lateCount++;

    }

  }

  let timingTendency = "Balanced";

  if (earlyCount >= 3) {

    timingTendency = "Too Early";

  } else if (lateCount >= 3) {

    timingTendency = "Too Late";

  }

  updateText("timing-tendency", timingTendency);


  /* TIME ANIMAL PROFILES */

  const animalProfiles = {

    Owl: {

      emoji: "🦉",

      title: "THE WISE OWL",

      description:
        "You have a balanced sense of time!",

      tip:
        "Before checking the clock, try estimating how long everyday activities take, such as walking to class or making coffee."

    },

    Rabbit: {

      emoji: "🐰",

      title: "THE QUICK RABBIT",

      description:
        "You tend to stop a little too early!",

      tip:
        "When waiting for coffee, brushing your teeth, or taking a short break, try estimating the duration before checking a timer. Notice whether you tend to finish earlier than expected."

    },

    Turtle: {

      emoji: "🐢",

      title: "THE PATIENT TURTLE",

      description:
        "You tend to wait a little too long!",

      tip:
        "Before starting a daily task, estimate how long it will take. Compare your estimate with the actual duration afterward to build a more accurate sense of time."

    },

    Cheetah: {

      emoji: "🐆",

      title: "THE SPEEDY CHEETAH",

      description:
        "You adapt to different speeds quickly!",

      tip:
        "When watching videos at different playback speeds, estimate how much real time has passed. Compare your estimate with the actual duration."

    },

    Chameleon: {

      emoji: "🦎",

      title: "THE CLEVER CHAMELEON",

      description:
        "You adapt well to unusual clocks!",

      tip:
        "During a short walk or a quiet break, try estimating time without relying on your phone or watch. Notice which internal rhythms help you stay consistent."

    },

    Elephant: {

      emoji: "🐘",

      title: "THE MEMORY ELEPHANT",

      description:
        "You have an excellent memory for time!",

      tip:
        "Choose a short song segment or a familiar daily activity. Remember how long it lasts, then try to reproduce that duration without looking at a clock."

    },

    Cat: {

      emoji: "🐱",

      title: "THE FOCUSED CAT",

      description:
        "You can stay focused while multitasking!",

      tip:
        "While doing a simple activity such as organizing your desk or folding clothes, estimate how much time has passed before checking the clock."

    }

  };


  /* SPECIAL ANIMAL REQUIREMENTS */

  const specialAnimals = [

    {
      name: "Cheetah",
      index: 1,
      threshold: 0.5,
      completed: true
    },

    {
      name: "Chameleon",
      index: 2,
      threshold: 0.7,
      completed: true
    },

    {
      name: "Elephant",
      index: 3,
      threshold: 0.8,
      completed: true
    },

    {
      name: "Cat",
      index: 4,
      threshold: 1.0,
      completed: colorCount >= requiredClicks
    }

  ];


  /* FIND QUALIFIED SPECIAL ANIMALS */

  let qualifiedAnimals = [];

  for (let i = 0; i < specialAnimals.length; i++) {

    let candidate = specialAnimals[i];

    let error = Math.abs(differences[candidate.index]);

    if (
      error <= candidate.threshold &&
      candidate.completed
    ) {

      qualifiedAnimals.push({

        name: candidate.name,

        score: scores[candidate.index],

        relativeError: error / candidate.threshold

      });

    }

  }


  /* COMPARE SPECIAL ANIMAL PERFORMANCE */

  qualifiedAnimals.sort(function(a, b) {

    if (b.score !== a.score) {

      return b.score - a.score;

    }

    return a.relativeError - b.relativeError;

  });


  /* CHECK OVERALL CONSISTENCY */

  let highestScore = Math.max(...scores);

  let lowestScore = Math.min(...scores);

  let scoreRange = highestScore - lowestScore;

  let consistentPerformance =
    overallAccuracy >= 90 &&
    lowestScore >= 80 &&
    scoreRange <= 15;


  /* SELECT TIME ANIMAL */

  let animal = "Owl";


  /* STRONG AND CONSISTENT OVERALL PERFORMANCE */

  if (consistentPerformance) {

    animal = "Owl";

    animalProfiles.Owl.description =
      "You've got a great sense of time! Your timing is consistent across different challenges.";

  }


  /* DISTINCTIVE SPECIAL ABILITY */

  else if (qualifiedAnimals.length > 0) {

    let bestCandidate = qualifiedAnimals[0];

    let tiedCandidates = qualifiedAnimals.filter(function(candidate) {

      return (
        candidate.score === bestCandidate.score &&
        candidate.relativeError === bestCandidate.relativeError
      );

    });

    let selectedCandidate =
      tiedCandidates[
        Math.floor(Math.random() * tiedCandidates.length)
      ];

    animal = selectedCandidate.name;

  }


  /* CONSISTENT EARLY OR LATE TENDENCY */

  else if (earlyCount >= 3) {

    animal = "Rabbit";

  } else if (lateCount >= 3) {

    animal = "Turtle";

  }


  /* RELATIVE STRENGTH FALLBACK */

  else {

    let strongestAnimals = [];

    for (let i = 0; i < specialAnimals.length; i++) {

      let candidate = specialAnimals[i];

      if (
        candidate.completed &&
        scores[candidate.index] >= 80 &&
        scores[candidate.index] >= overallAccuracy + 8
      ) {

        strongestAnimals.push({

          name: candidate.name,

          score: scores[candidate.index]

        });

      }

    }

    strongestAnimals.sort(function(a, b) {

      return b.score - a.score;

    });

    if (strongestAnimals.length > 0) {

      let bestScore = strongestAnimals[0].score;

      let tiedAnimals = strongestAnimals.filter(function(candidate) {

        return candidate.score === bestScore;

      });

      let selectedAnimal =
        tiedAnimals[
          Math.floor(Math.random() * tiedAnimals.length)
        ];

      animal = selectedAnimal.name;

      if (animal === "Cheetah") {

        animalProfiles.Cheetah.description =
          "Playback Speed is one of your strongest challenges!";

      } else if (animal === "Chameleon") {

        animalProfiles.Chameleon.description =
          "Twisted Clock is one of your strongest challenges!";

      } else if (animal === "Elephant") {

        animalProfiles.Elephant.description =
          "Sand Clock is one of your strongest challenges!";

      } else if (animal === "Cat") {

        animalProfiles.Cat.description =
          "Color Hunt is one of your strongest challenges!";

      }

    } else if (averageDifference < -0.5) {

      animal = "Rabbit";

    } else if (averageDifference > 0.5) {

      animal = "Turtle";

    } else {

      animal = "Owl";

      animalProfiles.Owl.description =
        "Your timing has no strong early or late tendency. Keep practicing to improve your accuracy!";

    }

  }


  /* DISPLAY TIME ANIMAL */

  const profile = animalProfiles[animal];

  updateText("animal-name", animal);

  document.querySelector("#animal-image p").textContent =
    profile.emoji;

  updateText("animal-title", profile.title);

  updateText("animal-description", profile.description);

  updateText("animal-tip", profile.tip);


  /* PERSONALIZED PRACTICE SUGGESTION */

  showPracticeTip(weakestLevel);

  showPage("final-report");

  playSound("report");

}


/* HOW TO IMPROVE */

function showPracticeTip(weakestLevel) {

  let practiceTip = "";

  if (weakestLevel === 0) {

    practiceTip =
      "Focus on Inner Clock. Try estimating 10 seconds without any visual reference, then gradually increase the duration.";

  } else if (weakestLevel === 1) {

    practiceTip =
      "Focus on Playback Speed. Practice converting between displayed time and real time when a clock runs faster or slower.";

  } else if (weakestLevel === 2) {

    practiceTip =
      "Focus on Twisted Clock. Try developing a steady internal rhythm instead of relying entirely on the movement of a clock hand.";

  } else if (weakestLevel === 3) {

    practiceTip =
      "Focus on Sand Clock. Observe a short interval, remember how long it feels, and try to reproduce it without a visible timer.";

  } else if (weakestLevel === 4) {

    if (colorCount < requiredClicks) {

      practiceTip =
        "Focus on Color Hunt. Practice completing the required color clicks while keeping track of the target duration.";

    } else {

      practiceTip =
        "Focus on Color Hunt. You completed the color task, so try improving your time estimate while maintaining your attention.";

    }

  }

  updateText("practice-tip", practiceTip);

}


/* RETURN HOME */

function returnHome() {

  clearInterval(timerInterval);

  cancelAnimationFrame(sandAnimation);

  running = false;

  sandReady = false;

  sandWatching = false;

  currentLevel = 1;

  startTime = 0;

  speed = 1;

  sandDuration = 0;

  colorCount = 0;

  requiredClicks = 5;

  targetColor = "red";

  targetPosition = -1;

  level5Score = 0;

  targets = [5, 5, 8, 8, 10];

  times = [0, 0, 0, 0, 0];

  differences = [0, 0, 0, 0, 0];

  updateText("start4", "START →");

  document.getElementById("start4").disabled = false;

  updateText("timer4", "00:00");

  document.getElementById("timer4").style.opacity = "1";

  updateSandStatus("ready");

  document.querySelector(".clock-hand").style.transform =
    "rotate(0deg)";

  resetHourglass();

  closePopups();

  showPage("home");

}


/* QUIT CONFIRMATION */

for (let i = 1; i <= 5; i++) {

  document.getElementById("quit" + i).addEventListener("click", function() {

    playSound("quit");

    showPopup("quit-popup");

  });

}


document.getElementById("confirm-quit").addEventListener("click", function() {

  playSound("quit");

  returnHome();

});


document.getElementById("cancel-quit").addEventListener("click", function() {

  playSound("next");

  closePopups();

});


/* LOGO NAVIGATION */

const logos = document.querySelectorAll(".logo");

for (let i = 0; i < logos.length; i++) {

  logos[i].addEventListener("click", function(event) {

    event.preventDefault();

    playSound("home");

    if (currentPage === "home") {

      closePopups();

    } else if (currentPage === "final-report") {

      returnHome();

    } else {

      showPopup("quit-popup");

    }

  });

}


/* PLAY AGAIN */

document.getElementById("play-again").addEventListener("click", function() {

  playSound("play");

  returnHome();

});


/* SPACEBAR CONTROL */

document.addEventListener("keydown", function(event) {

  if (event.code !== "Space") {

    return;

  }


  /* ALLOW NORMAL KEYBOARD NAVIGATION */

  if (
    event.target.closest(".footer-links") ||
    event.target.closest(".sound-button") ||
    event.target.closest(".help-button") ||
    event.target.closest(".logo")
  ) {

    return;

  }

  event.preventDefault();

  if (event.repeat) {

    return;

  }


  /* QUIT POPUP */

  if (activePopup === "quit-popup") {

    document.getElementById("cancel-quit").click();

    return;

  }


  /* INSTRUCTION POPUPS */

  if (activePopup !== "") {

    playSound("next");

    closePopups();

    return;

  }


  /* HOME PAGE */

  if (currentPage === "home") {

    document.getElementById("play-button").click();

    return;

  }


  /* GAME LEVELS */

  if (currentPage === "level" + currentLevel) {

    if (sandWatching) {

      return;

    }

    if (running) {

      document.getElementById("stop" + currentLevel).click();

    } else {

      document.getElementById("start" + currentLevel).click();

    }

    return;

  }


  /* LEVEL RESULTS */

  if (currentPage === "result" + currentLevel) {

    if (currentLevel < 5) {

      document.getElementById("next" + currentLevel).click();

    } else {

      document.getElementById("see-results").click();

    }

    return;

  }


  /* FINAL REPORT */

  if (currentPage === "final-report") {

    document.getElementById("play-again").click();

  }

});


/* PREVENT SPACEBAR FROM ACTIVATING COLOR SQUARES */

document.addEventListener("keyup", function(event) {

  if (
    event.target.closest(".footer-links") ||
    event.target.closest(".sound-button") ||
    event.target.closest(".help-button") ||
    event.target.closest(".logo")
  ) {

    return;

  }

  if (event.code === "Space") {

    event.preventDefault();

  }

});


/* ESCAPE KEY */

document.addEventListener("keydown", function(event) {

  if (event.key === "Escape" && activePopup !== "") {

    playSound("next");

    closePopups();

  }

});
