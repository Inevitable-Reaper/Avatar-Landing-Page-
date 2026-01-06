// Initialize intl-tel-input
const phoneInput = document.querySelector("#phone");

const iti = window.intlTelInput(phoneInput, {
  initialCountry: "auto",
  separateDialCode: true,
  geoIpLookup: function (callback) {
    fetch("https://ipapi.co/json")
      .then(res => res.json())
      .then(data => callback(data.country_code))
      .catch(() => callback("IN")); // fallback India
  },
  utilsScript:
    "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/18.2.1/js/utils.js",
});

document
  .getElementById("registerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    // Get full international phone number
    const phoneNumber = iti.getNumber();

    if (!iti.isValidNumber()) {
      alert("Please enter a valid phone number");
      return;
    }

    const data = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      phone: phoneNumber, // e.g. +91XXXXXXXXXX
      username: document.getElementById("username").value,
      password: document.getElementById("password").value,
    };

    const response = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
      window.location.href = "login.html";
    }
  });
