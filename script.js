// CarePoint - JavaScript for CO3 concepts

const doctorList = document.getElementById("doctorList");
const doctorSelect = document.getElementById("doctorSelect");
const doctorSearch = document.getElementById("doctorSearch");
const doctorStatus = document.getElementById("doctorStatus");
const appointmentForm = document.getElementById("appointmentForm");
const appointmentList = document.getElementById("appointmentList");
const formMessage = document.getElementById("formMessage");
const appointmentDate = document.getElementById("appointmentDate");

let doctors = [];
let appointments = JSON.parse(localStorage.getItem("carePointAppointments")) || [];

// Set the earliest selectable date to today.
const today = new Date().toISOString().split("T")[0];
appointmentDate.min = today;

// Fetch JSON data from the local doctors.json file.
async function loadDoctors() {
  try {
    const response = await fetch("doctors.json");

    if (!response.ok) {
      throw new Error("Could not load doctor information.");
    }

    doctors = await response.json();
    displayDoctors(doctors);
    fillDoctorOptions(doctors);
    doctorStatus.textContent = doctors.length + " doctors available.";
  } catch (error) {
    doctorStatus.textContent = "Doctor data could not be loaded. Run this project using Live Server.";
    console.error(error);
  }
}

// Display doctor cards using DOM manipulation and template literals.
function displayDoctors(doctorArray) {
  doctorList.innerHTML = "";

  if (doctorArray.length === 0) {
    doctorList.textContent = "No doctors found.";
    return;
  }

  doctorArray.forEach((doctor) => {
    const card = document.createElement("article");
    card.className = "doctor-card";

    // textContent is used for text instead of inserting user input as HTML.
    card.innerHTML = `
      <div class="doctor-avatar" aria-hidden="true">${doctor.name.charAt(0)}</div>
      <h3>${doctor.name}</h3>
      <p>${doctor.specialization}</p>
      <p>Experience: ${doctor.experience}</p>
      <p>Consultation fee: ₹${doctor.fee}</p>
      <button type="button" class="choose-doctor" data-doctor-id="${doctor.id}">
        Choose Doctor
      </button>
    `;

    doctorList.appendChild(card);
  });
}

// Fill the select element with doctor names.
function fillDoctorOptions(doctorArray) {
  doctorSelect.innerHTML = '<option value="">Choose a doctor</option>';

  doctorArray.forEach((doctor) => {
    const option = document.createElement("option");
    option.value = doctor.id;
    option.textContent = doctor.name + " - " + doctor.specialization;
    doctorSelect.appendChild(option);
  });
}

// Search doctors using the filter() array method.
doctorSearch.addEventListener("input", () => {
  const searchText = doctorSearch.value.toLowerCase();

  const filteredDoctors = doctors.filter((doctor) => {
    return doctor.name.toLowerCase().includes(searchText) ||
      doctor.specialization.toLowerCase().includes(searchText);
  });

  displayDoctors(filteredDoctors);
});

// Event delegation: one click listener handles all Choose Doctor buttons.
doctorList.addEventListener("click", (event) => {
  if (event.target.classList.contains("choose-doctor")) {
    const selectedId = Number(event.target.dataset.doctorId);
    doctorSelect.value = String(selectedId);
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  }
});

// Handle the appointment form submission.
appointmentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const patientName = document.getElementById("patientName").value.trim();
  const patientAge = Number(document.getElementById("patientAge").value);
  const patientPhone = document.getElementById("patientPhone").value.trim();
  const doctorId = Number(doctorSelect.value);
  const date = appointmentDate.value;
  const time = document.getElementById("appointmentTime").value;
  const reason = document.getElementById("reason").value.trim();

  const selectedDoctor = doctors.find((doctor) => doctor.id === doctorId);

  if (!selectedDoctor) {
    formMessage.textContent = "Please select a doctor.";
    return;
  }

  if (date < today) {
    formMessage.textContent = "Please select today or a future date.";
    return;
  }

  const newAppointment = {
    id: Date.now(),
    patientName,
    patientAge,
    patientPhone,
    doctorName: selectedDoctor.name,
    specialization: selectedDoctor.specialization,
    date,
    time,
    reason
  };

  appointments.push(newAppointment);
  saveAppointments();
  displayAppointments();

  formMessage.textContent = "Appointment booked successfully!";
  formMessage.classList.add("success-message");
  appointmentForm.reset();
  appointmentDate.min = today;
});

// Save appointment array in browser localStorage.
function saveAppointments() {
  localStorage.setItem("carePointAppointments", JSON.stringify(appointments));
}

// Display all saved appointments.
function displayAppointments() {
  appointmentList.innerHTML = "";

  if (appointments.length === 0) {
    appointmentList.innerHTML = '<p class="empty-message">No appointments booked yet.</p>';
    return;
  }

  appointments.forEach((appointment) => {
    const card = document.createElement("article");
    card.className = "appointment-card";

    card.innerHTML = `
      <h3>${appointment.patientName}</h3>
      <p><strong>Doctor:</strong> ${appointment.doctorName}</p>
      <p><strong>Specialization:</strong> ${appointment.specialization}</p>
      <p><strong>Date:</strong> ${appointment.date}</p>
      <p><strong>Time:</strong> ${appointment.time}</p>
      <button type="button" class="cancel-button" data-appointment-id="${appointment.id}">
        Cancel Appointment
      </button>
    `;

    appointmentList.appendChild(card);
  });
}

// Event delegation for dynamically created Cancel buttons.
appointmentList.addEventListener("click", (event) => {
  if (event.target.classList.contains("cancel-button")) {
    const appointmentId = Number(event.target.dataset.appointmentId);

    appointments = appointments.filter((appointment) => {
      return appointment.id !== appointmentId;
    });

    saveAppointments();
    displayAppointments();
  }
});

// Load initial data and existing appointments when page opens.
loadDoctors();
displayAppointments();
