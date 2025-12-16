// ✅ PUT YOUR API KEY HERE
const apiKey = "8c23795f0ede2e026a4305d388d87847";

// ✅ Get elements from HTML
const input = document.querySelector(".input");
const button = document.querySelector(".searchpart button");

const welcomeBox = document.querySelector(".welcome");

const locationPart = document.querySelector(".locationpart");
const weatherPath = document.querySelector(".weatherpath");
const detailsPart = document.querySelector(".detailspart");
const forecastPart = document.querySelector(".newtemperaturepart");

const cityName = document.querySelector(".locationsearch h3");
const dateText = document.querySelector(".datepart p");
const tempText = document.querySelector(".temperaturepart h1");
const conditionText = document.querySelector(".temperaturepart h2");
const humidityText = document.querySelector(".subhumiditypart h4");
const windText = document.querySelector(".subwindpart h4");
const weatherIcon = document.querySelector(".weatherpath img");

// --- INITIAL SETUP ---
// ✅ Hide weather UI on load
locationPart.style.display = "none";
weatherPath.style.display = "none";
detailsPart.style.display = "none";
forecastPart.style.display = "none";

// --- EVENT LISTENERS ---
// ✅ Button click
button.addEventListener("click", () => {
    const city = input.value.trim();
    if (city !== "") {
        getWeather(city);
    }
});

// ✅ Enter key support
input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        getWeather(input.value.trim());
    }
});

// --- HELPER FUNCTION: Get Local Icon Path ---
/**
 * Maps the OpenWeatherMap condition to your local assets.
 * @param {string} condition - The weather condition string (e.g., 'Clouds', 'Rain').
 * @returns {string} The path to your local weather icon asset.
 */
// --- HELPER FUNCTION: Get Local Icon Path ---
function getLocalIconPath(condition) {
    let iconPath = "assets/weather/clear.svg";
    const lowerCondition = condition.toLowerCase();

    // Check for major condition groups first
    if (lowerCondition.includes("cloud")) iconPath = "assets/weather/clouds.svg";
    else if (lowerCondition.includes("rain")) iconPath = "assets/weather/rain.svg";
    else if (lowerCondition.includes("drizzle")) iconPath = "assets/weather/drizzle.svg";
    else if (lowerCondition.includes("snow")) iconPath = "assets/weather/snow.svg";
    else if (lowerCondition.includes("thunder")) iconPath = "assets/weather/thunderstorm.svg";
    
    // ✅ CORRECTION HERE: Handle all atmospheric conditions (Mist, Fog, Haze, Smoke, etc.)
    else if (lowerCondition.includes("mist") || 
             lowerCondition.includes("fog") || 
             lowerCondition.includes("haze") ||
             lowerCondition.includes("smoke") ||
             lowerCondition.includes("dust") ||
             lowerCondition.includes("sand")) {
        iconPath = "assets/weather/atmosphere.svg"; 
    }
    
    // Default: Clear (If none of the above are true)
    else if (lowerCondition.includes("clear")) {
        iconPath = "assets/weather/clear.svg";
    }

    return iconPath;
}

// --- MAIN FUNCTIONS ---

// ✅ Get Current Weather (Updated for better date handling)
function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(res => res.json())
        .then(data => {

            if (data.cod !== 200) {
                alert("City not found! Please try a different city name.");
                return;
            }

            // ✅ Hide welcome, show weather
            welcomeBox.style.display = "none";
            locationPart.style.display = "flex";
            weatherPath.style.display = "flex";
            detailsPart.style.display = "flex";
            forecastPart.style.display = "flex";

            // ✅ Update text
            cityName.innerText = data.name;
            // Use innerHTML for the degree symbol
            tempText.innerHTML = `${Math.round(data.main.temp)} &deg;C`;
            
            // Capitalize the first letter for a cleaner display
            const conditionDesc = data.weather[0].description;
            conditionText.innerText = conditionDesc.charAt(0).toUpperCase() + conditionDesc.slice(1);
            
            humidityText.innerText = `${data.main.humidity}%`;
            windText.innerText = `${data.wind.speed.toFixed(2)} m/s`; // Use toFixed for cleaner number

            // Update date (using API's timestamp for correct city time)
            const localTimestamp = data.dt * 1000 + data.timezone * 1000;
            const date = new Date(data.dt * 1000);

            const dateOptions = { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric'
            };

            dateText.innerText = date.toLocaleDateString('en-US', dateOptions);


            // ✅ Change icon from YOUR local folder
            weatherIcon.src = getLocalIconPath(data.weather[0].main);

            // ✅ Load forecast
            getForecast(city);
        })
}

// ✅ 5-Day Forecast (Corrected for icon path and cleaner loop)
function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            // Clear previous forecast
            forecastPart.innerHTML = "";
            
            // Filter to get roughly one entry per day (using the 12:00:00 timestamp)
            const dailyForecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));
            const maxDays = 5; // Displaying 4 days as per your HTML structure

            for (let i = 1; i < maxDays && i < dailyForecasts.length; i++) {
                const day = dailyForecasts[i];
                const date = new Date(day.dt * 1000); // Use the list item's timestamp

                // Format: Dec 8 (matching your image style)
                const dayName = date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric"
                });

                const temp = Math.round(day.main.temp);
                const condition = day.weather[0].main;

                // Use the same local icon logic for consistency in forecast icons
                const iconPath = getLocalIconPath(condition);

                // Use insertAdjacentHTML for slightly better performance than repeated innerHTML +=
                forecastPart.insertAdjacentHTML('beforeend', `
                    <div class="new">
                        <p>${dayName}</p>
                        <img src="${iconPath}" alt="${condition}">
                        <h4>${temp} &deg;C</h4>
                    </div>
                `);
            }
        });
}