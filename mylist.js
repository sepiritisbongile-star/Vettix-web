document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("listSearch");
    const listGrid = document.getElementById("myListGrid");
    const message = document.getElementById("myListMessage");

    function renderSavedVideos() {
        let videos;
        try {
            videos = VettixSavedVideos.list();
        } catch (error) {
            listGrid.replaceChildren();
            message.textContent = "Could not load My List. Check that browser storage is enabled.";
            console.error("Could not load saved videos.", error);
            return;
        }

        listGrid.replaceChildren();
        const searchTerm = searchInput.value.trim().toLowerCase();
        const matchingVideos = videos.filter(function (video) {
            return video.title.toLowerCase().includes(searchTerm)
                || video.category.toLowerCase().includes(searchTerm);
        });

        matchingVideos.forEach(function (video) {
            const card = document.createElement("article");
            card.className = "video-card";

            const player = document.createElement("video");
            player.controls = true;
            player.preload = "metadata";
            player.playsInline = true;
            player.setAttribute("aria-label", video.title);
            player.src = video.src;

            const title = document.createElement("h4");
            title.textContent = video.title;

            const category = document.createElement("p");
            category.textContent = video.category;

            const actions = document.createElement("div");
            actions.className = "movie-buttons";

            const removeButton = document.createElement("button");
            removeButton.className = "remove-saved-video";
            removeButton.type = "button";
            removeButton.dataset.videoId = video.id;
            removeButton.textContent = "Remove from My List";
            removeButton.setAttribute("aria-label", "Remove " + video.title + " from My List");

            actions.appendChild(removeButton);
            card.append(player, title, category, actions);
            listGrid.appendChild(card);
        });

        if (videos.length === 0) {
            message.textContent = "You have no saved videos yet. Browse the Catalogue and choose Save to My List.";
        } else if (matchingVideos.length === 0) {
            message.textContent = "No saved videos match your search.";
        } else {
            message.textContent = "";
        }
    }

    listGrid.addEventListener("click", function (event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest(".remove-saved-video");
        if (!button) {
            return;
        }

        try {
            VettixSavedVideos.remove(button.dataset.videoId);
            renderSavedVideos();
        } catch (error) {
            message.textContent = "Could not update My List. Check that browser storage is enabled.";
            console.error("Could not remove saved video.", error);
        }
    });

    searchInput.addEventListener("input", renderSavedVideos);
    window.addEventListener("storage", function (event) {
        if (event.key === VettixSavedVideos.storageKey || event.key === null) {
            renderSavedVideos();
        }
    });

    renderSavedVideos();
});
