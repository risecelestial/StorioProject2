
const usersKey = "storioUsers";
const currentUserKey = "storioCurrentUser";

const form = document.getElementById("account-form");
const title = document.getElementById("title");
const username = document.getElementById("username");
const password = document.getElementById("password");
const message = document.getElementById("message");

const menu = document.getElementById("menu");

let mode = "";

function getUsers() {
    return JSON.parse(localStorage.getItem(usersKey) || "[]");
}

// Show Login or Sign Up form
function showForm(selectedMode) {

    mode = selectedMode;

    form.hidden = false;
    menu.hidden = true;

    title.textContent =
        mode === "signup" ? "Create Account" : "Login";

    document.getElementById("submit").textContent =
        mode === "signup" ? "Sign Up" : "Login";

    document.getElementById("switch-area").hidden = false;

    document.getElementById("switch-mode").textContent =
        mode === "signup" ? "Login" : "Sign Up";

    password.value = "";
    username.value = "";
    message.textContent = "";
}

// Hash passwords securely
async function hashPassword(password, salt) {

    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const result = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: encoder.encode(salt),
            iterations: 100000,
            hash: "SHA-256"
        },
        key,
        256
    );

    return Array.from(new Uint8Array(result))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Login button
document.getElementById("login-choice").onclick = () => {
    showForm("login");
};

// Sign Up button
document.getElementById("signup-choice").onclick = () => {
    showForm("signup");
};

// Switch between Login and Sign Up
document.getElementById("switch-mode").onclick = () => {

    showForm(mode === "signup" ? "login" : "signup");

};

// Submit Login or Sign Up
document.getElementById("submit").onclick = async () => {

    const users = getUsers();

    const cleanUsername = username.value.trim();
    const enteredPassword = password.value;

    if (!cleanUsername || !enteredPassword) {

        message.textContent =
            "Please enter your username and password.";

        return;
    }

    if (mode === "signup") {

        if (enteredPassword.length < 8) {

            message.textContent =
                "Password must be at least 8 characters.";

            return;
        }

        const usernameExists = users.some(
            user =>
                user.username.toLowerCase() ===
                cleanUsername.toLowerCase()
        );

        if (usernameExists) {

            message.textContent =
                "That username is already taken.";

            return;
        }

        const salt = crypto.randomUUID();

        const passwordHash = await hashPassword(
            enteredPassword,
            salt
        );

        users.push({
            username: cleanUsername,
            salt,
            passwordHash
        });

        localStorage.setItem(
            usersKey,
            JSON.stringify(users)
        );

        localStorage.setItem(
            currentUserKey,
            cleanUsername
        );

        window.location.href = "Home.html";

    } else {

        const user = users.find(
            user =>
                user.username.toLowerCase() ===
                cleanUsername.toLowerCase()
        );

        if (!user) {

            message.textContent = "Account not found.";

            return;
        }

        const enteredHash = await hashPassword(
            enteredPassword,
            user.salt
        );

        if (enteredHash !== user.passwordHash) {

            message.textContent = "Incorrect password.";

            return;
        }

        localStorage.setItem(
            currentUserKey,
            user.username
        );

        window.location.href = "Home.html";
    }
};

// Play as Guest
document.getElementById("guest-choice").onclick = () => {

    localStorage.setItem(currentUserKey, "Guest");

    window.location.href = "Home.html";
};

// Return to Welcome menu
document.getElementById("back-to-menu").onclick = () => {

    form.hidden = true;
    menu.hidden = false;

    password.value = "";
    username.value = "";
    message.textContent = "";

    mode = "";
};
