document.getElementById("searchForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const { bloodType, location } = Object.fromEntries(formData.entries());

  try {
    const res = await fetch(`http://localhost:5000/api/blood/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bloodType, location }),
    });

    const data = await res.json();
    const tbody = document.querySelector("#resultsTable tbody");
    tbody.innerHTML = "";

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3">No matching results found.</td></tr>`;
    } else {
      data.forEach((row) => {
        tbody.innerHTML += `
          <tr>
            <td>${row.bloodType}</td>
            <td>${row.units}</td>
            <td>${row.location}</td>
          </tr>`;
      });
    }
  } catch (err) {
    alert("Error fetching blood data.");
    console.error(err);
  }
});
