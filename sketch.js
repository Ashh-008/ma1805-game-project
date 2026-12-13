/*
FOOTPRINT
Snake, but the pickups are "free" rewards that make your data trail longer.
Cameras sweep beams across the grid and any part of the trail inside a beam
fills the exposure meter. If it hits 100 you get identified and lose.
Hitting your own tail cuts it off, which lowers exposure.

Arrow keys to move, click to start / restart.

Uses stuff from my mini portfolio: arrays, for loops, if/else, sin() for the
pulse (04.Media), the glowing circles (02.Movement), keyPressed, mousePressed.
*/

// grid
const cell = 32;          // size of one square, change this to make the game bigger
const s = cell / 25;      // I first made it with cell = 25 so this scales everything else
const cols = 20;
const rows = 20;
const hudHeight = 40 * s;

// colours (same ones as my portfolio)
let navy;
let alertRed;
let trailGreen;
let warm;
let white;

// snake body, two arrays like in my plan. index 0 is the head
let snakeX = [];
let snakeY = [];
let dirX = 1;
let dirY = 0;
let nextDirX = 1;
let nextDirY = 0;
const moveEvery = 7;      // snake moves once every 7 frames

// the pickup
let pickupX = 0;
let pickupY = 0;

// cameras (one value per camera in each array)
const camX = [0, cols * cell, cols * cell / 2];
const camY = [0, 0, rows * cell];
const camFacing = [0.8, 2.34, -1.57];   // which way each one points (radians)
const camOffset = [0, 2, 4];            // so they dont all swing at the same time
const beamLength = 420 * s;
const beamWidth = 0.22;                 // half of the beam width
const sweepAmount = 0.8;                // how far the beam swings

let score = 0;
let exposure = 0;         // 0 to 100
let gameState = "start";  // start, play or over
let message = "";

function setup() {
  createCanvas(cols * cell, rows * cell + hudHeight);
  noStroke();

  navy = color(16, 26, 61);
  alertRed = color(255, 75, 62);
  trailGreen = color(80, 220, 130);
  warm = color(255, 200, 80);
  white = color(232, 236, 255);

  resetGame();
}

// puts everything back to the start
function resetGame() {
  snakeX = [10, 9, 8];
  snakeY = [10, 10, 10];
  dirX = 1;
  dirY = 0;
  nextDirX = 1;
  nextDirY = 0;
  score = 0;
  exposure = 0;
  placePickup();
}

// picks a random square that the snake isnt on
function placePickup() {
  let onSnake = true;

  while (onSnake) {
    pickupX = floor(random(cols));
    pickupY = floor(random(rows));

    onSnake = false;
    for (let i = 0; i < snakeX.length; i++) {
      if (snakeX[i] === pickupX && snakeY[i] === pickupY) {
        onSnake = true;
      }
    }
  }
}

function draw() {
  background(navy);

  // work out where each beam is pointing right now, sin() makes it swing
  let beamAngle = [];
  for (let i = 0; i < camX.length; i++) {
    beamAngle[i] = camFacing[i] + sin(frameCount * 0.02 + camOffset[i]) * sweepAmount;
  }

  // move the snake every few frames
  if (gameState === "play" && frameCount % moveEvery === 0) {
    moveSnake();
  }

  drawBeams(beamAngle);
  drawPickup();

  // draw the snake, and count how many bits are in a beam
  let seenCount = 0;
  for (let i = 0; i < snakeX.length; i++) {
    if (isSeen(snakeX[i], snakeY[i], beamAngle)) {
      seenCount++;
      fill(alertRed);
    } else if (i === 0) {
      fill(white);
    } else {
      fill(trailGreen);
    }
    rect(snakeX[i] * cell + 1, snakeY[i] * cell + 1, cell - 2, cell - 2, 6);
  }

  drawCameras();

  if (gameState === "play") {
    if (seenCount > 0) {
      exposure += seenCount * 0.04;   // more bits seen = fills faster
    } else {
      exposure -= 0.02;               // slowly goes down when hidden
    }
    exposure = constrain(exposure, 0, 100);

    if (exposure >= 100) {
      gameState = "over";
      message = "You were identified.";
    }
  }

  drawHud();

  if (gameState === "start") {
    drawScreen("FOOTPRINT", "Collect rewards. Stay out of the beams.", "Click to start");
  } else if (gameState === "over") {
    drawScreen(message, "Score: " + score, "Click to try again");
  }
}

function moveSnake() {
  dirX = nextDirX;
  dirY = nextDirY;

  // where the head is going next (the % makes it wrap round the edges)
  let newX = (snakeX[0] + dirX + cols) % cols;
  let newY = (snakeY[0] + dirY + rows) % rows;

  // check if the head hits its own body
  for (let i = 1; i < snakeX.length; i++) {
    if (snakeX[i] === newX && snakeY[i] === newY) {
      let lost = snakeX.length - i;
      snakeX.splice(i);          // cut the tail off from here
      snakeY.splice(i);
      exposure = max(0, exposure - lost * 5);   // less trail = less exposure
      snakeX.unshift(newX);
      snakeY.unshift(newY);
      return;
    }
  }

  // add a new head at the front
  snakeX.unshift(newX);
  snakeY.unshift(newY);

  if (newX === pickupX && newY === pickupY) {
    score++;                     // dont remove the tail so it gets longer
    placePickup();
  } else {
    snakeX.pop();                // remove the tail
    snakeY.pop();
  }
}

// is this square inside any of the beams?
function isSeen(gx, gy, beamAngle) {
  // middle of the square
  let px = gx * cell + cell / 2;
  let py = gy * cell + cell / 2;

  for (let i = 0; i < camX.length; i++) {
    let d = dist(camX[i], camY[i], px, py);
    let a = atan2(py - camY[i], px - camX[i]);   // angle from the camera to the square
    let diff = a - beamAngle[i];

    // keep the difference between -PI and PI so it doesnt break at the wrap
    while (diff > PI) {
      diff -= TWO_PI;
    }
    while (diff < -PI) {
      diff += TWO_PI;
    }

    // close enough and inside the beam angle
    if (d < beamLength && abs(diff) < beamWidth) {
      return true;
    }
  }

  return false;
}

function drawBeams(beamAngle) {
  for (let i = 0; i < camX.length; i++) {
    let left = beamAngle[i] - beamWidth;
    let right = beamAngle[i] + beamWidth;

    fill(255, 75, 62, 45);
    triangle(
      camX[i], camY[i],
      camX[i] + cos(left) * beamLength, camY[i] + sin(left) * beamLength,
      camX[i] + cos(right) * beamLength, camY[i] + sin(right) * beamLength
    );
  }
}

function drawCameras() {
  for (let i = 0; i < camX.length; i++) {
    fill(alertRed);
    circle(camX[i], camY[i], 24 * s);
    fill(navy);
    circle(camX[i], camY[i], 10 * s);
  }
}

// glowing circles like the bubbles in 02.Movement, but pulsing
function drawPickup() {
  let x = pickupX * cell + cell / 2;
  let y = pickupY * cell + cell / 2;
  let pulse = map(sin(frameCount * 0.1), -1, 1, 0.8, 1.2);

  fill(255, 200, 80, 50);
  ellipse(x, y, 36 * s * pulse);
  fill(255, 200, 80, 90);
  ellipse(x, y, 26 * s * pulse);
  fill(warm);
  ellipse(x, y, 14 * s);
}

// the bar at the bottom
function drawHud() {
  let top = rows * cell;

  fill(navy);
  rect(0, top, width, hudHeight);

  // empty bar, then the filled part on top
  fill(40, 55, 100);
  rect(90 * s, top + 12 * s, 220 * s, 16 * s, 8 * s);

  let barWidth = map(exposure, 0, 100, 0, 220 * s);
  fill(lerpColor(trailGreen, alertRed, exposure / 100));   // green to red as it fills
  rect(90 * s, top + 12 * s, barWidth, 16 * s, 8 * s);

  fill(white);
  textSize(13 * s);
  textAlign(LEFT);
  text("EXPOSURE", 12 * s, top + 25 * s);
  text(floor(exposure) + "%", 320 * s, top + 25 * s);
  textAlign(RIGHT);
  text("Trail " + snakeX.length + "   Score " + score, width - 12 * s, top + 25 * s);
}

// start screen and game over screen
function drawScreen(title, line, prompt) {
  fill(16, 26, 61, 215);
  rect(0, 0, width, rows * cell);

  textAlign(CENTER);
  fill(white);
  textSize(34 * s);
  text(title, width / 2, 220 * s);
  textSize(16 * s);
  text(line, width / 2, 255 * s);
  fill(warm);
  text(prompt, width / 2, 305 * s);
}

function keyPressed() {
  // cant turn straight back into yourself
  if (keyCode === UP_ARROW && dirY === 0) {
    nextDirX = 0;
    nextDirY = -1;
  } else if (keyCode === DOWN_ARROW && dirY === 0) {
    nextDirX = 0;
    nextDirY = 1;
  } else if (keyCode === LEFT_ARROW && dirX === 0) {
    nextDirX = -1;
    nextDirY = 0;
  } else if (keyCode === RIGHT_ARROW && dirX === 0) {
    nextDirX = 1;
    nextDirY = 0;
  }

  return false;   // stops the page scrolling with the arrow keys
}

function mousePressed() {
  if (gameState === "start" || gameState === "over") {
    resetGame();
    gameState = "play";
  }
}
