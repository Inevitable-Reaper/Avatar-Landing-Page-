document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const response = await fetch("http://localhost:5000/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: document.getElementById("username").value,
      password: document.getElementById("password").value,
    }),
  });

  const data = await response.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "main.html"; 
  } else {
    alert(data.message || "Invalid Credentials");
  }
});
