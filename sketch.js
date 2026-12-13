/*
FOOTPRINT
Snake, but the pickups are "free" rewards that grow your data trail.
Surveillance cameras sweep the grid, and any trail caught in a beam fills the Exposure meter.
Cut your own tail to shrink the trail and lower Exposure. Hit 100% and you are identified.

Controls: arrow keys to steer, click to start / restart.
Uses the same techniques as my mini portfolio: arrays, loops, if/else, sin(), map(), lerpColor(),
keyPressed(), mousePressed(), and the same colours.
*/

// grid
const cell = 25;
const cols = 20;
const rows = 20;
const hudHeight = 40;

// colours (from my portfolio)
let navy;
let alertRed;
let trailGreen;
let warm;
let white;

// the snake, stored in two arrays (index 0 is the head)
let snakeX = [];
let snakeY = [];
let dirX = 1;
let dirY = 0;
let nextDirX = 1;
let nextDirY = 0;
const moveEvery = 7;          // the snake steps once every 7 frames

// pickup
let pickupX = 0;
let pickupY = 0;

// cameras: position, the angle they face, and an offset so they don't sweep together
const camX = [0, 500, 250];
const camY = [0, 0, 500];
const camFacing = [0.8, 2.34, -1.57];   // radians
const camOffset = [0, 2, 4];
const beamLength = 420;
const beamWidth = 0.22;       // half the width of the beam, in radians
const sweepAmount = 0.8;      // how far each beam swings

// game values
let score = 0;
let exposure = 0;             // 0 to 100
let gameState = "start";      // "start", "play" or "over"
let message = "";             // why the game ended

function setup() {
  createCanvas(cols * cell, rows * cell + hudHeight);
  noStroke();
  textAlign(CENTER);

  navy = color(16, 26, 61);
  alertRed = color(255, 75, 62);
  trailGreen = color(80, 220, 130);
  warm = color(255, 200, 80);
  white = color(232, 236, 255);

  resetGame();
}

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

  // the sweeping angle of every beam (the same sin() pulse idea as 04.Media)
  let beamAngle = [];
  for (let c = 0; c < camX.length; c++) {
    beamAngle[c] = camFacing[c] + sin(frameCount * 0.02 + camOffset[c]) * sweepAmount;
  }

  // move the snake on a timer
  if (gameState === "play" && frameCount % moveEvery === 0) {
    moveSnake();
  }

  drawBeams(beamAngle);
  drawPickup();

  // draw the trail and count the segments inside a beam
  let exposedCount = 0;
  for (let i = 0; i < snakeX.length; i++) {
    let seen = isSeen(snakeX[i], snakeY[i], beamAngle);
    if (seen) {
      exposedCount++;
      fill(alertRed);
    } else if (i === 0) {
      fill(white);              // the head
    } else {
      fill(trailGreen);
    }
    rect(snakeX[i] * cell + 1, snakeY[i] * cell + 1, cell - 2, cell - 2, 6);
  }

  drawCameras();

  // exposure goes up when seen, and slowly cools when hidden
  if (gameState === "play") {
    if (exposedCount > 0) {
      exposure += exposedCount * 0.04;
    } else {
      exposure -= 0.02;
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

  // new head, wrapping round the edges
  let newX = (snakeX[0] + dirX + cols) % cols;
  let newY = (snakeY[0] + dirY + rows) % rows;

  // did the head hit the trail? then cut it there
  for (let i = 1; i < snakeX.length; i++) {
    if (snakeX[i] === newX && snakeY[i] === newY) {
      let lost = snakeX.length - i;
      snakeX.splice(i);
      snakeY.splice(i);
      exposure = max(0, exposure - lost * 5);   // deleting data lowers exposure
      snakeX.unshift(newX);
      snakeY.unshift(newY);
      return;
    }
  }

  // add the new head
  snakeX.unshift(newX);
  snakeY.unshift(newY);

  if (newX === pickupX && newY === pickupY) {
    score++;                    // keep the tail, so the trail grows
    placePickup();
  } else {
    snakeX.pop();               // remove the tail
    snakeY.pop();
  }
}

// is this grid square inside any beam?
function isSeen(gx, gy, beamAngle) {
  let px = gx * cell + cell / 2;
  let py = gy * cell + cell / 2;

  for (let c = 0; c < camX.length; c++) {
    let d = dist(camX[c], camY[c], px, py);
    let a = atan2(py - camY[c], px - camX[c]);
    let diff = a - beamAngle[c];

    // keep the difference between -PI and PI
    while (diff > PI) {
      diff -= TWO_PI;
    }
    while (diff < -PI) {
      diff += TWO_PI;
    }

    if (d < beamLength && abs(diff) < beamWidth) {
      return true;
    }
  }
  return false;
}

function drawBeams(beamAngle) {
  for (let c = 0; c < camX.length; c++) {
    let a1 = beamAngle[c] - beamWidth;
    let a2 = beamAngle[c] + beamWidth;
    fill(255, 75, 62, 45);
    triangle(
      camX[c], camY[c],
      camX[c] + cos(a1) * beamLength, camY[c] + sin(a1) * beamLength,
      camX[c] + cos(a2) * beamLength, camY[c] + sin(a2) * beamLength
    );
  }
}

function drawCameras() {
  for (let c = 0; c < camX.length; c++) {
    fill(alertRed);
    circle(camX[c], camY[c], 24);
    fill(navy);
    circle(camX[c], camY[c], 10);
  }
}

// the pickup glows like the bubbles in 02.Movement
function drawPickup() {
  let x = pickupX * cell + cell / 2;
  let y = pickupY * cell + cell / 2;
  let pulse = map(sin(frameCount * 0.1), -1, 1, 0.8, 1.2);
  let glow = lerpColor(warm, color(240, 140, 90), 0.4);

  fill(red(glow), green(glow), blue(glow), 50);
  ellipse(x, y, 36 * pulse);
  fill(red(glow), green(glow), blue(glow), 90);
  ellipse(x, y, 26 * pulse);
  fill(warm);
  ellipse(x, y, 14);
}

function drawHud() {
  let top = rows * cell;
  fill(navy);
  rect(0, top, width, hudHeight);

  // exposure bar
  fill(40, 55, 100);
  rect(90, top + 12, 220, 16, 8);
  let barWidth = map(exposure, 0, 100, 0, 220);
  fill(lerpColor(trailGreen, alertRed, exposure / 100));
  rect(90, top + 12, barWidth, 16, 8);

  fill(white);
  textSize(13);
  textAlign(LEFT);
  text("EXPOSURE", 12, top + 25);
  text(floor(exposure) + "%", 320, top + 25);
  textAlign(RIGHT);
  text("Trail " + snakeX.length + "   Score " + score, width - 12, top + 25);
  textAlign(CENTER);
}

function drawScreen(title, line, prompt) {
  fill(16, 26, 61, 215);
  rect(0, 0, width, rows * cell);
  fill(white);
  textSize(34);
  text(title, width / 2, 220);
  textSize(16);
  text(line, width / 2, 255);
  fill(warm);
  text(prompt, width / 2, 305);
}

function keyPressed() {
  // you can't turn straight back on yourself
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
  return false;                 // stops the arrow keys scrolling the page
}

function mousePressed() {
  if (gameState === "start" || gameState === "over") {
    resetGame();
    gameState = "play";
  }
}
