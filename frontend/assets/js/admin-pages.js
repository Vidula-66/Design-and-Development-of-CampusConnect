
/* =========================================
   CAMPUSCONNECT - ADMIN PAGES JAVASCRIPT
     Dynamic frontend with MySQL API
========================================= */


// 1. AUTHENTICATION CHECK

const adminSession =
    localStorage.getItem("campusAdmin") ||
    sessionStorage.getItem("campusAdmin");

if (!adminSession) {
    window.location.replace("login.html");
}

// 1A. LOAD LOGGED-IN ADMIN PROFILE

function loadAdminProfile() {

    if (!adminSession) return;

    try {

        const admin = JSON.parse(adminSession);

        const fullName = admin.name || "Admin";
        const email = admin.email || "-";
        const role = admin.role || "Admin";
        const department = admin.department || "-";
        const accountStatus = admin.account_status || "-";

        const initials = fullName
            .split(" ")
            .filter(Boolean)
            .map(part => part.charAt(0))
            .slice(0, 2)
            .join("")
            .toUpperCase();

        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };

        setText("adminTopName", fullName);
        setText("adminTopRole", role);
        setText("adminTopAvatar", initials);

        setText("adminDropdownName", fullName);
        setText("adminDropdownRole", role);
        setText("adminDropdownAvatar", initials);

        setText("adminFullName", fullName);
        setText("adminEmail", email);
        setText("adminRole", role);
        setText("adminDepartment", department);
        setText("adminAccountStatus", accountStatus);

    } catch (error) {
        console.error("Admin Profile Error:", error);
    }
}

loadAdminProfile();



// 2. DISPLAY CURRENT DATE

const dateElement = document.getElementById("currentDate");

if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// 3. LOGOUT

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        if (confirm("Are you sure you want to logout?")) {
            localStorage.removeItem("campusAdmin");
            sessionStorage.removeItem("campusAdmin");

            window.location.replace("login.html");
        }
    });
}


// 4. MOBILE SIDEBAR

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("show");
    });
}


// // 5. COURSE SELECTION

// document.querySelectorAll(".select-course").forEach(button => {
//     button.addEventListener("click", function () {
//         const selectedCourse = this.dataset.course;

//         sessionStorage.setItem("selectedCourse", selectedCourse);

//         window.location.href = "batch-selection.html";
//     });
// });


// 5. COURSE SELECTION - MYSQL API

const courseGrid = document.getElementById("courseGrid");

async function loadCourses() {

    if (!courseGrid) return;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/courses`
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load courses");
        }

        courseGrid.innerHTML = "";

        if (!data.courses || data.courses.length === 0) {
            courseGrid.innerHTML = "<p>No courses available.</p>";
            return;
        }

        data.courses.forEach(course => {

            const card = document.createElement("div");
            card.className = "course-card";

            const icon = document.createElement("div");
            icon.className = "course-icon blue";
            icon.textContent = "🎓";

            const tag = document.createElement("span");
            tag.className = "course-tag";
            tag.textContent = "Academic Course";

            const heading = document.createElement("h3");
            heading.textContent = course.course_name;

            const description = document.createElement("p");
            description.textContent = "Select this course to view its alumni batches.";

            const button = document.createElement("button");
            button.className = "primary-btn select-course";
            button.textContent = "Select Course →";

            button.dataset.courseId = course.course_id;
            button.dataset.courseName = course.course_name;

            card.append(icon, tag, heading, description, button);
            courseGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Course API Error:", error);
        courseGrid.innerHTML = "<p>Unable to load courses.</p>";
    }
}

if (courseGrid) {

    loadCourses();

    courseGrid.addEventListener("click", function(event) {

        const button = event.target.closest(".select-course");

        if (!button) return;

        sessionStorage.setItem(
            "selectedCourseId",
            button.dataset.courseId
        );

        sessionStorage.setItem(
            "selectedCourse",
            button.dataset.courseName
        );

        window.location.href = "batch-selection.html";
    });
}


// 7. BATCH SELECTION - MYSQL API

const batchGrid = document.getElementById("batchGrid");
const selectedCourseElement = document.getElementById("selectedCourse");

async function loadBatches() {

    if (!batchGrid) return;

    const courseId = sessionStorage.getItem("selectedCourseId");
    const courseName = sessionStorage.getItem("selectedCourse");

    if (!courseId || !courseName) {
        alert("Please select a course first.");
        window.location.replace("course-selection.html");
        return;
    }

    if (selectedCourseElement) {
    selectedCourseElement.textContent =
        `Selected Course: ${courseName} | Choose a passing year.`;
}

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/admin/batches/${courseId}`
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load batches");
        }

        batchGrid.innerHTML = "";

        if (!data.batches || data.batches.length === 0) {
            batchGrid.innerHTML = "<p>No batches available for this course.</p>";
            return;
        }

        data.batches.forEach(batch => {

            const button = document.createElement("button");
            button.className = "batch-card";

            button.dataset.year = batch.passing_year;
            button.dataset.batchId = batch.batch_id;

            const icon = document.createElement("span");
icon.className = "batch-icon";
icon.textContent = "🎓";

const heading = document.createElement("h2");
heading.textContent = batch.passing_year;

const description = document.createElement("p");
description.textContent = "Passing Year";

const arrow = document.createElement("span");
arrow.className = "batch-arrow";
arrow.textContent = "View Alumni →";

button.append(icon, heading, description, arrow);

            batchGrid.appendChild(button);
        });

    } catch (error) {

        console.error("Batch API Error:", error);

        batchGrid.innerHTML =
            "<p>Unable to load batches. Please try again.</p>";
    }
}

if (batchGrid) {

    loadBatches();

    batchGrid.addEventListener("click", function(event) {

        const button = event.target.closest(".batch-card");

        if (!button) return;

        const selectedYear = button.dataset.year;
        const selectedCourse = sessionStorage.getItem("selectedCourse");

        sessionStorage.setItem("selectedBatch", selectedYear);
        sessionStorage.setItem("selectedBatchId", button.dataset.batchId);

        window.location.href =
            `alumni-list.html?course=${encodeURIComponent(selectedCourse)}&batch=${encodeURIComponent(selectedYear)}`;
    });
}



// =========================================
// 8. ALUMNI LIST - DYNAMIC MYSQL FILTERS
// =========================================

const searchInput = document.getElementById("alumniSearch");
const courseFilter = document.getElementById("courseFilter");
const batchFilter = document.getElementById("batchFilter");
const statusFilter = document.getElementById("statusFilter");

const alumniTableBody = document.getElementById("alumniTableBody");
const recordCount = document.getElementById("recordCount");
const noResults = document.getElementById("noResults");

let alumniRows = [];
let courseList = [];

// LOAD COURSES FROM DATABASE
async function loadCourseFilters() {

    const response = await fetch(
        `${API_BASE_URL}/api/admin/courses`
    );

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
        throw new Error("Unable to load courses");
    }

    courseList = data.courses || [];

    courseFilter.innerHTML = '<option value="">All Courses</option>';

    courseList.forEach(course => {

        const option = document.createElement("option");

        option.value = course.course_name;
        option.textContent = course.course_name;

        courseFilter.appendChild(option);
    });
}


// LOAD BATCHES ACCORDING TO SELECTED COURSE
async function loadBatchFilters(courseName) {

    batchFilter.innerHTML = '<option value="">All Batches</option>';

    if (!courseName) return;

    const selectedCourse = courseList.find(
        course => course.course_name === courseName
    );

    if (!selectedCourse) return;

    const response = await fetch(
        `${API_BASE_URL}/api/admin/batches/${selectedCourse.course_id}`
    );

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
        throw new Error("Unable to load batches");
    }

    data.batches.forEach(batch => {

        const option = document.createElement("option");

        option.value = String(batch.passing_year);
        option.textContent = batch.passing_year;

        batchFilter.appendChild(option);
    });
}


// LOAD ALUMNI RECORDS FROM DATABASE
async function loadAlumniRecords() {

    if (!alumniTableBody) return;

    try {

        alumniTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Loading alumni records...
                </td>
            </tr>
        `;

        const response = await fetch(
            `${API_BASE_URL}/api/admin/verification`
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load alumni");
        }

        displayAlumniRecords(data.alumni || []);

    } catch (error) {

        console.error("Alumni List API Error:", error);

        alumniTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Unable to load alumni records.
                </td>
            </tr>
        `;

        if (recordCount) {
    recordCount.textContent = "0 Alumni Records";
}
    }
}


// DISPLAY ALUMNI RECORDS
function displayAlumniRecords(alumniList) {

    alumniTableBody.innerHTML = "";
    alumniRows = [];

    alumniList.forEach(function(alumni) {

        const row = document.createElement("tr");

        row.dataset.name = alumni.full_name || "";
        row.dataset.email = alumni.email || "";
        row.dataset.course = alumni.course_name || "";
        row.dataset.batch = String(alumni.passing_year || "");
        row.dataset.status = alumni.verification_status || "";
        // PROFILE PHOTO CELL
const profileCell = document.createElement("td");

const avatar = document.createElement("div");

avatar.style.width = "42px";
avatar.style.height = "42px";
avatar.style.borderRadius = "50%";
avatar.style.overflow = "hidden";
avatar.style.display = "flex";
avatar.style.alignItems = "center";
avatar.style.justifyContent = "center";
avatar.style.backgroundColor = "#fce7eb";
avatar.style.color = "#b42336";
avatar.style.fontWeight = "bold";

// Default initials
const initials = (alumni.full_name || "A")
    .split(" ")
    .filter(Boolean)
    .map(name => name.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

avatar.textContent = initials;

// If profile photo exists
if (alumni.profile_photo) {

    const img = document.createElement("img");

    img.src =
        `${API_BASE_URL}/api/alumni/photo/${encodeURIComponent(alumni.profile_photo)}`;

    img.alt = alumni.full_name + " Profile";

    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";

    img.onerror = function () {
        this.remove();
        avatar.textContent = initials;
    };

    avatar.textContent = "";
    avatar.appendChild(img);
}

profileCell.appendChild(avatar);
        const nameCell = document.createElement("td");
        nameCell.textContent = alumni.full_name || "-";

        const emailCell = document.createElement("td");
        emailCell.textContent = alumni.email || "-";

        const courseCell = document.createElement("td");
        courseCell.textContent = alumni.course_name || "-";

        const batchCell = document.createElement("td");
        batchCell.textContent = alumni.passing_year || "-";

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            "status " + (alumni.verification_status || "").toLowerCase();

        statusBadge.textContent =
            alumni.verification_status || "-";

        statusCell.appendChild(statusBadge);

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View Profile";
        viewButton.className = "small-action view-profile";

        viewButton.addEventListener("click", function() {

            window.location.href =
                `view-profile.html?id=${alumni.alumni_id}`;

        });

        actionCell.appendChild(viewButton);

        row.append(
    profileCell,
    nameCell,
    emailCell,
    courseCell,
    batchCell,
    statusCell,
    actionCell
);

        alumniTableBody.appendChild(row);
        alumniRows.push(row);

    });

    filterAlumni();
}


// FILTER ALUMNI
function filterAlumni() {

    const search = searchInput?.value.toLowerCase().trim() || "";
const course = courseFilter?.value || "";
const batch = batchFilter?.value || "";
const status = statusFilter?.value || "";

    let visibleCount = 0;

    alumniRows.forEach(row => {

        const name = row.dataset.name.toLowerCase();
        const email = row.dataset.email.toLowerCase();

        const matchesSearch =
            name.includes(search) || email.includes(search);

        const matchesCourse =
            !course || row.dataset.course === course;

        const matchesBatch =
            !batch || row.dataset.batch === batch;

        const matchesStatus =
            !status || row.dataset.status === status;

        const visible =
            matchesSearch &&
            matchesCourse &&
            matchesBatch &&
            matchesStatus;

        row.style.display = visible ? "" : "none";

        if (visible) {
            visibleCount++;
        }
    });

    if (recordCount) {
    recordCount.textContent = `${visibleCount} Alumni Records`;
}

if (noResults) {
    noResults.hidden = visibleCount !== 0;
}
}


// COURSE CHANGE EVENT
if (courseFilter) {

    courseFilter.addEventListener("change", async function() {

        try {

            await loadBatchFilters(this.value);

            batchFilter.value = "";

            filterAlumni();

        } catch (error) {

            console.error("Batch Filter Error:", error);
        }
    });
}


// OTHER FILTER EVENTS
if (searchInput) {
    searchInput.addEventListener("input", filterAlumni);
}

if (batchFilter) {
    batchFilter.addEventListener("change", filterAlumni);
}

if (statusFilter) {
    statusFilter.addEventListener("change", filterAlumni);
}


// INITIALIZE ALUMNI LIST
async function initializeAlumniList() {

    try {

        // Read course and batch from URL
        const params = new URLSearchParams(window.location.search);

        const selectedCourse = params.get("course") || "";
        const selectedBatch = params.get("batch") || "";

        // Load database courses
        await loadCourseFilters();

        // Select course from URL
        courseFilter.value = selectedCourse;

        // Load batches for selected course
        await loadBatchFilters(courseFilter.value);

        // Select batch from URL if available
        batchFilter.value = selectedBatch;

        // Load alumni records
        await loadAlumniRecords();

    } catch (error) {

        console.error("Alumni List Initialization Error:", error);

        alumniTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Unable to initialize alumni filters.
                </td>
            </tr>
        `;
    }
}


// START ONLY ON ALUMNI LIST PAGE
if (alumniTableBody) {
    initializeAlumniList();
}









// =========================================
// 12. DISPLAY ALUMNI PROFILE - MYSQL API
// =========================================

async function loadAlumniProfile() {

    if (!document.getElementById("profileName")) return;

    const profileId =
        new URLSearchParams(window.location.search).get("id");

    if (!profileId) {
        alert("Alumni ID not found.");
        window.location.replace("alumni-list.html");
        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/alumni/profile/${profileId}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile");
        }

        const alumni = data.profile;

        const setText = (id, value) => {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value ?? "-";
            }
        };

        setText("profileName", alumni.name);
        setText("profileCourse", alumni.course);
        // Display actual verification status
const statusElement = document.getElementById("profileStatus");

if (statusElement) {
    const status = alumni.verification_status || "Pending";

    statusElement.textContent = status;
    statusElement.className = "status " + status.toLowerCase();
}

       // DISPLAY ALUMNI INITIALS
const initials = (alumni.name || "A")
    .split(" ")
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

setText("profileInitials", initials);

// DISPLAY ALUMNI PROFILE PHOTO
const profilePhoto = document.getElementById("profilePhoto");
const profileInitials = document.getElementById("profileInitials");

if (profilePhoto && profileInitials) {

    if (alumni.profile_photo) {

        profilePhoto.onerror = function () {
            this.style.display = "none";
            profileInitials.style.display = "block";
        };

        profilePhoto.src =
            `${API_BASE_URL}/api/alumni/photo/${encodeURIComponent(alumni.profile_photo)}`;

        profilePhoto.style.display = "block";
        profileInitials.style.display = "none";

    } else {

        profilePhoto.style.display = "none";
        profileInitials.style.display = "block";

    }
}

        setText("detailName", alumni.name);
        setText("detailEmail", alumni.email);
        setText("detailPhone", alumni.phone);
        setText("detailLocation", alumni.location);
        setText("detailCourse", alumni.course);
        setText("detailBatch", alumni.passingYear);
        setText("detailId", "CC-" + alumni.alumni_id);
        setText("detailPRN", alumni.prn);

        // Display work experiences
        const experienceContainer =
            document.getElementById("alumniExperiences");

        if (experienceContainer) {

            experienceContainer.innerHTML = "";

            const experiences = alumni.workExperiences || [];

            if (experiences.length > 0) {

                experiences.forEach((exp, index) => {

                    const card = document.createElement("div");
                    card.className = "experience-card";

                    const heading = document.createElement("h4");
                    heading.textContent = "Experience " + (index + 1);

                    card.appendChild(heading);

                    const details = [
                        ["Company", exp.company],
                        ["Designation", exp.designation],
                        ["Employment Type", exp.employmentType],
                        ["Start Date", exp.startDate],
                        ["End Date", exp.current ? "Present" : exp.endDate],
                        ["Description", exp.description]
                    ];

                    details.forEach(([label, value]) => {

                        if (value) {
                            const item = document.createElement("p");
                            item.textContent = label + ": " + value;
                            card.appendChild(item);
                        }

                    });

                    experienceContainer.appendChild(card);

                });

            } else {

                experienceContainer.textContent =
                    "No work experience available.";

            }
        }

    } catch (error) {

        console.error("Profile API Error:", error);
        alert("Unable to load alumni profile. Please try again.");

    }
}

// Load profile only on View Profile page
loadAlumniProfile();




// =========================================
// 13. VERIFICATION - MYSQL API INTEGRATION
// =========================================

const verificationTableBody =
    document.getElementById("verificationTableBody");

const verificationStatusFilter =
    document.getElementById("verificationFilter");


// Load alumni records from Flask API
async function loadVerificationRecords() {

    if (!verificationTableBody) return;

    try {

        verificationTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Loading records...
                </td>
            </tr>
        `;

        const response = await fetch(
            `${API_BASE_URL}/api/admin/verification`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load records");
        }

        displayVerificationRecords(data.alumni || []);

    } catch (error) {

        console.error("Verification API Error:", error);

        verificationTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Unable to load alumni records.
                </td>
            </tr>
        `;

    }
}


// Display records in table
function displayVerificationRecords(alumniList) {

    if (!verificationTableBody) return;

    verificationTableBody.innerHTML = "";

    if (alumniList.length === 0) {

        verificationTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    No alumni registrations found.
                </td>
            </tr>
        `;

        updateVerificationCounts([]);
        return;
    }

    alumniList.forEach(function (alumni) {

        const row = document.createElement("tr");

        row.dataset.status = alumni.verification_status;
        row.dataset.alumniId = alumni.alumni_id;

        const values = [
            alumni.full_name,
            alumni.email,
            alumni.course_name,
            alumni.passing_year,
            alumni.prn
        ];

        values.forEach(function (value) {

            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);

        });

        // Status column
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            "status " + alumni.verification_status.toLowerCase();

        statusBadge.textContent = alumni.verification_status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // Action column
        const actionCell = document.createElement("td");

        if (alumni.verification_status === "Pending") {

            const approveButton = document.createElement("button");
            approveButton.className = "small-action approve-btn";
            approveButton.textContent = "Approve";

            const rejectButton = document.createElement("button");
            rejectButton.className = "small-action reject-btn";
            rejectButton.textContent = "Reject";

            actionCell.appendChild(approveButton);
            actionCell.appendChild(rejectButton);

        } else {

            const completed = document.createElement("span");
            completed.className = "action-complete";
            completed.textContent = "Completed";

            actionCell.appendChild(completed);

        }

        row.appendChild(actionCell);

        verificationTableBody.appendChild(row);

    });

    updateVerificationCounts(alumniList);
    filterVerificationRecords();

}


// Update summary counts
function updateVerificationCounts(alumniList) {

    const pending = alumniList.filter(
        item => item.verification_status === "Pending"
    ).length;

    const verified = alumniList.filter(
        item => item.verification_status === "Verified"
    ).length;

    const rejected = alumniList.filter(
        item => item.verification_status === "Rejected"
    ).length;

const pendingElement = document.getElementById("pendingCount");
const verifiedElement = document.getElementById("verifiedCount");
const rejectedElement = document.getElementById("rejectedCount");

if (pendingElement) pendingElement.textContent = pending;
if (verifiedElement) verifiedElement.textContent = verified;
if (rejectedElement) rejectedElement.textContent = rejected;

}


// Filter records
function filterVerificationRecords() {

    if (!verificationTableBody) return;

    const selectedStatus = verificationStatusFilter
        ? verificationStatusFilter.value
        : "";

    verificationTableBody.querySelectorAll("tr").forEach(function (row) {

        const matchesStatus =
            !selectedStatus || row.dataset.status === selectedStatus;

        row.style.display = matchesStatus ? "" : "none";

    });

}


// Approve / Reject using Flask API
if (verificationTableBody) {

    verificationTableBody.addEventListener("click", async function (event) {

        const button = event.target.closest(
            ".approve-btn, .reject-btn"
        );

        if (!button) return;

        const row = button.closest("tr");

        const alumniId = row.dataset.alumniId;

        const newStatus = button.classList.contains("approve-btn")
            ? "Verified"
            : "Rejected";

        const confirmed = confirm(
            `Are you sure you want to ${newStatus.toLowerCase()} this alumni?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/admin/verification/${alumniId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to update status"
                );
            }

            alert(result.message);

            // Reload latest data from MySQL
            await loadVerificationRecords();

        } catch (error) {

            console.error("Verification Update Error:", error);

            alert(error.message || "Unable to update verification.");

            button.disabled = false;

        }

    });

}


// Status filter event
if (verificationStatusFilter) {

    verificationStatusFilter.addEventListener(
        "change",
        filterVerificationRecords
    );

}


// Load records when Verification page opens
loadVerificationRecords();


/* =========================================
   ADMIN PROFILE DROPDOWN
   Shared across all Admin pages
========================================= */

(function () {

    const profileButton = document.getElementById("adminProfileButton");
    const profileDropdown = document.getElementById("adminProfileDropdown");
    const profileLogoutBtn = document.getElementById("profileLogoutBtn");

    // Stop if profile section is not present
    if (!profileButton || !profileDropdown) return;

    // OPEN / CLOSE PROFILE DROPDOWN
    profileButton.addEventListener("click", function (event) {

        event.stopPropagation();

        const isOpening = profileDropdown.hidden;

        profileDropdown.hidden = !isOpening;

        profileButton.setAttribute(
            "aria-expanded",
            String(isOpening)
        );

    });

    // CLOSE WHEN CLICKING OUTSIDE
    document.addEventListener("click", function (event) {

        if (
            !profileDropdown.contains(event.target) &&
            !profileButton.contains(event.target)
        ) {

            profileDropdown.hidden = true;

            profileButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });

    // CLOSE USING ESCAPE KEY
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            profileDropdown.hidden = true;

            profileButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });

    // PROFILE LOGOUT
    if (profileLogoutBtn) {

        profileLogoutBtn.addEventListener("click", function () {

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (confirmLogout) {

                localStorage.removeItem("campusAdmin");
                sessionStorage.removeItem("campusAdmin");

                window.location.replace("login.html");

            }

        });

    }

})();
