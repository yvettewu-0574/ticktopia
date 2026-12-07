/* GAME DATA */

let currentLevel = 1;
let currentPage = "home";

let targets = [5, 5, 8, 8, 10];
let times = [0, 0, 0, 0, 0];
let differences = [0, 0, 0, 0, 0];

let levelScores = [0, 0, 0, 0, 0];

const levelNames = [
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

let activePopup = "";
let quitTrigger = null;


/* UPDATE TEXT */

function updateText(id, value) {

  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }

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

  const closeButton = document.querySelector(
    "#" + popupId + " .close-button"
  );

  if (closeButton) {
    closeButton.focus();
  }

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

    closePopups();

  });

}


document.getElementById("help-home").addEventListener("click", function() {

  showPopup("how-to-play");

});


for (let i = 1; i <= 5; i++) {

  document.getElementById("help" + i).addEventListener("click", function() {

    showPopup("instruction" + i);

  });

}


/* START GAME */

document.getElementById("play-button").addEventListener("click", function() {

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

    document.getElementById("speed2").textContent = speed.toFixed(1);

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

    document.getElementById("timer4").textContent = "READY";

    document.getElementById("start4").textContent = "START →";

    document.getElementById("start4").disabled = false;

    resetHourglass();

  }


  /* LEVEL 5 */

  if (level === 5) {

    targets[4] = Math.floor(Math.random() * 6) + 10;

    colorCount = 0;

    level5Score = 0;

    updateText("color-count", colorCount);


    /* RANDOM TARGET COLOR */

    if (Math.random() < 0.5) {

      targetColor = "red";

      updateText("target-color", "Red");

    } else {

      targetColor = "blue";

      updateText("target-color", "Blue");

    }

    const colorLabel = document.getElementById("target-color");

    if (colorLabel) {

      colorLabel.className = targetColor;

    }

    createColors();

  }


  /* DISPLAY TARGET EXCEPT LEVEL 4 */

  if (level !== 4) {

    updateText("target" + level, targets[level - 1]);

  }

}


/* START TIMER */

function startTimer(level) {

  if (running) {

    return;

  }

  running = true;

  startTime = Date.now();

  document.getElementById("start" + level).style.display = "none";

  document.getElementById("stop" + level).style.display = "inline-block";

  document.getElementById("timer" + level).textContent = "00:00";

  document.getElementById("timer" + level).style.opacity = "1";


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

    document.getElementById("timer" + level).textContent =
      displayedTime.toFixed(2);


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

  if (!running) {

    return;

  }

  running = false;

  clearInterval(timerInterval);

  let realTime = (Date.now() - startTime) / 1000;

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


/* FORMAT TIME DIFFERENCE */

function formatDifference(difference) {

  let differenceText = difference.toFixed(1) + "s";

  if (difference > 0) {

    differenceText = "+" + differenceText;

  }

  return differenceText;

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

    updateText("result-clicks", colorCount);

    updateText("level5-score", Math.round(level5Score) + "%");

  }

  showPage("result" + level);

}


/* START AND STOP BUTTONS */

for (let i = 1; i <= 5; i++) {

  document.getElementById("start" + i).addEventListener("click", function() {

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

  if (sandWatching) {

    return;

  }

  sandWatching = true;

  sandReady = false;

  const startButton = document.getElementById("start4");

  const timer = document.getElementById("timer4");

  resetHourglass();

  startButton.disabled = true;

  startButton.textContent = "WATCHING...";

  timer.textContent = "WATCH";

  let watchStart = performance.now();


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

    }

  }

  sandAnimation = requestAnimationFrame(animateSand);

}


/* LEVEL 5: COLOR HUNT */

function createColors() {

  const colorGame = document.getElementById("color-game");

  colorGame.innerHTML = "";

  let colors = [];

  let redCount = 0;

  let blueCount = 0;


  /* RANDOM COLORS */

  for (let i = 0; i < 8; i++) {

    if (Math.random() < 0.5) {

      colors.push("red");

      redCount++;

    } else {

      colors.push("blue");

      blueCount++;

    }

  }


  /* MAKE SURE BOTH COLORS EXIST */

  if (redCount === 0) {

    let randomIndex = Math.floor(Math.random() * 8);

    colors[randomIndex] = "red";

  }

  if (blueCount === 0) {

    let randomIndex = Math.floor(Math.random() * 8);

    colors[randomIndex] = "blue";

  }


  /* CREATE COLOR SQUARES */

  for (let i = 0; i < 8; i++) {

    const square = document.createElement("button");

    let squareColor = colors[i];

    square.className = "color-square " + squareColor;

    square.disabled = !running;

    if (squareColor === "red") {

      square.setAttribute("aria-label", "Red square");

    } else {

      square.setAttribute("aria-label", "Blue square");

    }


    /* CLICK THE TARGET COLOR */

    square.addEventListener("click", function(event) {

      if (
        running &&
        activePopup === "" &&
        squareColor === targetColor
      ) {

        colorCount++;

        updateText("color-count", colorCount);

        createColors();


        /* RESTORE KEYBOARD FOCUS */

        if (event.detail === 0) {

          colorGame.children[i].focus();

        }

      }

    });

    colorGame.appendChild(square);

  }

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

    currentLevel = i + 1;

    setupLevel(currentLevel);

    showPage("level" + currentLevel);

    showPopup("instruction" + currentLevel);

  });

}


/* FINAL REPORT BUTTON */

document.getElementById("see-results").addEventListener("click", function() {

  showFinalReport();

});


/* FINAL REPORT */

function showFinalReport() {

  let totalAccuracy = 0;

  let totalDifference = 0;

  let totalError = 0;

  let strongestLevel = 0;

  let weakestLevel = 0;

  const bars = document.querySelectorAll(".score-bar");


  /* CALCULATE ALL LEVEL SCORES */

  for (let i = 0; i < 5; i++) {

    let accuracy = calculateAccuracy(i);


    /* LEVEL 5 COMBINED SCORE */

    if (i === 4) {

      accuracy = level5Score;

    }

    levelScores[i] = accuracy;

    totalAccuracy += accuracy;

    totalDifference += differences[i];

    totalError += Math.abs(differences[i]);


    /* DISPLAY PERCENTAGE */

    updateText(
      "summary" + (i + 1),
      Math.round(accuracy) + "%"
    );


    /* DISPLAY TIME DIFFERENCE */

    updateText(
      "summary-error" + (i + 1),
      formatDifference(differences[i])
    );


    /* UPDATE PERFORMANCE BAR */

    bars[i].style.width = accuracy + "%";


    /* FIND STRONGEST LEVEL */

    if (levelScores[i] > levelScores[strongestLevel]) {

      strongestLevel = i;

    }


    /* FIND WEAKEST LEVEL */

    if (levelScores[i] < levelScores[weakestLevel]) {

      weakestLevel = i;

    }

  }


  /* OVERALL SCORE */

  let overallAccuracy = totalAccuracy / 5;

  updateText("accuracy", Math.round(overallAccuracy) + "%");

  updateText("summary-clicks", colorCount);


  /* AVERAGE TIME DIFFERENCE */

  let averageDifference = totalDifference / 5;


  /* AVERAGE ABSOLUTE ERROR */

  let averageError = totalError / 5;

  updateText("average-error", averageError.toFixed(1) + "s");


  /* DISPLAY STRONGEST AND WEAKEST LEVELS */

  let strongestNames = [];
  let weakestNames = [];

  for (let i = 0; i < 5; i++) {

    if (levelScores[i] === levelScores[strongestLevel]) {

      strongestNames.push(levelNames[i]);

    }

    if (levelScores[i] === levelScores[weakestLevel]) {

      weakestNames.push(levelNames[i]);

    }

  }

  updateText("strongest-level", strongestNames.join(" / "));

  updateText("weakest-level", weakestNames.join(" / "));


  /* TIMING TENDENCY */

  let tendency = "Balanced";

  let insightDescription = "";

  if (averageDifference < -1) {

    tendency = "Too Early";

    insightDescription =
      "On average, you stopped " +
      Math.abs(averageDifference).toFixed(1) +
      " seconds before your targets. Try giving yourself a little more time before deciding that an interval is over.";

  } else if (averageDifference > 1) {

    tendency = "Too Late";

    insightDescription =
      "On average, you stopped " +
      averageDifference.toFixed(1) +
      " seconds after your targets. Try checking whether your first time estimate is closer than you expect.";

  } else {

    tendency = "Balanced";

    insightDescription =
      "Your early and late estimates were relatively balanced overall. Check your average time error to see how close your individual estimates were.";

  }

  updateText("timing-tendency", tendency);

  updateText("timing-insight-description", insightDescription);


  /* DETERMINE TIME ANIMAL */

  let animal = "Owl";

  if (overallAccuracy >= 90) {

    animal = "Owl";

  } else if (averageDifference < -1) {

    animal = "Rabbit";

  } else if (averageDifference > 1) {

    animal = "Turtle";

  } else {

    animal = "Owl";

  }


  /* SPECIAL ANIMALS */

  if (Math.abs(differences[1]) < 0.5) {

    animal = "Cheetah";

  } else if (Math.abs(differences[2]) < 0.5) {

    animal = "Chameleon";

  } else if (Math.abs(differences[3]) < 0.5) {

    animal = "Elephant";

  } else if (
    Math.abs(differences[4]) < 0.5 &&
    colorCount >= requiredClicks
  ) {

    animal = "Cat";

  }


  /* PERSONALIZED ANIMAL REPORT */

  showAnimalReport(animal);


  /* PERSONALIZED PRACTICE SUGGESTION */

  showPracticeTip(weakestLevel);


  /* SHOW FINAL REPORT PAGE */

  showPage("final-report");

}


/* PERSONALIZED ANIMAL REPORT */

function showAnimalReport(animal) {

  let emoji = "";

  let title = "";

  let description = "";

  let everydayTip1 = "";

  let everydayTip2 = "";

  let trainingTip1 = "";

  let trainingTip2 = "";


  /* RABBIT */

  if (animal === "Rabbit") {

    emoji = "🐰";

    title = "THE QUICK RABBIT";

    description =
      "In this game, you tended to stop before reaching your target time. Your next challenge is to slow down and give your inner clock a little more time.";

    everydayTip1 =
      "Give yourself enough time to finish everyday tasks instead of rushing through them.";

    everydayTip2 =
      "Before moving on to your next activity, take a moment to check whether you have finished what you planned.";

    trainingTip1 =
      "Try estimating 10 or 30 seconds without looking at a clock.";

    trainingTip2 =
      "Check your estimate afterward and practice counting at a steady rhythm.";

  }


  /* TURTLE */

  else if (animal === "Turtle") {

    emoji = "🐢";

    title = "THE PATIENT TURTLE";

    description =
      "In this game, you tended to wait longer than the target duration. Try noticing when your first instinct tells you that enough time has passed.";

    everydayTip1 =
      "Set reminders before appointments, meetings, and deadlines.";

    everydayTip2 =
      "Compare how long you expect a daily task to take with how long it actually takes.";

    trainingTip1 =
      "Practice estimating short intervals without checking the time.";

    trainingTip2 =
      "Compare your first estimate with the actual duration before trying again.";

  }


  /* OWL */

  else if (animal === "Owl") {

    emoji = "🦉";

    title = "THE WISE OWL";

    description =
      "Your overall timing pattern was relatively balanced in this game. Explore your individual level scores to discover where your inner clock works best.";

    everydayTip1 =
      "Maintain a consistent daily routine to develop a sense of how long familiar activities take.";

    everydayTip2 =
      "Plan study sessions, work, and breaks using realistic time estimates.";

    trainingTip1 =
      "Challenge yourself with longer time intervals and fewer visual cues.";

    trainingTip2 =
      "Estimate the duration of a familiar activity, then compare it with the actual time.";

  }


  /* CHEETAH */

  else if (animal === "Cheetah") {

    emoji = "🐆";

    title = "THE SPEEDY CHEETAH";

    description =
      "You made a particularly accurate estimate in the Playback Speed challenge. You handled a clock that moved at an unfamiliar speed.";

    everydayTip1 =
      "When your schedule changes, take a moment to adjust your original time estimates.";

    everydayTip2 =
      "Remember that working faster does not always mean working better. Leave time for checking your work.";

    trainingTip1 =
      "Try estimating the same time interval while listening to music with different tempos.";

    trainingTip2 =
      "Practice estimating time without relying on a visible digital timer.";

  }


  /* CHAMELEON */

  else if (animal === "Chameleon") {

    emoji = "🦎";

    title = "THE CLEVER CHAMELEON";

    description =
      "You made a particularly accurate estimate in the Twisted Clock challenge. You successfully adapted to an unfamiliar visual timing cue.";

    everydayTip1 =
      "Experiment with different time management tools, such as calendars, timers, or written schedules.";

    everydayTip2 =
      "Create flexible routines that can adapt to different environments and unexpected changes.";

    trainingTip1 =
      "Practice estimating time without relying on familiar clocks or visual cues.";

    trainingTip2 =
      "Try maintaining a consistent counting rhythm when your surroundings change.";

  }


  /* ELEPHANT */

  else if (animal === "Elephant") {

    emoji = "🐘";

    title = "THE MEMORY ELEPHANT";

    description =
      "You made a particularly accurate estimate in the Sand Clock challenge. You successfully remembered and reproduced an observed time interval.";

    everydayTip1 =
      "Use past experiences to estimate how long familiar activities may take.";

    everydayTip2 =
      "Keep track of the time you spend studying, cooking, or commuting to improve future planning.";

    trainingTip1 =
      "Observe a short time interval and try to reproduce it without a clock.";

    trainingTip2 =
      "Repeat the exercise after a short break and compare your estimates.";

  }


  /* CAT */

  else if (animal === "Cat") {

    emoji = "🐱";

    title = "THE FOCUSED CAT";

    description =
      "You performed particularly well in the Color Hunt challenge. You made an accurate time estimate while completing the color-clicking task.";

    everydayTip1 =
      "Set aside distraction-free time for important tasks that require your full attention.";

    everydayTip2 =
      "Take regular breaks and avoid switching between too many tasks at once.";

    trainingTip1 =
      "Practice estimating time while completing a simple secondary task.";

    trainingTip2 =
      "Compare your estimates when focusing on one task and when dividing your attention.";

  }


  /* DISPLAY ANIMAL */

  updateText("animal-name", animal);

  document.querySelector("#animal-image p").textContent = emoji;

  updateText("animal-title", title);

  updateText("animal-description", description);


  /* DISPLAY PERSONALIZED TIPS */

  updateText("everyday-tip1", everydayTip1);

  updateText("everyday-tip2", everydayTip2);

  updateText("training-tip1", trainingTip1);

  updateText("training-tip2", trainingTip2);

}


/* PERSONALIZED PRACTICE SUGGESTION */

function showPracticeTip(weakestLevel) {

  let practiceTip = "";


  /* INNER CLOCK */

  if (weakestLevel === 0) {

    practiceTip =
      "Focus on Inner Clock. Try estimating 10 seconds without any visual reference, then gradually increase the duration.";

  }


  /* PLAYBACK SPEED */

  else if (weakestLevel === 1) {

    practiceTip =
      "Focus on Playback Speed. Practice converting between displayed time and real time when a clock runs faster or slower.";

  }


  /* TWISTED CLOCK */

  else if (weakestLevel === 2) {

    practiceTip =
      "Focus on Twisted Clock. Try developing a steady internal rhythm instead of relying entirely on the movement of a clock hand.";

  }


  /* SAND CLOCK */

  else if (weakestLevel === 3) {

    practiceTip =
      "Focus on Sand Clock. Observe a short interval, remember how long it feels, and try to reproduce it without a visible timer.";

  }


  /* COLOR HUNT */

  else if (weakestLevel === 4) {

    if (colorCount < requiredClicks) {

      practiceTip =
        "Focus on Color Hunt. Try completing at least five correct clicks while keeping track of the target duration.";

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

  targetColor = "red";

  level5Score = 0;

  targets = [5, 5, 8, 8, 10];

  times = [0, 0, 0, 0, 0];

  differences = [0, 0, 0, 0, 0];

  levelScores = [0, 0, 0, 0, 0];


  /* RESET COLOR HUNT */

  updateText("color-count", "0");

  updateText("result-clicks", "0");

  updateText("level5-score", "0%");


  /* RESET SAND CLOCK */

  document.getElementById("start4").textContent = "START →";

  document.getElementById("start4").disabled = false;

  document.getElementById("timer4").textContent = "READY";

  document.getElementById("timer4").style.opacity = "1";


  /* RESET TWISTED CLOCK */

  document.querySelector(".clock-hand").style.transform =
    "rotate(0deg)";

  resetHourglass();

  closePopups();

  showPage("home");

  quitTrigger = null;

}


/* QUIT CONFIRMATION */

function showQuitConfirmation(trigger) {

  quitTrigger = trigger;

  showPopup("quit-confirmation");

  document.getElementById("keep-playing").focus();

}


/* QUIT BUTTONS */

const quitButtons = document.querySelectorAll(
  ".result-content .quit-button"
);

for (let i = 0; i < quitButtons.length; i++) {

  quitButtons[i].addEventListener("click", function() {

    showQuitConfirmation(quitButtons[i]);

  });

}


/* KEEP PLAYING */

document.getElementById("keep-playing").addEventListener("click", function() {

  closePopups();

  if (quitTrigger) {

    quitTrigger.focus();

  }

  quitTrigger = null;

});


/* CONFIRM QUIT */

document.getElementById("confirm-quit").addEventListener("click", function() {

  returnHome();

});


/* LOGO - RETURN TO HOME */

const logos = document.querySelectorAll(".logo");

for (let i = 0; i < logos.length; i++) {

  logos[i].addEventListener("click", function(event) {

    event.preventDefault();

    returnHome();

  });

}


/* PLAY AGAIN */

document.getElementById("play-again").addEventListener("click", function() {

  returnHome();

});


/* SPACEBAR CONTROLS */

document.addEventListener("keydown", function(event) {

  if (event.code !== "Space" && event.key !== " ") {

    return;

  }


  /* ALLOW SCROLLING ON FINAL REPORT */

  if (currentPage === "final-report" && activePopup === "") {

    if (document.activeElement !== document.getElementById("play-again")) {

      return;

    }

  }


  /* PREVENT DEFAULT BUTTON ACTIVATION */

  event.preventDefault();


  /* PREVENT REPEATED ACTIONS */

  if (event.repeat) {

    return;

  }


  /* QUIT CONFIRMATION */

  if (activePopup === "quit-confirmation") {

    document.getElementById("keep-playing").click();

    return;

  }


  /* CLOSE INSTRUCTION POPUPS */

  if (activePopup !== "") {

    const closeButton = document.querySelector(
      "#" + activePopup + " .close-button"
    );

    if (closeButton) {

      closeButton.click();

    }

    return;

  }


  /* HOME PAGE */

  if (currentPage === "home") {

    document.getElementById("play-button").click();

    return;

  }


  /* FINAL REPORT */

  if (currentPage === "final-report") {

    document.getElementById("play-again").click();

    return;

  }


  /* GAME LEVELS */

  if (currentPage === "level" + currentLevel) {


    /* DO NOTHING WHILE WATCHING THE HOURGLASS */

    if (sandWatching) {

      return;

    }


    /* STOP THE TIMER */

    if (running) {

      document.getElementById("stop" + currentLevel).click();

    } else {


      /* START THE TIMER */

      const startButton = document.getElementById(
        "start" + currentLevel
      );

      if (!startButton.disabled) {

        startButton.click();

      }

    }

    return;

  }


  /* LEVEL RESULT PAGES */

  if (currentPage === "result" + currentLevel) {

    if (currentLevel < 5) {

      document.getElementById("next" + currentLevel).click();

    } else {

      document.getElementById("see-results").click();

    }

  }

});


/* PREVENT SPACEBAR ACTIVATION ON KEY RELEASE */

document.addEventListener("keyup", function(event) {

  if (event.code === "Space" || event.key === " ") {

    if (currentPage !== "final-report" || activePopup !== "") {

      event.preventDefault();

    }

  }

});


/* QUIT POPUP KEYBOARD CONTROLS */

document.addEventListener("keydown", function(event) {

  if (activePopup !== "quit-confirmation") {

    return;

  }


  /* ESCAPE TO KEEP PLAYING */

  if (event.key === "Escape") {

    event.preventDefault();

    document.getElementById("keep-playing").click();

  }


  /* KEEP TAB FOCUS INSIDE THE QUIT POPUP */

  if (event.key === "Tab") {

    const keepPlaying = document.getElementById("keep-playing");

    const confirmQuit = document.getElementById("confirm-quit");

    event.preventDefault();

    if (document.activeElement === keepPlaying) {

      confirmQuit.focus();

    } else {

      keepPlaying.focus();

    }

  }

});