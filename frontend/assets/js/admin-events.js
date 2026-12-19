
document.addEventListener("DOMContentLoaded", () => {

    const eventForm = document.getElementById("eventForm");
    const eventMessage = document.getElementById("eventMessage");
    const eventsList = document.getElementById("eventsList");

    function showMessage(message, success = false) {
        eventMessage.textContent = message;
        eventMessage.style.color = success ? "green" : "red";
    }

    // LOAD ALL EVENTS
    async function loadEvents() {
        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/events`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not load events");
            }

            const events = result.events || [];

            if (events.length === 0) {
                eventsList.textContent = "No events found.";
                return;
            }

            eventsList.innerHTML = events.map(event => `
                

<div class="event-item">
    <div class="event-info">
        <h3>${event.title}</h3>

        <p>${event.event_date} | ${event.event_time || ""}</p>
        <p>${event.venue || ""}</p>

        <p>
            <strong>Registrations:</strong>
            ${event.registered_count || 0} / ${event.capacity}
        </p>
    </div>

    <div class="event-actions">
        <button
            type="button"
            class="view-registrations-btn"
            data-event-id="${event.event_id}">
            View Registrations
        </button>

        <button
            type="button"
            class="edit-event-btn"
            data-event-id="${event.event_id}">
            Edit
        </button>

        <button
            type="button"
            class="delete-event-btn"
            data-event-id="${event.event_id}">
            Delete
        </button>
    </div>

    <div
        class="registrations-container"
        id="registrations-${event.event_id}"
        style="display:none;">
    </div>
</div>


            `).join("");

        } catch (error) {
            console.error("Load events error:", error);
            eventsList.textContent = "Unable to load events.";
        }
    }

    // CREATE NEW EVENT
    eventForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const formData = new FormData(eventForm);
        const data = Object.fromEntries(formData.entries());

        const editId = eventForm.dataset.editId;

try {
    const url = editId
        ? `${API_BASE_URL}/api/admin/events/${editId}`
        : `${API_BASE_URL}/api/admin/events`;

    const method = editId ? "PUT" : "POST";

    if (editId) {
        data.status = "Upcoming";
    }

    const response = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok || result.status !== "success") {
        throw new Error(result.message || "Operation failed");
    }

    showMessage(
        editId
            ? "Event updated successfully!"
            : "Event created successfully!",
        true
    );

    eventForm.reset();
    delete eventForm.dataset.editId;

    eventForm.querySelector('button[type="submit"]').textContent =
        "Create Event";

    await loadEvents();

} catch (error) {
    console.error("Event Save Error:", error);
    showMessage(error.message || "Unable to save event.");
}
    });
    // EDIT EVENT
eventsList.addEventListener("click", async (event) => {

    const button = event.target.closest(".edit-event-btn");

    if (!button) return;

    const eventId = button.dataset.eventId;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/events`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error("Unable to fetch event details");
        }

        const selectedEvent = result.events.find(
            item => Number(item.event_id) === Number(eventId)
        );

        if (!selectedEvent) {
            throw new Error("Event not found");
        }

        document.getElementById("title").value = selectedEvent.title;
        document.getElementById("description").value = selectedEvent.description || "";
        document.getElementById("event_date").value = selectedEvent.event_date;
        document.getElementById("event_time").value = selectedEvent.event_time || "";
        document.getElementById("venue").value = selectedEvent.venue || "";
        document.getElementById("registration_deadline").value =
            selectedEvent.registration_deadline || "";
        document.getElementById("capacity").value = selectedEvent.capacity || "";

        eventForm.dataset.editId = eventId;
        eventForm.querySelector('button[type="submit"]').textContent =
    "Update Event";

        showMessage("Event details loaded. Make changes and click Update.", true);

        eventForm.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        console.error("Edit Event Error:", error);
        showMessage(error.message);
    }
});

    // VIEW EVENT REGISTRATIONS
    eventsList.addEventListener("click", async (event) => {
        const button = event.target.closest(".view-registrations-btn");
        if (!button) return;

        const eventId = button.dataset.eventId;
        const container = document.getElementById(
            `registrations-${eventId}`
        );

        if (container.style.display === "block") {
            container.style.display = "none";
            button.textContent = "View Registrations";
            return;
        }

        button.disabled = true;
        button.textContent = "Loading...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/events/${eventId}/registrations`
            );

            const result = await response.json();

            if (!response.ok || result.status !== "success") {
                throw new Error(result.message || "Unable to load registrations");
            }

            const registrations = result.registrations || [];

            container.innerHTML = `
                <div class="registration-panel">
                    <h3>Registered Alumni (${result.count})</h3>

                    ${
                        registrations.length === 0
                        ? "<p>No alumni registered yet.</p>"
                        : `
                            <div class="registration-table-wrapper">
                                <table class="registration-table">
                                    <thead>
                                        <tr>
                                            <th>Sr. No.</th>
                                            <th>Alumni Name</th>
                                            <th>Email</th>
                                            <th>Registration Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${registrations.map((alumni, index) => `
                                            <tr>
                                                <td>${index + 1}</td>
                                                <td>${alumni.full_name}</td>
                                                <td>${alumni.email}</td>
                                                <td>${alumni.registered_at}</td>
                                                <td>
                                                    <span class="registration-status">
                                                        ${alumni.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        `).join("")}
                                    </tbody>
                                </table>
                            </div>
                        `
                    }
                </div>
            `;

            container.style.display = "block";
            button.textContent = "Hide Registrations";

        } catch (error) {
            console.error("Registrations Error:", error);
            container.innerHTML = `<p>${error.message}</p>`;
            container.style.display = "block";
        } finally {
            button.disabled = false;
        }
    });

    // DELETE EVENT
    eventsList.addEventListener("click", async (event) => {

        const button = event.target.closest(".delete-event-btn");

        if (!button) return;

        const eventId = button.dataset.eventId;

        if (!confirm("Are you sure you want to delete this event?")) {
            return;
        }

        button.disabled = true;
        button.textContent = "Deleting...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/events/${eventId}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok || result.status !== "success") {
                throw new Error(result.message || "Could not delete event.");
            }

            showMessage("Event deleted successfully!", true);

            await loadEvents();

        } catch (error) {
            console.error("Delete event error:", error);

            showMessage(error.message || "Unable to delete event.");

            button.disabled = false;
            button.textContent = "Delete";
        }
    });

    // INITIAL LOAD
    loadEvents();

});
