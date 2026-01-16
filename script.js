const API_KEY = "23a0f053"; // Fixed typo: API_kEY → API_KEY

const input = document.getElementById("movie");
const button = document.getElementById("fetchBtn");
const poster = document.getElementById("poster");
const info = document.getElementById("info");
const errorEl = document.getElementById("error"); // Renamed to errorEl for clarity

// Show error message
const showError = (message) => {
    errorEl.textContent = message; // Fixed: textcontent → textContent (capital C)
    errorEl.style.display = message ? "block" : "none";
};

// Clean UI before new search
const cleanUI = () => {
    showError(""); // This will hide the error
    poster.style.display = "none";
    info.innerHTML = "";
};

// Fetch movie function
async function fetchMovie() {
    cleanUI();

    const name = input.value.trim(); // Fixed: was 'movie.value' — should be 'input.value'
    if (!name) {
        showError('Please enter a movie name');
        return;
    }

    // ❌ WRONG: You used IMDb ID (tt3896198) + encoded movie name as apikey!
    // ✅ CORRECT: Use 't=' for title, and only one 'apikey'
   const url = `https://www.omdbapi.com/?t=${encodeURIComponent(name)}&apikey=${API_KEY}`;

    try {
        // Remove invalid fetch option: {coach:"no-store"} → probably meant {cache: "no-store"}
        const response = await fetch(url, { cache: "no-store" });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json(); // No need to parse twice — .json() already parses!

        if (data.Response === "False") {
            throw new Error(data.Error || "Movie not found");
        }

        // OMDb returns keys in PascalCase: Title, Year, Poster, etc.
        if (data.Poster && data.Poster !== "N/A") {
            poster.src = data.Poster;
            poster.alt = data.Title;
            poster.style.display = "block";
        } else {
            poster.style.display = "none";
        }

        info.innerHTML = `
        <h2>${data.Title} (${data.Year})</h2>
        <p><strong>Genre:</strong> ${data.Genre || 'N/A'}</p>
        <p><strong>Director:</strong> ${data.Director || 'N/A'}</p>
        <p><strong>Actors:</strong> ${data.Actors || 'N/A'}</p>
        <p><strong>Plot:</strong> ${data.Plot || 'No plot available.'}</p>
        <p><strong>IMDb Rating:</strong> ${data.imdbRating ? `${data.imdbRating}/10` : 'N/A'}</p>
    `;
     info.classList.add('show');
    } catch (err) {
        showError(err.message || "Something went wrong");
        console.error(err);
    }
}

// Event listeners
button.addEventListener("click", fetchMovie);

// Fix event listener: you had syntax errors
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        fetchMovie();
    }
});