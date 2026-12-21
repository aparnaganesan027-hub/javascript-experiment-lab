// Sample data demonstrating Objects inside an Array
const DEFAULT_STUDENTS = [
  { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
  { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 },
  { id: 3, name: "Priya", subject: "Physics", mark: 76 },
  { id: 4, name: "Karan", subject: "Chemistry", mark: 65 }
];

let students = DEFAULT_STUDENTS.map((student) => ({ ...student }));

// DOM References
const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const subjectInput = document.getElementById("studentSubject");
const markInput = document.getElementById("studentMark");
const searchInput = document.getElementById("searchInput");
const recordsBody = document.getElementById("recordsBody");
const emptyState = document.getElementById("emptyState");
const statusBanner = document.getElementById("statusBanner");

const totalCountEl = document.getElementById("totalCount");
const averageMarkEl = document.getElementById("averageMark");
const highestMarkEl = document.getElementById("highestMark");
const topGradeEl = document.getElementById("topGrade");

const exportBtn = document.getElementById("exportBtn");
const importInput = document.getElementById("importInput");
const resetBtn = document.getElementById("resetBtn");

// 1. Functions: Reusable grade calculation
function getGrade(mark) {
  if (mark >= 90) return "A+";
  if (mark >= 80) return "A";
  if (mark >= 70) return "B";
  if (mark >= 60) return "C";
  if (mark >= 50) return "D";
  return "Needs practice";
}

function getGradeClass(grade) {
  if (grade === "A+" || grade === "A") return "top";
  if (grade === "Needs practice") return "needs-practice";
  return "";
}

// 2. Arrays: reduce() and Math.max() for statistics
function calculateAverage(list) {
  if (list.length === 0) return 0;
  const sum = list.reduce((total, student) => total + student.mark, 0);
  return sum / list.length;
}

function findHighestMark(list) {
  if (list.length === 0) return 0;
  return list.reduce(
    (max, student) => (student.mark > max ? student.mark : max),
    list[0].mark
  );
}

function getNextId() {
  if (students.length === 0) return 1;
  return Math.max(...students.map((s) => s.id)) + 1;
}

// 3. Strings: trim(), toLowerCase(), and includes()
function getFilteredStudents() {
  const searchText = searchInput.value.trim().toLowerCase();
  if (!searchText) return students;

  return students.filter((student) => {
    const nameMatch = student.name.toLowerCase().includes(searchText);
    const subjectMatch = student.subject.toLowerCase().includes(searchText);
    return nameMatch || subjectMatch;
  });
}

// UI Feedback Banner
let statusTimeout;
function showStatus(message, type = "info") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    statusBanner.classList.add("hidden");
  }, 4500);
}

// Safe HTML escaping for rendered text
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

// Render records table and update statistics
function renderStats(list) {
  totalCountEl.textContent = String(list.length);
  averageMarkEl.textContent = calculateAverage(list).toFixed(1);
  const highest = findHighestMark(list);
  highestMarkEl.textContent = String(highest);
  topGradeEl.textContent = list.length > 0 ? getGrade(highest) : "-";
}

function renderRecords(list) {
  recordsBody.innerHTML = "";

  if (list.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  list.forEach((student) => {
    const grade = getGrade(student.mark);
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${student.id}</td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(student.subject)}</td>
      <td>${student.mark}</td>
      <td><span class="grade-badge ${getGradeClass(grade)}">${grade}</span></td>
      <td class="text-right">
        <button class="btn btn-danger" type="button" data-id="${student.id}">
          Delete
        </button>
      </td>
    `;

    recordsBody.appendChild(row);
  });
}

function refreshView() {
  const filtered = getFilteredStudents();
  renderStats(filtered);
  renderRecords(filtered);
}

// 4. Add Record Handler (Object creation + Array push())
studentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const subject = subjectInput.value.trim();
  const mark = Number(markInput.value);

  if (!name || !subject) {
    showStatus("Please enter both student name and subject.", "error");
    return;
  }

  if (Number.isNaN(mark) || mark < 0 || mark > 100 || markInput.value.trim() === "") {
    showStatus("Please enter a valid mark between 0 and 100.", "error");
    return;
  }

  const newStudent = {
    id: getNextId(),
    name,
    subject,
    mark
  };

  students.push(newStudent);
  studentForm.reset();
  nameInput.focus();
  refreshView();
  showStatus(`Added record for ${newStudent.name}.`, "success");
});

// Search Handler
searchInput.addEventListener("input", () => {
  refreshView();
});

// Delete Handler (Event delegation + Array filter())
recordsBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const target = students.find((student) => student.id === id);
  students = students.filter((student) => student.id !== id);
  refreshView();

  if (target) {
    showStatus(`Deleted record for ${target.name}.`, "info");
  }
});

// 5. File Handling: Export JSON using Blob
exportBtn.addEventListener("click", () => {
  const jsonText = JSON.stringify(students, null, 2);
  const blob = new Blob([jsonText], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "student-records.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showStatus("Exported student-records.json successfully.", "success");
});

// Validation helper for imported JSON records
function isValidRecord(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    !Array.isArray(item) &&
    typeof item.name === "string" &&
    item.name.trim().length > 0 &&
    typeof item.subject === "string" &&
    item.subject.trim().length > 0 &&
    typeof item.mark === "number" &&
    Number.isFinite(item.mark) &&
    item.mark >= 0 &&
    item.mark <= 100
  );
}

// 5. File Handling: Import JSON using File API
importInput.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const records = JSON.parse(text);

    if (!Array.isArray(records) || records.length === 0) {
      throw new Error("File must contain a non-empty JSON array of student records.");
    }

    if (!records.every(isValidRecord)) {
      throw new Error(
        "Each record must have a valid name (string), subject (string), and mark (0-100)."
      );
    }

    students = records.map((record, index) => ({
      id: typeof record.id === "number" && Number.isFinite(record.id) ? record.id : index + 1,
      name: record.name.trim(),
      subject: record.subject.trim(),
      mark: record.mark
    }));

    searchInput.value = "";
    refreshView();
    showStatus(`Imported ${students.length} records from ${file.name}.`, "success");
  } catch (error) {
    showStatus(`Invalid JSON file: ${error.message}`, "error");
  } finally {
    importInput.value = "";
  }
});

// Reset Sample Data
resetBtn.addEventListener("click", () => {
  students = DEFAULT_STUDENTS.map((student) => ({ ...student }));
  searchInput.value = "";
  refreshView();
  showStatus("Sample student records restored.", "info");
});

// Initial render
refreshView();
