document.addEventListener("DOMContentLoaded", () => {
  fetchRequests();

  const form = document.getElementById("requestForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const body = Object.fromEntries(formData.entries());

    const res = await fetch("http://localhost:5000/api/recipient/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(body),
    });

    const result = await res.json();
    alert(result.message || "Request submitted!");
    fetchRequests();
    form.reset();
  });
});

async function fetchRequests() {
  const res = await fetch("http://localhost:5000/api/recipient/requests", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await res.json();
  const tbody = document.querySelector("#requestStatusTable tbody");
  tbody.innerHTML = "";

  data.forEach((req) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${req.bloodType}</td>
      <td>${req.location}</td>
      <td>${req.status}</td>
    `;
    tbody.appendChild(row);
  });
}

function logout() {
  localStorage.clear();
  window.location.href = "/login.html";
}
