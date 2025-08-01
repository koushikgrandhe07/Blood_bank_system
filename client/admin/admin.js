// admin/admin.js

// Ensure functions only load after DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  loadRequests();
  loadUsers();
  loadInventory();

  const addInventoryForm = document.getElementById("addInventoryForm");
  if (addInventoryForm) {
    addInventoryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(addInventoryForm);
      const body = Object.fromEntries(formData.entries());

      try {
        const res = await fetch("http://localhost:5000/api/admin/inventory", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(body),
        });

        const contentType = res.headers.get("content-type");

        if (!res.ok) {
          if (contentType && contentType.includes("application/json")) {
            const errorData = await res.json();
            throw new Error(errorData.message || "Failed to add inventory");
          } else {
            const text = await res.text();
            console.error("HTML error response:", text);
            throw new Error("Received HTML instead of JSON. Check backend.");
          }
        }

        alert("✅ Blood inventory updated!");
        addInventoryForm.reset();
        loadInventory();
      } catch (err) {
        alert("❌ Error: " + err.message);
      }
    });
  }
});

async function loadRequests() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/requests", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();

    const tbody = document.querySelector("#requestsTable tbody");
    tbody.innerHTML = "";

    data.forEach((req, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${req.userName}</td>
        <td>${req.bloodType}</td>
        <td>${req.location}</td>
        <td>${req.status}</td>
        <td>
          <button class="btn btn-success btn-sm me-2" onclick="updateRequestStatus('${
            req._id
          }', 'approved')">
            Approve
          </button>
          <button class="btn btn-danger btn-sm" onclick="updateRequestStatus('${
            req._id
          }', 'rejected')">
            Reject
          </button>
        </td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Failed to load requests:", err);
  }
}

async function updateRequestStatus(id, status) {
  try {
    const res = await fetch(`http://localhost:5000/api/admin/requests/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ status }),
    });

    if (!res.ok) throw new Error("Status update failed");
    loadRequests();
  } catch (err) {
    alert("❌ Error updating request status: " + err.message);
  }
}

async function loadUsers() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/users", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();

    const tbody = document.querySelector("#usersTable tbody");
    tbody.innerHTML = "";

    data.forEach((user) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.role}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Failed to load users:", err);
  }
}

async function loadInventory() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/inventory", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();

    const tbody = document.querySelector("#inventoryTable tbody");
    tbody.innerHTML = "";

    data.forEach((item) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${item.bloodType}</td>
        <td>${item.units}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteInventory('${item._id}')">
            <i class="bi bi-trash"></i> Delete
          </button>
        </td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Failed to load inventory:", err);
  }
}

async function deleteInventory(id) {
  if (!confirm("Are you sure you want to delete this entry?")) return;
  try {
    const res = await fetch(`http://localhost:5000/api/admin/inventory/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!res.ok) throw new Error("Failed to delete inventory");
    loadInventory();
  } catch (err) {
    alert("❌ Error deleting inventory: " + err.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || role !== "admin") {
    window.location.href = "index.html";
    return;
  }

  fetchPendingRequests();

  function fetchPendingRequests() {
    fetch("http://localhost:5000/api/admin/requests", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((requests) => {
        const tbody = document.querySelector("#requestsTable tbody");
        tbody.innerHTML = "";

        if (!Array.isArray(requests)) {
          console.error("Invalid response:", requests);
          return;
        }

        requests.forEach((req, index) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${req.userId?.name || "Unknown"}</td>
            <td>${req.bloodType}</td>
            <td>${req.location}</td>
            <td><span class="badge bg-warning">${req.status}</span></td>
            <td>
              <button class="btn btn-success btn-sm" onclick="approveRequest('${
                req._id
              }')">Approve</button>
              <button class="btn btn-danger btn-sm" onclick="rejectRequest('${
                req._id
              }')">Reject</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      })
      .catch((err) => {
        console.error("Error loading requests:", err);
      });
  }

  window.approveRequest = function (id) {
    fetch(`http://localhost:5000/api/admin/requests/${id}/approve`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || "Approved!");
        fetchPendingRequests(); // refresh list
      });
  };

  window.rejectRequest = function (id) {
    fetch(`http://localhost:5000/api/admin/requests/${id}/reject`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || "Rejected!");
        fetchPendingRequests(); // refresh list
      });
  };
});
