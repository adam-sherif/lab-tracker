/* ================================================================
   script.js — StudyTrack: Study Progress Lab Tracker
   Covers: Labs 03, 04, 05, 06, 07, 08
   ================================================================ */


/* ================================================================
   LAB 06 & 07 (DOM): Access all elements using document.querySelector
   All element references stored in const (Lab 05: clean scoping)
   ================================================================ */
const labForm      = document.querySelector('#labForm');
const labName      = document.querySelector('#labName');
const labSubject   = document.querySelector('#labSubject');
const labStatus    = document.querySelector('#labStatus');
const labGrade     = document.querySelector('#labGrade');
const submitBtn    = document.querySelector('#submitBtn');
const cancelBtn    = document.querySelector('#cancelBtn');
const editBanner   = document.querySelector('#editBanner');
const formTitle    = document.querySelector('#formTitle');
const searchInput  = document.querySelector('#searchInput');
const filterStatus = document.querySelector('#filterStatus');
const cardsGrid    = document.querySelector('#cardsGrid');
const emptyState   = document.querySelector('#emptyState');
const themeToggle  = document.querySelector('#themeToggle');

// Stats display elements
const statTotal    = document.querySelector('#statTotal');
const statDone     = document.querySelector('#statDone');
const statProgress = document.querySelector('#statProgress');
const statAvg      = document.querySelector('#statAvg');


/* ================================================================
   LAB 05 (Functions & Scope): Module-level variables
   LAB 03 (JS Basics): Using let for mutable state
   ================================================================ */

// Tracks the ID of the lab currently being edited (null = not editing)
let editingId = null;


/* ================================================================
   LAB 08 (BOM): Load data from localStorage on startup.
   localStorage persists data across page refreshes.
   The stored value is a JSON string — we parse it back to an array.
   If no data exists yet, we default to an empty array.
   ================================================================ */
// LAB 05 (Functions): Arrow function with clean const/let scoping
const loadLabs = () => {
  const stored = localStorage.getItem('studytrack_labs'); // LAB 08: BOM localStorage
  return stored ? JSON.parse(stored) : [];
};

// LAB 03 (JS Basics): 'labs' is our main data array
let labs = loadLabs();


/* ================================================================
   HELPER: saveLabs
   LAB 08 (BOM): Saves the current labs array to localStorage.
   We JSON.stringify the array since localStorage only stores strings.
   ================================================================ */
const saveLabs = () => {
  localStorage.setItem('studytrack_labs', JSON.stringify(labs)); // LAB 08
};


/* ================================================================
   HELPER: getStatusLabel
   LAB 03 & 04 (JS Logic): Uses if/else to return a human-readable
   status string from the internal status key.
   LAB 05 (Functions): Arrow function
   ================================================================ */
const getStatusLabel = (status) => {
  if (status === 'completed')   return 'Completed';      // LAB 04: if/else logic
  else if (status === 'in-progress') return 'In Progress';
  else return 'Not Started';
};


/* ================================================================
   HELPER: formatDate
   LAB 03 (JS Basics): Uses a Date object and template literal
   LAB 05 (Functions): Arrow function
   ================================================================ */
const formatDate = (isoString) => {
  const d = new Date(isoString);
  // LAB 03 (JS Basics): Template literal using backticks
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};


/* ================================================================
   CORE FUNCTION: createCardHTML
   LAB 03 (JS Basics): Builds HTML string using template literals
   LAB 06 & 07 (DOM): Cards use data-id attributes so the Event
   Delegation listener can identify which lab was clicked.
   LAB 05 (Functions): Arrow function with parameters
   ================================================================ */
const createCardHTML = (lab, index) => {

  // LAB 03 (JS Basics): Compute grade bar width (or 0 if no grade)
  const gradeValue  = lab.grade !== null ? lab.grade : 0;
  const gradeDisplay = lab.grade !== null ? lab.grade : '—';
  const barWidth    = lab.grade !== null ? `${lab.grade}%` : '0%';

  // LAB 03 (JS Basics): Template literal building the full card HTML
  // NOTE: data-id and data-action attributes on buttons enable Event Delegation (Lab 06 & 07)
  return `
    <div class="lab-card" data-id="${lab.id}">

      <div class="card-top">
        <span class="card-number">#${String(index + 1).padStart(2, '0')}</span>
        <span class="status-badge ${lab.status}">${getStatusLabel(lab.status)}</span>
      </div>

      <div>
        <div class="card-name">${lab.name}</div>
        <div class="card-subject">${lab.subject}</div>
      </div>

      <div>
        <div class="card-grade">
          <span class="grade-num">${gradeDisplay}</span>
          ${lab.grade !== null ? '<span class="grade-denom">/ 100</span>' : ''}
        </div>
        <div class="grade-bar-track">
          <div class="grade-bar-fill" style="width: ${barWidth}"></div>
        </div>
      </div>

      <div class="card-date">Added: ${formatDate(lab.createdAt)}</div>

      <div class="card-actions">
        <!-- LAB 06 & 07: data-action and data-id used in Event Delegation handler -->
        <button class="btn-edit"   data-action="edit"   data-id="${lab.id}">✏ Edit</button>
        <button class="btn-delete" data-action="delete" data-id="${lab.id}">✕ Delete</button>
      </div>

    </div>
  `;
};


/* ================================================================
   CORE FUNCTION: renderCards
   LAB 03 & 04 (JS Logic): Filters with if/else, iterates with forEach
   LAB 06 & 07 (DOM): Builds and injects HTML into the DOM
   LAB 05 (Functions): Clean arrow function
   ================================================================ */
const renderCards = () => {

  // LAB 03 (JS Basics): Read current filter values into const variables
  const query  = searchInput.value.toLowerCase().trim();
  const status = filterStatus.value;

  // LAB 03 & 04: Filter labs array using if/else conditions
  const filtered = labs.filter(lab => {

    // Condition 1: Does the lab name OR subject match the search query?
    const matchesSearch =
      lab.name.toLowerCase().includes(query) ||
      lab.subject.toLowerCase().includes(query);

    // Condition 2: Does the status match, or is "all" selected?
    let matchesStatus;
    if (status === 'all') {
      matchesStatus = true;                    // LAB 04: if/else
    } else {
      matchesStatus = lab.status === status;
    }

    // Only keep labs that match BOTH conditions
    return matchesSearch && matchesStatus;
  });

  // LAB 06 & 07 (DOM): Clear existing cards before re-rendering
  cardsGrid.innerHTML = '';

  // LAB 04 (JS Logic): forEach loop to iterate over filtered results
  filtered.forEach((lab, index) => {
    // LAB 06 & 07 (DOM): Create a wrapper element and inject HTML
    const wrapper = document.createElement('div');
    wrapper.innerHTML = createCardHTML(lab, index);
    cardsGrid.appendChild(wrapper.firstElementChild); // append the card to the grid
  });

  // LAB 06 & 07 (DOM): Toggle empty state message visibility
  if (filtered.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
  }

  // Update the stats display
  updateStats();
};


/* ================================================================
   CORE FUNCTION: updateStats
   LAB 03 & 04 (JS Logic): Uses forEach + if/else to count statuses
   LAB 06 & 07 (DOM): Updates element text content
   LAB 05 (Functions): Arrow function
   ================================================================ */
const updateStats = () => {

  // LAB 03 (JS Basics): let variables for mutable counters
  let doneCount     = 0;
  let progressCount = 0;
  let gradeSum      = 0;
  let gradeCount    = 0;

  // LAB 04 (JS Logic): forEach loop with if/else to tally stats
  labs.forEach(lab => {
    if (lab.status === 'completed')        doneCount++;
    else if (lab.status === 'in-progress') progressCount++;

    // Only average labs that have a grade set
    if (lab.grade !== null) {
      gradeSum += lab.grade;
      gradeCount++;
    }
  });

  // LAB 06 & 07 (DOM): Update the DOM text content for each stat
  statTotal.textContent    = labs.length;
  statDone.textContent     = doneCount;
  statProgress.textContent = progressCount;

  // LAB 03 (JS Basics): Ternary expression for conditional display
  statAvg.textContent = gradeCount > 0
    ? `${(gradeSum / gradeCount).toFixed(1)}`
    : '—';
};


/* ================================================================
   CORE FUNCTION: handleFormSubmit
   LAB 06 & 07 (DOM): Handles the form submit event
   LAB 08 (BOM): Uses window.alert for validation errors
   LAB 08 (BOM): Saves to localStorage after add/edit
   LAB 05 (Functions): Arrow function
   ================================================================ */
const handleFormSubmit = (e) => {
  e.preventDefault(); // Prevent page refresh (Lab 06 & 07 requirement)

  // LAB 03 (JS Basics): Read form values into const variables
  const name    = labName.value.trim();
  const subject = labSubject.value.trim();
  const status  = labStatus.value;
  const grade   = labGrade.value !== '' ? parseInt(labGrade.value, 10) : null;

  /* ──────────────────────────────────────────────────────────────
     LAB 08 (BOM): window.alert for form validation errors
     LAB 04 (JS Logic): if/else validation chain
     ────────────────────────────────────────────────────────────── */
  if (name === '') {
    window.alert('⚠️ Please enter a Lab Name.');   // LAB 08: BOM alert
    labName.focus();
    return;
  }

  if (subject === '') {
    window.alert('⚠️ Please enter a Subject / Course name.'); // LAB 08
    labSubject.focus();
    return;
  }

  if (grade !== null && (grade < 0 || grade > 100)) {
    window.alert('⚠️ Grade must be between 0 and 100.');      // LAB 08
    labGrade.focus();
    return;
  }

  /* ──────────────────────────────────────────────────────────────
     LAB 04 (JS Logic): if/else to decide: are we EDITING or ADDING?
     ────────────────────────────────────────────────────────────── */
  if (editingId !== null) {
    // ── EDIT mode: find the existing lab and update its fields ──
    labs = labs.map(lab => {
      if (lab.id === editingId) {
        // LAB 03 (JS Basics): Spread operator + template literal for updated object
        return { ...lab, name, subject, status, grade };
      }
      return lab;
    });
    exitEditMode(); // Reset the form UI back to "add" mode

  } else {
    // ── ADD mode: create a new lab object ──

    // LAB 03 (JS Basics): Template literal for unique ID, Date object for timestamp
    const newLab = {
      id:        Date.now(),           // simple unique ID from timestamp
      name,
      subject,
      status,
      grade,
      createdAt: new Date().toISOString(),
    };

    labs.push(newLab); // add to array
  }

  saveLabs();   // LAB 08: persist to localStorage
  resetForm();
  renderCards();
};


/* ================================================================
   CORE FUNCTION: handleCardClick — EVENT DELEGATION
   LAB 06 & 07 (DOM): Instead of attaching listeners to each button,
   ONE listener on the parent #cardsGrid handles ALL button clicks.
   It checks e.target.dataset.action to decide what to do.
   ================================================================ */
const handleCardClick = (e) => {

  // Grab the action and id from the clicked element's data attributes
  const action = e.target.dataset.action;
  const id     = Number(e.target.dataset.id); // convert string to number

  // LAB 04 (JS Logic): if/else to handle different actions
  if (action === 'delete') {
    handleDelete(id);
  } else if (action === 'edit') {
    handleEdit(id);
  }
  // If click was on card but NOT on a button, do nothing
};


/* ================================================================
   FUNCTION: handleDelete
   LAB 08 (BOM): Uses window.confirm before deleting
   LAB 06 & 07 (DOM): Removes element from DOM without page refresh
   LAB 05 (Functions): Arrow function
   ================================================================ */
const handleDelete = (id) => {

  // LAB 08 (BOM): window.confirm — returns true if user clicks OK
  const confirmed = window.confirm('🗑️ Are you sure you want to delete this lab?');

  if (confirmed) {
    // LAB 04 (JS Logic): Filter out the deleted lab
    labs = labs.filter(lab => lab.id !== id);
    saveLabs();   // LAB 08: update localStorage
    renderCards(); // LAB 06 & 07: re-render without page refresh
  }
};


/* ================================================================
   FUNCTION: handleEdit
   LAB 06 & 07 (DOM): Pre-fills the form with existing data
   LAB 05 (Functions): Arrow function
   ================================================================ */
const handleEdit = (id) => {

  // LAB 03 & 04: find the lab by ID using Array.find
  const lab = labs.find(lab => lab.id === id);
  if (!lab) return; // safety check

  // Store the editing ID so handleFormSubmit knows we're in edit mode
  editingId = lab.id;

  // LAB 06 & 07 (DOM): Set form input values from the existing lab data
  labName.value    = lab.name;
  labSubject.value = lab.subject;
  labStatus.value  = lab.status;
  labGrade.value   = lab.grade !== null ? lab.grade : '';

  // Switch the UI into "edit mode"
  enterEditMode();

  // Scroll to the form so user can see it
  document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
};


/* ================================================================
   FUNCTION: enterEditMode / exitEditMode
   LAB 06 & 07 (DOM): Modifies DOM elements to signal edit mode
   LAB 05 (Functions): Arrow functions
   ================================================================ */
const enterEditMode = () => {
  editBanner.style.display  = 'block';   // show the banner
  cancelBtn.style.display   = 'block';   // show cancel button
  submitBtn.textContent     = '✔ Update Lab'; // change button text
  formTitle.textContent     = 'Edit Lab';
};

const exitEditMode = () => {
  editingId                 = null;
  editBanner.style.display  = 'none';
  cancelBtn.style.display   = 'none';
  submitBtn.textContent     = '+ Add Lab';
  formTitle.textContent     = 'Add New Lab';
};


/* ================================================================
   FUNCTION: resetForm
   LAB 06 & 07 (DOM): Clears all form inputs
   LAB 05 (Functions): Arrow function
   ================================================================ */
const resetForm = () => {
  labName.value    = '';
  labSubject.value = '';
  labStatus.value  = 'not-started';
  labGrade.value   = '';
  exitEditMode();
};


/* ================================================================
   FUNCTION: handleThemeToggle
   LAB 08 (BOM): Uses localStorage to remember the user's theme pref
   LAB 06 & 07 (DOM): Modifies the <html> element's data-theme attr
   LAB 05 (Functions): Arrow function
   ================================================================ */
const handleThemeToggle = () => {
  const html         = document.documentElement; // the <html> element
  const currentTheme = html.getAttribute('data-theme');

  // LAB 04 (JS Logic): if/else to flip the theme
  if (currentTheme === 'light') {
    html.setAttribute('data-theme', 'dark');
    localStorage.setItem('studytrack_theme', 'dark');  // LAB 08: persist
  } else {
    html.setAttribute('data-theme', 'light');
    localStorage.setItem('studytrack_theme', 'light'); // LAB 08
  }
};


/* ================================================================
   FUNCTION: loadSavedTheme
   LAB 08 (BOM): Reads the saved theme from localStorage on startup
   ================================================================ */
const loadSavedTheme = () => {
  const savedTheme = localStorage.getItem('studytrack_theme'); // LAB 08
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
};


/* ================================================================
   EVENT LISTENERS
   LAB 06 & 07 (DOM): All wired up with addEventListener
   ================================================================ */

// Form submit → add or update a lab
labForm.addEventListener('submit', handleFormSubmit);

// Cancel button → exit edit mode
cancelBtn.addEventListener('click', () => {
  resetForm();
  renderCards();
});

// LAB 06 & 07 (DOM): EVENT DELEGATION — one listener handles ALL card buttons
// Instead of adding a listener per card (which breaks for dynamically added cards),
// we listen on the static parent element and check e.target inside.
cardsGrid.addEventListener('click', handleCardClick);

// Search input → re-render filtered results on every keystroke
searchInput.addEventListener('input', renderCards);

// Status filter dropdown → re-render
filterStatus.addEventListener('change', renderCards);

// Dark mode toggle
themeToggle.addEventListener('click', handleThemeToggle);


/* ================================================================
   INIT: Run on page load
   ================================================================ */
loadSavedTheme(); // LAB 08: restore dark/light preference
renderCards();    // LAB 06 & 07: initial render from localStorage data
