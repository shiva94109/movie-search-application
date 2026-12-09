const API_KEY = "4f17c5e3";


// ===============================
// GLOBAL VARIABLES
// ===============================

let searchResults = [];

let currentPage = 1;

let currentSearch = "";

let totalResults = 0;


// ===============================
// DOM ELEMENTS
// ===============================

const message =
    document.getElementById("message");

const movieContainer =
    document.getElementById("movieContainer");

const searchButton =
    document.getElementById("searchButton");

const favoritesContainer =
    document.getElementById("favoritesContainer");
    const headerCount =
    document.getElementById("headerFavoriteCount");

// ===============================
// SEARCH MOVIES
// ===============================

async function searchMovies() {

    const movieName =
        document.getElementById("searchInput")
        .value
        .trim();


    if (movieName === "") {

        message.textContent =
            "Movie name enter karo.";

        return;
    }


    currentSearch = movieName;

    currentPage = 1;


    message.textContent =
        "Searching...";


    movieContainer.innerHTML = `
        <div class="loader"></div>
    `;


    if (searchButton) {
        searchButton.disabled = true;
    }


    const url =
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(movieName)}&page=${currentPage}`;


    try {

        const response =
            await fetch(url);


        const data =
            await response.json();


        if (data.Response === "False") {

            message.textContent =
                data.Error;

            movieContainer.innerHTML = "";

            if (searchButton) {
                searchButton.disabled = false;
            }

            document.getElementById("loadMoreBtn").style.display =
                "none";

            return;
        }


        searchResults =
            data.Search || [];


        totalResults =
            parseInt(data.totalResults) || 0;


        message.textContent =
            `${searchResults.length} movies found`;


        applyFilters();


        if (searchResults.length < totalResults) {

            document.getElementById("loadMoreBtn")
                .style.display = "block";

        } else {

            document.getElementById("loadMoreBtn")
                .style.display = "none";
        }


        if (searchButton) {
            searchButton.disabled = false;
        }

    }

    catch (error) {

        console.log("ERROR:", error);


        message.textContent =
            "API connect nahi ho pa rahi.";


        movieContainer.innerHTML = "";


        if (searchButton) {
            searchButton.disabled = false;
        }
    }
}


// ===============================
// APPLY FILTERS + SORT
// ===============================

function applyFilters() {

    const type =
        document.getElementById("typeFilter").value;


    const year =
        document.getElementById("yearFilter").value;


    const sort =
        document.getElementById("sortFilter").value;


    let filteredMovies =
        searchResults.filter(movie => {


            const typeMatch =
                type === "all" ||
                movie.Type === type;


            const yearMatch =
                year === "" ||
                movie.Year.includes(year);


            return typeMatch && yearMatch;

        });


    // SORT

    if (sort === "newest") {

        filteredMovies.sort((a, b) => {

            const yearA =
                parseInt(a.Year) || 0;

            const yearB =
                parseInt(b.Year) || 0;

            return yearB - yearA;
        });

    }


    else if (sort === "oldest") {

        filteredMovies.sort((a, b) => {

            const yearA =
                parseInt(a.Year) || 0;

            const yearB =
                parseInt(b.Year) || 0;

            return yearA - yearB;
        });

    }


    else if (sort === "az") {

        filteredMovies.sort((a, b) =>
            a.Title.localeCompare(b.Title)
        );

    }


    else if (sort === "za") {

        filteredMovies.sort((a, b) =>
            b.Title.localeCompare(a.Title)
        );

    }


    movieContainer.innerHTML = "";


    if (filteredMovies.length === 0) {

        movieContainer.innerHTML = `
            <p class="empty-favorites">
                No movies found for this filter.
            </p>
        `;

        return;
    }


    filteredMovies.forEach(movie => {

        createMovieCard(
            movie,
            movieContainer
        );

    });
}


// ===============================
// CHECK FAVORITE
// ===============================

function isFavorite(imdbID) {

    const favorites =
        JSON.parse(
            localStorage.getItem("favorites")
        ) || [];


    return favorites.includes(imdbID);
}


// ===============================
// CREATE MOVIE CARD
// ===============================

function createMovieCard(movie, container) {

    const card =
        document.createElement("div");


    card.className =
        "movie-card";


    card.dataset.imdbId =
        movie.imdbID;


    card.innerHTML = `

        <img
            src="${
                movie.Poster !== "N/A"
                ? movie.Poster
                : "https://via.placeholder.com/300x450?text=No+Poster"
            }"
            alt="${movie.Title}"
        >


        <div class="movie-info">

            <h2>
                ${movie.Title}
            </h2>

<div class="movie-meta">

    <span class="year-badge">
        📅 ${movie.Year}
    </span>

    <span class="type-badge">
        🎬 ${movie.Type}
    </span>

</div>
           

            <button
                class="details-btn"
                onclick="getMovieDetails('${movie.imdbID}')"
            >
                View Details
            </button>


            <button
                class="favorite-btn"
                onclick="toggleFavorite('${movie.imdbID}')"
            >
                ${
                    isFavorite(movie.imdbID)
                    ? "💔 Remove Favorite"
                    : "❤️ Add Favorite"
                }
            </button>

        </div>
    `;


    container.appendChild(card);
}


// ===============================
// LOAD FAVORITES
// ===============================

async function loadFavorites() {

    const favorites =
        JSON.parse(
            localStorage.getItem("favorites")
        ) || [];


    const count =
        document.getElementById("favoriteCount");


    if (count) {

        count.textContent =
            `(${favorites.length})`;
    }
    if (headerCount) {

        headerCount.textContent =
            favorites.length;
    }


    favoritesContainer.innerHTML = "";


    if (favorites.length === 0) {

        favoritesContainer.innerHTML = `
            <p class="empty-favorites">
                No favorite movies yet ❤️
            </p>
        `;

        return;
    }


    for (const imdbID of favorites) {

        try {

            const url =
                `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}`;


            const response =
                await fetch(url);


            const movie =
                await response.json();


            if (movie.Response === "True") {

                createMovieCard(
                    movie,
                    favoritesContainer
                );
            }

        }

        catch (error) {

            console.log(
                "Favorite error:",
                error
            );
        }
    }
}


// ===============================
// TOGGLE FAVORITE
// ===============================

function toggleFavorite(imdbID) {

    let favorites =
        JSON.parse(
            localStorage.getItem("favorites")
        ) || [];


    if (favorites.includes(imdbID)) {

        favorites =
            favorites.filter(
                id => id !== imdbID
            );

    }

    else {

        favorites.push(imdbID);

    }


    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );


    loadFavorites();


    // Update visible buttons
    const buttons =
        document.querySelectorAll(
            `.movie-card[data-imdb-id="${imdbID}"] .favorite-btn`
        );


    buttons.forEach(button => {

        button.textContent =
            isFavorite(imdbID)
            ? "💔 Remove Favorite"
            : "❤️ Add Favorite";

    });
}


// ===============================
// LOAD POPULAR MOVIES
// ===============================

async function loadPopularMovies() {

    const popularContainer =
        document.getElementById("popularContainer");


    if (!popularContainer) {
        return;
    }


    popularContainer.innerHTML = `
        <div class="loader"></div>
    `;


    const popularMovies = [

        "Inception",
        "Interstellar",
        "The Dark Knight",
        "Avengers Endgame",
        "3 Idiots",
        "Dangal"

    ];


    popularContainer.innerHTML = "";


    for (const title of popularMovies) {

        try {

            const url =
                `https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(title)}`;


            const response =
                await fetch(url);


            const movie =
                await response.json();


            if (movie.Response === "True") {

                createMovieCard(
                    movie,
                    popularContainer
                );

            }

        }

        catch (error) {

            console.log(
                "Popular movie error:",
                error
            );
        }
    }
}


// ===============================
// GET MOVIE DETAILS
// ===============================

async function getMovieDetails(imdbID) {

    const modal =
        document.getElementById("movieModal");


    const modalBody =
        document.getElementById("modalBody");


    modal.style.display =
        "flex";


    modalBody.innerHTML = `
        <div class="loader"></div>
    `;


    const url =
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}&plot=full`;


    try {

        const response =
            await fetch(url);


        const movie =
            await response.json();


        if (movie.Response === "False") {

            modalBody.innerHTML = `
                <p>
                    ${movie.Error}
                </p>
            `;

            return;
        }


        modalBody.innerHTML = `

            <div class="modal-movie">

                <img
                    src="${
                        movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/300x450?text=No+Poster"
                    }"
                    alt="${movie.Title}"
                >


                <div class="modal-info">

                    <h2>
                        ${movie.Title}
                    </h2>


                    <p>
                        <strong>Year:</strong>
                        ${movie.Year}
                    </p>


                    <p>
                        <strong>Genre:</strong>
                        ${movie.Genre}
                    </p>


                    <p>
                        <strong>Director:</strong>
                        ${movie.Director}
                    </p>


                    <p>
                        <strong>Actors:</strong>
                        ${movie.Actors}
                    </p>


                    <p>
                        <strong>Runtime:</strong>
                        ${movie.Runtime}
                    </p>


                    <p class="modal-rating">
                        ⭐ IMDb:
                        ${movie.imdbRating}
                    </p>


                    <p>
                        <strong>Language:</strong>
                        ${movie.Language}
                    </p>


                    <p>
                        <strong>Country:</strong>
                        ${movie.Country}
                    </p>


                    <p class="modal-plot">
                        <strong>Plot:</strong>
                        <br><br>
                        ${movie.Plot}
                    </p>

                </div>

            </div>
        `;


        message.textContent = "";

    }

    catch (error) {

        console.log(
            "Details error:",
            error
        );


        modalBody.innerHTML = `
            <p>
                Movie details load nahi ho pa rahi.
            </p>
        `;
    }
}


// ===============================
// CLOSE MODAL
// ===============================

function closeModal() {

    const modal =
        document.getElementById("movieModal");


    modal.style.display =
        "none";
}


// Close on outside click

document
    .getElementById("movieModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {

            closeModal();
        }

    });


// ===============================
// ENTER KEY SEARCH
// ===============================

document
    .getElementById("searchInput")
    .addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                searchMovies();

            }

        }
    );


// ===============================
// LOAD MORE MOVIES
// ===============================

async function loadMoreMovies() {

    const loadMoreBtn =
        document.getElementById("loadMoreBtn");


    if (
        searchResults.length >=
        totalResults
    ) {

        loadMoreBtn.style.display =
            "none";

        return;
    }


    currentPage++;


    loadMoreBtn.disabled =
        true;


    loadMoreBtn.textContent =
        "Loading...";


    const url =
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(currentSearch)}&page=${currentPage}`;


    try {

        const response =
            await fetch(url);


        const data =
            await response.json();


        if (data.Response === "False") {

            loadMoreBtn.style.display =
                "none";

            return;
        }


        data.Search.forEach(movie => {

            searchResults.push(movie);

        });


        // Reapply filters and sorting
        applyFilters();


        if (
            searchResults.length >=
            totalResults
        ) {

            loadMoreBtn.style.display =
                "none";

        }

        else {

            loadMoreBtn.style.display =
                "block";

            loadMoreBtn.disabled =
                false;

            loadMoreBtn.textContent =
                "Load More";
        }

    }

    catch (error) {

        console.log(
            "Load more error:",
            error
        );


        currentPage--;


        loadMoreBtn.disabled =
            false;


        loadMoreBtn.textContent =
            "Load More";
    }
}


// ===============================
// CLEAR ALL FAVORITES
// ===============================

function clearAllFavorites() {

    localStorage.removeItem(
        "favorites"
    );


    favoritesContainer.innerHTML = `
        <p class="empty-favorites">
            No favorite movies yet ❤️
        </p>
    `;


    const count =
        document.getElementById(
            "favoriteCount"
        );


    if (count) {

        count.textContent =
            "(0)";
    }


    // Update visible buttons

    document
        .querySelectorAll(".favorite-btn")
        .forEach(button => {

            const card =
                button.closest(".movie-card");


            if (card) {

                const imdbID =
                    card.dataset.imdbId;


                button.textContent =
                    "❤️ Add Favorite";
            }

        });
}


// ===============================
// INITIAL LOAD
// ===============================

loadPopularMovies();

loadFavorites();