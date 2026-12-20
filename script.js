
document.addEventListener("DOMContentLoaded", function () {

  // WELCOME SCREEN
  const welcomeScreen = document.getElementById("welcomeScreen");
  const getStarted = document.getElementById("getStarted");

  getStarted.addEventListener("click", function () {
    welcomeScreen.style.opacity = "0";
    setTimeout(() => welcomeScreen.classList.add("hidden"), 400);
  });

  // PAGE NAVIGATION
  const navButtons = document.querySelectorAll(".nav-btn");
  const pages = document.querySelectorAll(".page");

  function showPage(pageId) {
    pages.forEach(page => page.classList.remove("active"));
    navButtons.forEach(button => button.classList.remove("active"));

    document.getElementById(pageId).classList.add("active");

    const activeButton = document.querySelector(
      `.nav-btn[data-page="${pageId}"]`
    );

    if (activeButton) activeButton.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      showPage(button.dataset.page);
    });
  });

  document.getElementById("homeButton").addEventListener("click", () => {
    showPage("home");
  });

  // CONTACT MANAGEMENT
  const contactForm = document.getElementById("contactForm");
  const contactList = document.getElementById("contactList");
  const nameInput = document.getElementById("contactName");
  const phoneInput = document.getElementById("contactPhone");
  const saveButton = document.getElementById("saveContactButton");

  let contacts = [];

  try {
    const savedContacts = localStorage.getItem("abhayaContacts") ||
      localStorage.getItem("safeherContacts");

    contacts = savedContacts ? JSON.parse(savedContacts) : [];

    if (!Array.isArray(contacts)) contacts = [];
  } catch (error) {
    contacts = [];
  }

  let editingId = null;

  function saveContacts() {
    try {
      localStorage.setItem("abhayaContacts", JSON.stringify(contacts));
    } catch (error) {
      alert("Unable to save contacts on this device.");
    }
  }

  function renderContacts() {
    contactList.replaceChildren();

    if (contacts.length === 0) {
      const message = document.createElement("p");
      message.className = "empty-message";
      message.textContent = "No trusted contacts added yet.";
      contactList.appendChild(message);
      return;
    }

    contacts.forEach(contact => {
      const item = document.createElement("div");
      item.className = "contact-item";

      const details = document.createElement("div");
      details.className = "contact-details";

      const name = document.createElement("strong");
      name.textContent = contact.name;

      const phone = document.createElement("small");
      phone.textContent = contact.phone;

      details.append(name, phone);

      const actions = document.createElement("div");
      actions.className = "contact-actions";

      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => editContact(contact.id));

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete-contact";
      deleteButton.addEventListener("click", () => deleteContact(contact.id));

      actions.append(editButton, deleteButton);
      item.append(details, actions);
      contactList.appendChild(item);
    });
  }

  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.replace(/\D/g, "");

    if (!name) {
      alert("Please enter a contact name.");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (editingId !== null) {
      contacts = contacts.map(contact =>
        contact.id === editingId
          ? { ...contact, name, phone }
          : contact
      );
      editingId = null;
      saveButton.textContent = "Add Contact";
    } else {
      if (contacts.length >= 5) {
        alert("You can add up to 5 trusted contacts.");
        return;
      }

      contacts.push({
        id: Date.now(),
        name,
        phone
      });
    }

    saveContacts();
    renderContacts();
    contactForm.reset();
  });

  function editContact(id) {
    const contact = contacts.find(item => item.id === id);
    if (!contact) return;

    nameInput.value = contact.name;
    phoneInput.value = contact.phone;
    editingId = id;
    saveButton.textContent = "Update Contact";

    showPage("contacts");
    nameInput.focus();
  }

  function deleteContact(id) {
    if (!confirm("Are you sure you want to delete this contact?")) return;

    contacts = contacts.filter(contact => contact.id !== id);

    if (editingId === id) {
      editingId = null;
      contactForm.reset();
      saveButton.textContent = "Add Contact";
    }

    saveContacts();
    renderContacts();
  }

  renderContacts();

  // SOS EMERGENCY
  const sosModal = document.getElementById("sosModal");

  document.getElementById("sosButton").addEventListener("click", () => {
    sosModal.classList.add("show");
  });

  function closeSosModal() {
    sosModal.classList.remove("show");
  }

  document.getElementById("closeSosModal").addEventListener("click", closeSosModal);
  document.getElementById("cancelSos").addEventListener("click", closeSosModal);

  document.getElementById("confirmSos").addEventListener("click", function () {
    closeSosModal();

    if (contacts.length === 0) {
      alert("Please add at least one trusted contact first. You can also call 112 directly.");
      showPage("contacts");
      return;
    }

    if (!navigator.geolocation) {
      alert("Location is not supported by this browser. You can still prepare an SOS message without a location.");
      prepareSOS(null);
      return;
    }

    alert("Requesting your location. Please allow location access if you want to include it.");

    navigator.geolocation.getCurrentPosition(
      position => {
        const location =
          `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
        prepareSOS(location);
      },
      () => {
        alert("Location unavailable or permission denied. You can still prepare an SOS message without location.");
        prepareSOS(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      }
    );
  });

  function prepareSOS(location) {
    const message = location
      ? `EMERGENCY ALERT! I may need assistance. My current location is: ${location}. Please contact me or help me.`
      : "EMERGENCY ALERT! I may need assistance. Please contact me as soon as possible.";

    const encodedMessage = encodeURIComponent(message);

    let options = "";

    contacts.forEach(contact => {
      const whatsappNumber = "91" + contact.phone;

      options +=
        `${contact.name}: https://wa.me/${whatsappNumber}?text=${encodedMessage}\n\n`;
    });

    const smsMessage = message;

    const smsLinks = contacts.map(contact => {
      return `sms:+91${contact.phone}?body=${encodeURIComponent(smsMessage)}`;
    });

    const useWhatsApp = confirm(
      "SOS message prepared.\n\nOK = Open WhatsApp for the first trusted contact.\nCancel = Open SMS for the first trusted contact."
    );

    if (useWhatsApp) {
      window.open(
        `https://wa.me/91${contacts[0].phone}?text=${encodedMessage}`,
        "_blank"
      );
    } else {
      window.location.href = smsLinks[0];
    }

    console.log("Prepared contact options:\n" + options);
  }

  // SIREN
  let audioContext = null;
  let oscillator = null;
  let sirenActive = false;

  const sirenButton = document.getElementById("sirenButton");
  const sirenText = document.getElementById("sirenText");

  function stopSiren() {
    if (oscillator) {
      try {
        oscillator.stop();
      } catch (error) {}
      oscillator = null;
    }

    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }

    sirenActive = false;
    sirenText.textContent = "Activate Siren";
  }

  sirenButton.addEventListener("click", async function () {
    if (sirenActive) {
      stopSiren();
      return;
    }

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        alert("Audio is not supported by this browser.");
        return;
      }

      audioContext = new AudioContextClass();
      await audioContext.resume();

      oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
      gain.gain.setValueAtTime(0.12, audioContext.currentTime);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();

      sirenActive = true;
      sirenText.textContent = "Stop Siren";
    } catch (error) {
      alert("Unable to play siren on this device.");
      stopSiren();
    }
  });

  // FAKE CALL SIMULATION
  const fakeCallScreen = document.getElementById("fakeCallScreen");

  document.getElementById("fakeCallButton").addEventListener("click", () => {
    fakeCallScreen.classList.add("show");
  });

  function closeFakeCall() {
    fakeCallScreen.classList.remove("show");
  }

  document.getElementById("declineCall").addEventListener("click", closeFakeCall);
  document.getElementById("acceptCall").addEventListener("click", closeFakeCall);

});
