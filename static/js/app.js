// Static preview of the Flask app. Data is kept in localStorage so the
// screens work without a server. The real app uses PostgreSQL (see app.py).
(function () {
  const STORAGE_KEY = "students_preview";

  const seed = [
    { id: 1, full_name: "Amina Yusuf", email: "amina@example.com", course: "Computer Science", created_at: "2024-09-01 10:00" },
    { id: 2, full_name: "Liam Chen", email: "liam@example.com", course: "Business Administration", created_at: "2024-09-02 14:30" },
    { id: 3, full_name: "Sofia Rossi", email: "sofia@example.com", course: "Graphic Design", created_at: "2024-09-03 09:15" }
  ];

  function load() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed.slice();
  }

  function save(students) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  let students = load();

  const views = {
    list: document.getElementById("view-list"),
    add: document.getElementById("view-add")
  };
  const rows = document.getElementById("rows");
  const empty = document.getElementById("empty");
  const tableWrap = document.getElementById("table-wrap");
  const count = document.getElementById("count");
  const flash = document.getElementById("flash");
  const form = document.getElementById("add-form");

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function showFlash(message, type) {
    flash.innerHTML = '<div class="flash flash-' + type + '">' + escapeHtml(message) + "</div>";
    setTimeout(() => { flash.innerHTML = ""; }, 3000);
  }

  function render() {
    rows.innerHTML = students.map(s =>
      "<tr>" +
        "<td>" + s.id + "</td>" +
        "<td>" + escapeHtml(s.full_name) + "</td>" +
        "<td>" + escapeHtml(s.email) + "</td>" +
        "<td>" + escapeHtml(s.course) + "</td>" +
        "<td>" + escapeHtml(s.created_at) + "</td>" +
        '<td class="actions"><button class="btn btn-danger btn-small" data-delete="' + s.id + '">Delete</button></td>' +
      "</tr>"
    ).join("");
    count.textContent = students.length + " total";
    const hasRows = students.length > 0;
    tableWrap.hidden = !hasRows;
    empty.hidden = hasRows;
  }

  function show(view) {
    views.list.hidden = view !== "list";
    views.add.hidden = view !== "add";
    if (view === "list") render();
  }

  document.addEventListener("click", function (event) {
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      event.preventDefault();
      show(nav.dataset.nav);
      return;
    }
    const del = event.target.closest("[data-delete]");
    if (del) {
      const id = Number(del.dataset.delete);
      if (!confirm("Delete this student?")) return;
      students = students.filter(s => s.id !== id);
      save(students);
      render();
      showFlash("Student deleted.", "success");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const data = new FormData(form);
    const full_name = String(data.get("full_name") || "").trim();
    const email = String(data.get("email") || "").trim().toLowerCase();
    const course = String(data.get("course") || "").trim();

    const errors = [];
    if (!full_name) errors.push("Full name is required.");
    if (!email || email.indexOf("@") === -1) errors.push("A valid email is required.");
    if (!course) errors.push("Course is required.");
    if (!errors.length && students.some(s => s.email === email)) {
      errors.push("A student with this email already exists.");
    }
    if (errors.length) {
      showFlash(errors.join(" "), "error");
      return;
    }

    const nextId = students.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const now = new Date();
    const stamp = now.toISOString().slice(0, 16).replace("T", " ");
    students.unshift({ id: nextId, full_name, email, course, created_at: stamp });
    save(students);
    form.reset();
    show("list");
    showFlash("Student registered successfully.", "success");
  });

  show("list");
})();
