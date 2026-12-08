
const jumpKeysDown = new Set();
const resetKeysDown = new Set();
let pointerJumpHeld = false;

// --------------------------------
// STORIO SCORING SYSTEM
// --------------------------------

// --------------------------------
// STORIO SCORING SYSTEM
// --------------------------------

const storyScoreNames = {
    "aliceinwonderland.html": {
        id: "alice",
        name: "Alice in Wonderland"
    },
    "littlemermaid.html": {
        id: "mermaid",
        name: "The Little Mermaid"
    },
    "pinocchio.html": {
        id: "pinocchio",
        name: "Pinocchio"
    }
};

const currentStoryFile =
    window.location.pathname.split("/").pop().toLowerCase();

const currentStory = storyScoreNames[currentStoryFile];

const isScoredStory = Boolean(currentStory);

const currentUsername =
    localStorage.getItem("storio_user") ||
    localStorage.getItem("storioCurrentUser") ||
    "Guest";

// One storage location for each username
const scoreStorageKey = `storioScores:${currentUsername}`;

function loadStoryScores() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(scoreStorageKey) || "{}"
        );

        if (!saved || typeof saved !== "object" ||
            Array.isArray(saved)) {
            return { alice: 0, pinocchio: 0, mermaid: 0 };
        }

        // Also recognize scores saved by the older version
        return {
            alice: Number(
                saved.alice ?? saved["aliceinwonderland.html"]
            ) || 0,

            pinocchio: Number(
                saved.pinocchio ?? saved["pinocchio.html"]
            ) || 0,

            mermaid: Number(
                saved.mermaid ?? saved["littlemermaid.html"]
            ) || 0
        };

    } catch (error) {
        console.error("Unable to load story scores.", error);

        return { alice: 0, pinocchio: 0, mermaid: 0 };
    }
}

let storyScores = loadStoryScores();

function saveStoryScores() {
    localStorage.setItem(
        scoreStorageKey,
        JSON.stringify(storyScores)
    );
}

function updateScorePanel() {
    const scoreElement =
        document.getElementById("story-score-value");

    if (!scoreElement || !currentStory) {
        return;
    }

    scoreElement.textContent =
        `Score: ${storyScores[currentStory.id]} `;
}

// Award 5 points for each successful jump
function awardJumpPoints() {
    if (!isScoredStory) {
        return;
    }

    storyScores[currentStory.id] += 5;

    saveStoryScores();

    updateScorePanel();
}

// Display saved score when the story opens
window.addEventListener("DOMContentLoaded", () => {
    storyScores = loadStoryScores();
    updateScorePanel();
});

// --------------------------------
// EXISTING MOVEMENT FUNCTIONS
// --------------------------------

function shortenJumpIfReleased() {
    if (jumpKeysDown.size === 0 && !pointerJumpHeld && player.vel.y < 0) {
        player.vel.y = Math.max(
            player.vel.y,
            -jumpForce * jumpCutMultiplier
        );
    }
}

window.addEventListener('keydown', (event) => {
    switch (event.key.toLowerCase()) {
        case ' ':
        case 'w':
        case 'arrowup':
            event.preventDefault();
            jumpKeysDown.add(event.key.toLowerCase());

            if (player.onGround && !event.repeat && player.vel.y >= 0) {
                player.vel.y = -jumpForce;
                camera.startFollowing();
                awardJumpPoints();
            }
            break;

        case 's':
            keys.s.pressed = true;
            event.preventDefault();
            if (player.onGround && !event.repeat) {
                player.dropThrough();
                camera.startFollowing();
            }
            break;

        case 'arrowdown':
            keys.arrowDown.pressed = true;
            event.preventDefault();
            if (player.onGround && !event.repeat) {
                player.dropThrough();
                camera.startFollowing();
            }
            break;

        case 'a':
            keys.a.pressed = true;
            camera.startFollowing();
            break;

        case 'arrowleft':
            event.preventDefault();
            keys.arrowLeft.pressed = true;
            camera.startFollowing();
            break;

        case 'd':
            keys.d.pressed = true;
            camera.startFollowing();
            break;

        case 'arrowright':
            keys.arrowRight.pressed = true;
            camera.startFollowing();
            break;

        case 'r':
            event.preventDefault();
            resetKeysDown.add('r');
            if (resetKeysDown.has('p')) {
                if (!event.repeat) {
                    player.resetLevelForDevelopment();
                }
            } else if (!event.repeat) {
                player.resetToCheckpoint();
            }
            break;

        case 'p':
            resetKeysDown.add('p');
            if (resetKeysDown.has('r')) {
                event.preventDefault();
                if (!event.repeat) {
                    player.resetLevelForDevelopment();
                }
            }
            break;
    }
});

window.addEventListener('keyup', (event) => {
    switch (event.key.toLowerCase()) {
        case ' ':
        case 'w':
        case 'arrowup':
            event.preventDefault();
            jumpKeysDown.delete(event.key.toLowerCase());
            shortenJumpIfReleased();
            break;

        case 'a':
            keys.a.pressed = false;
            break;

        case 'arrowleft':
            keys.arrowLeft.pressed = false;
            break;

        case 'd':
            keys.d.pressed = false;
            break;

        case 'arrowright':
            keys.arrowRight.pressed = false;
            break;

        case 's':
            keys.s.pressed = false;
            break;

        case 'arrowdown':
            keys.arrowDown.pressed = false;
            break;

        case 'r':
            resetKeysDown.delete('r');
            break;

        case 'p':
            resetKeysDown.delete('p');
            break;
    }
});

window.addEventListener('pointerdown', (event) => {

    // Do not let clicks on buttons or links trigger jumps
    if (
        event.target instanceof Element &&
        event.target.closest('.story-controls, .storio-score-panel, button, a')
    ) {
        return;
    }

    isMouseDown = true;

    mousePosX = event.clientX;
    mousePosY = event.clientY;

    const ratioOfPageX = mousePosX / window.innerWidth;

    if (ratioOfPageX < 0.3) {
        movingLeft = true;
        camera.startFollowing();
    } else if (ratioOfPageX >= 0.7) {
        movingRight = true;
        camera.startFollowing();
    }

    if (mousePosY <= 100 && player.onGround && player.vel.y >= 0) {
        pointerJumpHeld = true;
        player.vel.y = -jumpForce;
        camera.startFollowing();
        awardJumpPoints();
    }

    if (mousePosY >= window.innerHeight - 100) {
        pointerDropHeld = true;
        camera.startFollowing();
        event.preventDefault();
        if (player.onGround) {
            player.dropThrough();
        }
    }

    console.log('pointerdown:', mousePosX, mousePosY);
});

window.addEventListener('pointerup', () => {
    isMouseDown = false;
    movingLeft = false;
    movingRight = false;
    pointerDropHeld = false;

    const wasPointerJumpHeld = pointerJumpHeld;
    pointerJumpHeld = false;

    if (wasPointerJumpHeld) {
        shortenJumpIfReleased();
    }
});

window.addEventListener('pointercancel', () => {
    isMouseDown = false;
    movingLeft = false;
    movingRight = false;
    pointerDropHeld = false;

    const wasPointerJumpHeld = pointerJumpHeld;
    pointerJumpHeld = false;

    if (wasPointerJumpHeld) {
        shortenJumpIfReleased();
    }
});
