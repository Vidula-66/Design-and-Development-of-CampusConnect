
/* =========================================
   CAMPUSCONNECT - ALUMNI PROFILE
   MySQL API Integration
   Multiple Work Experience
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = `${API_BASE_URL}/api/alumni/profile`;

    const profileForm = document.getElementById("profileForm");
    const profileMessage = document.getElementById("profileMessage");

    const experienceList = document.getElementById("experienceList");
    const addExperienceBtn = document.getElementById("addExperienceBtn");
    // Profile photo elements
const profilePhoto = document.getElementById("profilePhoto");
const profileAvatar = document.getElementById("profileAvatar");
const profilePhotoInput = document.getElementById("profilePhotoInput");
const uploadPhotoBtn = document.getElementById("uploadPhotoBtn");
const changePhotoBtn = document.getElementById("changePhotoBtn");
const removePhotoBtn = document.getElementById("removePhotoBtn");

const PHOTO_API = `${API_BASE_URL}/api/alumni`;

    const LOGIN_KEY = "campusconnectLoggedInAlumni";

    // Get logged-in alumni
    let loggedInAlumni = null;

    try {
        loggedInAlumni = JSON.parse(
            localStorage.getItem(LOGIN_KEY)
        );
    } catch (error) {
        console.error("Login data error:", error);
    }

    if (!loggedInAlumni || !loggedInAlumni.isLoggedIn ||
        !loggedInAlumni.alumni_id) {
        window.location.href = "login.html";
        return;
    }

    const alumniId = loggedInAlumni.alumni_id;

    let savedProfile = {};

    const fields = [
        "name",
        "email",
        "phone",
        "location",
        "course",
        "passingYear",
        "prn",
        "skills",
        "bio"
    ];

    // Generate initials
    function getInitials(name) {

        if (!name) return "AL";

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");
    }

    // Update profile header
    function updateProfileDisplay() {

        const name =
            savedProfile.name ||
            loggedInAlumni.name ||
            "Alumni";

        const firstExperience =
            savedProfile.workExperiences?.[0] || {};

        const designation =
            firstExperience.designation ||
            "Alumni Member";

        const profileDisplayName =
            document.getElementById("profileDisplayName");

        const profileDisplayRole =
            document.getElementById("profileDisplayRole");

        const profileAvatar =
            document.getElementById("profileAvatar");

        const headerUserName =
            document.getElementById("headerUserName");

        const headerAvatar =
            document.getElementById("headerAvatar");

        if (profileDisplayName) {
            profileDisplayName.textContent = name;
        }

        if (profileDisplayRole) {
            profileDisplayRole.textContent = designation;
        }

        if (profileAvatar) {
            profileAvatar.textContent = getInitials(name);
        }

        if (headerUserName) {
            headerUserName.textContent = name;
        }

        if (headerAvatar) {
            headerAvatar.textContent = getInitials(name);
        }
    }
  function displayProfilePhoto(photoFilename) {

    if (!profilePhoto || !profileAvatar) return;

    if (!photoFilename) {
        profilePhoto.removeAttribute("src");
        profilePhoto.style.display = "none";
        profileAvatar.style.display = "flex";

        if (uploadPhotoBtn) uploadPhotoBtn.style.display = "inline-block";
        if (changePhotoBtn) changePhotoBtn.style.display = "none";
        if (removePhotoBtn) removePhotoBtn.style.display = "none";
        
        return;
    }

    const imageUrl =
        `${PHOTO_API}/photo/${encodeURIComponent(photoFilename)}`;

    // Prevent old image events from affecting the new image
    profilePhoto.onload = null;
    profilePhoto.onerror = null;

    profilePhoto.style.display = "none";
    profileAvatar.style.display = "flex";

    profilePhoto.onload = function () {
        profilePhoto.style.display = "block";
        profileAvatar.style.display = "none";

        if (uploadPhotoBtn) uploadPhotoBtn.style.display = "none";
        if (changePhotoBtn) changePhotoBtn.style.display = "inline-block";
        if (removePhotoBtn) removePhotoBtn.style.display = "inline-block";

        console.log("Profile photo loaded:", imageUrl);
    };

    profilePhoto.onerror = function () {
        console.error("Photo loading failed:", imageUrl);

        profilePhoto.style.display = "none";
        profileAvatar.style.display = "flex";

        if (uploadPhotoBtn) uploadPhotoBtn.style.display = "inline-block";
        if (changePhotoBtn) changePhotoBtn.style.display = "none";
        if (removePhotoBtn) removePhotoBtn.style.display = "none";
    };

    profilePhoto.src = imageUrl;
}
    // Show message
    function showMessage(message, type) {

        if (!profileMessage) return;

        profileMessage.textContent = message;
        profileMessage.className = "form-message " + type;
    }

    // Get first experience card template
    const firstCard = experienceList?.querySelector(".experience-card");

    // Create experience card
    function createExperienceCard(data = {}) {

        if (!firstCard) return null;

        const card = firstCard.cloneNode(true);

        card.querySelectorAll("[data-field]").forEach(function (input) {

            const field = input.dataset.field;

            if (input.type === "checkbox") {
                input.checked = data[field] === true;
            } else {
                input.value = data[field] || "";
            }
        });

        // Add remove button
        const header = card.querySelector(".experience-card-header");

        if (header) {

            const removeBtn = document.createElement("button");

            removeBtn.type = "button";
            removeBtn.className = "remove-experience";
            removeBtn.textContent = "Remove";

            header.appendChild(removeBtn);
        }

        updateExperienceCard();

        return card;
    }

    // Update experience card heading and dates
    function updateExperienceCard() {

        if (!experienceList) return;

        const cards = experienceList.querySelectorAll(".experience-card");

        cards.forEach(function (card, index) {

            const heading = card.querySelector("h3");

            if (heading) {
                heading.textContent = "Experience " + (index + 1);
            }

            const currentCheckbox =
                card.querySelector('[data-field="current"]');

            const endDate =
                card.querySelector('[data-field="endDate"]');

            if (currentCheckbox && endDate) {

                endDate.disabled = currentCheckbox.checked;

                if (currentCheckbox.checked) {
                    endDate.value = "";
                }
            }
        });
    }

    // Add new experience
    if (addExperienceBtn && experienceList && firstCard) {

        addExperienceBtn.addEventListener("click", function () {

            const newCard = createExperienceCard();

            if (newCard) {
                experienceList.appendChild(newCard);
                updateExperienceCard();
            }
        });

        // Remove experience
        experienceList.addEventListener("click", function (event) {

            if (event.target.classList.contains("remove-experience")) {

                const cards =
                    experienceList.querySelectorAll(".experience-card");

                if (cards.length > 1) {

                    event.target.closest(".experience-card").remove();

                    updateExperienceCard();

                } else {

                    showMessage(
                        "At least one experience section is required.",
                        "error"
                    );
                }
            }
        });

        // Currently working checkbox
        experienceList.addEventListener("change", function (event) {

            if (event.target.dataset.field === "current") {
                updateExperienceCard();
            }
        });
    }

    // Collect experience details
    function collectExperiences() {

        const experiences = [];

        if (!experienceList) return experiences;

        experienceList.querySelectorAll(".experience-card").forEach(
            function (card) {

                const experience = {};

                card.querySelectorAll("[data-field]").forEach(
                    function (input) {

                        const field = input.dataset.field;

                        experience[field] =
                            input.type === "checkbox"
                                ? input.checked
                                : input.value.trim();
                    }
                );

                const hasData = Object.values(experience).some(
                    value => value !== "" && value !== false
                );

                if (hasData) {
                    experiences.push(experience);
                }
            }
        );

        return experiences;
    }

    // Load work experiences into form
    function loadExperiences() {

        if (!experienceList || !firstCard) return;

        const experiences = savedProfile.workExperiences || [];

        experienceList.innerHTML = "";

        if (experiences.length > 0) {

            experiences.forEach(function (experience) {

                const card = createExperienceCard(experience);

                if (card) {
                    experienceList.appendChild(card);
                }
            });

        } else {

            const card = createExperienceCard();

            if (card) {
                experienceList.appendChild(card);
            }
        }

        updateExperienceCard();
    }

    // Display profile information
    function loadProfileFields() {

        if (!profileForm) return;

        fields.forEach(function (field) {

            const input = profileForm.elements[field];

            if (input) {
                input.value = savedProfile[field] ?? "";
            }
        });

        loadExperiences();
        updateProfileDisplay();
    }

    // Fetch profile from MySQL
    async function loadProfile() {

        showMessage("Loading your profile...", "success");

        try {

            const response = await fetch(
                `${API_URL}/${alumniId}`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to load profile."
                );
            }

            savedProfile = result.profile;
            // Update verification status
const verificationBadge = document.getElementById("profileVerificationBadge");

if (verificationBadge) {
    const status = (savedProfile.verification_status || "Pending").toLowerCase();

    if (status === "verified") {
        verificationBadge.textContent = "✓ Verified Alumni";
    } else if (status === "rejected") {
        verificationBadge.textContent = "✕ Verification Rejected";
    } else {
        verificationBadge.textContent = "⏳ Verification Pending";
    }
}

            loadProfileFields();

            displayProfilePhoto(savedProfile.profile_photo);

            showMessage("Profile loaded successfully.", "success");

        } catch (error) {

            console.error("Profile Loading Error:", error);

            showMessage(
                error.message || "Unable to connect to server.",
                "error"
            );
        }
    }

    // Validate profile
    function validateProfile(data) {

        if (!data.name || data.name.trim().length < 2) {
            return "Please enter a valid full name.";
        }

        if (
            !data.email ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        ) {
            return "Please enter a valid email address.";
        }

        if (!/^[6-9]\d{9}$/.test(data.phone.trim())) {
            return "Please enter a valid 10-digit mobile number.";
        }

        if (
            !/^(19|20)\d{2}$/.test(data.passingYear.trim())
        ) {
            return "Please enter a valid passing year.";
        }

        return null;
    }

    // Save profile to MySQL
    if (profileForm) {

        profileForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const formData = new FormData(profileForm);

            const updatedProfile = {};

            fields.forEach(function (field) {

                updatedProfile[field] =
                    (formData.get(field) || "").toString().trim();
            });

            const error = validateProfile(updatedProfile);

            if (error) {
                showMessage(error, "error");
                return;
            }

            const workExperiences = collectExperiences();

            const submitButton = profileForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            showMessage("Saving your profile...", "success");

            try {

                const response = await fetch(
                    `${API_URL}/${alumniId}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            ...updatedProfile,
                            workExperiences: workExperiences
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Profile update failed."
                    );
                }

                // Update local profile after successful database save
                savedProfile = {
    ...savedProfile,
    ...updatedProfile,
    alumni_id: alumniId,
    workExperiences: workExperiences
};

                // Update login information
                loggedInAlumni = {
                    ...loggedInAlumni,
                    name: updatedProfile.name,
                    email: updatedProfile.email,
                    course: updatedProfile.course,
                    passingYear: updatedProfile.passingYear
                };

                localStorage.setItem(
                    LOGIN_KEY,
                    JSON.stringify(loggedInAlumni)
                );

                updateProfileDisplay();

                showMessage(
                    result.message || "Your profile has been updated successfully!",
                    "success"
                );

            } catch (error) {

                console.error("Profile Save Error:", error);

                showMessage(
                    error.message || "Unable to save profile.",
                    "error"
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    // Reset form using latest database information
    if (profileForm) {

        profileForm.addEventListener("reset", function (event) {

            event.preventDefault();

            loadProfile();
        });
    }
    // Open photo selector
if (uploadPhotoBtn && profilePhotoInput) {

    uploadPhotoBtn.addEventListener("click", function () {
        profilePhotoInput.click();
    });
}

if (changePhotoBtn && profilePhotoInput) {

    changePhotoBtn.addEventListener("click", function () {
        profilePhotoInput.click();
    });
}
// Remove profile photo
if (removePhotoBtn) {

    removePhotoBtn.addEventListener("click", async function () {

        const confirmRemove = confirm(
            "Are you sure you want to remove your profile photo?"
        );

        if (!confirmRemove) return;

        try {

            const response = await fetch(
                `${PHOTO_API}/remove-photo/${alumniId}`,
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to remove photo."
                );
            }

            savedProfile.profile_photo = "";

            displayProfilePhoto("");
            loggedInAlumni.profile_photo = "";

localStorage.setItem(
    LOGIN_KEY,
    JSON.stringify(loggedInAlumni)
);

            showMessage(
                "Profile photo removed successfully!",
                "success"
            );

        } catch (error) {

            console.error("Remove Photo Error:", error);

            showMessage(error.message, "error");
        }
    });
}


// Upload selected profile photo
if (profilePhotoInput) {

    profilePhotoInput.addEventListener("change", async function () {

        const file = profilePhotoInput.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage("Please select JPG, PNG or WEBP image.", "error");
            profilePhotoInput.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showMessage("Photo size must be less than 2 MB.", "error");
            profilePhotoInput.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("photo", file);

        showMessage("Uploading profile photo...", "success");

        try {

            const response = await fetch(
                `${PHOTO_API}/upload-photo/${alumniId}`,
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Photo upload failed.");
            }

            // Save the returned filename in the current profile object
            if (!result.photo_url) {
    throw new Error("Photo uploaded but image URL was not returned.");
}

const filename = result.photo_url.split("/").pop();

if (!filename) {
    throw new Error("Invalid profile photo URL.");
}

            savedProfile.profile_photo = filename;
            loggedInAlumni.profile_photo = filename;

localStorage.setItem(
    LOGIN_KEY,
    JSON.stringify(loggedInAlumni)
);

        // Display the newly uploaded image
            displayProfilePhoto(filename);

            showMessage(
                "Profile photo uploaded successfully!",
                "success"
            );

        } catch (error) {

            console.error("Photo Upload Error:", error);

            showMessage(
                error.message || "Unable to upload photo.",
                "error"
            );

        } finally {

            profilePhotoInput.value = "";
        }
    });
}
    // Load profile when page opens
    loadProfile();

});
