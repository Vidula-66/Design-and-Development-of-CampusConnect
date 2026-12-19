
// ==================================
// CAMPUSCONNECT - ADMIN DASHBOARD
// ==================================

// Check Admin Login Session
const adminSession =
    localStorage.getItem("campusAdmin") ||
    sessionStorage.getItem("campusAdmin");

if (!adminSession) {
    window.location.replace("login.html");
} else {
    loadDashboardData();
}

// ==================================
// LOAD LOGGED-IN ADMIN PROFILE
// ==================================

function loadAdminProfile() {

    try {

        const admin = JSON.parse(adminSession);

        const fullName = admin.name || "Admin";
        const email = admin.email || "-";
        const role = admin.role || "Admin";
        const department = admin.department || "-";
        const accountStatus = admin.account_status || "-";

        // Generate Initials
        const initials = fullName
            .split(" ")
            .filter(Boolean)
            .map(part => part.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

        // Top Profile Button
        document.getElementById("adminTopName").textContent = fullName;
        document.getElementById("adminTopRole").textContent = role;
        document.getElementById("adminTopAvatar").textContent = initials;

        // Dropdown Header
        document.getElementById("adminDropdownName").textContent = fullName;
        document.getElementById("adminDropdownRole").textContent = role;
        document.getElementById("adminDropdownAvatar").textContent = initials;

        // Profile Details
        document.getElementById("adminFullName").textContent = fullName;
        document.getElementById("adminEmail").textContent = email;
        document.getElementById("adminRole").textContent = role;
        document.getElementById("adminDepartment").textContent = department;
        document.getElementById("adminAccountStatus").textContent = accountStatus;

    } catch (error) {

        console.error("Admin Profile Error:", error);

    }

}

if (adminSession) {
    loadAdminProfile();
}



// ==================================
// LOAD DASHBOARD DATA FROM API
// ==================================

async function loadDashboardData() {

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/admin/dashboard`
        );

        if (!response.ok) {
            throw new Error("Failed to load dashboard data");
        }

        const data = await response.json();

        // Update Statistics Cards
        document.getElementById("totalAlumni").textContent =
            data.total_alumni ?? 0;

        document.getElementById("verifiedAlumni").textContent =
            data.verified ?? 0;

        document.getElementById("pendingAlumni").textContent =
            data.pending ?? 0;

        document.getElementById("rejectedAlumni").textContent =
            data.rejected ?? 0;

        // Update Recent Alumni Table
        displayRecentAlumni(data.recent_alumni || []);

    } catch (error) {

        console.error("Dashboard API Error:", error);
        alert("Unable to load dashboard data. Please check the backend.");

    }
}


// ==================================
// DISPLAY RECENT ALUMNI
// ==================================

function displayRecentAlumni(alumniList) {

    const tableBody =
        document.getElementById("recentAlumniTable");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (alumniList.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center;">
                    No alumni registrations found.
                </td>
            </tr>
        `;

        return;
    }

    const avatarColors = [
        "avatar-blue",
        "avatar-purple",
        "avatar-orange",
        "avatar-green",
        "avatar-pink"
    ];

    alumniList.forEach(function (alumni, index) {

        const name = alumni.full_name || "Unknown";
        const course = alumni.course_name || "-";
        const batch = alumni.passing_year || "-";
        const status = alumni.verification_status || "Pending";

        const initials = name
            .split(" ")
            .filter(Boolean)
            .map(part => part.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

        const statusClass = status.toLowerCase();

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="table-user">
                    <div class="user-avatar ${avatarColors[index % avatarColors.length]}">
                        ${initials}
                    </div>
                    <span>${escapeHTML(name)}</span>
                </div>
            </td>

            <td>${escapeHTML(String(course))}</td>

            <td>${escapeHTML(String(batch))}</td>

            <td>
                <span class="status ${escapeHTML(statusClass)}">
                    ${escapeHTML(status)}
                </span>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


// Safely display database text in HTML
function escapeHTML(value) {

    return value.replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// ==================================
// DISPLAY CURRENT DATE
// ==================================

const dateElement = document.getElementById("currentDate");

if (dateElement) {

    dateElement.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}


// ==================================
// LOGOUT FUNCTION
// ==================================

function logoutAdmin() {

    if (confirm("Are you sure you want to logout?")) {

        localStorage.removeItem("campusAdmin");
        sessionStorage.removeItem("campusAdmin");

        window.location.replace("login.html");

    }

}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", logoutAdmin);
}


// ==================================
// SIDEBAR TOGGLE FOR MOBILE
// ==================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

if (menuToggle && sidebar) {

    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("show");
    });

}


// ==================================
// DASHBOARD NAVIGATION
// ==================================

function navigateToPage(page) {

    const pages = {
    alumni: "alumni-list.html",
    events: "events.html",
    verification: "verification.html",
    courses: "course-selection.html",
    batches: "batch-selection.html",
    settings: "#"
};

    if (pages[page] && pages[page] !== "#") {

        window.location.href = pages[page];

    } else if (page === "settings") {

        alert("Settings page will be developed in a future phase.");

    }

}

document.querySelectorAll("[data-page]").forEach(function (item) {

    item.addEventListener("click", function (event) {

        event.preventDefault();

        const page = item.getAttribute("data-page");

        navigateToPage(page);

    });

});


// ==================================
// VIEW ALL ALUMNI BUTTONS
// ==================================

function openAlumniList() {
    window.location.href = "alumni-list.html";
}

const viewAlumniBtn = document.getElementById("viewAlumniBtn");
const viewAllBtn = document.getElementById("viewAllBtn");

if (viewAlumniBtn) {
    viewAlumniBtn.addEventListener("click", openAlumniList);
}

if (viewAllBtn) {
    viewAllBtn.addEventListener("click", openAlumniList);
}


// ==================================
// ADMIN PROFILE INTERACTION
// ==================================

(function () {

    const profileButton =
        document.getElementById("adminProfileButton");

    const profileDropdown =
        document.getElementById("adminProfileDropdown");

    const profileLogout =
        document.getElementById("profileLogoutBtn");

    if (!profileButton || !profileDropdown) return;

    // Toggle profile dropdown
    profileButton.addEventListener("click", function (event) {

        event.stopPropagation();

        profileDropdown.hidden = !profileDropdown.hidden;

        profileButton.setAttribute(
            "aria-expanded",
            String(!profileDropdown.hidden)
        );

    });

    // Close when clicking outside
    document.addEventListener("click", function (event) {

        if (
            !profileDropdown.contains(event.target) &&
            !profileButton.contains(event.target)
        ) {

            profileDropdown.hidden = true;

            profileButton.setAttribute("aria-expanded", "false");

        }

    });

    // Close with Escape key
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            profileDropdown.hidden = true;

            profileButton.setAttribute("aria-expanded", "false");

        }

    });

    // Profile Logout
    if (profileLogout) {
        profileLogout.addEventListener("click", logoutAdmin);
    }

})();


// ==================================
// ALUMNI APPROVAL ACTIONS
// ==================================

document.addEventListener("click", function (event) {

    const button = event.target.closest(
        ".approve-btn, .reject-btn"
    );

    if (!button) return;

    const row = button.closest("tr");

    if (!row) return;

    const newStatus = button.classList.contains("approve-btn")
        ? "Verified"
        : "Rejected";

    const confirmed = confirm(
        `Are you sure you want to ${newStatus.toLowerCase()} this alumni request?`
    );

    if (!confirmed) return;

    const statusCell = row.cells[3];

    statusCell.innerHTML =
        `<span class="status ${newStatus.toLowerCase()}">${newStatus}</span>`;

    row.cells[4].innerHTML =
        '<span class="action-complete">Completed</span>';

    alert(`Alumni registration ${newStatus.toLowerCase()}!`);

});
