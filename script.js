/* ==========================================
   1. CONSTANTS AND GLOBAL VARIABLES
========================================== */

const RATE_PER_UNIT = 7;
const DEFAULT_MONTHLY_LIMIT = 300;

const USERS_KEY = "electroTrackUsers";
const SESSION_KEY = "electroTrackSession";
const READINGS_KEY = "electroTrackReadings";
const LIMIT_KEY = "electroTrackLimit";
const DARK_KEY = "electroTrackDarkMode";

let currentUser = null;
let readings = [];
let monthlyLimit = DEFAULT_MONTHLY_LIMIT;
let consumptionChart = null;


/* ==========================================
   2. DOM ELEMENT REFERENCES
========================================== */

const loginPage = document.getElementById("loginPage");
const signupPage = document.getElementById("signupPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const confirmPassword = document.getElementById("confirmPassword");

const loginMessage = document.getElementById("loginMessage");
const signupMessage = document.getElementById("signupMessage");

const showSignupButton = document.getElementById("showSignup");
const showLoginButton = document.getElementById("showLogin");
const logoutButton = document.getElementById("logoutButton");


/* ==========================================
   3. LOCAL STORAGE HELPERS
========================================== */

function getUsers() {

    return JSON.parse(
        localStorage.getItem(USERS_KEY) || "[]"
    );

}


function saveUsers(users) {

    localStorage.setItem(
        USERS_KEY,
        JSON.stringify(users)
    );

}


function getSession() {

    return JSON.parse(
        localStorage.getItem(SESSION_KEY) || "null"
    );

}


function saveSession(user) {

    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(user)
    );

}


/* ==========================================
   4. AUTHENTICATION MESSAGE
========================================== */

function showAuthMessage(element, message, type) {

    element.textContent = message;

    element.className = "auth-message " + type;

}


function clearAuthMessages() {

    loginMessage.textContent = "";
    signupMessage.textContent = "";

    loginMessage.className = "auth-message";
    signupMessage.className = "auth-message";

}


/* ==========================================
   5. SHOW LOGIN / SIGNUP PAGES
========================================== */

function showLoginPage() {

    loginPage.classList.remove("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.add("hidden");

    clearAuthMessages();

}


function showSignupPage() {

    signupPage.classList.remove("hidden");
    loginPage.classList.add("hidden");
    dashboardPage.classList.add("hidden");

    clearAuthMessages();

}


function showDashboardPage() {

    dashboardPage.classList.remove("hidden");
    loginPage.classList.add("hidden");
    signupPage.classList.add("hidden");

}


/* ==========================================
   6. SWITCH BETWEEN LOGIN AND SIGNUP
========================================== */

showSignupButton.addEventListener("click", function() {

    showSignupPage();

});


showLoginButton.addEventListener("click", function() {

    showLoginPage();

});


/* ==========================================
   7. PASSWORD SHOW / HIDE
========================================== */

document.querySelectorAll(".password-toggle").forEach(function(button) {

    button.addEventListener("click", function() {

        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);

        if (input.type === "password") {

            input.type = "text";
            button.textContent = "Hide";

        } else {

            input.type = "password";
            button.textContent = "Show";

        }

    });

});


/* ==========================================
   8. SIGNUP
========================================== */

signupForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = signupName.value.trim();
    const email = signupEmail.value.trim().toLowerCase();
    const password = signupPassword.value;
    const confirm = confirmPassword.value;

    if (name.length < 2) {

        showAuthMessage(
            signupMessage,
            "Please enter a valid name.",
            "error"
        );

        return;

    }


    if (password.length < 6) {

        showAuthMessage(
            signupMessage,
            "Password must contain at least 6 characters.",
            "error"
        );

        return;

    }


    if (password !== confirm) {

        showAuthMessage(
            signupMessage,
            "Passwords do not match.",
            "error"
        );

        return;

    }


    const users = getUsers();


    const existingUser = users.find(function(user) {

        return user.email === email;

    });


    if (existingUser) {

        showAuthMessage(
            signupMessage,
            "This email is already registered.",
            "error"
        );

        return;

    }


    const newUser = {

        id: Date.now().toString(),

        name: name,

        email: email,

        password: password

    };


    users.push(newUser);

    saveUsers(users);


    showAuthMessage(
        signupMessage,
        "Account created successfully! Please login.",
        "success"
    );


    signupForm.reset();


    setTimeout(function() {

        showLoginPage();

        loginEmail.value = email;

    }, 1000);

});


/* ==========================================
   9. LOGIN
========================================== */

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = loginEmail.value.trim().toLowerCase();
    const password = loginPassword.value;


    const users = getUsers();


    const user = users.find(function(item) {

        return item.email === email &&
               item.password === password;

    });


    if (!user) {

        showAuthMessage(
            loginMessage,
            "Invalid email or password.",
            "error"
        );

        return;

    }


    currentUser = {

        id: user.id,
        name: user.name,
        email: user.email

    };


    saveSession(currentUser);


    loginForm.reset();


    initializeUserDashboard();

});


/* ==========================================
   10. LOGOUT
========================================== */

logoutButton.addEventListener("click", function() {

    localStorage.removeItem(SESSION_KEY);

    currentUser = null;

    readings = [];

    monthlyLimit = DEFAULT_MONTHLY_LIMIT;

    if (consumptionChart) {

        consumptionChart.destroy();

        consumptionChart = null;

    }

    showLoginPage();

});
/* ==========================================
   11. USER DATA STORAGE
========================================== */

function getUserReadingsKey() {

    return READINGS_KEY + "_" + currentUser.id;

}


function getUserLimitKey() {

    return LIMIT_KEY + "_" + currentUser.id;

}


function getUserDarkKey() {

    return DARK_KEY + "_" + currentUser.id;

}


function saveReadings() {

    localStorage.setItem(
        getUserReadingsKey(),
        JSON.stringify(readings)
    );

}


function saveLimit() {

    localStorage.setItem(
        getUserLimitKey(),
        monthlyLimit.toString()
    );

}


/* ==========================================
   12. DATE FUNCTIONS
========================================== */

function getLocalDateString(date = new Date()) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, "0");

    const day = String(date.getDate())
        .padStart(2, "0");

    return year + "-" + month + "-" + day;

}


function formatDate(dateString) {

    const parts = dateString.split("-");

    const date = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

    return date.toLocaleDateString("en-IN", {

        day: "numeric",
        month: "short",
        year: "numeric"

    });

}


function getToday() {

    return getLocalDateString();

}


function getMonthKey(dateString) {

    return dateString.substring(0, 7);

}


/* ==========================================
   13. SAMPLE READING GENERATOR
========================================== */

function createSampleData() {

    const sampleReadings = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);


        const dateString = getLocalDateString(date);


        const units = Math.floor(
            Math.random() * 6 + 7
        );


        sampleReadings.push({

            id: Date.now().toString() + "_" + i,

            date: dateString,

            units: units

        });

    }


    return sampleReadings;

}


/* ==========================================
   14. LOAD USER DATA
========================================== */

function loadUserData() {

    const savedReadings = localStorage.getItem(
        getUserReadingsKey()
    );


    if (savedReadings === null) {

        readings = createSampleData();

        saveReadings();

    } else {

        readings = JSON.parse(savedReadings);

    }


    const savedLimit = localStorage.getItem(
        getUserLimitKey()
    );


    if (savedLimit === null) {

        monthlyLimit = DEFAULT_MONTHLY_LIMIT;

        saveLimit();

    } else {

        monthlyLimit = Number(savedLimit);

    }

}


/* ==========================================
   15. CONSUMPTION CALCULATIONS
========================================== */

function getTotalConsumption() {

    return readings.reduce(function(total, reading) {

        return total + Number(reading.units);

    }, 0);

}


function getTodayUsage() {

    const today = getToday();


    return readings.reduce(function(total, reading) {

        if (reading.date === today) {

            return total + Number(reading.units);

        }

        return total;

    }, 0);

}


function getMonthlyConsumption(monthKey) {

    return readings.reduce(function(total, reading) {

        if (getMonthKey(reading.date) === monthKey) {

            return total + Number(reading.units);

        }

        return total;

    }, 0);

}


function getCurrentMonthKey() {

    return getMonthKey(getToday());

}


function getPreviousMonthKey() {

    const date = new Date();

    date.setDate(1);

    date.setMonth(date.getMonth() - 1);


    return getLocalDateString(date).substring(0, 7);

}


function getEstimatedBill() {

    return getMonthlyConsumption(
        getCurrentMonthKey()
    ) * RATE_PER_UNIT;

}
/* ==========================================
   16. UPDATE DASHBOARD CARDS
========================================== */

function updateDashboard() {

    document.getElementById("totalConsumption")
        .textContent = getTotalConsumption().toFixed(2) + " kWh";


    document.getElementById("todayUsage")
        .textContent = getTodayUsage().toFixed(2) + " kWh";


    document.getElementById("estimatedBill")
        .textContent = "₹" + getEstimatedBill().toFixed(2);


    document.getElementById("usageLimit")
        .textContent = monthlyLimit + " kWh";


    updateAlert();

    updateProgress();

    updateComparison();

    updateHighestUsage();

    updateChart();

}


/* ==========================================
   17. CONSUMPTION ALERT
========================================== */

function updateAlert() {

    const alertBox = document.getElementById("alertMessage");


    const monthlyUsage = getMonthlyConsumption(
        getCurrentMonthKey()
    );


    alertBox.classList.remove(
        "hidden",
        "normal",
        "caution",
        "warning"
    );


    if (monthlyUsage >= monthlyLimit) {

        alertBox.classList.add("warning");

        alertBox.textContent =
            "⚠️ You have reached or exceeded your monthly consumption limit! " +
            "Your usage is " + monthlyUsage.toFixed(2) +
            " kWh, while your limit is " + monthlyLimit + " kWh.";

    }

    else if (monthlyUsage >= monthlyLimit * 0.8) {

        alertBox.classList.add("caution");

        alertBox.textContent =
            "⚡ You are approaching your monthly consumption limit. " +
            "You have used " + monthlyUsage.toFixed(2) +
            " kWh out of " + monthlyLimit + " kWh.";

    }

    else {

        alertBox.classList.add("normal");

        alertBox.textContent =
            "✅ Your electricity consumption is within your monthly limit.";

    }

}


/* ==========================================
   18. MONTHLY PROGRESS
========================================== */

function updateProgress() {

    const usage = getMonthlyConsumption(
        getCurrentMonthKey()
    );


    const percentage = monthlyLimit > 0
        ? (usage / monthlyLimit) * 100
        : 0;


    const displayPercentage = Math.round(percentage);


    const progressBar = document.getElementById(
        "consumptionProgress"
    );


    progressBar.style.width = Math.min(
        percentage,
        100
    ) + "%";


    progressBar.classList.remove(
        "caution",
        "warning"
    );


    if (percentage >= 100) {

        progressBar.classList.add("warning");

    }

    else if (percentage >= 80) {

        progressBar.classList.add("caution");

    }


    document.getElementById("progressUsageText")
        .textContent = usage.toFixed(2) + " kWh used";


    document.getElementById("progressPercentage")
        .textContent = displayPercentage + "%";


    const remaining = Math.max(
        monthlyLimit - usage,
        0
    );


    document.getElementById("progressRemaining")
        .textContent = remaining.toFixed(2) +
        " kWh remaining out of " + monthlyLimit + " kWh";

}


/* ==========================================
   19. MONTHLY COMPARISON
========================================== */

function updateComparison() {

    const thisMonth = getMonthlyConsumption(
        getCurrentMonthKey()
    );


    const lastMonth = getMonthlyConsumption(
        getPreviousMonthKey()
    );


    document.getElementById("thisMonthConsumption")
        .textContent = thisMonth.toFixed(2) + " kWh";


    document.getElementById("lastMonthConsumption")
        .textContent = lastMonth.toFixed(2) + " kWh";


    const differenceElement = document.getElementById(
        "monthlyDifference"
    );


    const messageElement = document.getElementById(
        "monthlyComparisonMessage"
    );


    if (lastMonth === 0) {

        differenceElement.textContent = "--";


        messageElement.textContent =
            "No previous month's readings are available for comparison.";

        return;

    }


    const difference = thisMonth - lastMonth;


    const percentageChange = (
        difference / lastMonth
    ) * 100;


    if (difference > 0) {

        differenceElement.textContent =
            "+" + difference.toFixed(2) + " kWh";


        messageElement.textContent =
            "Consumption increased by " +
            percentageChange.toFixed(1) +
            "% compared with last month.";

    }

    else if (difference < 0) {

        differenceElement.textContent =
            difference.toFixed(2) + " kWh";


        messageElement.textContent =
            "Consumption decreased by " +
            Math.abs(percentageChange).toFixed(1) +
            "% compared with last month.";

    }

    else {

        differenceElement.textContent =
            "0.00 kWh";


        messageElement.textContent =
            "Your consumption is the same as last month.";

    }

}


/* ==========================================
   20. HIGHEST CONSUMPTION DAY
========================================== */

function updateHighestUsage() {

    const highestUsageElement = document.getElementById(
        "highestUsage"
    );


    const highestDateElement = document.getElementById(
        "highestUsageDate"
    );


    if (readings.length === 0) {

        highestUsageElement.textContent = "0 kWh";

        highestDateElement.textContent =
            "No records available";

        return;

    }


    const dailyTotals = {};


    readings.forEach(function(reading) {

        if (!dailyTotals[reading.date]) {

            dailyTotals[reading.date] = 0;

        }


        dailyTotals[reading.date] += Number(
            reading.units
        );

    });


    const highestEntry = Object.entries(
        dailyTotals
    ).reduce(function(maximum, current) {

        return current[1] > maximum[1]
            ? current
            : maximum;

    });


    highestUsageElement.textContent =
        highestEntry[1].toFixed(2) + " kWh";


    highestDateElement.textContent =
        formatDate(highestEntry[0]);

}


/* ==========================================
   21. CHART DATE GENERATION
========================================== */

function getLast7Days() {

    const dates = [];


    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);


        dates.push(
            getLocalDateString(date)
        );

    }


    return dates;

}


/* ==========================================
   22. CHART DATA
========================================== */

function getChartData() {

    const dates = getLast7Days();


    return dates.map(function(date) {

        const total = readings.reduce(
            function(sum, reading) {

                if (reading.date === date) {

                    return sum + Number(reading.units);

                }

                return sum;

            },
            0
        );


        return total;

    });

}


/* ==========================================
   23. CREATE CHART
========================================== */

function createChart() {

    const canvas = document.getElementById(
        "consumptionChart"
    );


    const dates = getLast7Days();


    const labels = dates.map(function(date) {

        return formatDate(date);

    });


    const data = getChartData();


    consumptionChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Electricity Usage (kWh)",

                data: data,

                backgroundColor: "#23845b",

                borderRadius: 6,

                borderSkipped: false

            }]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {

                intersect: false,

                mode: "index"

            },

            plugins: {

                legend: {

                    display: true,

                    position: "top"

                }

            },


            scales: {

                y: {

                    beginAtZero: true,

                    title: {

                        display: true,

                        text: "Units (kWh)"

                    }

                },

                x: {

                    grid: {

                        display: false

                    }

                }

            }

        }

    });

}


/* ==========================================
   24. UPDATE CHART
========================================== */

function updateChart() {

    if (!consumptionChart) {

        return;

    }


    consumptionChart.data.labels = getLast7Days()
        .map(function(date) {

            return formatDate(date);

        });


    consumptionChart.data.datasets[0].data =
        getChartData();


    consumptionChart.update();

}
/* ==========================================
   25. READING FORM
========================================== */

const readingForm = document.getElementById(
    "readingForm"
);


const readingDateInput = document.getElementById(
    "readingDate"
);


const unitsInput = document.getElementById(
    "units"
);


readingDateInput.max = getToday();


readingForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const date = readingDateInput.value;

    const units = Number(unitsInput.value);


    if (!date || date > getToday()) {

        alert("Please select a valid date.");

        return;

    }


    if (!Number.isFinite(units) || units <= 0) {

        alert("Please enter units greater than zero.");

        return;

    }


    const newReading = {

        id: Date.now().toString(),

        date: date,

        units: units

    };


    readings.push(newReading);


    saveReadings();


    readingForm.reset();


    readingDateInput.max = getToday();


    displayHistory();

    updateDashboard();

});


/* ==========================================
   26. DISPLAY HISTORY
========================================== */

function displayHistory() {

    const historyTable = document.getElementById(
        "historyTable"
    );


    const emptyMessage = document.getElementById(
        "historyEmptyMessage"
    );


    const searchDate = document.getElementById(
        "historySearch"
    ).value;


    historyTable.innerHTML = "";


    let filteredReadings = [...readings];


    if (searchDate) {

        filteredReadings = filteredReadings.filter(
            function(reading) {

                return reading.date === searchDate;

            }
        );

    }


    filteredReadings.sort(function(a, b) {

        return b.date.localeCompare(a.date);

    });


    if (filteredReadings.length === 0) {

        emptyMessage.classList.remove("hidden");

        return;

    }


    emptyMessage.classList.add("hidden");


    filteredReadings.forEach(function(reading) {

        const row = document.createElement("tr");


        const dateCell = document.createElement("td");

        dateCell.textContent = formatDate(reading.date);


        const unitsCell = document.createElement("td");

        unitsCell.textContent = Number(
            reading.units
        ).toFixed(2);


        const costCell = document.createElement("td");

        costCell.textContent = "₹" + (
            Number(reading.units) * RATE_PER_UNIT
        ).toFixed(2);


        const actionCell = document.createElement("td");


        const deleteButton = document.createElement(
            "button"
        );


        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.type = "button";


        deleteButton.addEventListener("click", function() {

            deleteReading(reading.id);

        });


        actionCell.appendChild(deleteButton);


        row.appendChild(dateCell);

        row.appendChild(unitsCell);

        row.appendChild(costCell);

        row.appendChild(actionCell);


        historyTable.appendChild(row);

    });

}


/* ==========================================
   27. DELETE READING
========================================== */

function deleteReading(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this reading?"
    );


    if (!confirmDelete) {

        return;

    }


    readings = readings.filter(function(reading) {

        return reading.id !== id;

    });


    saveReadings();


    displayHistory();

    updateDashboard();

}


/* ==========================================
   28. SEARCH HISTORY
========================================== */

const historySearch = document.getElementById(
    "historySearch"
);


historySearch.addEventListener("change", function() {

    displayHistory();

});


/* ==========================================
   29. CLEAR HISTORY SEARCH
========================================== */

const clearSearchButton = document.getElementById(
    "clearSearchButton"
);


clearSearchButton.addEventListener("click", function() {

    historySearch.value = "";

    displayHistory();

});


/* ==========================================
   30. EXPORT CSV
========================================== */

const exportCSVButton = document.getElementById(
    "exportCSVButton"
);


exportCSVButton.addEventListener("click", function() {

    if (readings.length === 0) {

        alert("No readings available to export.");

        return;

    }


    const sortedReadings = [...readings].sort(
        function(a, b) {

            return b.date.localeCompare(a.date);

        }
    );


    let csv = "Date,Units (kWh),Cost (INR)\n";


    sortedReadings.forEach(function(reading) {

        const cost = Number(reading.units) *
            RATE_PER_UNIT;


        csv += reading.date + "," +
            Number(reading.units).toFixed(2) + "," +
            cost.toFixed(2) + "\n";

    });


    const blob = new Blob(
        [csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );


    const url = URL.createObjectURL(blob);


    const link = document.createElement("a");


    link.href = url;


    link.download = "electricity_readings.csv";


    document.body.appendChild(link);


    link.click();


    link.remove();


    URL.revokeObjectURL(url);

});
/* ==========================================
   31. ENERGY-SAVING TIPS
========================================== */

function displayTips() {

    const tipsContainer = document.getElementById(
        "tipsContainer"
    );


    const tips = [

        {

            icon: "💡",

            title: "Switch Off Lights",

            text: "Turn off lights and fans when you leave a room."

        },

        {

            icon: "🔌",

            title: "Unplug Devices",

            text: "Unplug chargers and appliances when they are not in use."

        },

        {

            icon: "❄️",

            title: "Use AC Wisely",

            text: "Set your air conditioner to a moderate temperature."

        },

        {

            icon: "☀️",

            title: "Use Natural Light",

            text: "Use sunlight during the day instead of artificial lighting."

        },

        {

            icon: "🧺",

            title: "Use Appliances Efficiently",

            text: "Run washing machines with full loads when possible."

        },

        {

            icon: "📊",

            title: "Monitor Your Usage",

            text: "Check your dashboard regularly to identify high consumption."

        }

    ];


    tipsContainer.innerHTML = "";


    tips.forEach(function(tip) {

        const card = document.createElement("div");

        card.className = "tip-card";


        const icon = document.createElement("div");

        icon.className = "tip-icon";

        icon.textContent = tip.icon;


        const content = document.createElement("div");


        const title = document.createElement("h3");

        title.textContent = tip.title;


        const description = document.createElement("p");

        description.textContent = tip.text;


        content.appendChild(title);

        content.appendChild(description);


        card.appendChild(icon);

        card.appendChild(content);


        tipsContainer.appendChild(card);

    });

}


/* ==========================================
   32. CUSTOM MONTHLY LIMIT
========================================== */

const limitForm = document.getElementById(
    "limitForm"
);


const customLimitInput = document.getElementById(
    "customLimit"
);


limitForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const newLimit = Number(
        customLimitInput.value
    );


    if (!Number.isFinite(newLimit) || newLimit <= 0) {

        alert("Please enter a valid monthly limit.");

        return;

    }


    monthlyLimit = newLimit;


    saveLimit();


    customLimitInput.value = "";


    updateDashboard();


    alert("Monthly limit updated successfully!");

});


/* ==========================================
   33. DARK MODE
========================================== */

const darkModeToggle = document.getElementById(
    "darkModeToggle"
);


function loadDarkMode() {

    const darkModeEnabled = localStorage.getItem(
        getUserDarkKey()
    ) === "true";


    document.body.classList.toggle(
        "dark-mode",
        darkModeEnabled
    );


    darkModeToggle.checked = darkModeEnabled;

}


darkModeToggle.addEventListener("change", function() {

    const enabled = darkModeToggle.checked;


    document.body.classList.toggle(
        "dark-mode",
        enabled
    );


    localStorage.setItem(
        getUserDarkKey(),
        enabled.toString()
    );

});


/* ==========================================
   34. RESET DEMO READINGS
========================================== */

const resetDataButton = document.getElementById(
    "resetDataButton"
);


resetDataButton.addEventListener("click", function() {

    const confirmed = confirm(
        "Reset your reading history to the sample data?"
    );


    if (!confirmed) {

        return;

    }


    readings = createSampleData();


    saveReadings();


    displayHistory();

    updateDashboard();


    alert("Demo readings have been restored.");

});


/* ==========================================
   35. SIDEBAR NAVIGATION
========================================== */

const navLinks = document.querySelectorAll(
    ".nav-link"
);


navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.forEach(function(navLink) {

            navLink.classList.remove("active");

        });


        link.classList.add("active");

    });

});


/* ==========================================
   36. CURRENT DATE
========================================== */

function displayCurrentDate() {

    const dateElement = document.getElementById(
        "currentDate"
    );


    dateElement.textContent = new Date()
        .toLocaleDateString("en-IN", {

            weekday: "short",

            day: "numeric",

            month: "short",

            year: "numeric"

        });

}


/* ==========================================
   37. USER NAME DISPLAY
========================================== */

function updateUserName() {

    document.getElementById("sidebarUserName")
        .textContent = currentUser.name;


    document.getElementById("welcomeHeading")
        .textContent = "Welcome, " +
        currentUser.name.split(" ")[0] + "!";


}
/* ==========================================
   38. INITIALIZE USER DASHBOARD
========================================== */

function initializeUserDashboard() {

    if (!currentUser) {

        showLoginPage();

        return;

    }


    loadUserData();


    updateUserName();


    displayCurrentDate();


    document.getElementById("electricityRate")
        .textContent = "₹" + RATE_PER_UNIT + " / kWh";


    loadDarkMode();


    displayTips();


    displayHistory();


    updateDashboard();


    if (consumptionChart) {

        consumptionChart.destroy();

        consumptionChart = null;

    }


    createChart();


    showDashboardPage();

}


/* ==========================================
   39. RESTORE SESSION
========================================== */

function restoreSession() {

    const savedSession = getSession();


    if (!savedSession) {

        showLoginPage();

        return;

    }


    const users = getUsers();


    const validUser = users.find(function(user) {

        return user.id === savedSession.id;

    });


    if (!validUser) {

        localStorage.removeItem(SESSION_KEY);

        showLoginPage();

        return;

    }


    currentUser = {

        id: validUser.id,

        name: validUser.name,

        email: validUser.email

    };


    initializeUserDashboard();

}


/* ==========================================
   40. APPLICATION START
========================================== */

restoreSession();