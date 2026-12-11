var searchForm = document.getElementById("searchForm");
var searchBox = document.getElementById("searchBox");
var resultLimit = document.getElementById("resultLimit");
var oldContent = document.getElementById("displayArea");
var statusMessage = document.getElementById("statusMessage");
var showAllButton = document.getElementById("showAllButton");

var meals = [];
var shown = 0;
var searchNumber = 0;

searchForm.addEventListener("submit", connect);

showAllButton.addEventListener("click", function () {
    display({ meals: meals }, meals.length);
});

function connect(event) {
    event.preventDefault();

    var searchTerm = searchBox.value.trim();
    var limit = Number(resultLimit.value);

    if (searchTerm === "") {
        statusMessage.textContent = "Please enter a meal name.";
        searchBox.focus();
        return;
    }

    if (!Number.isInteger(limit) || limit < 1) {
        statusMessage.textContent = "Please enter a positive whole number.";
        resultLimit.focus();
        return;
    }

    var currentSearch = ++searchNumber;

    oldContent.textContent = "";
    showAllButton.hidden = true;
    statusMessage.textContent = "Searching for meals...";
    meals = [];
    shown = 0;

    var url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`;

    fetch(url)
        .then(function (res) {
            if (!res.ok) {
                throw new Error("Meal request failed.");
            }

            return res.json();
        })
        .then(function (data) {
            if (currentSearch !== searchNumber) {
                return;
            }

            meals = data.meals || [];

            if (meals.length === 0) {
                statusMessage.textContent = `No meals found for "${searchTerm}".`;
                return;
            }

            display(data, limit);
        })
        .catch(function () {
            if (currentSearch === searchNumber) {
                statusMessage.textContent =
                    "Could not load meals. Please try again.";
            }
        });
}

function display(data, limit) {
    var end = Math.min(limit, data.meals.length);

    for (var i = shown; i < end; i++) {
        var meal = data.meals[i];
        var newDiv = document.createElement("div");
        newDiv.classList.add("innerStyle");

        var title = document.createElement("h3");
        title.textContent = meal.strMeal;

        var image = document.createElement("img");
        image.src = meal.strMealThumb;
        image.alt = meal.strMeal;

        var mealId = document.createElement("p");
        mealId.textContent = "Meal ID: " + meal.idMeal;

        var mealName = document.createElement("p");
        mealName.textContent = "Meal name: " + meal.strMeal;

        var instructionsHeading = document.createElement("h4");
        instructionsHeading.textContent = "Cooking Instructions";

        var instructions = document.createElement("p");
        instructions.classList.add("instructions");
        instructions.textContent = meal.strInstructions;

        newDiv.appendChild(title);
        newDiv.appendChild(image);
        newDiv.appendChild(mealId);
        newDiv.appendChild(mealName);
        newDiv.appendChild(instructionsHeading);
        newDiv.appendChild(instructions);
        oldContent.appendChild(newDiv);
    }

    shown = end;
    showAllButton.hidden = shown >= data.meals.length;
    statusMessage.textContent = `Showing ${shown} of ${data.meals.length} meals.`;
}