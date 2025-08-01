document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect if not donor
  if (!token || role !== "donor") {
    window.location.href = "../login.html";
    return;
  }

  // Fetch profile and eligibility on load
  fetchProfile();
  checkEligibility();

  const profileForm = document.getElementById("profileForm");
  const donationForm = document.getElementById("donationForm");

  // Submit profile form
  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(profileForm);
      const body = Object.fromEntries(formData.entries());

      try {
        const res = await fetch("http://localhost:5000/api/donor/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        });

        const data = await res.json();

        if (!res.ok)
          throw new Error(data.message || "Failed to update profile");

        alert("✅ Profile updated successfully!");
        checkEligibility(); // Automatically check eligibility after saving
      } catch (err) {
        alert("❌ Profile update failed: " + err.message);
      }
    });

    // When Save button is clicked, trigger form submit
    const saveBtn = document.getElementById("saveProfileBtn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        profileForm.requestSubmit(); // Trigger form submit
      });
    }
  }

  // Submit donation form
  if (donationForm) {
    donationForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(donationForm);
      const body = Object.fromEntries(formData.entries());

      try {
        const res = await fetch("http://localhost:5000/api/donor/donate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        });

        const data = await res.json();

        if (!res.ok)
          throw new Error(data.message || "Failed to schedule donation");

        alert("✅ Donation scheduled successfully!");
        donationForm.reset();
      } catch (err) {
        alert("❌ Donation scheduling failed: " + err.message);
      }
    });
  }
});

// Fetch donor profile
async function fetchProfile() {
  try {
    const res = await fetch("http://localhost:5000/api/donor/profile", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch profile");

    document.querySelector("input[name='name']").value = data.name || "";
    document.querySelector("input[name='age']").value = data.age || "";
    document.querySelector("input[name='bloodType']").value =
      data.bloodType || "";
  } catch (err) {
    alert("❌ Error fetching profile: " + err.message);
  }
}

// Check donor eligibility
async function checkEligibility() {
  try {
    const res = await fetch("http://localhost:5000/api/donor/eligibility", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to check eligibility");

    const msg = data.eligible
      ? `✅ You are eligible to donate. ${
          data.daysSinceLastDonation
            ? `(Last donated ${data.daysSinceLastDonation} days ago)`
            : ""
        }`
      : `❌ Not eligible to donate yet. (${data.reason})`;

    document.getElementById("eligibilityMsg").textContent = msg;
  } catch (err) {
    document.getElementById("eligibilityMsg").textContent =
      "⚠️ Eligibility check failed: " + err.message;
  }
}

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "../login.html";
}
