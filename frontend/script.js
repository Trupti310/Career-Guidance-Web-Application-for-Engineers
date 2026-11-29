// ---------- Updated script.js (adds proficiency & 4-year planning + tracking) ----------

const previousPage = [];
const content = document.getElementById("content");
const popup = document.getElementById("popup");
const popupContent = document.getElementById("popup-content");

// ---------- Data (unchanged) ----------
const departments = {
    "Computer Science": ["Software Developer", "Data Scientist / Analyst", "Machine Learning Engineer", "Cybersecurity Analyst", "Cloud Solutions Architect"],
    "AI & Data Science": ["Machine Learning Engineer", "Data Scientist / Analyst", "NLP Engineer", "AI Research Scientist", "AI Ethics Specialist"],
    "AI & ML": ["Deep Learning Engineer", "NLP Engineer", "AI Robotics Engineer", "AI Research Scientist", "AI Ethics Specialist"],
    "Mechanical": ["Automotive Engineer", "Aerospace Engineer", "Manufacturing Engineer", "Energy Systems Engineer", "Robotics Engineer"],
    "Electronics & Communication": ["Embedded Systems Engineer", "Network / Telecom Engineer", "VLSI Design Engineer", "Control Systems Engineer", "Electronics Design Engineer"]
};

const skills = {
    "Software Developer": ["Learn DSA", "Master OOPs", "Build projects", "Internships", "Version Control (Git)"],
    "Data Scientist / Analyst": ["Python & R", "Statistics & Probability", "Data Cleaning", "Data Visualization", "Machine Learning"],
    "Machine Learning Engineer": ["Python & Libraries (NumPy, Pandas)", "ML Algorithms", "Deep Learning", "Projects on Kaggle", "Model Deployment"],
    "Cybersecurity Analyst": ["Networking Basics", "Ethical Hacking", "Penetration Testing", "Security Tools", "Certifications"],
    "Cloud Solutions Architect": ["Cloud Platforms (AWS/Azure/GCP)", "Networking & Security", "DevOps Basics", "Design Cloud Solutions", "Certifications"],
    "Deep Learning Engineer": ["Python & TensorFlow/PyTorch", "Neural Networks", "Projects", "Research", "Competitions"],
    "AI Robotics Engineer": ["Python/C++", "Robotics Basics", "AI Integration", "Projects", "Simulations"],
    "Automotive Engineer": ["CAD & Design", "Thermodynamics", "Mechanical Systems", "Projects", "Internships"],
    "Aerospace Engineer": ["Aerodynamics", "CAD & Simulation", "Materials", "Projects", "Internships"],
    "Manufacturing Engineer": ["Process Design", "Materials", "Lean Manufacturing", "Projects", "Internships"],
    "Energy Systems Engineer": ["Thermodynamics", "Renewable Energy", "Simulation Tools", "Projects", "Internships"],
    "Robotics Engineer": ["Mechanics & Electronics", "Programming Robots", "Simulation", "Projects", "Internships"],
    "Embedded Systems Engineer": ["C/C++", "Microcontrollers", "RTOS", "Projects", "Internships"],
    "Network / Telecom Engineer": ["Networking Basics", "Protocols", "Configuration", "Projects", "Certifications"],
    "VLSI Design Engineer": ["Digital Design", "HDL (Verilog/VHDL)", "Simulation", "Projects", "Internships"],
    "Control Systems Engineer": ["Mathematics", "Control Theory", "Simulations", "Projects", "Internships"],
    "Electronics Design Engineer": ["Circuit Design", "Simulation Tools", "PCB Design", "Projects", "Internships"]
};

const companies = [
    { name: "Google", icon: "https://cdn-icons-png.flaticon.com/512/270/270798.png", languages: ["Python", "C++", "Java"] },
    { name: "Microsoft", icon: "https://cdn-icons-png.flaticon.com/512/732/732221.png", languages: ["C#", "Python", "JavaScript"] },
    { name: "Amazon", icon: "https://cdn-icons-png.flaticon.com/512/732/732209.png", languages: ["Java", "Python", "C++"] },
    { name: "Facebook", icon: "https://cdn-icons-png.flaticon.com/512/733/733547.png", languages: ["PHP", "Python", "Hack"] },
    { name: "Apple", icon: "https://cdn-icons-png.flaticon.com/512/732/732245.png", languages: ["Swift", "Objective-C", "Python"] }
];

const courseLinks = `
<ul>

<li><a href="https://www.coursera.org/" target="_blank">Coursera</a></li>
<li><a href="https://www.udemy.com/" target="_blank">Udemy</a></li>
<li><a href="https://www.youtube.com/" target="_blank">YouTube</a></li>
<li><a href="https://www.tutedude.com/" target="_blank">Tutedude</a></li>
<li><a href="https://www.codewithharry.com//" target="_blank">CodeWithHarry</a></li>
</ul>
`;

// ---------- Progress storage helpers ----------
// localStorage key
const LS_KEY = "nj_progress";

// load progress object from localStorage
function loadProgress() {
    try {
        const raw = localStorage.getItem(LS_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        console.warn("Failed to parse progress from localStorage", e);
        return {};
    }
}

// save progress object to localStorage
function saveProgress(obj) {
    try {
        localStorage.setItem(LS_KEY, JSON.stringify(obj));
    } catch (e) {
        console.warn("Failed to save progress", e);
    }
}

// get role progress object, create if missing
function getRoleProgress(role) {
    const all = loadProgress();
    if (!all[role]) {
        // initialize structure: skills map + timeline
        all[role] = { skills: {}, timeline: generateFourYearPlan(role) };
        // create skill entries
        const roleSkills = skills[role] || [];
        roleSkills.forEach(s => {
            all[role].skills[s] = { level: null, completedYears: [] }; // level: 'Beginner'|'Intermediate'|'Expert'
        });
        saveProgress(all);
    }
    return all[role];
}

// update single skill progress
function updateSkillProgress(role, skill, level = null, markYear = null) {
    const all = loadProgress();
    if (!all[role]) all[role] = { skills: {}, timeline: generateFourYearPlan(role) };
    if (!all[role].skills[skill]) all[role].skills[skill] = { level: null, completedYears: [] };
    if (level) all[role].skills[skill].level = level;
    if (markYear) {
        const y = parseInt(markYear);
        if (!all[role].skills[skill].completedYears.includes(y)) {
            all[role].skills[skill].completedYears.push(y);
        }
    }
    saveProgress(all);
}

// compute percent complete for a role (skills completed at least in any year)
function computeRoleProgressPercent(role) {
    const rp = getRoleProgress(role);
    const roleSkills = Object.keys(rp.skills || {});
    if (roleSkills.length === 0) return 0;
    let done = 0;
    roleSkills.forEach(sk => {
        if ((rp.skills[sk].completedYears || []).length > 0) done++;
    });
    return Math.round((done / roleSkills.length) * 100);
}

// ---------- 4-year plan generator ----------
// Basic algorithm: distribute skills across 4 years
function generateFourYearPlan(role) {
    const s = skills[role] || [];
    // approach: earlier years focus on fundamentals (first 2), middle on projects, final on applied/advanced/internships
    const plan = { 1: [], 2: [], 3: [], 4: [] };
    if (s.length === 0) return plan;
    // first assign first 2 skills to year1 (if exist)
    if (s[0]) plan[1].push(s[0]);
    if (s[1]) plan[1].push(s[1]);
    // next skills to year2 and year3
    for (let i = 2; i < s.length; i++) {
        const idx = i - 2;
        const year = (idx % 2) + 2; // alternate between year2 and year3
        plan[year].push(s[i]);
    }
    // final year: emphasize projects/internships - add a generic project task
    plan[4].push("Capstone Project & Internships");
    return plan;
}

// ---------- UI: Home / Navigation (unchanged behaviour) ----------
function loadHome() {
    previousPage.length = 0;
    content.innerHTML = `<h2>Welcome! Choose an option:</h2>
  <div class="home-grid">
    <div onclick="selectDepartment()">Start Journey</div>
    <div onclick="exitSite()">Exit</div>
  </div>`;
}

function exitSite() {
    content.innerHTML = "<h2>Thank you! You can close this window now.</h2>";
}

function selectDepartment() {
    previousPage.push(loadHome);
    content.innerHTML = `<h2>Select Your Department</h2>
    <a class="back-btn" onclick="goBack()">← Back</a>
    <div class="home-grid">
      ${Object.keys(departments).map(dep => `<div onclick="departmentOptions('${dep}')">${dep}</div>`).join("")}
    </div>`;
}

function departmentOptions(dept) {
    previousPage.push(() => selectDepartment());
    content.innerHTML = `<h2>${dept} Department</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  <div class="home-grid">
    <div onclick="showRoles('${dept}')">Roadmap to Dream Job</div>
    <div onclick="showCompanies()">Dream Companies</div>
    <div onclick="showAdvice('${dept}')">Advice</div>
  </div>`;
}

function showRoles(dept) {
    previousPage.push(() => departmentOptions(dept));
    content.innerHTML = `<h2>${dept} Roadmap</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  <div class="role-circles">
    ${departments[dept].map(r => `<div class="role" onclick="showSkillsPopup('${r}')">${r}</div>`).join("")}
  </div>`;
}

// ---------- Popup behavior (enhanced) ----------
function showSkillsPopup(role) {
    // ensure role progress exists
    getRoleProgress(role);

    // build 4-year plan display
    const plan = generateFourYearPlan(role);
    const planHtml = `
      <div style="text-align:left;margin:10px 0;">
        <h3>4-Year Skill Plan</h3>
        <ol>
          <li><strong>Year 1:</strong> ${plan[1].length ? plan[1].join(", ") : "Foundations & Basics"}</li>
          <li><strong>Year 2:</strong> ${plan[2].length ? plan[2].join(", ") : "Intermediate subjects & small projects"}</li>
          <li><strong>Year 3:</strong> ${plan[3].length ? plan[3].join(", ") : "Applied projects & advanced topics"}</li>
          <li><strong>Year 4:</strong> ${plan[4].length ? plan[4].join(", ") : "Capstone project & internships"}</li>
        </ol>
      </div>
    `;

    // current role progress percent
    const progressPct = computeRoleProgressPercent(role);

    // skill flowers
    const skillFlowers = (skills[role] || []).map(s => `<div class="skill-flower" onclick="openSkillPanel('${role}','${escapeForOnClick(s)}')">${s}</div>`).join("");

    popup.style.display = "flex";
    popupContent.innerHTML = `<span class="close-btn" onclick="closePopup()">&times;</span>
      <h2>${role} — Roadmap & Plan</h2>
      <div style="margin-top:8px;"><strong>Overall Progress:</strong> ${progressPct}%</div>
      ${planHtml}
      <div style="margin-top:12px;"><h3>Core Skills</h3>${skillFlowers}</div>
      <div id="course-links" style="margin-top:12px"></div>
    `;
}

// helper to escape single quotes in skill names when used in onclick string
function escapeForOnClick(s) {
    // replace single quote with unicode placeholder that we can reverse
    return s.replace(/'/g, "\\'");
}

// open skill panel (inside popup) with proficiency + year marking + show courses
function openSkillPanel(role, skillEscaped) {
    // unescape (just in case)
    const skill = skillEscaped.replace(/\\'/g, "'");
    const rp = getRoleProgress(role);
    const skState = (rp.skills && rp.skills[skill]) ? rp.skills[skill] : { level: null, completedYears: [] };
    // build UI
    const currentLevel = skState.level || "Not set";
    const completedYears = (skState.completedYears || []).sort().join(", ") || "None";

    // build year options
    const yearOptions = [1, 2, 3, 4].map(y => `<option value="${y}">Year ${y}</option>`).join("");

    popupContent.innerHTML = `<span class="close-btn" onclick="closePopup()">&times;</span>
      <h2>${skill}</h2>
      <p><strong>Current proficiency:</strong> ${currentLevel}</p>
      <p><strong>Completed Years:</strong> ${completedYears}</p>

      <div style="margin-top:12px;text-align:left;">
        <label><strong>Set / Update Proficiency</strong></label><br/>
        <input type="radio" name="prof" id="prof_beg" value="Beginner"> <label for="prof_beg">Beginner</label><br/>
        <input type="radio" name="prof" id="prof_int" value="Intermediate"> <label for="prof_int">Intermediate</label><br/>
        <input type="radio" name="prof" id="prof_exp" value="Expert"> <label for="prof_exp">Expert</label><br/>
      </div>

      <div style="margin-top:12px;text-align:left;">
        <label><strong>Mark completion for year</strong></label><br/>
        <select id="markYear">${yearOptions}</select>
      </div>

      <div style="margin-top:14px;">
        <button onclick="saveSkillProgress('${escapeForOnClick(role)}','${escapeForOnClick(skill)}')"
          style="padding:8px 12px;margin-right:8px;border-radius:8px;background:#4f46e5;color:#fff;border:none;cursor:pointer;">
          Save Progress
        </button>
        <button onclick="showSkillCourses('${escapeForOnClick(skill)}')"
          style="padding:8px 12px;border-radius:8px;background:#06b6d4;color:#fff;border:none;cursor:pointer;">
          Show Courses
        </button>
      </div>

      <div id="skill-course-area" style="margin-top:14px;"></div>
    `;

    // pre-check radio if level exists
    if (skState.level === "Beginner") document.getElementById("prof_beg").checked = true;
    if (skState.level === "Intermediate") document.getElementById("prof_int").checked = true;
    if (skState.level === "Expert") document.getElementById("prof_exp").checked = true;
}

// Save skill progress from skill panel
function saveSkillProgress(roleEscaped, skillEscaped) {
    const role = roleEscaped.replace(/\\'/g, "'");
    const skill = skillEscaped.replace(/\\'/g, "'");
    const profEls = document.getElementsByName("prof");
    let selectedLevel = null;
    for (const e of profEls) {
        if (e.checked) selectedLevel = e.value;
    }
    const markYearEl = document.getElementById("markYear");
    const selectedYear = markYearEl ? markYearEl.value : null;

    if (!selectedLevel && !selectedYear) {
        alert("Select a proficiency or a year to mark completion (or both).");
        return;
    }

    updateSkillProgress(role, skill, selectedLevel || null, selectedYear || null);

    // update displayed status by reopening the skill panel for same skill
    openSkillPanel(role, skill);
}

// show courses for a skill (in the skill panel area)
function showSkillCourses(skillEscaped) {
    const skill = skillEscaped.replace(/\\'/g, "'");
    const el = document.getElementById("skill-course-area") || document.getElementById("course-links");
    if (el) {
        el.innerHTML = `<h3>Courses to Learn ${skill}:</h3>${courseLinks}
        <p style="font-size:12px;color:#6b7280;margin-top:6px;">(Click providers to open the course platform.)</p>
        <div style="margin-top:8px;"><strong>Progress snapshot:</strong> <span id="progress-snap"></span></div>
        `;
    }
    // show role progress snapshot if possible (search role from skill)
    // find role that contains this skill (some skills could be in multiple roles - find the first)
    let roleFound = null;
    for (const r of Object.keys(skills)) {
        if ((skills[r] || []).includes(skill)) {
            roleFound = r;
            break;
        }
    }
    if (roleFound) {
        const pct = computeRoleProgressPercent(roleFound);
        const snap = document.getElementById("progress-snap");
        if (snap) snap.innerText = `${pct}% completed (${roleFound})`;
    }
}

// close popup
function closePopup() {
    popup.style.display = "none";
}

// ---------- Companies / Advice / Back (unchanged behaviour) ----------
function showCompanies() {
    previousPage.push(() => { });
    let table = `<table border="1" style="margin:auto; border-collapse:collapse; text-align:center;">
    <tr><th>Company</th><th>Languages/Skills</th></tr>`;
    companies.forEach(c => {
        table += `<tr><td><img src="${c.icon}" width="25" style="vertical-align:middle;"> ${c.name}</td>
    <td>${c.languages.join(", ")}</td></tr>`;
    });
    table += "</table>";
    content.innerHTML = `<h2>Dream Companies & Skills</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  ${table}`;
}

function showAdvice(dept) {
    previousPage.push(() => departmentOptions(dept));
    content.innerHTML = `<h2>${dept} Advice</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  <div class="advice">
    <h3>💡 Tips for Success:</h3>
    <ul>
      <li>Focus on fundamentals.</li>
      <li>Work on projects & internships.</li>
      <li>Learn multiple programming languages/frameworks.</li>
      <li>Follow industry trends & companies.</li>
      <li>Practice problem solving and coding interviews.</li>
    </ul>
  </div>`;
}

// departmentOptions (unchanged)
function departmentOptions(dept) {
    previousPage.push(() => selectDepartment());
    content.innerHTML = `<h2>${dept} Department</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  <div class="home-grid">
    <div onclick="showRoles('${dept}')">Roadmap to Dream Job</div>
    <div onclick="showCompanies()">Dream Companies</div>
    <div onclick="showAdvice('${dept}')">Advice</div>
  </div>`;
}

// role list (unchanged)
function showRoles(dept) {
    previousPage.push(() => departmentOptions(dept));
    content.innerHTML = `<h2>${dept} Roadmap</h2>
  <a class="back-btn" onclick="goBack()">← Back</a>
  <div class="role-circles">
    ${departments[dept].map(r => `<div class="role" onclick="showSkillsPopup('${r}')">${r}</div>`).join("")}
  </div>`;
}

// ---------- Back navigation ----------
function goBack() {
    if (previousPage.length > 0) {
        const prev = previousPage.pop();
        prev();
    } else loadHome();
}

// ---------- Initial load ----------
window.addEventListener("load", loadHome);

// -------------------------------------------------------------------------------------
// Notes for judges/developers:
// - Progress is saved in localStorage key 'nj_progress' as an object keyed by role.
//   Example structure:
//   {
//     "Data Scientist / Analyst": {
//         "skills": {
//             "Python & R": { "level": "Intermediate", "completedYears": [1,2] },
//             ...
//         },
//         "timeline": {
//            "1": ["Python & R", "Statistics & Probability"],
//            "2": [...],
//            "3": [...],
//            "4": ["Capstone Project & Internships"]
//         }
//     },
//     ...
//   }
// - The 4-year plan generator uses a simple heuristic: basic skills -> intermediate -> applied -> capstone.
// - You can refine the plan generation logic or replace it with a curated mapping per role if needed.
// - All existing features (popup, courses, companies, back navigation) are preserved.
// -------------------------------------------------------------------------------------
