// Student Information and Enrollment System
// Collects student and enrollment data from one form and shows them together.

// ---------- Field definitions ----------
// One list drives validation, reading the form, and the record display,
// so each field is described only once.
const studentFields = [
  { id: "studentId", label: "Student ID" },
  { id: "fullName", label: "Full Name" },
  { id: "course", label: "Course" },
  { id: "yearLevel", label: "Year Level" }
];

const enrollmentFields = [
  { id: "subjectName", label: "Subject Name" },
  { id: "enrollmentStatus", label: "Enrollment Status", isStatus: true }
];

const allFields = [...studentFields, ...enrollmentFields];

// ---------- Page elements ----------
const enrollmentForm = document.getElementById("enrollmentForm");
const recordList = document.getElementById("recordList");

// Saved records (kept in memory; no database needed for this activity)
const records = [];

// ---------- Form helpers ----------

// Read the current value of every field into one object
function readFormValues() {
  const values = {};
  allFields.forEach(function (field) {
    values[field.id] = document.getElementById(field.id).value.trim();
  });
  return values;
}

// Show or clear the error message under a field
function setFieldError(fieldId, message) {
  document.getElementById(fieldId).classList.toggle("invalid", message !== "");
  document.getElementById(fieldId + "Error").textContent = message;
}

// Check whether a Student ID is already used by a saved record (ignores letter case)
function isDuplicateStudentId(studentId) {
  return records.some(function (record) {
    return record.studentId.toLowerCase() === studentId.toLowerCase();
  });
}

// Check required fields and that the Student ID is unique. Returns true if valid.
function validateForm(values) {
  let isValid = true;
  allFields.forEach(function (field) {
    const isMissing = values[field.id] === "";
    setFieldError(field.id, isMissing ? field.label + " is required." : "");
    if (isMissing) isValid = false;
  });

  // Student ID must not match an existing record
  if (values.studentId !== "" && isDuplicateStudentId(values.studentId)) {
    setFieldError("studentId", "This Student ID already exists. Please use a different one.");
    isValid = false;
  }
  return isValid;
}

// ---------- Display helpers ----------

// Build one separate card (heading + label/value rows) for a group of fields
function createSection(title, fields, values) {
  const section = document.createElement("section");
  section.className = "record-section";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const list = document.createElement("dl");
  fields.forEach(function (field) {
    const row = document.createElement("div");
    row.className = "row";

    const term = document.createElement("dt");
    term.textContent = field.label;

    const detail = document.createElement("dd");
    if (field.isStatus) {
      // Status gets a colored badge: green for Enrolled, yellow for Pending
      const badge = document.createElement("span");
      badge.className = "status status-" + values[field.id].toLowerCase();
      badge.textContent = values[field.id];
      detail.appendChild(badge);
    } else {
      detail.textContent = values[field.id];
    }

    row.append(term, detail);
    list.appendChild(row);
  });

  section.append(heading, list);
  return section;
}

// Build one record: two separate cards (student and enrollment) shown together
function createRecordCard(record) {
  const card = document.createElement("article");
  card.className = "record";
  card.append(
    createSection("STUDENT INFORMATION", studentFields, record),
    createSection("ENROLLMENT INFORMATION", enrollmentFields, record)
  );
  return card;
}

// Redraw the list of records (newest first)
function renderRecords() {
  recordList.replaceChildren();
  records.slice().reverse().forEach(function (record) {
    recordList.appendChild(createRecordCard(record));
  });
}

// ---------- Event handlers ----------

// Validate, save, and display the record when the form is submitted
function handleSubmit(event) {
  event.preventDefault();
  const values = readFormValues();
  if (!validateForm(values)) return;

  records.push(values);
  renderRecords();
  enrollmentForm.reset();
}

enrollmentForm.addEventListener("submit", handleSubmit);
s