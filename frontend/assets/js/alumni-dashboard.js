
document.addEventListener("DOMContentLoaded", async function () {

    // Get logged-in alumni
    let alumni = {};

    try {
        alumni = JSON.parse(
            localStorage.getItem("campusconnectLoggedInAlumni")
        ) || {};
    } catch (error) {
        console.error("Unable to load alumni:", error);
    }

    if (!alumni.alumni_id) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    // Generate initials
    function getInitials(name) {
        if (!name) return "A";

        return name.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word[0].toUpperCase())
            .join("");
    }

    try {

        // Fetch profile from Flask backend
        const response = await fetch(
            `${API_BASE_URL}/api/alumni/profile/${alumni.alumni_id}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load profile.");
        }

        const profile = result.profile;
        // Update profile completion status
const profileStatus = document.getElementById("profileStatus");

if (profileStatus) {
    const requiredFields = [
        profile.name,
        profile.email,
        profile.phone,
        profile.course,
        profile.passingYear,
        profile.prn
    ];

    const isProfileComplete = requiredFields.every(
        field => field && String(field).trim() !== ""
    );

    profileStatus.textContent = isProfileComplete
        ? "Complete"
        : "Incomplete";
}
// Update alumni verification status
const verificationBadge = document.getElementById("verificationBadge");

if (verificationBadge) {
    const status = (profile.verification_status || "Pending").toLowerCase();

    if (status === "verified") {
        verificationBadge.textContent = "✓ Verified Alumni";
    } else if (status === "rejected") {
        verificationBadge.textContent = "✕ Verification Rejected";
    } else {
        verificationBadge.textContent = "⏳ Verification Pending";
    }
}
        // Update localStorage with latest profile
        alumni = {
            ...alumni,
            name: profile.name,
            email: profile.email,
            course: profile.course,
            passingYear: profile.passingYear
        };

        localStorage.setItem(
            "campusconnectLoggedInAlumni",
            JSON.stringify(alumni)
        );

        // Header details
        document.getElementById("headerUserName").textContent =
            profile.name;

        document.getElementById("headerAvatar").textContent =
            getInitials(profile.name);

        // Welcome section
        document.getElementById("welcomeName").textContent =
            profile.name;

        // Professional snapshot
        document.getElementById("summaryName").textContent =
            profile.name;

        document.getElementById("summaryEmail").textContent =
            profile.email || "Not provided";

        document.getElementById("summaryCourse").textContent =
            profile.course || "Not provided";

        document.getElementById("summaryYear").textContent =
            profile.passingYear || "Not provided";

        // Latest work designation
        const experiences = profile.workExperiences || [];

        const latestExperience =
            experiences.length > 0
                ? experiences[experiences.length - 1]
                : null;

        document.getElementById("summaryRole").textContent =
            latestExperience?.designation || "Alumni Member";

        // Profile avatar
        document.getElementById("profileAvatar").textContent =
            getInitials(profile.name);

        console.log("Dashboard profile loaded successfully.");

    } catch (error) {

        console.error("Dashboard Error:", error);
        alert("Unable to load dashboard profile: " + error.message);

    }
        // Load upcoming events from backend
    async function loadUpcomingEvents() {

        const eventsList = document.getElementById("upcomingEventsList");
        const eventCount = document.getElementById("upcomingEventCount");

        if (!eventsList) return;

        try {
            const response = await fetch(`${API_BASE_URL}/api/events`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to load events.");
            }

            const events = result.events || [];

            if (eventCount) {
                eventCount.textContent = events.length;
            }

            eventsList.innerHTML = "";

            if (events.length === 0) {
                eventsList.textContent = "No upcoming events available.";
                return;
            }

            events.forEach(function (event) {

                const eventItem = document.createElement("div");
                eventItem.className = "event-item";

                const date = (event.event_date || "").split("-");
                const day = date[2] || "";
                const month = date[1]
                    ? new Date(2000, Number(date[1]) - 1).toLocaleString("en", { month: "short" }).toUpperCase()
                    : "";

                const eventDate = document.createElement("div");
                eventDate.className = "event-date";

                const dayHeading = document.createElement("h2");
                dayHeading.textContent = day;

                const monthSpan = document.createElement("span");
                monthSpan.textContent = month;

                eventDate.append(dayHeading, monthSpan);

                const eventInfo = document.createElement("div");
                eventInfo.className = "event-info";

                const eventTitle = document.createElement("h3");
                eventTitle.textContent = event.title || "Untitled Event";

                const eventDetails = document.createElement("p");
                eventDetails.textContent =
                    `${event.venue || "Venue TBA"} · ${event.event_time || "Time TBA"}`;

                eventInfo.append(eventTitle, eventDetails);

                const eventStatus = document.createElement("span");
                eventStatus.className = "event-status";
                eventStatus.textContent = event.status || "Upcoming";

                eventItem.append(eventDate, eventInfo, eventStatus);
                eventsList.appendChild(eventItem);
            });

        } catch (error) {
            console.error("Upcoming Events Error:", error);
            eventsList.textContent = "Unable to load upcoming events.";
        }
    }

    loadUpcomingEvents();

});

