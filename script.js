document.addEventListener("DOMContentLoaded", async () => {

    // ==================================
    // COPYRIGHT YEAR
    // ==================================

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // ==================================
    // GAME FILTERS
    // ==================================

    const filterButtons = document.querySelectorAll(".filter");
    const gameCards = document.querySelectorAll(".game-card");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            gameCards.forEach(card => {
                const platforms = (card.dataset.platform || "")
                    .toLowerCase()
                    .split(/\s+/)
                    .filter(Boolean);

                const visible =
                    filter === "all" || platforms.includes(filter);

                card.classList.toggle("hidden", !visible);
            });
        });
    });


    // ==================================
    // LOAD GAME DATA FROM JSON
    // ==================================

    let gameRankings = {};

    try {
        const response = await fetch("./games.json");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        gameRankings = await response.json();
        console.log("Game data loaded:", gameRankings);

    } catch (error) {
        console.error("Could not load games.json:", error);
        gameRankings = {};
    }


    // ==================================
    // MODAL ELEMENTS
    // ==================================

    const gameModal = document.getElementById("game-modal");
    const modalClose = document.getElementById("modal-close");

    const modalImage = document.getElementById("modal-image");
    const modalTitle = document.getElementById("modal-title");
    const modalPlatform = document.getElementById("modal-platform");
    const modalTier = document.getElementById("modal-tier");
    const modalReview = document.getElementById("modal-review");

    const radarChart = document.getElementById("radar-chart");
    const ratingList = document.getElementById("rating-list");


    // ==================================
    // DEFAULT RANKING
    // ==================================

    const defaultRanking = {
        tier: "Unranked",
        ratings: {
            Gameplay: 0,
            Story: 0,
            Graphics: 0,
            Soundtrack: 0,
            Replayability: 0
        },
        review: "I haven't written a review for this game yet."
    };


    // ==================================
    // CREATE RADAR CHART
    // ==================================

    function createRadarChart(ratings) {
        if (!radarChart) return;

        const categories = Object.keys(ratings);

        if (categories.length === 0) {
            radarChart.innerHTML = "";
            return;
        }

        const values = Object.values(ratings).map(value => {
            const number = Number(value);

            return Number.isFinite(number)
                ? Math.max(0, Math.min(10, number))
                : 0;
        });

        const centerX = 150;
        const centerY = 130;
        const radius = 82;
        const angleStep = (Math.PI * 2) / categories.length;
        const svgNamespace = "http://www.w3.org/2000/svg";

        radarChart.innerHTML = "";

        // Create chart grid
        for (let level = 2; level <= 10; level += 2) {
            const points = categories.map((category, index) => {
                const angle = angleStep * index - Math.PI / 2;
                const distance = (radius * level) / 10;
                const x = centerX + Math.cos(angle) * distance;
                const y = centerY + Math.sin(angle) * distance;

                return `${x},${y}`;
            }).join(" ");

            const grid = document.createElementNS(svgNamespace, "polygon");
            grid.setAttribute("points", points);
            grid.setAttribute("class", "radar-grid");
            radarChart.appendChild(grid);
        }

        // Create chart axes and category labels
        categories.forEach((category, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;

            const axis = document.createElementNS(svgNamespace, "line");
            axis.setAttribute("x1", centerX);
            axis.setAttribute("y1", centerY);
            axis.setAttribute("x2", x);
            axis.setAttribute("y2", y);
            axis.setAttribute("class", "radar-axis");
            radarChart.appendChild(axis);

            const labelRadius = radius + 25;
            const label = document.createElementNS(svgNamespace, "text");
            label.setAttribute("x", centerX + Math.cos(angle) * labelRadius);
            label.setAttribute("y", centerY + Math.sin(angle) * labelRadius);
            label.setAttribute("class", "radar-label");
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("dominant-baseline", "middle");
            label.textContent = category;
            radarChart.appendChild(label);
        });

        // Create rating polygon
        const points = values.map((value, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const distance = (radius * value) / 10;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance;

            return `${x},${y}`;
        }).join(" ");

        const area = document.createElementNS(svgNamespace, "polygon");
        area.setAttribute("points", points);
        area.setAttribute("class", "radar-area");
        radarChart.appendChild(area);

        // Create rating points
        values.forEach((value, index) => {
            const angle = angleStep * index - Math.PI / 2;
            const distance = (radius * value) / 10;
            const point = document.createElementNS(svgNamespace, "circle");

            point.setAttribute("cx", centerX + Math.cos(angle) * distance);
            point.setAttribute("cy", centerY + Math.sin(angle) * distance);
            point.setAttribute("r", "4");
            point.setAttribute("class", "radar-point");
            radarChart.appendChild(point);
        });
    }


    // ==================================
    // CREATE RATING BARS
    // ==================================

    function createRatingList(ratings) {
        if (!ratingList) return;

        ratingList.innerHTML = "";

        Object.entries(ratings).forEach(([category, value]) => {
            const number = Number(value);
            const score = Number.isFinite(number)
                ? Math.max(0, Math.min(10, number))
                : 0;

            const item = document.createElement("div");
            item.className = "rating-item";

            const header = document.createElement("div");
            header.className = "rating-item-header";

            const categoryName = document.createElement("span");
            categoryName.textContent = category;

            const ratingValue = document.createElement("span");
            ratingValue.className = "rating-value";
            ratingValue.textContent = `${score}/10`;

            header.append(categoryName, ratingValue);

            const track = document.createElement("div");
            track.className = "rating-track";

            const fill = document.createElement("div");
            fill.className = "rating-fill";
            fill.style.width = `${score * 10}%`;

            track.appendChild(fill);
            item.append(header, track);
            ratingList.appendChild(item);
        });
    }


    // ==================================
    // OPEN GAME MODAL
    // ==================================

    function openGameModal(card) {
        const titleElement = card.querySelector(".game-details h3");
        const imageElement = card.querySelector(".cover img");
        const platformElement = card.querySelector(".game-details p");

        if (!titleElement || !gameModal) {
            return;
        }

        const title = titleElement.textContent.trim();
        const gameData = gameRankings[title] || {};
        const ranking = {
            ...defaultRanking,
            ...gameData,
            ratings: gameData.ratings || defaultRanking.ratings
        };

        // Prefer the editor's JSON values, then fall back to the game card.
        const imagePath = gameData.image || (imageElement ? imageElement.src : "");
        const platform = gameData.platform || (
            platformElement
                ? platformElement.textContent.trim()
                : "Platform not specified"
        );

        // Game information
        if (modalImage) {
            if (imagePath) {
                modalImage.src = imagePath;
            }
            modalImage.alt = title;
        }

        if (modalTitle) {
            modalTitle.textContent = title;
        }

        if (modalPlatform) {
            modalPlatform.textContent = platform;
        }

        // Tier
        if (modalTier) {
            const tier = ranking.tier || "Unranked";
            const normalizedTier = String(tier).toUpperCase();

            modalTier.textContent = tier;
            modalTier.className = "tier-badge";

            const tierClass = {
                S: "tier-s",
                A: "tier-a",
                B: "tier-b",
                C: "tier-c",
                D: "tier-d"
            };

            modalTier.classList.add(
                tierClass[normalizedTier] || "tier-unranked"
            );
        }

        // Review
        if (modalReview) {
            modalReview.textContent =
                ranking.review || "No review has been written yet.";
        }

        // Ratings
        createRadarChart(ranking.ratings);
        createRatingList(ranking.ratings);

        // Show modal
        if (!gameModal.open) {
            gameModal.showModal();
        }
    }


    // ==================================
    // GAME CARD CLICK EVENTS
    // ==================================

    gameCards.forEach(card => {
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");

        card.addEventListener("click", () => {
            openGameModal(card);
        });

        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openGameModal(card);
            }
        });
    });


    // ==================================
    // CLOSE MODAL
    // ==================================

    if (gameModal && modalClose) {
        modalClose.addEventListener("click", () => {
            gameModal.close();
        });

        gameModal.addEventListener("click", event => {
            if (event.target === gameModal) {
                gameModal.close();
            }
        });
    }

});