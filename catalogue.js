document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("searchInput");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const videoCards = document.querySelectorAll(".video-card");
    const message = document.getElementById("message");
    const saveMessage = document.getElementById("saveMessage");
    const saveButtons = document.querySelectorAll(".save-video-btn");
    const videoSection = document.getElementById("availableVideos");
    let activeCategory = "All";

    function updateSaveButtons() {
        const savedIds = new Set(VettixSavedVideos.list().map(function (video) {
            return video.id;
        }));

        saveButtons.forEach(function (button) {
            const isSaved = savedIds.has(button.dataset.videoId);
            button.textContent = isSaved ? "Remove from My List" : "Save to My List";
            button.setAttribute("aria-pressed", String(isSaved));
        });
    }

    function updateVideos() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        videoCards.forEach(function (card) {
            const category = card.dataset.category;
            const title = card.querySelector("h4").textContent.toLowerCase();
            const matchesCategory = activeCategory === "All" || category === activeCategory;
            const matchesSearch = title.includes(searchTerm) || category.toLowerCase().includes(searchTerm);
            const isVisible = matchesCategory && matchesSearch;

            card.hidden = !isVisible;
            if (!isVisible) {
                card.querySelector("video").pause();
            }
            if (isVisible) {
                visibleCount += 1;
            }
        });

        message.textContent = visibleCount === 0
            ? "No videos found. Try another category or search."
            : "";
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeCategory = button.dataset.category;

            filterButtons.forEach(function (filterButton) {
                const isActive = filterButton === button;
                filterButton.classList.toggle("active", isActive);
                filterButton.setAttribute("aria-pressed", String(isActive));
            });

            updateVideos();
            videoSection.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    saveButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const videoId = button.dataset.videoId;
            try {
                const video = VettixSavedVideos.list().find(function (item) {
                    return item.id === videoId;
                });

                if (video) {
                    VettixSavedVideos.remove(videoId);
                    saveMessage.textContent = "Removed from My List.";
                } else {
                    VettixSavedVideos.save(videoId);
                    saveMessage.textContent = "Saved to My List.";
                }
                updateSaveButtons();
            } catch (error) {
                saveMessage.textContent = "Could not update My List. Check that browser storage is enabled.";
                console.error("Could not update saved videos.", error);
            }
        });
    });

    searchInput.addEventListener("input", updateVideos);
    window.addEventListener("storage", function (event) {
        if (event.key === VettixSavedVideos.storageKey || event.key === null) {
            try {
                updateSaveButtons();
            } catch (error) {
                saveMessage.textContent = "Could not load My List. Check that browser storage is enabled.";
                console.error("Could not load saved videos.", error);
            }
        }
    });

    updateVideos();
    try {
        updateSaveButtons();
    } catch (error) {
        saveMessage.textContent = "Could not load My List. Check that browser storage is enabled.";
        console.error("Could not load saved videos.", error);
    }
});
