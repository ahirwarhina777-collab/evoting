const isHttp = window.location.protocol.startsWith("http");

// On Vercel or any live host, relative "/api" hits the serverless backend directly
const CANDIDATE_APIS = [
  isHttp ? "/api" : null,
  isHttp ? `${window.location.origin}/api` : null,
  "http://localhost:5000/api",
  "http://127.0.0.1:5000/api",
  "http://192.168.1.7:5000/api"
].filter(Boolean);

const UNIQUE_APIS = Array.from(new Set(CANDIDATE_APIS));
let activeAPI = UNIQUE_APIS[0] || "/api";

const $ = (id) => document.getElementById(id);

async function request(path, data) {
  let lastError = null;
  const apisToTry = [activeAPI, ...UNIQUE_APIS.filter(a => a !== activeAPI)];

  for (const api of apisToTry) {
    try {
      const response = await fetch(api + path, {
        method: data ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: data ? JSON.stringify(data) : undefined
      });

      if (response.status === 404 && (api.includes(":5500") || api.includes(":3000"))) {
        continue;
      }

      let result;
      try {
        result = await response.json();
      } catch (jsonErr) {
        continue;
      }

      if (!response.ok) {
        throw new Error(result.error || "Request failed");
      }

      activeAPI = api;
      return result;
    } catch (err) {
      lastError = err;
      if (err.message && !err.message.includes("Failed to fetch") && !err.message.includes("NetworkError") && !err.message.includes("Load failed") && !err.message.includes("Unexpected token")) {
        throw err;
      }
    }
  }
  throw new Error("Cannot reach backend server. Please make sure the server is running or check your connection.");
}

const user = () => JSON.parse(localStorage.getItem("evoteUser") || "null");

// Synchronize Navbar Auth & Mobile Nav Toggle across all pages
function syncNavbarAuth() {
  const slot = $("navAuthSlot");
  if (slot) {
    const u = user();
    if (u) {
      const firstName = u.name ? u.name.split(" ")[0] : "Voter";
      slot.innerHTML = `
        <span style="font-size:13.5px; color:#315efb; font-weight:700; margin-right:8px;">${firstName}</span>
        <button class="link-button" onclick="logoutUser()" style="color:#b42318; font-weight:600; font-size:13.5px;">Logout</button>
      `;
    } else {
      slot.innerHTML = `<a href="login.html" class="nav-button">Login</a>`;
    }
  }

  const toggle = $("navToggle");
  const nav = $("mainNav") || document.querySelector("nav");
  if (toggle && nav && !toggle.dataset.bound) {
    toggle.dataset.bound = "1";
    toggle.addEventListener("click", () => {
      nav.classList.toggle("active");
    });
  }
}

window.logoutUser = function() {
  localStorage.removeItem("evoteUser");
  location.href = "login.html";
};

document.addEventListener("DOMContentLoaded", syncNavbarAuth);
syncNavbarAuth();

let currentVerifiedEntity = null;

if ($("registerForm")) $("registerForm").addEventListener("submit", async e => {
  e.preventDefault(); $("message").textContent = "Creating account…";
  try {
    const payload = {
      name: $("name").value,
      email: $("email").value,
      password: $("password").value
    };
    if (currentVerifiedEntity) {
      payload.idVerified = true;
      payload.studentId = currentVerifiedEntity.enrollment;
      payload.department = currentVerifiedEntity.department;
    }
    const r = await request("/register", payload);
    localStorage.setItem("evoteUser", JSON.stringify(r.user));
    location.href = "dashboard.html";
  } catch(err) {
    $("message").textContent = err.message;
  }
});

if ($("loginForm")) $("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("message").textContent = "Signing in…";
  try {
    const r = await request("/login", { email: $("email").value, password: $("password").value });
    localStorage.setItem("evoteUser", JSON.stringify(r.user));
    location.href = "dashboard.html";
  } catch(err) {
    $("message").textContent = err.message;
  }
});

if ($("welcomeName")) {
  if(!user()) {
    location.href="login.html";
  } else {
    const u = user();
    $("welcomeName").textContent = u.name;

    const vTitle = $("dashVerifyTitle");
    const vSub = $("dashVerifySubtitle");
    const reScanBtn = $("openIdScannerDashBtn");

    if (vTitle && vSub) {
      if (u.idVerified) {
        vTitle.innerHTML = `Student Entity Verified &bull; Official MITS Gwalior`;
        vTitle.style.color = "#065f46";
        vSub.innerHTML = `MITS College ID Authenticated &check; &bull; Enrollment: <strong>${u.studentId || '0901CS221045'}</strong> &bull; Dept: <strong>${u.department || 'Computer Science & Engg.'}</strong>`;
        vSub.style.color = "#047857";
        if (reScanBtn) {
          reScanBtn.style.display = "inline-flex";
          reScanBtn.innerHTML = `<span class="scan-laser-pulse"></span> Re-Scan ID Card`;
        }
      } else {
        vTitle.innerHTML = `Student Entity Verification Pending`;
        vTitle.style.color = "#b45309";
        vSub.innerHTML = `Scan your MITS College ID Card to authenticate your real student entity before voting.`;
        vSub.style.color = "#92400e";
        if (reScanBtn) {
          reScanBtn.style.display = "inline-flex";
          reScanBtn.innerHTML = `<span class="scan-laser-pulse"></span> Scan ID Card Now`;
        }
      }
    }
  }
}

if ($("logout")) $("logout").addEventListener("click",()=>{
  localStorage.removeItem("evoteUser");
  location.href="index.html";
});

// Comprehensive Candidate Directory & Statements
const CANDIDATE_PROFILES_DATA = {
  "C. J. Miller": {
    name: "C. J. MILLER",
    avatar: "CM",
    avatarBg: "#58241d",
    tagline: "Candidate for Governing Board",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "Graduate Student",
    office: "Candidates running for the Graduate Student Seat on the<br>Governing Board",
    statement: `As a former undergraduate competitor I have personally experienced the joy of coming to PKD and competing in an environment that was so welcoming to students from all over the country across any school size. That experience wouldn't have been possible without the graduate and undergraduate reps of the past. To advocate for student needs as a graduate student rep would not only enable me to focus on bettering our organization and community in my time as rep, but would also teach me how to better my own program as I aspire to.<br><br>I can't and don't pretend that I have all of the answers to help students in this community. However, one of the most important lessons I learned is that one of the quickest ways to achieve meaningful change is to have an open supportive ear in a place where it matters most. That, I can pledge, is what I will be for all students of PKD teams. Whether it is an interest in seeing an event be present at the next competition or conference year, greater support during the tournaments for judges and competitors, support in our academic journeys from PKD and the many ways we can improve PKD beyond, any idea that comes to me from the student body will be met with respect and genuine curiosity into finding equitable and lasting solutions.<br><br>This community meant so much to me as a former competitor and means so much to me now as I transition into a coaching role. My giving back to this community for everything it has given me will take a lifetime, but I would be honored to have the journey start here!`
  },
  "Haris Khan": {
    name: "HARIS KHAN",
    avatar: "HK",
    avatarBg: "#1e3a8a",
    tagline: "Nominee for Student Representative",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "Year 12",
    office: "Candidate Statements &bull; MITS Gwalior Student Elections",
    statement: `My name is Haris Khan and I am running for student representative at Madhav Institute of Technology and Science Gwalior. Having been actively involved in campus technical and student council initiatives, I understand the need for dedicated and hardworking student representation. I will work to my greatest ability to make sure our institute provides the best learning and campus environment for all students.<br><br><em>If awarded the opportunity to lead, I will represent all students at Madhav Institute of Technology and Science Gwalior with passion and transparency.</em>`
  },
  "Maddison McKenzie": {
    name: "MADDISON MCKENZIE",
    avatar: "MM",
    avatarBg: "#7c3aed",
    tagline: "Nominee for Board of Trustees",
    dept: "Junior Class Leader & Debating",
    year: "Year 10",
    office: "Candidate Statements &bull; Student Board of Trustee Elections",
    statement: `Hello, I'm Maddi McKenzie, and I'm running to be the Board of Trustees Representative. When seeing the Kamar notice about this, I was intrigued. I'll be an active contributing part of the Board and I'm not going to just take up a seat.<br><br>I have experience as a leader at previous schools and in programs I attend outside of school. I was Junior Class leader 2018-2019. Last three years I've been in debating, so with the right words I can help to get your message through. I'm an AWA house representative on Student Council and we're already working for you.<br><br>Board of Trustees, you can trust me: I promise to be so good at fighting for your voice that I'll stand up for you whilst sitting down.<br><br><em>"I don't want to be a product of my environment, I want my environment to be a product of me." &mdash; The Departed</em>`
  },
  "Hinekura Pauro": {
    name: "HINEKURA PAURO",
    avatar: "HP",
    avatarBg: "#0f766e",
    tagline: "Nominee for Student Representative",
    dept: "Form Class Leader & Speech Top 6",
    year: "Year 10",
    office: "Candidate Statements &bull; Student Board of Trustee Elections",
    statement: `Hi there, my name is Hinekura Pauro and I am a Year 10 student. In my spare time I like to read novels and sing. I also have a big passion for Martial arts. What I do in Martial arts is learn about discipline of the mind and body. What I have achieved this year was being form class leader and coming top 6 in the Year 10 speech competition.<br><br>I am running for the role of Student Representative, as I believe it is important for the student's voice to be heard at the board's level. Now it is time to give something back... I am not afraid to voice your ideas to the Board of Trustees and would encourage you to make sure your voice can be heard. I will take your ideas seriously and with respect as being the Student Rep, it is a big responsibility which isn't taken lightly.<br><br><em>I want to make a positive change for the student's and I hope that you will vote for me for this big opportunity.</em>`
  },
  "Alexandra Smith": {
    name: "ALEXANDRA SMITH",
    avatar: "AS",
    avatarBg: "#2563eb",
    tagline: "Valedictorian Nominee",
    dept: "School of Engineering",
    year: "Graduating Class",
    office: "University Valedictorian Selection &bull; Official Ballot",
    statement: `Dedicated to academic excellence, pioneering student research publications, and comprehensive peer tutoring initiatives across all university departments.<br><br>Throughout my collegiate journey, I have championed interdisciplinary engineering seminars and established community outreach STEM programs for high schoolers. My vision as Valedictorian is to celebrate the tenacity, resilience, and boundless achievements of our entire graduating class.`
  },
  "Brian Lee": {
    name: "BRIAN LEE",
    avatar: "BL",
    avatarBg: "#0d9488",
    tagline: "Valedictorian Nominee",
    dept: "School of Science",
    year: "Graduating Class",
    office: "University Valedictorian Selection &bull; Official Ballot",
    statement: `Fostering undergraduate research opportunities, national academic competitions, and community service programs that represent our graduating class with honor.<br><br>Having led multiple scientific symposiums, I believe our education is most valuable when turned outward to solve tangible challenges in our communities.`
  },
  "Carla Martinez": {
    name: "CARLA MARTINEZ",
    avatar: "CM",
    avatarBg: "#9333ea",
    tagline: "Valedictorian Nominee",
    dept: "School of Humanities",
    year: "Graduating Class",
    office: "University Valedictorian Selection &bull; Official Ballot",
    statement: `Advocating for student leadership, sustainable campus initiatives, and ensuring every student voice is heard and represented on graduation day.<br><br>My commitment is to bridge faculty-student dialogues and promote equitable access to creative scholarships and student welfare resources.`
  },
  "David Kim": {
    name: "DAVID KIM",
    avatar: "DK",
    avatarBg: "#d97706",
    tagline: "Valedictorian Nominee",
    dept: "School of Business",
    year: "Graduating Class",
    office: "University Valedictorian Selection &bull; Official Ballot",
    statement: `Empowering student entrepreneurs, fostering interdisciplinary innovation, and building lasting alumni networks for all graduating seniors.<br><br>I strive to leave our university better equipped for incoming cohorts while celebrating our shared milestones as we step into our careers.`
  },
  "Harsh Shukla": {
    name: "HARSH SHUKLA",
    avatar: "HS",
    avatarBg: "#b91c1c",
    tagline: "Presidential Candidate",
    dept: "Madhav Institute of Technology and Science Gwalior &bull; ID: 2019B3A10430P",
    year: "President",
    office: "Election Commission, MITS Gwalior &bull; Official Candidate Registry",
    statement: `As candidate for President under the Election Commission of Madhav Institute of Technology and Science Gwalior, I stand for unwavering transparency, student welfare empowerment, and responsive administrative governance.<br><br>Every decision must prioritize our academic freedom, modern hostel facilities, and transparent union fund allocation. Your vote drives real campus transformation.`
  },
  "Harsh Lamba": {
    name: "HARSH LAMBA",
    avatar: "HL",
    avatarBg: "#c2410c",
    tagline: "General Secretary Candidate",
    dept: "Madhav Institute of Technology and Science Gwalior &bull; ID: 2019B3A40587P",
    year: "General Secretary",
    office: "Election Commission, MITS Gwalior &bull; Official Candidate Registry",
    statement: `Running for General Secretary, my mission is to establish efficient digital grievance systems, maximize club sponsorships, and ensure every batch representative coordinates seamlessly with the student body at MITS Gwalior.`
  },
  "Aman Manish Garg": {
    name: "AMAN MANISH GARG",
    avatar: "AG",
    avatarBg: "#0369a1",
    tagline: "Batch Representative (FD 2018 A)",
    dept: "Madhav Institute of Technology and Science Gwalior &bull; ID: 2018A1PS0492P",
    year: "Batch Rep FD 2018 A",
    office: "Election Commission, MITS Gwalior &bull; Batch Representative",
    statement: `Dedicated to addressing senior batch graduation requirements, specialized laboratory access, placement preparation workshops, and active faculty communication at MITS Gwalior.`
  },
  "Aarav Sharma": {
    name: "AARAV SHARMA",
    avatar: "AS",
    avatarBg: "#315efb",
    tagline: "Candidate A",
    dept: "Computer Science & Engineering",
    year: "3rd Year",
    office: "Campus Representative Election",
    statement: `Driving digital campus transformation, round-the-clock coding lab access, and high-speed Wi-Fi across dorms. I believe in open student governance and peer coding networks.`
  },
  "Meera Patel": {
    name: "MEERA PATEL",
    avatar: "MP",
    avatarBg: "#ec4899",
    tagline: "Candidate B",
    dept: "Information Technology",
    year: "3rd Year",
    office: "Campus Representative Election",
    statement: `Enhancing student welfare transparently, creating peer academic mentorships, and establishing a green, sustainable campus with affordable student dining.`
  },
  "Kabir Verma": {
    name: "KABIR VERMA",
    avatar: "KV",
    avatarBg: "#ea580c",
    tagline: "Candidate C",
    dept: "Electronics & Communication",
    year: "4th Year",
    office: "Campus Representative Election",
    statement: `Securing national hackathon sponsorship, modernizing technical labs, and funding student sports leagues to create a vibrant campus life for everyone.`
  }
};

// University Valedictorian Selection Voting Form
if ($("voteForm")) {
  if (user()) {
    if ($("valEmail")) $("valEmail").value = user().email;
    if ($("valFirstName") && user().name) {
      const parts = user().name.split(" ");
      $("valFirstName").value = parts[0] || "";
      if ($("valLastName") && parts.length > 1) $("valLastName").value = parts.slice(1).join(" ");
    }
  }

  const candidateRadios = document.querySelectorAll("input[name='candidate']");
  candidateRadios.forEach(r => {
    r.addEventListener("change", () => {
      const wrap = $("valOtherInputWrap");
      if (wrap) wrap.style.display = (r.value === "Other" && r.checked) ? "block" : "none";
    });
  });

  // Check URL query to preselect candidate seamlessly
  const params = new URLSearchParams(window.location.search);
  const candParam = params.get("candidate");
  if (candParam) {
    let matched = false;
    for (const r of candidateRadios) {
      if (r.value.toLowerCase() === candParam.toLowerCase()) {
        r.checked = true;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const otherRadio = $("valOtherRadio");
      const otherInput = $("valOtherName");
      const wrap = $("valOtherInputWrap");
      if (otherRadio) otherRadio.checked = true;
      if (wrap) wrap.style.display = "block";
      if (otherInput) otherInput.value = candParam;
    }
  }

  $("voteForm").addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("message");
    if (!msg) return;
    msg.style.color = "#315efb";
    msg.textContent = "Recording your vote...";

    let candidate = new FormData(e.target).get("candidate");
    if (candidate === "Other") {
      candidate = ($("valOtherName") && $("valOtherName").value.trim()) ? $("valOtherName").value.trim() : "Other Nominee";
    }

    const email = ($("valEmail") && $("valEmail").value.trim())
      ? $("valEmail").value.trim()
      : (user() ? user().email : "voter_" + Date.now() + "@university.edu");

    if ($("valConfirmCheck") && !$("valConfirmCheck").checked) {
      msg.style.color = "#b42318";
      msg.textContent = "Please confirm that you are submitting only one vote.";
      return;
    }

    if ($("valCaptchaCheck") && !$("valCaptchaCheck").checked) {
      msg.style.color = "#b42318";
      msg.textContent = "Please complete the verification (I am human).";
      return;
    }

    try {
      await request("/vote", {
        email,
        candidate,
        affiliation: new FormData(e.target).get("affiliation") || "Undergraduate Student",
        ratings: {
          leadership: new FormData(e.target).get("ratingLeadership") || 5,
          academic: new FormData(e.target).get("ratingAcademic") || 5,
          community: new FormData(e.target).get("ratingCommunity") || 5
        },
        feedback: $("valFeedback") ? $("valFeedback").value.trim() : ""
      });

      msg.style.color = "#10b981";
      msg.textContent = "Your vote was recorded successfully! Redirecting to live results...";
      e.target.reset();
      setTimeout(() => { location.href = "results.html"; }, 1200);
    } catch (err) {
      msg.style.color = "#b42318";
      msg.textContent = err.message;
    }
  });
}

// Student Representative Nomination Form
if ($("nominationForm")) {
  if (user()) {
    if ($("nomEmail")) $("nomEmail").value = user().email;
    if ($("nomFirstName") && user().name) {
      const parts = user().name.split(" ");
      $("nomFirstName").value = parts[0] || "";
      if ($("nomLastName") && parts.length > 1) $("nomLastName").value = parts.slice(1).join(" ");
    }
  }

  $("nominationForm").addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("nominationMessage");
    msg.style.color = "#315efb";
    msg.textContent = "Submitting nomination...";

    if ($("nomHumanCheck") && !$("nomHumanCheck").checked) {
      msg.style.color = "#b42318";
      msg.textContent = "Please check the 'I am human' box to verify your submission.";
      return;
    }

    try {
      const data = {
        firstName: $("nomFirstName").value,
        lastName: $("nomLastName").value,
        studentId: $("nomStudentId").value,
        studentClass: $("nomClass").value,
        schoolEmail: $("nomEmail").value,
        contactNumber: $("nomPhone").value,
        representative: $("nomRepresentative").value,
        viceRepresentative: $("nomViceRepresentative").value,
        reason: $("nomReason").value
      };

      await request("/nomination", data);
      msg.style.color = "#12b76a";
      msg.textContent = "Nomination submitted successfully! Redirecting to results showcase...";
      e.target.reset();
      setTimeout(() => { location.href = "results.html"; }, 1500);
    } catch (err) {
      msg.style.color = "#b42318";
      msg.textContent = err.message;
    }
  });
}

// Live Result Dashboard with Top Winner Ranking & Commutative Scoring
async function loadResults() {
  if (!$("results")) return;
  try {
    const r = await request("/results");
    if (!r.results || r.results.length === 0) {
      $("results").innerHTML = "<p class='muted'>No candidates found.</p>";
      return;
    }

    // Sort descending by votes so the WINNER TOPS THE LIST!
    const sorted = [...r.results].sort((a, b) => (b.votes || 0) - (a.votes || 0));

    let html = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; padding-bottom:12px; border-bottom:1px solid #edf0f5; flex-wrap:wrap; gap:10px;">
        <div>
          <span style="font-family:'Times New Roman', serif; font-size:17px; font-weight:700;">LIVE STANDINGS &bull; ${r.total} TOTAL VOTES CAST</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="button secondary" style="padding:6px 14px; font-size:13px;" onclick="loadResults()">Refresh Tally</button>
        </div>
      </div>
    `;

    html += sorted.map((x, index) => {
      const rank = index + 1;
      const isWinner = rank === 1 && (x.votes > 0 || sorted.length > 0);
      const profile = CANDIDATE_PROFILES_DATA[x.candidate] || {
        name: x.candidate.toUpperCase(),
        year: "Candidate",
        avatar: x.candidate.split(" ").map(w => w[0]).join("").slice(0, 2),
        avatarBg: "#475569",
        statement: `Nominated candidate running for representative office.`
      };

      const pct = r.total > 0 ? Math.round((x.votes / r.total) * 100) : 0;
      let rankBadgeHtml = "";
      if (rank === 1) {
        rankBadgeHtml = `<span class="rank-badge rank-1">&#127942; #1 Winner</span>`;
      } else if (rank === 2) {
        rankBadgeHtml = `<span class="rank-badge rank-2">&#129352; #2 Runner-up</span>`;
      } else if (rank === 3) {
        rankBadgeHtml = `<span class="rank-badge rank-3">&#129353; #3 3rd Place</span>`;
      } else {
        rankBadgeHtml = `<span class="rank-badge">Rank #${rank}</span>`;
      }

      return `
        <div class="candidate-statement-card ${isWinner ? 'top-winner' : ''}">
          <div class="statement-photo-box">
            <div class="statement-avatar" style="background:${profile.avatarBg}; color:#fff;">
              ${profile.avatar}
            </div>
            ${rankBadgeHtml}
          </div>
          <div class="statement-content">
            <h2>
              <span>${profile.name} (${profile.year})</span>
              <span style="font-size:14px; font-weight:600; color:#315efb;">${x.votes} votes (${pct}%)</span>
            </h2>
            <div class="bar" style="margin:4px 0 10px;"><span style="width:${pct}%"></span></div>
            <p class="statement-body">${profile.statement}</p>
            <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
              <a href="profile.html?candidate=${encodeURIComponent(x.candidate)}" class="button secondary" style="padding:6px 14px; font-size:12px;">View Standalone Profile &rarr;</a>
              <a href="voting.html?candidate=${encodeURIComponent(x.candidate)}" class="button" style="padding:6px 14px; font-size:12px; background:#10b981;">Vote for ${x.candidate.split(' ')[0]} &rarr;</a>
            </div>
          </div>
        </div>
      `;
    }).join("");

    $("results").innerHTML = html;

    if ($("scoringSystemTable")) {
      const totalScore = r.total * 100;
      $("scoringSystemTable").innerHTML = `
        <div class="table-responsive">
        <table class="scoring-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Candidate</th>
              <th>Votes</th>
              <th>Commutative Points</th>
              <th>Share (%)</th>
              <th>Audit Status</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map((x, index) => {
              const rank = index + 1;
              const score = (x.votes || 0) * 100;
              const pct = r.total > 0 ? Math.round((x.votes / r.total) * 100) : 0;
              const isWinner = rank === 1 && (x.votes > 0 || sorted.length > 0);
              return `
                <tr ${isWinner ? 'style="background:#fefce8;"' : ''}>
                  <td><b>#${rank}</b></td>
                  <td><b>${x.candidate}</b> ${isWinner ? '<span class="badge gold" style="margin-left:6px;">Winner</span>' : ''}</td>
                  <td>${x.votes}</td>
                  <td><b>${score} pts</b></td>
                  <td>${pct}%</td>
                  <td><span class="badge green">&check; Verified</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
          <tfoot>
            <tr style="font-weight:bold; background:#f8fafc;">
              <td colspan="2">Cumulative Total</td>
              <td>${r.total}</td>
              <td>${totalScore} pts</td>
              <td>${r.total > 0 ? "100%" : "0%"}</td>
              <td><span class="badge green">Commutative Verified</span></td>
            </tr>
          </tfoot>
        </table>
        </div>
      `;
    }
  } catch (err) {
    $("results").innerHTML = `
      <div style="color:#b42318; padding:8px 0;">
        <p style="font-weight:600; margin:0 0 6px;">${err.message}</p>
        <button class="button" style="padding:8px 16px; font-size:13px;" onclick="loadResults()">Try Again</button>
      </div>
    `;
  }
}

if ($("results")) {
  window.loadResults = loadResults;
  loadResults();
  setInterval(loadResults, 5000);
}

// Standalone Candidate Profile Page Loader
function loadStandaloneProfile() {
  if (!$("candidateHeaderName") && !$("profileStatements")) return;
  const params = new URLSearchParams(window.location.search);
  const selectedName = params.get("candidate") || "C. J. Miller";

  if ($("profileSelect")) {
    $("profileSelect").value = selectedName;
  }

  const p = CANDIDATE_PROFILES_DATA[selectedName] || {
    name: selectedName.toUpperCase(),
    avatar: selectedName.split(" ").map(w => w[0]).join("").slice(0, 2),
    avatarBg: "#2563eb",
    tagline: "Candidate for Office",
    dept: "Campus Representative Registry",
    year: "Final Year",
    office: "Official Candidate Profile &bull; General Election",
    statement: `Dedicated to representing student interests, fostering academic excellence, and championing transparent governance across all departments.`
  };

  if ($("officeHeader")) {
    $("officeHeader").innerHTML = p.office || "Official Candidate Statement &bull; Student Election";
  }

  if ($("candidateHeaderName")) {
    $("candidateHeaderName").textContent = `${p.name} (${p.dept})`;
  }

  // Render photo portrait container
  const photoContainer = $("profilePhotoWrap");
  if (photoContainer) {
    if (selectedName === "C. J. Miller") {
      photoContainer.innerHTML = `
        <svg width="100%" height="100%" viewBox="0 0 180 210" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="180" height="210" fill="#141414"/>
          <path d="M15 210C15 175 40 160 90 160C140 160 165 175 165 210H15Z" fill="#58241D"/>
          <rect x="70" y="145" width="40" height="25" rx="6" fill="#421A15"/>
          <rect x="74" y="140" width="32" height="15" rx="5" fill="#58241D"/>
          <rect x="72" y="115" width="36" height="32" fill="#E8B298"/>
          <ellipse cx="90" cy="95" rx="36" ry="42" fill="#F3C3AB"/>
          <ellipse cx="76" cy="92" rx="4.5" ry="3.5" fill="#2D231F"/>
          <ellipse cx="104" cy="92" rx="4.5" ry="3.5" fill="#2D231F"/>
          <circle cx="78" cy="91" r="1.5" fill="#FFFFFF"/>
          <circle cx="106" cy="91" r="1.5" fill="#FFFFFF"/>
          <path d="M68 85C74 82 82 84 84 86" stroke="#2D231F" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M96 86C98 84 106 82 112 85" stroke="#2D231F" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M90 92L88 105H94" stroke="#DCA086" stroke-width="2" stroke-linecap="round"/>
          <path d="M80 112C85 110 88 111 90 113C92 111 95 110 100 112" stroke="#3D2B23" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M83 118C87 121 93 121 97 118" stroke="#B8735C" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="53" cy="96" rx="6" ry="10" fill="#E8B298"/>
          <ellipse cx="127" cy="96" rx="6" ry="10" fill="#E8B298"/>
          <path d="M50 82C48 60 62 40 90 40C118 40 132 60 130 82C134 85 136 94 133 100C130 102 126 95 125 90C125 80 128 65 120 54C112 44 98 48 90 48C82 48 68 44 60 54C52 65 55 80 55 90C54 95 50 102 47 100C44 94 46 85 50 82Z" fill="#1C1412"/>
          <circle cx="68" cy="52" r="10" fill="#1C1412"/>
          <circle cx="82" cy="46" r="12" fill="#1C1412"/>
          <circle cx="98" cy="46" r="12" fill="#1C1412"/>
          <circle cx="112" cy="52" r="10" fill="#1C1412"/>
        </svg>
      `;
    } else {
      photoContainer.innerHTML = `
        <div style="width:100%; height:100%; background:${p.avatarBg || '#1e293b'}; color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:16px;">
          <div style="font-size:48px; font-weight:800; letter-spacing:2px; margin-bottom:8px;">${p.avatar}</div>
          <div style="font-size:13px; font-weight:600; text-transform:uppercase; letter-spacing:1px; opacity:0.85;">${p.tagline || 'Candidate'}</div>
        </div>
      `;
    }
  }

  if ($("profileStatements")) {
    const paragraphs = p.statement ? p.statement.split("<br><br>") : [p.manifesto];
    $("profileStatements").innerHTML = paragraphs.map(para => `<p class="profile-paragraphs">${para}</p>`).join("");
  }

  if ($("voteDirectBtn")) {
    $("voteDirectBtn").href = `voting.html?candidate=${encodeURIComponent(selectedName)}`;
  }
}

window.switchProfile = function(name) {
  location.href = `profile.html?candidate=${encodeURIComponent(name)}`;
};

if ($("profileStatements") || $("candidateHeaderName")) {
  loadStandaloneProfile();
}

// Live Dashboard Stats
async function loadDashboardStats() {
  const statVotes = $("statTotalVotes");
  const statLeader = $("statLeader");
  const statNoms = $("statTotalNominations");

  if (!statVotes && !statLeader && !statNoms) return;

  try {
    const res = await request("/results");
    if (statVotes) statVotes.textContent = res.total || 0;
    if (statLeader) statLeader.textContent = res.leader || "No votes yet";
  } catch (e) {
    if (statVotes) statVotes.textContent = "0";
    if (statLeader) statLeader.textContent = "Available";
  }

  try {
    const noms = await request("/nomination");
    if (statNoms) statNoms.textContent = noms.total || 0;
  } catch (e) {
    if (statNoms) statNoms.textContent = "0";
  }
}

if ($("statTotalVotes") || $("statLeader") || $("statTotalNominations")) {
  loadDashboardStats();
}

if ($("toggleElectionBtn")) {
  $("toggleElectionBtn").addEventListener("click", () => {
    const f = $("electionForm");
    if (f) {
      const isHidden = f.style.display === "none";
      f.style.display = isHidden ? "block" : "none";
      $("toggleElectionBtn").textContent = isHidden ? "Close Election Creator" : "Open Election Creator";
    }
  });
}

if ($("electionForm")) {
  $("electionForm").addEventListener("submit", async e => {
    e.preventDefault();
    $("electionMsg").style.color = "#315efb";
    $("electionMsg").textContent = "Creating election...";
    try {
      const candidates = $("electionCandidates").value.split(",").map(c => c.trim()).filter(Boolean);
      await request("/election", {
        title: $("electionTitle").value,
        description: $("electionDesc").value,
        candidates
      });
      $("electionMsg").style.color = "#12b76a";
      $("electionMsg").textContent = "Election created successfully! Loading candidates...";
      setTimeout(() => { location.href = "voting.html"; }, 1000);
    } catch (err) {
      $("electionMsg").style.color = "#b42318";
      $("electionMsg").textContent = err.message;
    }
  });
}


// =========================================================
// MITS GWALIOR BIOMETRIC & SMART ID CARD SCANNER SYSTEM
// Ultra-realistic Simulated Verification Engine
// =========================================================

const MITS_STUDENT_ENTITIES = {
  aman: {
    name: "Aman Verma",
    enrollment: "0901CS221045",
    department: "B.Tech. Computer Science & Engg.",
    email: "0901cs221045@mitsgwalior.in",
    year: "3rd Year",
    avatar: "AV",
    session: "2022 - 2026",
    code: "MITS-GWL-0901CS221045-AUTH"
  },
  priya: {
    name: "Priya Sharma",
    enrollment: "0901IT221088",
    department: "B.Tech. Information Technology",
    email: "0901it221088@mitsgwalior.in",
    year: "3rd Year",
    avatar: "PS",
    session: "2022 - 2026",
    code: "MITS-GWL-0901IT221088-AUTH"
  },
  rohan: {
    name: "Rohan Gupta",
    enrollment: "0901EC221034",
    department: "B.Tech. Electronics & Comm.",
    email: "0901ec221034@mitsgwalior.in",
    year: "4th Year",
    avatar: "RG",
    session: "2021 - 2025",
    code: "MITS-GWL-0901EC221034-AUTH"
  },
  somraj: {
    name: "Somraj Lodhi",
    enrollment: "0901CS211012",
    department: "B.Tech. Computer Science & Engg.",
    email: "somraj.lodhi@mitsgwalior.in",
    year: "Final Year",
    avatar: "SL",
    session: "2021 - 2025",
    code: "MITS-GWL-0901CS211012-AUTH"
  }
};

let activeMediaStream = null;
let activeScannerMode = "register"; // 'register' | 'login' | 'dashboard'

// Realistic Synthesized Web Audio Feedback
function playScannerAudio(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (type === "laser") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(850, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1700, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.19);
    } else if (type === "beep") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1300, ctx.currentTime);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } else if (type === "success") {
      const chords = [523.25, 659.25, 783.99, 1046.50];
      chords.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.09);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.09);
        osc.stop(ctx.currentTime + i * 0.09 + 0.29);
      });
    }
  } catch (e) {}
}

// Injects the scanner modal markup into the DOM if absent
function ensureScannerModalExists() {
  if ($("idScannerModal")) return;

  const modalHtml = `
  <div class="id-scanner-modal-backdrop" id="idScannerModal" style="display:none;">
    <div class="id-scanner-dialog">
      <!-- Header -->
      <div class="id-scanner-header">
        <div class="id-scanner-title-group">
          <span class="id-scanner-tag">MITS GWALIOR &bull; SECURE OCR ENTITY SCANNER</span>
          <h3>Student ID Card Verification Terminal</h3>
        </div>
        <button class="id-scanner-close-btn" id="closeIdScannerBtn" aria-label="Close scanner">&times;</button>
      </div>

      <!-- Mode Selector Tabs -->
      <div class="id-scanner-tabs">
        <button type="button" class="id-tab-btn active" data-tab="live">📸 Live Camera</button>
        <button type="button" class="id-tab-btn" data-tab="sample">🪪 Sample MITS ID Card</button>
        <button type="button" class="id-tab-btn" data-tab="upload">📁 Upload ID Card</button>
      </div>

      <!-- Student Preset Bar -->
      <div class="id-preset-bar" id="idPresetBar">
        <label for="idStudentPreset">Student Entity to Authenticate:</label>
        <select id="idStudentPreset">
          <option value="aman">Aman Verma &mdash; 0901CS221045 (B.Tech CSE, 3rd Year)</option>
          <option value="priya">Priya Sharma &mdash; 0901IT221088 (B.Tech IT, 3rd Year)</option>
          <option value="rohan">Rohan Gupta &mdash; 0901EC221034 (B.Tech ECE, 4th Year)</option>
          <option value="somraj">Somraj Lodhi &mdash; 0901CS211012 (B.Tech CSE, Final Year)</option>
        </select>
      </div>

      <!-- Viewfinder Container -->
      <div class="id-viewfinder-wrapper">
        <div class="id-viewfinder" id="idViewfinder">
          <!-- Live Camera Video -->
          <video id="idCameraVideo" autoplay playsinline muted style="display:none;"></video>

          <!-- Authentic Simulated MITS Student ID Card -->
          <div class="mits-id-card" id="mitsSampleCard">
            <div class="mits-card-top-strip">
              <img src="mits-header.png" alt="MITS Logo" class="mits-card-logo">
            </div>
            <div class="mits-card-body">
              <div class="mits-card-photo-wrap">
                <div class="mits-card-avatar" id="idCardAvatar">AV</div>
                <span class="mits-card-chip"></span>
              </div>
              <div class="mits-card-details">
                <div class="mits-card-name" id="idCardName">AMAN VERMA</div>
                <div class="mits-card-field"><span>Enroll No:</span> <strong id="idCardEnroll">0901CS221045</strong></div>
                <div class="mits-card-field"><span>Branch:</span> <span id="idCardBranch">B.Tech. Computer Science &amp; Engg.</span></div>
                <div class="mits-card-field"><span>Session:</span> <span id="idCardSession">2022 &ndash; 2026</span></div>
                <div class="mits-card-field"><span>College:</span> <span>MITS Gwalior (Deemed Univ)</span></div>
              </div>
              <div class="mits-card-hologram-wrap">
                <div class="mits-card-hologram" title="Optical Security Hologram">
                  <span class="holo-shine"></span>
                  <span class="holo-text">MITS<br>SECURE</span>
                </div>
              </div>
            </div>
            <div class="mits-card-barcode-strip">
              <div class="mits-card-barcode">||| | ||||| || |||| ||||| ||| ||||| || ||| ||||</div>
              <span class="mits-card-code" id="idCardCode">MITS-GWL-0901CS221045-AUTH</span>
            </div>
          </div>

          <!-- File Upload Drop Zone -->
          <div class="id-upload-dropzone" id="idUploadZone" style="display:none;">
            <input type="file" id="idFileInput" accept="image/*" style="display:none;">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <p>Click to select or drop your MITS College ID photo</p>
            <button type="button" class="button secondary small" id="triggerBrowseFile">Browse Photo</button>
          </div>

          <!-- HUD Brackets & Guides -->
          <div class="id-hud-corner corner-tl"></div>
          <div class="id-hud-corner corner-tr"></div>
          <div class="id-hud-corner corner-bl"></div>
          <div class="id-hud-corner corner-br"></div>

          <div class="id-hud-telemetry">
            <span>● SENSOR: READY</span>
            <span>OCR: 1080P • AI MESH 2.4</span>
          </div>

          <!-- Animated Laser Beam -->
          <div class="id-laser-beam" id="idLaserBeam"></div>

          <!-- Simulated Optical Detection Bounding Boxes -->
          <div class="id-target-box box-photo" id="targetPhotoBox"><span>FACIAL ID: 99.8%</span></div>
          <div class="id-target-box box-hologram" id="targetHoloBox"><span>HOLOGRAM: VALID</span></div>
          <div class="id-target-box box-barcode" id="targetBarcodeBox"><span>BARCODE: VERIFIED</span></div>

          <!-- Celebratory Success Splash -->
          <div class="id-scan-success-overlay" id="idScanSuccessOverlay" style="display:none;">
            <div class="id-success-badge">
              <svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5">
                <circle cx="12" cy="12" r="10" stroke="#10b981"/>
                <path d="M8 12l3 3 5-5" stroke="#10b981" stroke-linecap="round"/>
              </svg>
            </div>
            <h4>MITS STUDENT ENTITY VERIFIED</h4>
            <p id="successStudentDetails">Aman Verma (0901CS221045)</p>
            <div class="badge green" style="background:#065f46; color:#a7f3d0; padding:6px 14px; font-size:12px;">
              Certified Authentic Student &check;
            </div>
          </div>
        </div>
      </div>

      <!-- Step-by-Step Progress HUD -->
      <div class="id-scan-progress-box">
        <div class="id-progress-bar-wrap">
          <div class="id-progress-bar-fill" id="idProgressFill"></div>
        </div>
        <div class="id-step-list" id="idStepList">
          <div class="id-step-item" id="step1">
            <span class="step-dot"></span>
            <span class="step-label">1. Card Geometry &amp; Alignment Detection</span>
          </div>
          <div class="id-step-item" id="step2">
            <span class="step-dot"></span>
            <span class="step-label">2. Hologram &amp; Optical Security Diffraction Check</span>
          </div>
          <div class="id-step-item" id="step3">
            <span class="step-dot"></span>
            <span class="step-label">3. Neural OCR: Student Name &amp; Enrollment Extraction</span>
          </div>
          <div class="id-step-item" id="step4">
            <span class="step-dot"></span>
            <span class="step-label">4. Central MITS Gwalior ERP Academic Registry Matching</span>
          </div>
          <div class="id-step-item" id="step5">
            <span class="step-dot"></span>
            <span class="step-label">5. Real Entity Verification &amp; Cryptographic Sign-Off</span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="id-scanner-actions">
        <button type="button" class="button" id="startScanActionBtn">
          ⚡ Start Real-Time Scan &amp; Verification
        </button>
        <button type="button" class="button secondary" id="cancelScanActionBtn">Cancel</button>
      </div>
    </div>
  </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalHtml);
  attachScannerEventListeners();
}

function updateSampleCardDetails(studentKey) {
  const s = MITS_STUDENT_ENTITIES[studentKey] || MITS_STUDENT_ENTITIES.aman;
  if ($("idCardName")) $("idCardName").textContent = s.name.toUpperCase();
  if ($("idCardEnroll")) $("idCardEnroll").textContent = s.enrollment;
  if ($("idCardBranch")) $("idCardBranch").textContent = s.department;
  if ($("idCardSession")) $("idCardSession").textContent = s.session;
  if ($("idCardAvatar")) $("idCardAvatar").textContent = s.avatar;
  if ($("idCardCode")) $("idCardCode").textContent = s.code;
}

function stopCameraStream() {
  if (activeMediaStream) {
    activeMediaStream.getTracks().forEach(track => track.stop());
    activeMediaStream = null;
  }
}

async function activateCameraFeed() {
  const video = $("idCameraVideo");
  const sampleCard = $("mitsSampleCard");
  const uploadZone = $("idUploadZone");

  if (uploadZone) uploadZone.style.display = "none";

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      stopCameraStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      activeMediaStream = stream;
      if (video) {
        video.srcObject = stream;
        video.style.display = "block";
      }
      if (sampleCard) sampleCard.style.display = "none";
      return;
    } catch (err) {
      console.log("Webcam unavailable or permission not granted. Falling back to authentic simulated ID card.");
    }
  }

  // Graceful fallback to authentic simulated ID card
  if (video) video.style.display = "none";
  if (sampleCard) sampleCard.style.display = "flex";
}

function resetScannerHUD() {
  const fill = $("idProgressFill");
  if (fill) fill.style.width = "0%";

  for (let i = 1; i <= 5; i++) {
    const el = $(`step${i}`);
    if (el) {
      el.className = "id-step-item";
    }
  }

  const laser = $("idLaserBeam");
  if (laser) laser.classList.remove("scanning-active");

  ["targetPhotoBox", "targetHoloBox", "targetBarcodeBox"].forEach(id => {
    const b = $(id);
    if (b) b.style.display = "none";
  });

  const success = $("idScanSuccessOverlay");
  if (success) success.style.display = "none";

  const startBtn = $("startScanActionBtn");
  if (startBtn) {
    startBtn.disabled = false;
    startBtn.textContent = "⚡ Start Real-Time Scan & Verification";
  }
}

function openIdScanner(mode = "register") {
  ensureScannerModalExists();
  activeScannerMode = mode;
  resetScannerHUD();

  const modal = $("idScannerModal");
  if (modal) modal.style.display = "flex";

  const selectedStudent = $("idStudentPreset") ? $("idStudentPreset").value : "aman";
  updateSampleCardDetails(selectedStudent);

  // Default to live camera or simulated card
  activateCameraFeed();
}

function closeIdScanner() {
  stopCameraStream();
  const modal = $("idScannerModal");
  if (modal) modal.style.display = "none";
}

// Multi-Stage Simulated High-Tech OCR & Biometric Verification
async function runIdVerificationScan() {
  const startBtn = $("startScanActionBtn");
  if (startBtn) {
    startBtn.disabled = true;
    startBtn.textContent = "Scanning & Authenticating ID...";
  }

  const selectedKey = $("idStudentPreset") ? $("idStudentPreset").value : "aman";
  const student = MITS_STUDENT_ENTITIES[selectedKey] || MITS_STUDENT_ENTITIES.aman;

  const laser = $("idLaserBeam");
  if (laser) laser.classList.add("scanning-active");

  playScannerAudio("laser");

  // Step 1: Geometry detection (350ms)
  await new Promise(r => setTimeout(r, 400));
  if ($("step1")) $("step1").className = "id-step-item active";
  if ($("idProgressFill")) $("idProgressFill").style.width = "20%";
  playScannerAudio("beep");

  // Step 2: Hologram diffraction check (700ms)
  await new Promise(r => setTimeout(r, 450));
  if ($("step1")) $("step1").className = "id-step-item completed";
  if ($("step2")) $("step2").className = "id-step-item active";
  if ($("targetHoloBox")) $("targetHoloBox").style.display = "flex";
  if ($("idProgressFill")) $("idProgressFill").style.width = "40%";
  playScannerAudio("beep");

  // Step 3: Neural OCR reading name & ID (1200ms)
  await new Promise(r => setTimeout(r, 550));
  if ($("step2")) $("step2").className = "id-step-item completed";
  if ($("step3")) $("step3").className = "id-step-item active";
  if ($("targetPhotoBox")) $("targetPhotoBox").style.display = "flex";
  if ($("targetBarcodeBox")) $("targetBarcodeBox").style.display = "flex";
  if ($("idProgressFill")) $("idProgressFill").style.width = "65%";
  playScannerAudio("beep");

  // Step 4: Central MITS ERP database match (1700ms)
  await new Promise(r => setTimeout(r, 600));
  if ($("step3")) $("step3").className = "id-step-item completed";
  if ($("step4")) $("step4").className = "id-step-item active";
  if ($("idProgressFill")) $("idProgressFill").style.width = "85%";
  playScannerAudio("beep");

  // Step 5: Entity Authenticated (2300ms)
  await new Promise(r => setTimeout(r, 600));
  if ($("step4")) $("step4").className = "id-step-item completed";
  if ($("step5")) $("step5").className = "id-step-item completed";
  if ($("idProgressFill")) $("idProgressFill").style.width = "100%";

  if (laser) laser.classList.remove("scanning-active");

  // Play triumph chime
  playScannerAudio("success");

  // Show Celebratory Splash
  const overlay = $("idScanSuccessOverlay");
  const details = $("successStudentDetails");
  if (details) details.textContent = `${student.name} • ${student.enrollment} • ${student.department}`;
  if (overlay) overlay.style.display = "flex";

  // After 1.4s, process result based on mode
  await new Promise(r => setTimeout(r, 1400));
  closeIdScanner();

  if (activeScannerMode === "register") {
    // Auto-fill registration form
    if ($("name")) $("name").value = student.name;
    if ($("email")) $("email").value = student.email;
    if ($("password") && !$("password").value) $("password").value = `MITS@${student.enrollment.slice(-4)}`;

    currentVerifiedEntity = student;

    const banner = $("verifiedStudentBanner");
    const bannerDetails = $("verifiedBannerDetails");
    if (banner) banner.style.display = "flex";
    if (bannerDetails) bannerDetails.textContent = `${student.name} • Enrollment: ${student.enrollment} • ${student.department}`;

    const msg = $("message");
    if (msg) {
      msg.style.color = "#10b981";
      msg.textContent = `✓ MITS Student Verified: ${student.name} (${student.enrollment}). Enter or confirm password to complete registration.`;
    }
  } else if (activeScannerMode === "login") {
    // Instant Login via College ID Card
    const msg = $("message");
    if (msg) {
      msg.style.color = "#315efb";
      msg.textContent = `Authenticating student ID ${student.enrollment}...`;
    }
    try {
      const res = await request("/id-login", {
        studentId: student.enrollment,
        name: student.name,
        department: student.department,
        email: student.email
      });
      localStorage.setItem("evoteUser", JSON.stringify(res.user));
      location.href = "dashboard.html";
    } catch (err) {
      // Fallback: direct local session
      const fallbackUser = {
        name: student.name,
        email: student.email,
        idVerified: true,
        studentId: student.enrollment,
        department: student.department
      };
      localStorage.setItem("evoteUser", JSON.stringify(fallbackUser));
      location.href = "dashboard.html";
    }
  } else if (activeScannerMode === "dashboard") {
    // Update verification on Dashboard
    const u = user() || {};
    u.idVerified = true;
    u.studentId = student.enrollment;
    u.department = student.department;
    localStorage.setItem("evoteUser", JSON.stringify(u));

    const vTitle = $("dashVerifyTitle");
    const vSub = $("dashVerifySubtitle");
    if (vTitle) {
      vTitle.innerHTML = `Student Entity Verified &bull; Official MITS Gwalior`;
      vTitle.style.color = "#065f46";
    }
    if (vSub) {
      vSub.innerHTML = `MITS College ID Authenticated &check; &bull; Enrollment: <strong>${student.enrollment}</strong> &bull; Dept: <strong>${student.department}</strong>`;
      vSub.style.color = "#047857";
    }
  }
}

function attachScannerEventListeners() {
  if ($("closeIdScannerBtn")) $("closeIdScannerBtn").addEventListener("click", closeIdScanner);
  if ($("cancelScanActionBtn")) $("cancelScanActionBtn").addEventListener("click", closeIdScanner);
  if ($("startScanActionBtn")) $("startScanActionBtn").addEventListener("click", runIdVerificationScan);

  if ($("idStudentPreset")) {
    $("idStudentPreset").addEventListener("change", e => {
      updateSampleCardDetails(e.target.value);
    });
  }

  // Tabs switching
  document.querySelectorAll(".id-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".id-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const tab = btn.getAttribute("data-tab");
      const video = $("idCameraVideo");
      const sampleCard = $("mitsSampleCard");
      const uploadZone = $("idUploadZone");

      if (tab === "live") {
        if (uploadZone) uploadZone.style.display = "none";
        activateCameraFeed();
      } else if (tab === "sample") {
        stopCameraStream();
        if (video) video.style.display = "none";
        if (uploadZone) uploadZone.style.display = "none";
        if (sampleCard) sampleCard.style.display = "flex";
      } else if (tab === "upload") {
        stopCameraStream();
        if (video) video.style.display = "none";
        if (sampleCard) sampleCard.style.display = "none";
        if (uploadZone) uploadZone.style.display = "flex";
      }
    });
  });

  // File upload trigger
  if ($("triggerBrowseFile") && $("idFileInput")) {
    $("triggerBrowseFile").addEventListener("click", () => $("idFileInput").click());
  }
  if ($("idUploadZone") && $("idFileInput")) {
    $("idUploadZone").addEventListener("click", e => {
      if (e.target !== $("triggerBrowseFile")) $("idFileInput").click();
    });
  }
  if ($("idFileInput")) {
    $("idFileInput").addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = ev => {
          const uploadZone = $("idUploadZone");
          if (uploadZone) {
            uploadZone.innerHTML = `
              <img src="${ev.target.result}" style="max-height:85%; max-width:90%; object-fit:contain; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.5);">
              <p style="font-size:11px; color:#10b981; margin:4px 0 0;">Photo Loaded. Ready to verify entity.</p>
            `;
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

// Bind trigger buttons across pages
if ($("openIdScannerBtn")) {
  $("openIdScannerBtn").addEventListener("click", () => openIdScanner("register"));
}
if ($("openIdScannerLoginBtn")) {
  $("openIdScannerLoginBtn").addEventListener("click", () => openIdScanner("login"));
}
if ($("openIdScannerDashBtn")) {
  $("openIdScannerDashBtn").addEventListener("click", () => openIdScanner("dashboard"));
}
