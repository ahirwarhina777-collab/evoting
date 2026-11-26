const fs = require("fs");
const path = require("path");

// In Vercel serverless, /tmp is the only writable directory
const DATA_FILE = process.env.VERCEL
  ? path.join("/tmp", "evoting_data.json")
  : path.join(__dirname, "..", "data.json");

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

let memoryStore = {
  election: {
    title: "Madhav Institute of Technology and Science Gwalior - Campus Election",
    description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
  },
  users: [],
  votes: {
    "Alexandra Smith": 0,
    "Brian Lee": 0,
    "Carla Martinez": 0,
    "David Kim": 0,
    "C. J. Miller": 0,
    "Haris Khan": 0,
    "Maddison McKenzie": 0,
    "Hinekura Pauro": 0,
    "Harsh Shukla": 0,
    "Harsh Lamba": 0,
    "Aarav Sharma": 0,
    "Meera Patel": 0,
    "Kabir Verma": 0
  },
  votedUsers: [],
  nominations: []
};

function getData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (!parsed.votes) parsed.votes = {};
        for (const c of CANDIDATES) {
          if (typeof parsed.votes[c] !== "number") {
            parsed.votes[c] = 0;
          }
        }
        if (!Array.isArray(parsed.users)) parsed.users = [];
        if (!Array.isArray(parsed.votedUsers)) parsed.votedUsers = [];
        if (!Array.isArray(parsed.nominations)) parsed.nominations = [];
        if (!parsed.election) parsed.election = memoryStore.election;
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch (e) {
    console.error("Error reading data file:", e);
  }
  return memoryStore;
}

function saveData(data) {
  memoryStore = data;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Error saving data file:", e);
  }
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
}

module.exports = {
  CANDIDATES,
  CANDIDATE_PROFILES,
  getData,
  saveData,
  setCors
};
