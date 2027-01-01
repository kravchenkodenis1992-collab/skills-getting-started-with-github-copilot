document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");
  const activityCards = new Map();

  function renderParticipants(activityCard, name, participants) {
    const content = activityCard.querySelector(".participants-content");

    if (participants.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.textContent = "No participants yet.";
      content.replaceChildren(emptyMessage);
      return;
    }

    const participantsList = document.createElement("ul");
    participantsList.setAttribute("role", "list");

    for (const email of participants) {
      const participant = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = email;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "participant-remove";
      removeButton.setAttribute("aria-label", `Unregister ${email} from ${name}`);
      removeButton.innerHTML = `
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
             stroke-linejoin="round">
          <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>
        </svg>
      `;
      removeButton.addEventListener("click", () => unregisterParticipant(activityCard, name, email));

      participant.append(label, removeButton);
      participantsList.appendChild(participant);
    }

    content.replaceChildren(participantsList);
  }

  function updateActivityCard(activityCard, name, { participants, spots_left }) {
    renderParticipants(activityCard, name, participants);
    activityCard.querySelector(".activity-availability").textContent = `${spots_left} spots left`;
  }

  function setRegistrationPending(activityCard, pending) {
    activityCard.setAttribute("aria-busy", String(pending));
    activityCard.querySelectorAll(".participant-remove").forEach((button) => {
      button.disabled = pending;
    });
  }

  async function unregisterParticipant(activityCard, name, email) {
    const errorMessage = activityCard.querySelector(".participant-error");
    setRegistrationPending(activityCard, true);
    errorMessage.textContent = "";

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(name)}/signup?email=${encodeURIComponent(email)}`,
        { method: "DELETE" }
      );
      const result = await response.json();

      if (!response.ok) {
        errorMessage.textContent = typeof result.detail === "string"
          ? result.detail
          : "Failed to unregister participant. Please try again.";
        return;
      }

      updateActivityCard(activityCard, name, result);
    } catch (error) {
      errorMessage.textContent = "Failed to unregister participant. Please try again.";
      console.error("Error unregistering participant:", error);
    } finally {
      setRegistrationPending(activityCard, false);
    }
  }

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft = details.max_participants - details.participants.length;

        activityCard.innerHTML = `
          <h4>${name}</h4>
          <p>${details.description}</p>
          <p><strong>Schedule:</strong> ${details.schedule}</p>
          <p><strong>Availability:</strong> <span class="activity-availability">${spotsLeft} spots left</span></p>
          <div class="activity-participants">
            <h5>Participants</h5>
            <div class="participants-content"></div>
            <p class="participant-error" role="alert"></p>
          </div>
        `;

        renderParticipants(activityCard, name, details.participants);

        activitiesList.appendChild(activityCard);
        activityCards.set(name, activityCard);

        // Add option to select dropdown
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = activitySelect.value;
    const activityCard = activityCards.get(activity);
    if (!activityCard || activityCard.getAttribute("aria-busy") === "true") {
      messageDiv.textContent = activityCard
        ? "Please wait for the current registration update to finish."
        : "Select an available activity.";
      messageDiv.className = "error";
      return;
    }

    setRegistrationPending(activityCard, true);
    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        updateActivityCard(activityCard, activity, result);
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }

      messageDiv.classList.remove("hidden");

      // Hide message after 5 seconds
      setTimeout(() => {
        messageDiv.classList.add("hidden");
      }, 5000);
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
      messageDiv.classList.remove("hidden");
      console.error("Error signing up:", error);
    } finally {
      setRegistrationPending(activityCard, false);
    }
  });

  // Initialize app
  fetchActivities();
});
