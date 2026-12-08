# StorioProject
Storio is an interactive web project that combines storytelling and platformer gameplay. The user is able to use an avatar to explore pages and “climb” through stories through platforming on blocks of text through the story rather than simply scrolling through text. 

## StorioProject Description
This program’s purpose is to alter how a user navigates the internet by turning the default web-browser into a 2D platform game, with the player-character acting as a way to navigate the page, and the page elements as platforms/level geometry. This is achieved by taking the basic HTML/Javascript functions that would normally be controlled with the mouse, and have them be managed by controls typically found in platformers.

The webpage will be centered on the character. “A” and “D” moves them left and right respectively (in the case of mobile, holding the left and right sides of the screen). This in turn will scroll the page horizontally. To scroll upwards vertically, the player must jump up from page element to page element–text-blocks, pictures, etc; downward is achieved by falling downwards with the program’s simulated gravity. 

The program’s collision mechanics work by comparing the player’s dimensions with the div elements in the HTML. When the webpage loads, the program uses getBoundingClientRect() method to find the position and dimensions of relevant HTML elements.

## Data Model Rationale 
Each page has an ID, title, URL, and description. The ID helps the API find a specific page when someone wants to view it, update it, or delete it. 

A relational database has a fixed structure, so every page needs to fit the columns in the table. This is less flexible than a database where different pages can have different fields, but it works well for Storio because the pages are organized in a similar way.

## Files
- gameobject.js :  Manages game objects and platform elements from the HTML, including positions and dimensions.
- movement.js : Player movement. A / D or the left / right arrows move; W / up arrow / space jump (hold for full height, tap for a shorter jump); R respawns at the active checkpoint; tap S / down arrow or the bottom touchscreen zone to drop one platform, or hold to keep falling.
- player.js : Player character’s appearance and position.
- camera.js : Controls the camera and follows player progress through the game.
- Home.html : Main page of Storio.
- Tutorial.html : Introduces player to soft platforming and displays it’s possible to change html platforms.
- AliceInWonderland.html : Contains first chapter of Alice in Wonderland Platformer

## Current Features
- Player movement with both touch screen/mouse and keyboard. 
- Vertical based website, both popular in platforming and easily accessible by mobile users.
- Individual div’s styled with “platform” are able to interact with the player and are text based.
- Camera movement that follows the player through the level.
- Stories arranged from bottom of the page for upwards platforming. 

### Checkpoints
Add a `<div class="checkpoint" id="...">...</div>` with a unique id to a game page. Walking through its text saves a fixed respawn point just above the textbox for that page in browser storage and turns the text red. Press R to return to it; if no checkpoint is active, R returns to the level start. For development, hold R and press P to clear that page's checkpoint and restart the level.

### Game object classes
- `.platform` marks one-way platforms; the player lands on their text and can drop through them.
- `.wall` marks a solid element. Its full element box blocks horizontal movement and jumps from below; the player can land on top.
- `.obstacle` marks a lethal element. Touching it returns the player to the active checkpoint, or the level start if no checkpoint is active.
- `.decoration` labels visual content only; it does not affect collision or movement.

Walls and obstacles use the element's bounding box, so set their size with content, CSS, or `width`/`height` when needed. The classes can be applied to text, images, or other HTML elements.

### Goals
- Checkpoints so the user doesn’t accidentally fall to the bottom and have to reread the whole story. Perhaps using the nav feature of HTML. 
- Passing a certain platform will change the background to an illustration of what’s happening in the story. For example, passing the text of Alice falling down the rabbit-hole would trigger the background to turn that image.
- Changing the jump height depending on mobile vs desktop to make platforming possible for both systems. 
- Downward button activates “click” to click on links.

### Bugs
- Player falling through platform when screen is resized.

# How to Run Vite + React

## Run the API (terminal 1)
    cd backend/server
    npm start          # http://localhost:3001/api/pages

## Run the React app (terminal 2)
    cd backend/client
    npm install
    npm run dev        # open the URL Vite prints, usually http://localhost:5173
    # Open http://localhost:5173/ to see the catalog, or /Home.html to play.

## Deploy to GitHub Pages

The site deploys automatically when changes are pushed to `main`. For the first deployment, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow is in `.github/workflows/deploy-pages.yml`; monitor it in the **Actions** tab.

The project site will be available at `https://risecelestial.github.io/StorioProject2/`.

GitHub Pages only hosts static files. The current workflow publishes `public/`, including the Welcome page and game pages; it does not deploy the Express API or SQLite database, so API/CRUD operations remain local unless the backend is hosted separately.
   
