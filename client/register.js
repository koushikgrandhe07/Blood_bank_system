document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(registerForm);
    const { name, email, password, role } = Object.fromEntries(
      formData.entries()
    );

    // ✅ Basic validation
    if (!name || !email || !password || !role) {
      alert("⚠️ Please fill in all fields.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Registration successful! Redirecting to login...");
        window.location.href = "login.html";
      } else {
        // 🛑 Show server error or custom message
        alert(`❌ Registration failed: ${data.message || "Please try again."}`);
      }
    } catch (err) {
      console.error("🚨 Error during registration:", err);
      alert("❌ Something went wrong. Please try again later.");
    }
  });
});
