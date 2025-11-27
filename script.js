// Simple frontend-only data store using localStorage

let users = [];
let orgs = [];
let chats = [];

let currentOrgId = null;
let currentChatUserId = null;

// ---------- Helpers for LocalStorage ----------
function loadData() {
  users = JSON.parse(localStorage.getItem("sc_users") || "[]");
  orgs = JSON.parse(localStorage.getItem("sc_orgs") || "[]");
  chats = JSON.parse(localStorage.getItem("sc_chats") || "[]");

  if (orgs.length > 0) {
    currentOrgId = orgs[orgs.length - 1].id; // last org = active
  }
}

function saveData() {
  localStorage.setItem("sc_users", JSON.stringify(users));
  localStorage.setItem("sc_orgs", JSON.stringify(orgs));
  localStorage.setItem("sc_chats", JSON.stringify(chats));
}

function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ---------- UI Helpers ----------
function switchSection(sectionId) {
  document.querySelectorAll(".section").forEach(sec => {
    sec.classList.remove("active-section");
  });
  document.getElementById(sectionId).classList.add("active-section");
}

function showCurrentOrgLabels() {
  const label = document.getElementById("current-org-label");
  const chatLabel = document.getElementById("chat-org-label");
  const org = orgs.find(o => o.id === currentOrgId);
  if (org) {
    label.textContent = org.name;
    chatLabel.textContent = org.name;
  } else {
    label.textContent = "None";
    chatLabel.textContent = "None";
  }
}

function addNotification(text) {
  const area = document.getElementById("notification-area");
  const div = document.createElement("div");
  div.className = "notification";
  div.textContent = text;
  area.prepend(div);
}

// ---------- Renderers ----------
function renderUsersList() {
  const container = document.getElementById("user-list");
  container.innerHTML = "";
  if (users.length === 0) {
    container.innerHTML = "<p class='info-text'>No users registered yet.</p>";
    return;
  }
  users.forEach(u => {
    const card = document.createElement("div");
    card.className = "card";

    const header = document.createElement("div");
    header.className = "card-header";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = u.name ? u.name[0].toUpperCase() : "?";

    const titleWrap = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.textContent = u.name;
    const emailEl = document.createElement("div");
    emailEl.className = "info-text";
    emailEl.textContent = u.email;

    titleWrap.appendChild(nameEl);
    titleWrap.appendChild(emailEl);

    header.appendChild(avatar);
    header.appendChild(titleWrap);

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML = `
      <p><strong>Phone:</strong> ${u.phone}</p>
      <p><strong>Address:</strong> ${u.address || "-"}</p>
      <p><strong>Skills:</strong> ${u.skills}</p>
    `;

    card.appendChild(header);
    card.appendChild(body);
    container.appendChild(card);
  });
}

function renderSearchResults(list) {
  const container = document.getElementById("search-results");
  container.innerHTML = "";
  if (list.length === 0) {
    container.innerHTML = "<p class='info-text'>No matching users found.</p>";
    return;
  }

  list.forEach(u => {
    const card = document.createElement("div");
    card.className = "card";

    const header = document.createElement("div");
    header.className = "card-header";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = u.name ? u.name[0].toUpperCase() : "?";

    const titleWrap = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.textContent = u.name;
    const emailEl = document.createElement("div");
    emailEl.className = "info-text";
    emailEl.textContent = u.email;

    titleWrap.appendChild(nameEl);
    titleWrap.appendChild(emailEl);

    header.appendChild(avatar);
    header.appendChild(titleWrap);

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML = `
      <p><strong>Phone:</strong> ${u.phone}</p>
      <p><strong>Address:</strong> ${u.address || "-"}</p>
      <p><strong>Skills:</strong> ${u.skills}</p>
    `;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const btnSelect = document.createElement("button");
    btnSelect.className = "primary-btn";
    btnSelect.textContent = "Select (Send Email/SMS)";
    btnSelect.onclick = () => handleSelectUser(u);

    const btnChat = document.createElement("button");
    btnChat.className = "secondary-btn";
    btnChat.textContent = "Open Chat";
    btnChat.onclick = () => {
      currentChatUserId = u.id;
      document.getElementById("chat-user-select").value = String(u.id);
      switchSection("chat-section");
      renderChatMessages();
    };

    actions.appendChild(btnSelect);
    actions.appendChild(btnChat);

    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(actions);
    container.appendChild(card);
  });
}

function renderChatUserSelect() {
  const select = document.getElementById("chat-user-select");
  const current = select.value;
  select.innerHTML = `<option value="">-- Choose a user --</option>`;
  users.forEach(u => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = `${u.name} (${u.skills})`;
    select.appendChild(opt);
  });
  if (current) {
    select.value = current;
    currentChatUserId = current ? Number(current) : null;
  }
}

function renderChatMessages() {
  const container = document.getElementById("chat-messages");
  container.innerHTML = "";

  const org = orgs.find(o => o.id === currentOrgId);
  const user = users.find(u => u.id === currentChatUserId);

  if (!org || !user) {
    container.innerHTML =
      "<p class='info-text'>Select an organisation and a user to view chat.</p>";
    return;
  }

  const conv = chats.filter(
    c => c.orgId === org.id && c.userId === user.id
  );

  if (conv.length === 0) {
    container.innerHTML = "<p class='info-text'>No messages yet.</p>";
    return;
  }

  conv.forEach(msg => {
    const row = document.createElement("div");
    row.className = "chat-message-row";

    const bubble = document.createElement("div");
    bubble.className =
      "chat-bubble " +
      (msg.senderType === "org"
        ? "chat-bubble-org"
        : "chat-bubble-user");

    const meta = document.createElement("div");
    meta.className = "chat-meta";
    const senderName = msg.senderType === "org" ? org.name : user.name;
    const time = new Date(msg.timestamp).toLocaleTimeString();
    meta.textContent = `${senderName} • ${time}`;

    const text = document.createElement("div");
    text.textContent = msg.message;

    bubble.appendChild(meta);
    bubble.appendChild(text);

    row.appendChild(bubble);
    container.appendChild(row);
  });

  container.scrollTop = container.scrollHeight;
}

// ---------- Actions ----------
function handleSelectUser(user) {
  const org = orgs.find(o => o.id === currentOrgId);
  if (!org) {
    alert("Please register an organisation first.");
    return;
  }

  // Simulated email & SMS (frontend cannot send real SMS/email)
  const message = `Organisation "${org.name}" has selected user "${user.name}". (Simulated Email & SMS sent to ${user.email} / ${user.phone})`;
  addNotification(message);

  // Optional: also show mailto link in alert for demo
  const mailTo = `mailto:${user.email}?subject=You have been selected&body=Dear ${encodeURIComponent(
    user.name
  )},%0D%0A%0D%0AYou have been selected by ${encodeURIComponent(
    org.name
  )}. Please contact us for further details.%0D%0A%0D%0ARegards,%0D%0A${encodeURIComponent(
    org.name
  )}`;
  console.log("Email link for demo:", mailTo);
  alert(
    `Simulated: Email & SMS sent to ${user.name}.\n\n(For real project, backend would use email/SMS APIs.)`
  );
}

function handleSendChatMessage() {
  const org = orgs.find(o => o.id === currentOrgId);
  const user = users.find(u => u.id === currentChatUserId);
  if (!org || !user) {
    alert("Please ensure an organisation and user are selected.");
    return;
  }

  const textArea = document.getElementById("chat-input");
  const messageText = textArea.value.trim();
  if (!messageText) return;

  const senderType = document.querySelector(
    'input[name="senderType"]:checked'
  ).value;

  const msg = {
    id: generateId(),
    orgId: org.id,
    userId: user.id,
    senderType,
    message: messageText,
    timestamp: new Date().toISOString()
  };

  chats.push(msg);
  saveData();
  textArea.value = "";
  renderChatMessages();
}

// ---------- Event Listeners ----------
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  renderUsersList();
  renderChatUserSelect();
  showCurrentOrgLabels();

  // Navigation
  document.querySelectorAll(".nav-buttons button").forEach(btn => {
    btn.addEventListener("click", () => {
      const sec = btn.getAttribute("data-section");
      switchSection(sec);
      if (sec === "chat-section") {
        renderChatUserSelect();
        renderChatMessages();
      }
    });
  });

  // User form
  document
    .getElementById("user-form")
    .addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("user-name").value.trim();
      const email = document.getElementById("user-email").value.trim();
      const phone = document.getElementById("user-phone").value.trim();
      const address = document.getElementById("user-address").value.trim();
      const photo = document.getElementById("user-photo").value.trim();
      const skills = document.getElementById("user-skills").value.trim();

      if (!name || !email || !phone || !skills) {
        alert("Please fill all required fields.");
        return;
      }

      const newUser = {
        id: generateId(),
        name,
        email,
        phone,
        address,
        photoUrl: photo,
        skills
      };
      users.push(newUser);
      saveData();
      renderUsersList();
      renderChatUserSelect();
      e.target.reset();
      alert("User registered successfully!");
    });

  // Organisation form
  document
    .getElementById("org-form")
    .addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("org-name").value.trim();
      const email = document.getElementById("org-email").value.trim();
      const phone = document.getElementById("org-phone").value.trim();
      const address = document.getElementById("org-address").value.trim();

      if (!name || !email || !phone) {
        alert("Please fill all required fields.");
        return;
      }

      const newOrg = {
        id: generateId(),
        name,
        email,
        phone,
        address
      };
      orgs.push(newOrg);
      currentOrgId = newOrg.id;
      saveData();
      showCurrentOrgLabels();
      e.target.reset();
      alert("Organisation saved and set as active!");
    });

  // Search users
  document
    .getElementById("btn-search-users")
    .addEventListener("click", () => {
      const query = document
        .getElementById("search-skills")
        .value.toLowerCase()
        .trim();
      if (!query) {
        renderSearchResults(users);
        return;
      }
      const tokens = query
        .split(",")
        .map(t => t.trim())
        .filter(Boolean);

      const results = users.filter(u => {
        const skillStr = (u.skills || "").toLowerCase();
        return tokens.every(t => skillStr.includes(t));
      });

      renderSearchResults(results);
    });

  // Chat user select
  document
    .getElementById("chat-user-select")
    .addEventListener("change", e => {
      const val = e.target.value;
      currentChatUserId = val ? Number(val) : null;
      renderChatMessages();
    });

  // Send chat message
  document
    .getElementById("btn-send-message")
    .addEventListener("click", handleSendChatMessage);
});
