/* WRITE YOUR JS HERE... YOU MAY REQUIRE MORE THAN ONE JS FILE. IF SO SAVE IT SEPARATELY IN THE SCRIPTS DIRECTORY */

/* ==================================
   TICKTOPIA
   CM523 FINAL PROJECT
================================== */


/* GAME DATA */

let currentLevel = 1;

let targets = [10, 6, 15, 18, 20];
let times = [0, 0, 0, 0, 0];
let differences = [0, 0, 0, 0, 0];

let startTime = 0;
let timerInterval;
let running = false;

let speed = 1;
let sandDuration = 0;
let sandReady = false;
let sandWatching = false;

let colorCount = 0;
let colorInterval;


/* ==================================
   PAGE NAVIGATION
================================== */

function showPage(pageId) {

  const pages = document.querySelectorAll(".page");

  for (let i = 0; i < pages.length; i++) {
    pages[i].style.display = "none";
  }

  document.getElementById(pageId).style.display = "block";

}


/* ==================================
   POPUPS
================================== */

function showPopup(popupId) {
  document.getElementById(popupId).style.display = "flex";
}

function closePopups() {

  const popups = document.querySelectorAll(".popup");

  for (let i = 0; i < popups.length; i++) {
    popups[i].style.display = "none";
  }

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


/* ==================================
   START GAME
================================== */

document.getElementById("play-button").addEventListener("click", function() {

  currentLevel = 1;
  setupLevel(1);
  showPage("level1");
  showPopup("instruction1");

});


/* ==================================
   SET UP LEVEL
================================== */

function setupLevel(level) {

  running = false;
  sandReady = false;
  sandWatching = false;

  clearInterval(timerInterval);
  clearInterval(colorInterval);

  document.getElementById("timer" + level).textContent = "00:00";
  document.getElementById("timer" + level).style.opacity = "1";

  document.getElementById("start" + level).style.display = "inline-block";
  document.getElementById("stop" + level).style.display = "none";

  /* RANDOM TARGETS */

  if (level === 1) {
    targets[0] = Math.floor(Math.random() * 6) + 8;
  }

  if (level === 2) {

    targets[1] = Math.floor(Math.random() * 7) + 6;

    let speeds = [0.5, 2, 3];
    let randomIndex = Math.floor(Math.random() * speeds.length);

    speed = speeds[randomIndex];

    document.getElementById("speed2").textContent = speed.toFixed(1);

  }

  if (level === 3) {
    targets[2] = Math.floor(Math.random() * 7) + 12;

    document.querySelector(".clock-hand").style.transform = "rotate(0deg)";
  }

  if (level === 4) {
    sandDuration = Math.floor(Math.random() * 7) + 12;
    targets[3] = sandDuration;
  }

  if (level === 5) {
    targets[4] = 20;
    colorCount = 0;
    createColors();
  }

  document.getElementById("target" + level).textContent = targets[level - 1];

}


/* ==================================
   TIMER
================================== */

function startTimer(level) {

  if (running) {
    return;
  }

  running = true;
  startTime = Date.now();

  document.getElementById("start" + level).style.display = "none";
  document.getElementById("stop" + level).style.display = "inline-block";

  timerInterval = setInterval(function() {

    let realTime = (Date.now() - startTime) / 1000;
    let displayedTime = realTime;

    /* LEVEL 2 SPEED */

    if (level === 2) {
      displayedTime = realTime * speed;
    }

    /* DISPLAY TIMER */

    document.getElementById("timer" + level).textContent =
      displayedTime.toFixed(2);

    /* FADE TIMER */

    if (level === 1 || level === 2 || level === 3 || level === 4 || level === 5) {

      if (realTime > 2) {
        document.getElementById("timer" + level).style.opacity = "0";
      }

    }

    /* LEVEL 3 CLOCK */

    if (level === 3) {

      let degrees = realTime * 18;

      document.querySelector(".clock-hand").style.transform =
        "rotate(" + degrees + "deg)";

    }

  }, 50);

}


/* ==================================
   STOP TIMER
================================== */

function stopTimer(level) {

  if (!running) {
    return;
  }

  running = false;

  clearInterval(timerInterval);
  clearInterval(colorInterval);

  let realTime = (Date.now() - startTime) / 1000;
  let playerTime = realTime;

  if (level === 2) {
    playerTime = realTime * speed;
  }

  times[level - 1] = playerTime;

  differences[level - 1] = playerTime - targets[level - 1];

  showResult(level);

}


/* ==================================
   LEVEL RESULTS
================================== */

function showResult(level) {

  let playerTime = times[level - 1];
  let difference = differences[level - 1];

  document.getElementById("time" + level).textContent =
    playerTime.toFixed(1) + "s";

  document.getElementById("result-target" + level).textContent =
    targets[level - 1];

  let differenceText = difference.toFixed(1) + "s";

  if (difference > 0) {
    differenceText = "+" + differenceText;
  }

  document.getElementById("difference" + level).textContent =
    differenceText;

  showPage("result" + level);

}


/* ==================================
   START / STOP BUTTONS
================================== */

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


/* ==================================
   LEVEL 4 SAND CLOCK
================================== */

function watchSand() {

  if (sandWatching) {
    return;
  }

  sandWatching = true;

  const startButton = document.getElementById("start4");
  const sandTop = document.querySelector(".hourglass-top");
  const sandBottom = document.querySelector(".hourglass-bottom");

  startButton.style.display = "none";

  document.getElementById("timer4").textContent = "WATCH";

  sandTop.style.opacity = "1";
  sandBottom.style.opacity = "0.3";

  let watchStart = Date.now();

  timerInterval = setInterval(function() {

    let elapsed = (Date.now() - watchStart) / 1000;
    let progress = elapsed / sandDuration;

    if (progress > 1) {
      progress = 1;
    }

    sandTop.style.opacity = 1 - progress * 0.7;
    sandBottom.style.opacity = 0.3 + progress * 0.7;

    if (elapsed >= sandDuration) {

      clearInterval(timerInterval);

      sandWatching = false;
      sandReady = true;

      document.getElementById("timer4").textContent = "00:00";
      document.getElementById("timer4").style.opacity = "1";

      startButton.style.display = "inline-block";
      startButton.textContent = "START →";

    }

  }, 50);

}


/* ==================================
   LEVEL 5 COLOR HUNT
================================== */

function createColors() {

  const colorGame = document.getElementById("color-game");

  colorGame.innerHTML = "";

  for (let i = 0; i < 8; i++) {

    const square = document.createElement("button");

    let randomColor = Math.random();

    if (randomColor < 0.5) {

      square.className = "color-square red";
      square.setAttribute("aria-label", "Red square");

    } else {

      square.className = "color-square blue";
      square.setAttribute("aria-label", "Blue square");

    }

    square.addEventListener("click", function() {

      if (running && square.className === "color-square red") {

        colorCount++;

        square.style.visibility = "hidden";

      }

    });

    colorGame.appendChild(square);

  }

}


/* ==================================
   NEXT LEVEL
================================== */

for (let i = 1; i <= 4; i++) {

  document.getElementById("next" + i).addEventListener("click", function() {

    currentLevel = i + 1;

    setupLevel(currentLevel);
    showPage("level" + currentLevel);
    showPopup("instruction" + currentLevel);

  });

}


/* ==================================
   FINAL REPORT
================================== */

document.getElementById("see-results").addEventListener("click", function() {
  showFinalReport();
});


function showFinalReport() {

  let totalAccuracy = 0;
  let totalDifference = 0;

  for (let i = 0; i < 5; i++) {

    let error = Math.abs(differences[i]);

    let accuracy = 100 - (error / targets[i] * 100);

    if (accuracy < 0) {
      accuracy = 0;
    }

    totalAccuracy += accuracy;
    totalDifference += differences[i];

    let differenceText = differences[i].toFixed(1) + "s";

    if (differences[i] > 0) {
      differenceText = "+" + differenceText;
    }

    document.getElementById("summary" + (i + 1)).textContent =
      differenceText;

    let bars = document.querySelectorAll(".score-bar");

    bars[i].style.width = accuracy + "%";

  }

  let overallAccuracy = totalAccuracy / 5;

  document.getElementById("accuracy").textContent =
    Math.round(overallAccuracy) + "%";


  /* TIME ANIMAL */

  let animal = "Owl";
  let emoji = "🦉";
  let title = "THE WISE OWL";
  let description = "Your inner clock is pretty reliable!";
  let tip = "Try practicing with different timer speeds!";

  let averageDifference = totalDifference / 5;

  if (overallAccuracy >= 90) {

    animal = "Owl";
    emoji = "🦉";
    title = "THE WISE OWL";
    description = "You've got a great sense of time!";

  } else if (averageDifference < -1) {

    animal = "Rabbit";
    emoji = "🐰";
    title = "THE QUICK RABBIT";
    description = "You tend to stop a little too early!";

  } else if (averageDifference > 1) {

    animal = "Turtle";
    emoji = "🐢";
    title = "THE PATIENT TURTLE";
    description = "You tend to wait a little too long!";

  } else {

    animal = "Owl";
    emoji = "🦉";
    title = "THE WISE OWL";
    description = "You have a balanced sense of time!";

  }


  /* SPECIAL ANIMALS */

  if (Math.abs(differences[1]) < 0.5) {

    animal = "Cheetah";
    emoji = "🐆";
    title = "THE SPEEDY CHEETAH";
    description = "You adapt to different speeds quickly!";

  } else if (Math.abs(differences[2]) < 0.5) {

    animal = "Chameleon";
    emoji = "🦎";
    title = "THE CLEVER CHAMELEON";
    description = "You adapt well to unusual clocks!";

  } else if (Math.abs(differences[3]) < 0.5) {

    animal = "Elephant";
    emoji = "🐘";
    title = "THE MEMORY ELEPHANT";
    description = "You have an excellent memory for time!";

  } else if (Math.abs(differences[4]) < 0.5) {

    animal = "Cat";
    emoji = "🐱";
    title = "THE FOCUSED CAT";
    description = "You can stay focused while multitasking!";

  }

  document.getElementById("animal-name").textContent = animal;
  document.getElementById("animal-image").textContent = emoji;
  document.getElementById("animal-title").textContent = title;
  document.getElementById("animal-description").textContent = description;
  document.getElementById("animal-tip").textContent = tip;

  showPage("final-report");

}


/* ==================================
   PLAY AGAIN
================================== */

document.getElementById("play-again").addEventListener("click", function() {

  clearInterval(timerInterval);
  clearInterval(colorInterval);

  running = false;
  currentLevel = 1;

  times = [0, 0, 0, 0, 0];
  differences = [0, 0, 0, 0, 0];

  document.getElementById("start4").textContent = "START →";

  closePopups();
  showPage("home");

});
