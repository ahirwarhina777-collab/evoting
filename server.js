const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "data.json");

const CANDIDATES = [
  "Alexandra Smith",
  "Brian Lee",
  "Carla Martinez",
  "David Kim",
  "C. J. Miller",
  "Haris Khan",
  "Maddison McKenzie",
  "Hinekura Pauro",
  "Harsh Shukla",
  "Harsh Lamba",
  "Aman Manish Garg",
  "Pranav Shanmukh Yellayi",
  "Manasvi Singh",
  "Shreekar Puranik",
  "Yash Anil Saboo",
  "Gaurav Mishra",
  "Desetti Saatvic",
  "Suraj Phalod",
  "Aarsh Khare",
  "Naman Gupta",
  "Aarav Sharma",
  "Meera Patel",
  "Kabir Verma"
];

const CANDIDATE_PROFILES = [
  {
    name: "Alexandra Smith",
    avatar: "AS",
    avatarBg: "#2563eb",
    tagline: "Valedictorian Nominee",
    dept: "School of Engineering",
    year: "Graduating Class",
    office: "University Valedictorian Selection",
    manifesto: "Dedicated to academic excellence, pioneering student research publications, and comprehensive peer tutoring initiatives across all university departments."
  },
  {
    name: "Brian Lee",
    avatar: "BL",
    avatarBg: "#0d9488",
    tagline: "Valedictorian Nominee",
    dept: "School of Science",
    year: "Graduating Class",
    office: "University Valedictorian Selection",
    manifesto: "Fostering undergraduate research opportunities, national academic competitions, and community service programs that represent our graduating class with honor."
  },
  {
    name: "Carla Martinez",
    avatar: "CM",
    avatarBg: "#9333ea",
    tagline: "Valedictorian Nominee",
    dept: "School of Humanities",
    year: "Graduating Class",
    office: "University Valedictorian Selection",
    manifesto: "Advocating for student leadership, sustainable campus initiatives, and ensuring every student voice is heard and represented on graduation day."
  },
  {
    name: "David Kim",
    avatar: "DK",
    avatarBg: "#d97706",
    tagline: "Valedictorian Nominee",
    dept: "School of Business",
    year: "Graduating Class",
    office: "University Valedictorian Selection",
    manifesto: "Empowering student entrepreneurs, fostering interdisciplinary innovation, and building lasting alumni networks for all graduating seniors."
  },
  {
    name: "C. J. Miller",
    avatar: "CM",
    avatarBg: "#58241d",
    tagline: "Candidate for Governing Board",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "Graduate Student",
    office: "Candidates running for the Student Seat on the Governing Board &bull; MITS Gwalior",
    manifesto: "As a student candidate at Madhav Institute of Technology and Science Gwalior, I have experienced firsthand the importance of supportive student governance and technical innovation. To advocate for student needs as a representative would enable me to focus on bettering our institute, student facilities, and academic growth.<br><br>One of the most important lessons I learned is that one of the quickest ways to achieve meaningful change is to have an open, supportive ear where it matters most. That, I can pledge, is what I will be for all students of MITS Gwalior. Whether it is an interest in upgraded laboratory resources, better technical events, sports facilities, or administrative support, every idea from the student body will be met with respect and genuine curiosity into finding lasting solutions.<br><br>Giving back to our institute and fellow students is an honor, and I would be privileged to serve as your representative at Madhav Institute of Technology and Science Gwalior!"
  },
  {
    name: "Haris Khan",
    avatar: "HK",
    avatarBg: "#1e3a8a",
    tagline: "Nominee for Student Representative",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "Final Year",
    office: "Student Council Elections &bull; MITS Gwalior",
    manifesto: "My name is Haris Khan and I am running for student representative at Madhav Institute of Technology and Science Gwalior. I have a passion for voicing student opinions around campus life, academic opportunities, and technical symposiums. If awarded the opportunity to lead, I will represent all students of MITS Gwalior with dedication and transparency."
  },
  {
    name: "Maddison McKenzie",
    avatar: "MM",
    avatarBg: "#7c3aed",
    tagline: "Nominee for Student Council",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "3rd Year",
    office: "Student Council Elections &bull; MITS Gwalior",
    manifesto: "Hello, I'm Maddi McKenzie, running for the Student Council at Madhav Institute of Technology and Science Gwalior. I'll be an active, contributing representative fighting for modern amenities, student innovation cells, and transparent administration across all engineering branches."
  },
  {
    name: "Hinekura Pauro",
    avatar: "HP",
    avatarBg: "#0f766e",
    tagline: "Nominee for Student Representative",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "2nd Year",
    office: "Student Council Elections &bull; MITS Gwalior",
    manifesto: "Hi, I am Hinekura Pauro from Madhav Institute of Technology and Science Gwalior. I believe it is vital for student voices to be heard at administrative meetings. I want to make positive, lasting progress for every student at MITS Gwalior."
  },
  {
    name: "Harsh Shukla",
    avatar: "HS",
    avatarBg: "#b91c1c",
    tagline: "Presidential Candidate",
    dept: "Madhav Institute of Technology and Science Gwalior &bull; ID: 2019B3A10430P",
    year: "President",
    office: "Election Commission, MITS Gwalior - President",
    manifesto: "Committed to transparent student representation, campus infrastructure enhancement, and ensuring every student voice directly shapes administrative decisions at Madhav Institute of Technology and Science Gwalior."
  },
  {
    name: "Harsh Lamba",
    avatar: "HL",
    avatarBg: "#c2410c",
    tagline: "General Secretary Candidate",
    dept: "Madhav Institute of Technology and Science Gwalior &bull; ID: 2019B3A40587P",
    year: "General Secretary",
    office: "Election Commission, MITS Gwalior - General Secretary",
    manifesto: "Advancing digital campus initiatives, expanding student welfare amenities, and establishing rigorous financial accountability across technical and cultural events at MITS Gwalior."
  },
  {
    name: "Aman Manish Garg",
    avatar: "AG",
    avatarBg: "#0369a1",
    tagline: "Batch Representative (FD 2018 A)",
    dept: "Madhav Institute of Technology and Science Gwalior",
    year: "ID: 2018A1PS0492P",
    office: "Batch Representative &bull; MITS Gwalior",
    manifesto: "Dedicated to representing student placement needs, academic concessions, and comprehensive laboratory and workshop support at MITS Gwalior."
  },
  {
    name: "Aarav Sharma",
    avatar: "AS",
    avatarBg: "#315efb",
    tagline: "Candidate A",
    dept: "Computer Science & Engineering",
    year: "3rd Year",
    office: "Campus Representative Election",
    manifesto: "Driving digital campus transformation, round-the-clock coding lab access, and high-speed Wi-Fi across dorms."
  },
  {
    name: "Meera Patel",
    avatar: "MP",
    avatarBg: "#ec4899",
    tagline: "Candidate B",
    dept: "Information Technology",
    year: "3rd Year",
    office: "Campus Representative Election",
    manifesto: "Enhancing student welfare transparently, creating peer academic mentorships, and establishing a green, sustainable campus."
  },
  {
    name: "Kabir Verma",
    avatar: "KV",
    avatarBg: "#ea580c",
    tagline: "Candidate C",
    dept: "Electronics & Communication",
    year: "4th Year",
    office: "Campus Representative Election",
    manifesto: "Securing national hackathon sponsorship, modernizing technical labs, and funding student sports leagues."
  }
];

function initData() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      users: [],
      votes: {},
      votedUsers: [],
      nominations: []
    };
    for (const c of CANDIDATES) initialData.votes[c] = 0;
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed.votes) parsed.votes = {};
    for (const c of CANDIDATES) {
      if (typeof parsed.votes[c] !== "number") parsed.votes[c] = 0;
    }
    if (!Array.isArray(parsed.users)) parsed.users = [];
    if (!Array.isArray(parsed.votedUsers)) parsed.votedUsers = [];
    if (!Array.isArray(parsed.nominations)) parsed.nominations = [];
    return parsed;
  } catch (e) {
    const initialData = {
      users: [],
      votes: {},
      votedUsers: [],
      nominations: []
    };
    for (const c of CANDIDATES) initialData.votes[c] = 0;
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

let store = initData();

const MIME_TYPES = {
  ".html": "text/html; charset=UTF-8",
  ".css": "text/css; charset=UTF-8",
  ".js": "application/javascript; charset=UTF-8",
  ".json": "application/json; charset=UTF-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=UTF-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-cache, no-store, must-revalidate"
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;

  // API Routes
  if (pathname.startsWith("/api/")) {
    try {
      if (pathname === "/api/register" && req.method === "POST") {
        const body = await parseJsonBody(req);
        const { name, email, password } = body;
        if (!name || !email || !password) {
          return sendJson(res, 400, { error: "Name, email, and password are required" });
        }
        if (password.length < 6) {
          return sendJson(res, 400, { error: "Password must be at least 6 characters" });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existing = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
        if (existing) {
          return sendJson(res, 400, { error: "An account with this email already exists" });
        }

        const newUser = {
          name: name.trim(),
          email: normalizedEmail,
          password,
          idVerified: Boolean(body.idVerified),
          studentId: (body.studentId || "").trim(),
          department: (body.department || "").trim()
        };
        store.users.push(newUser);
        saveData(store);

        return sendJson(res, 201, {
          message: "Registration successful",
          user: {
            name: newUser.name,
            email: newUser.email,
            idVerified: newUser.idVerified,
            studentId: newUser.studentId,
            department: newUser.department
          }
        });
      }

      if (pathname === "/api/login" && req.method === "POST") {
        const body = await parseJsonBody(req);
        const { email, password } = body;
        if (!email || !password) {
          return sendJson(res, 400, { error: "Email and password are required" });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const user = store.users.find(u => u.email.toLowerCase() === normalizedEmail && u.password === password);
        if (!user) {
          return sendJson(res, 401, { error: "Invalid email or password" });
        }
        return sendJson(res, 200, {
          message: "Login successful",
          user: {
            name: user.name,
            email: user.email,
            idVerified: user.idVerified !== undefined ? user.idVerified : true,
            studentId: user.studentId || "0901CS221045",
            department: user.department || "Computer Science & Engineering"
          }
        });
      }

      if (pathname === "/api/id-login" && req.method === "POST") {
        const body = await parseJsonBody(req);
        const studentId = (body.studentId || "0901CS221045").trim();
        const name = (body.name || "Aman Verma").trim();
        const department = (body.department || "Computer Science & Engineering").trim();
        const email = (body.email || `${studentId.toLowerCase()}@mitsgwalior.in`).trim().toLowerCase();

        let user = store.users.find(u => u.email && u.email.toLowerCase() === email);
        if (!user) {
          user = {
            name,
            email,
            password: `mits@${studentId.slice(-4)}`,
            idVerified: true,
            studentId,
            department
          };
          store.users.push(user);
        } else {
          user.idVerified = true;
          user.studentId = studentId;
          user.department = department;
        }
        saveData(store);

        return sendJson(res, 200, {
          message: "Student ID authentication successful",
          user: {
            name: user.name,
            email: user.email,
            idVerified: true,
            studentId,
            department
          }
        });
      }

      if (pathname === "/api/vote" && req.method === "POST") {
        const body = await parseJsonBody(req);
        const { email, candidate } = body;
        if (!email || !candidate) {
          return sendJson(res, 400, { error: "Email and candidate choice are required" });
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (store.votedUsers.includes(normalizedEmail)) {
          return sendJson(res, 400, { error: "You have already cast your vote in this election" });
        }
        if (!store.votes) store.votes = {};
        if (!store.votes.hasOwnProperty(candidate)) {
          store.votes[candidate] = 0;
        }

        store.votes[candidate] = (store.votes[candidate] || 0) + 1;
        store.votedUsers.push(normalizedEmail);
        saveData(store);

        return sendJson(res, 200, { message: "Vote recorded successfully", candidate });
      }

      if (pathname === "/api/candidates" && req.method === "GET") {
        return sendJson(res, 200, {
          election: store.election || { title: "Madhav Institute of Technology and Science Gwalior - Campus Election", description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior." },
          candidates: CANDIDATE_PROFILES
        });
      }

      if (pathname === "/api/election") {
        if (req.method === "GET") {
          return sendJson(res, 200, {
            election: store.election || { title: "Campus Representative Election", description: "Choose one candidate. Your demo account can submit only one vote." }
          });
        }
        if (req.method === "POST") {
          const body = await parseJsonBody(req);
          const { title, description, candidates } = body;
          if (!title || !title.trim()) {
            return sendJson(res, 400, { error: "Election title is required" });
          }
          store.election = {
            title: title.trim(),
            description: (description || "").trim() || "Active democratic student election."
          };
          if (Array.isArray(candidates) && candidates.length > 0) {
            store.votes = {};
            store.votedUsers = [];
            for (const c of candidates) {
              if (typeof c === "string" && c.trim()) store.votes[c.trim()] = 0;
            }
          }
          saveData(store);
          return sendJson(res, 200, { message: "Election created successfully", election: store.election });
        }
      }

      if (pathname === "/api/results" && req.method === "GET") {
        const candidateList = (store.votes && Object.keys(store.votes).length > 0)
          ? Object.keys(store.votes)
          : CANDIDATES;

        let total = 0;
        for (const name of candidateList) {
          total += (typeof store.votes[name] === "number" ? store.votes[name] : 0);
        }

        const results = candidateList.map(name => {
          const votes = typeof store.votes[name] === "number" ? store.votes[name] : 0;
          const percentage = total > 0 ? Math.round((votes / total) * 100) : 0;
          const commutativeScore = votes * 100;
          return { candidate: name, votes, percentage, commutativeScore };
        });

        let leader = null;
        if (total > 0) {
          const sorted = [...results].sort((a, b) => b.votes - a.votes);
          if (sorted[0].votes > (sorted[1] ? sorted[1].votes : -1)) {
            leader = sorted[0].candidate;
          }
        }

        return sendJson(res, 200, {
          results,
          total,
          leader,
          election: store.election || { title: "Madhav Institute of Technology and Science Gwalior - Campus Election", description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior." },
          scoringSystem: "Commutative Scoring (S = Σ v_i, Order-Independent)"
        });
      }

      if (pathname === "/api/nomination") {
        if (!Array.isArray(store.nominations)) store.nominations = [];
        if (req.method === "GET") {
          return sendJson(res, 200, { nominations: store.nominations, total: store.nominations.length });
        }
        if (req.method === "POST") {
          const body = await parseJsonBody(req);
          const { firstName, lastName, studentId, studentClass, schoolEmail, contactNumber, representative, viceRepresentative, reason } = body;
          if (!firstName || !lastName || !studentId || !schoolEmail || !representative) {
            return sendJson(res, 400, { error: "Please fill in all required fields including your name, student ID, email, and representative choice." });
          }
          const nomination = {
            id: "nom_" + Date.now(),
            voterName: `${firstName.trim()} ${lastName.trim()}`,
            studentId: studentId.trim(),
            studentClass: (studentClass || "").trim(),
            schoolEmail: schoolEmail.trim().toLowerCase(),
            contactNumber: (contactNumber || "").trim(),
            representative: representative.trim(),
            viceRepresentative: (viceRepresentative || "").trim(),
            reason: (reason || "").trim(),
            submittedAt: new Date().toISOString()
          };
          store.nominations.push(nomination);

          if (!store.votes) store.votes = {};
          if (!store.votes.hasOwnProperty(nomination.representative)) {
            store.votes[nomination.representative] = 0;
          }
          if (nomination.viceRepresentative && !store.votes.hasOwnProperty(nomination.viceRepresentative)) {
            store.votes[nomination.viceRepresentative] = 0;
          }

          saveData(store);
          return sendJson(res, 201, { message: "Nomination submitted successfully!", nomination });
        }
      }

      if (pathname === "/api/reset" && req.method === "POST") {
        store = {
          users: [],
          votes: {},
          votedUsers: [],
          nominations: []
        };
        for (const c of CANDIDATES) store.votes[c] = 0;
        saveData(store);
        return sendJson(res, 200, { message: "Election data reset successfully" });
      }

      return sendJson(res, 404, { error: "API endpoint not found" });
    } catch (err) {
      console.error("API error:", err);
      return sendJson(res, 500, { error: "Internal server error" });
    }
  }

  // Static File Serving
  let filePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  filePath = path.join(__dirname, filePath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=UTF-8" });
    res.end("404 Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache, no-store, must-revalidate"
    });
    res.end(content);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=UTF-8" });
    res.end("500 Internal Server Error");
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`E-Voting server running on:`);
  console.log(`  - Local:   http://localhost:${PORT}`);
  console.log(`  - LAN:     http://192.168.1.7:${PORT}`);
});
