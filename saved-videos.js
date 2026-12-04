(function () {
    const storageKey = "vettixSavedVideoIds";
    const videos = [
        { id: "the-crown-featurette", title: "The Crown Featurette", category: "TV Shows", src: "mp4/mp4-1.mp4" },
        { id: "cybersecurity-lesson", title: "Cybersecurity Lesson", category: "Education", src: "mp4/mp4-2.mp4" },
        { id: "mutiny-clip-1", title: "Mutiny Clip 1", category: "Action Movies", src: "mp4/mp4-3.mp4" },
        { id: "mutiny-clip-2", title: "Mutiny Clip 2", category: "Action Movies", src: "mp4/mp4-4.mp4" },
        { id: "feature-video", title: "Feature Video", category: "Entertainment", src: "mp4/mp4-5.mp4" },
        { id: "breadboard-led-project", title: "Breadboard LED Project", category: "Education", src: "mp4/mp4-6.mp4" },
        { id: "aerial-architecture", title: "Aerial Architecture", category: "Entertainment", src: "mp4/mp4-7.mp4" },
        { id: "applied-management-interview", title: "Applied Management Interview", category: "Education", src: "mp4/mp4-8.mp4" },
        { id: "electronics-kit-project", title: "Electronics Kit Project", category: "Education", src: "mp4/mp4-9.mp4" }
    ];

    function readSavedIds() {
        const storedIds = localStorage.getItem(storageKey);
        if (storedIds === null) {
            return [];
        }

        const ids = JSON.parse(storedIds);
        const knownIds = new Set(videos.map(function (video) {
            return video.id;
        }));

        if (!Array.isArray(ids) || ids.some(function (id) {
            return typeof id !== "string" || !knownIds.has(id);
        })) {
            throw new Error("The saved video list contains invalid data.");
        }

        if (new Set(ids).size !== ids.length) {
            throw new Error("The saved video list contains duplicate entries.");
        }

        return ids;
    }

    function writeSavedIds(ids) {
        localStorage.setItem(storageKey, JSON.stringify(ids));
    }

    window.VettixSavedVideos = Object.freeze({
        storageKey: storageKey,
        list: function () {
            const ids = readSavedIds();
            return ids.map(function (id) {
                return videos.find(function (video) {
                    return video.id === id;
                });
            });
        },
        isSaved: function (id) {
            return readSavedIds().includes(id);
        },
        save: function (id) {
            const video = videos.find(function (item) {
                return item.id === id;
            });
            if (!video) {
                throw new Error("That video is not in the catalogue.");
            }

            const ids = readSavedIds();
            if (!ids.includes(id)) {
                ids.push(id);
                writeSavedIds(ids);
            }
        },
        remove: function (id) {
            const ids = readSavedIds();
            writeSavedIds(ids.filter(function (savedId) {
                return savedId !== id;
            }));
        }
    });
})();
