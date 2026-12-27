
document.addEventListener("DOMContentLoaded", async () => {
    const gameList = document.getElementById("game-list");
    const form = document.getElementById("game-form");

    let games = {};

    // Load the existing game library
    try {
        const response = await fetch("./games.json");

        if (!response.ok) {
            throw new Error("Could not load games.json");
        }

        games = await response.json();
    } catch (error) {
        console.error(error);
        alert("Could not load games.json. Make sure the file exists and the page is hosted or served locally.");
    }

    const fields = {
        title: document.getElementById("title"),
        platform: document.getElementById("platform"),
        tier: document.getElementById("tier"),
        image: document.getElementById("image"),
        gameplay: document.getElementById("gameplay"),
        plot: document.getElementById("plot"),
        graphics: document.getElementById("graphics"),
        soundtrack: document.getElementById("soundtrack"),
        replayability: document.getElementById("replayability"),
        review: document.getElementById("review")
    };

    function renderGames() {
        gameList.replaceChildren();

        const titles = Object.keys(games);

        if (titles.length === 0) {
            gameList.textContent = "No games added yet.";
            return;
        }

        titles.forEach(title => {
            const game = games[title];

            const item = document.createElement("div");
            item.className = "editor-game";

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = title;

            const info = document.createElement("small");
            info.textContent = `${game.platform || "Platform not set"} · Tier ${game.tier || "Unranked"}`;

            details.append(name, info);

            const actions = document.createElement("div");
            actions.className = "editor-game-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editGame(title));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteGame(title));

            actions.append(editButton, deleteButton);
            item.append(details, actions);
            gameList.appendChild(item);
        });
    }

    function resetForm() {
        form.reset();
        document.getElementById("original-title").value = "";
        document.getElementById("form-heading").textContent = "Add a game";
        document.getElementById("save-game").textContent = "Save Game";
        fields.tier.value = "Unranked";
        fields.gameplay.value = 0;
        fields.plot.value = 0;
        fields.graphics.value = 0;
        fields.soundtrack.value = 0;
        fields.replayability.value = 0;
    }

    function editGame(title) {
        const game = games[title];

        document.getElementById("original-title").value = title;
        document.getElementById("form-heading").textContent = "Edit game";
        document.getElementById("save-game").textContent = "Update Game";

        fields.title.value = title;
        fields.platform.value = game.platform || "";
        fields.tier.value = game.tier || "Unranked";
        fields.image.value = game.image || "";

        fields.gameplay.value = game.ratings?.Gameplay ?? 0;
        fields.plot.value = game.ratings?.Plot ?? 0;
        fields.graphics.value = game.ratings?.Graphics ?? 0;
        fields.soundtrack.value = game.ratings?.Soundtrack ?? 0;
        fields.replayability.value = game.ratings?.Replayability ?? 0;

        fields.review.value = game.review || "";

        document.getElementById("game-form-panel").scrollIntoView({
            behavior: "smooth"
        });
    }

    function deleteGame(title) {
        if (!confirm(`Are you sure you want to delete ${title}?`)) {
            return;
        }

        delete games[title];
        renderGames();
        resetForm();
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const title = fields.title.value.trim();
        const originalTitle = document.getElementById("original-title").value;

        if (!title) return;

        const ratings = {
            Gameplay: Number(fields.gameplay.value),
            Plot: Number(fields.plot.value),
            Graphics: Number(fields.graphics.value),
            Soundtrack: Number(fields.soundtrack.value),
            Replayability: Number(fields.replayability.value)
        };

        for (const [category, value] of Object.entries(ratings)) {
            if (!Number.isFinite(value) || value < 0 || value > 10) {
                alert(`${category} must be between 0 and 10.`);
                return;
            }
        }

        if (title !== originalTitle && games[title]) {
            alert("A game with that title already exists.");
            return;
        }

        if (originalTitle && originalTitle !== title) {
            delete games[originalTitle];
        }

        games[title] = {
            tier: fields.tier.value,
            platform: fields.platform.value.trim(),
            image: fields.image.value.trim(),
            ratings,
            review: fields.review.value.trim()
        };

        renderGames();
        resetForm();
    });

    document.getElementById("new-game").addEventListener("click", () => {
        resetForm();
        document.getElementById("game-form-panel").scrollIntoView({
            behavior: "smooth"
        });
        fields.title.focus();
    });

    document.getElementById("cancel-edit").addEventListener("click", resetForm);

    document.getElementById("export-json").addEventListener("click", () => {
        const json = JSON.stringify(games, null, 4);
        const blob = new Blob([json], {
            type: "application/json"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "games.json";
        link.click();

        URL.revokeObjectURL(url);
    });

    renderGames();
    resetForm();
});
