# Footprint

Candidate Number: 2710100

Github Repository: https://github.com/Ashh-008/ma1805-game-project

Hosted Website: https://ashh-008.github.io/ma1805-game-project/


Snake, but the thing you collect is also the thing that can make you lose.

You steer a data trail around the grid and collect free rewards, which make the trail longer.
Surveillance cameras sweep beams across the screen and any part of the trail inside a beam fills the Exposure meter.
If Exposure hits 100% you get identified. Hitting your own tail cuts it off, which lowers Exposure (deleting data).

**Controls:** arrow keys to move, click to start / restart.
Made with p5.js, using the same techniques as my mini portfolio (arrays, loops, if/else, sin(), map(), lerpColor(), keyPressed(), mousePressed()).

## Issues I faced

**1. The game was tiny and stuck in the top left of the page**
At first the canvas was 500px wide and sat in the corner, so on a full screen or fullscreen browser it looked really small.
I fixed it with CSS (flexbox on the body to centre it) and by making the whole game scale from one `cell` variable.
Changing `cell` from 25 to 32 makes everything bigger, including the cameras, text and the exposure bar.
This took a few tries because I had hardcoded numbers like `500` and `420` all over the place, so the cameras and beams didn't match the new size until I multiplied them by a scale value (`s`).

**2. The page just said "Loading..." when I opened index.html**
Opening the file directly from my folder sometimes left the game stuck on "Loading...", because p5.sound doesn't like loading from a file:// address.
Running it through a local server (or GitHub Pages) fixed it.

**3. My colour variables broke p5**
I named my colours `red` and `green`, but p5 already has functions called `red()` and `green()`, so my variables overwrote them and the pickup glow stopped working.
I renamed them `alertRed` and `trailGreen`.

**4. The arrow keys scrolled the page**
Pressing up and down moved the whole webpage as well as the snake. Adding `return false;` at the end of `keyPressed()` stopped this.

**6. Rewards sometimes appeared on top of the snake**
The pickup picked a random square without checking where the trail was.
I used a `while` loop that keeps picking a new square until it finds one the snake isn't on.

**7. The beams stopped catching the snake at certain angles**
Working out if a square is inside a beam uses `atan2()`, and the angle suddenly jumps from PI to -PI when a beam points left.
That made the difference between the two angles huge for no reason, so squares were missed.
I fixed it by wrapping the difference back between -PI and PI with two `while` loops.

**8. The game was too hard (and then too easy)**
Exposure filled way too fast when a long trail was in a beam, so I made it rise per segment seen (`seenCount * 0.04`) instead of a big flat amount.
Then it was too easy to just hide in a corner, so I kept the slow cool-down (`-0.02`) small, and the cameras sweep so there's nowhere that is safe for long.

**9. The trail wasn't dying from walls, so I had to decide how to lose**
In normal snake you die on the walls, but here the walls would have made the cameras less important.
I made the snake wrap around the edges and made Exposure the only way to lose, which fits the idea of being watched.

**10. Hitting my own tail**
Normal snake ends the game here, but I wanted it to mean something.
I used `splice()` to cut the trail off at the point of impact and take 5 Exposure off for every segment lost, so it feels like deleting your data.
At first it removed the wrong number of segments, so the score of segments lost was off by one until I counted from the point of impact (`snakeX.length - i`).

## Things I'd improve
- Add a high score
- Make the beams faster or add another camera as your score goes up
- Make it work on a phone with touch controls
