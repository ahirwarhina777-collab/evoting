import http.server
import socketserver
import json
import os
import sys
import urllib.parse
from datetime import datetime

PORT = int(os.environ.get("PORT", 5000))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data.json")

CANDIDATES = [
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
]

CANDIDATE_PROFILES = [
    {
        "name": "Alexandra Smith",
        "avatar": "AS",
        "avatarBg": "#2563eb",
        "tagline": "Valedictorian Nominee",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Graduating Class",
        "office": "Valedictorian Selection • MITS Gwalior",
        "manifesto": "Dedicated to academic excellence, pioneering student research publications, and comprehensive peer tutoring initiatives across all engineering departments."
    },
    {
        "name": "Brian Lee",
        "avatar": "BL",
        "avatarBg": "#0d9488",
        "tagline": "Valedictorian Nominee",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Graduating Class",
        "office": "Valedictorian Selection • MITS Gwalior",
        "manifesto": "Fostering undergraduate research opportunities, national academic competitions, and community service programs that represent MITS Gwalior with honor."
    },
    {
        "name": "Carla Martinez",
        "avatar": "CM",
        "avatarBg": "#9333ea",
        "tagline": "Valedictorian Nominee",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Graduating Class",
        "office": "Valedictorian Selection • MITS Gwalior",
        "manifesto": "Advocating for student leadership, sustainable campus initiatives, and ensuring every student voice is heard and represented on graduation day."
    },
    {
        "name": "David Kim",
        "avatar": "DK",
        "avatarBg": "#d97706",
        "tagline": "Valedictorian Nominee",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Graduating Class",
        "office": "Valedictorian Selection • MITS Gwalior",
        "manifesto": "Empowering student entrepreneurs, fostering interdisciplinary innovation, and building lasting alumni networks for all graduating seniors."
    },
    {
        "name": "C. J. Miller",
        "avatar": "CM",
        "avatarBg": "#58241d",
        "tagline": "Candidate for Governing Board",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Graduate Student",
        "office": "Candidates running for the Student Seat on the Governing Board • MITS Gwalior",
        "manifesto": "As a student candidate at Madhav Institute of Technology and Science Gwalior, I have experienced firsthand the importance of supportive student governance and technical innovation."
    },
    {
        "name": "Haris Khan",
        "avatar": "HK",
        "avatarBg": "#1e3a8a",
        "tagline": "Nominee for Student Representative",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "Final Year",
        "office": "Student Council Elections • MITS Gwalior",
        "manifesto": "My name is Haris Khan and I am running for student representative at Madhav Institute of Technology and Science Gwalior."
    },
    {
        "name": "Maddison McKenzie",
        "avatar": "MM",
        "avatarBg": "#7c3aed",
        "tagline": "Nominee for Student Council",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "3rd Year",
        "office": "Student Council Elections • MITS Gwalior",
        "manifesto": "Hello, I'm Maddi McKenzie, running for the Student Council at Madhav Institute of Technology and Science Gwalior."
    },
    {
        "name": "Hinekura Pauro",
        "avatar": "HP",
        "avatarBg": "#0f766e",
        "tagline": "Nominee for Student Representative",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "2nd Year",
        "office": "Student Council Elections • MITS Gwalior",
        "manifesto": "Hi, I am Hinekura Pauro from Madhav Institute of Technology and Science Gwalior."
    },
    {
        "name": "Harsh Shukla",
        "avatar": "HS",
        "avatarBg": "#b91c1c",
        "tagline": "Presidential Candidate",
        "dept": "Madhav Institute of Technology and Science Gwalior • ID: 2019B3A10430P",
        "year": "President",
        "office": "Election Commission, MITS Gwalior - President",
        "manifesto": "Committed to transparent student representation, campus infrastructure enhancement, and ensuring every student voice directly shapes administrative decisions at MITS Gwalior."
    },
    {
        "name": "Harsh Lamba",
        "avatar": "HL",
        "avatarBg": "#c2410c",
        "tagline": "General Secretary Candidate",
        "dept": "Madhav Institute of Technology and Science Gwalior • ID: 2019B3A40587P",
        "year": "General Secretary",
        "office": "Election Commission, MITS Gwalior - General Secretary",
        "manifesto": "Advancing digital campus initiatives, expanding student welfare amenities, and establishing rigorous financial accountability across events at MITS Gwalior."
    },
    {
        "name": "Aman Manish Garg",
        "avatar": "AG",
        "avatarBg": "#0369a1",
        "tagline": "Batch Representative (FD 2018 A)",
        "dept": "Madhav Institute of Technology and Science Gwalior",
        "year": "ID: 2018A1PS0492P",
        "office": "Batch Representative • MITS Gwalior",
        "manifesto": "Dedicated to representing student placement needs, academic concessions, and comprehensive laboratory support at MITS Gwalior."
    },
    {
        "name": "Aarav Sharma",
        "avatar": "AS",
        "avatarBg": "#315efb",
        "tagline": "Candidate A",
        "dept": "Computer Science & Engineering",
        "year": "3rd Year",
        "office": "Campus Representative Election",
        "manifesto": "Driving digital campus transformation, round-the-clock coding lab access, and high-speed Wi-Fi across dorms."
    },
    {
        "name": "Meera Patel",
        "avatar": "MP",
        "avatarBg": "#ec4899",
        "tagline": "Candidate B",
        "dept": "Information Technology",
        "year": "3rd Year",
        "office": "Campus Representative Election",
        "manifesto": "Enhancing student welfare transparently, creating peer academic mentorships, and establishing a green, sustainable campus."
    },
    {
        "name": "Kabir Verma",
        "avatar": "KV",
        "avatarBg": "#ea580c",
        "tagline": "Candidate C",
        "dept": "Electronics & Communication",
        "year": "4th Year",
        "office": "Campus Representative Election",
        "manifesto": "Securing national hackathon sponsorship, modernizing technical labs, and funding student sports leagues."
    }
]

def init_data():
    default_election = {
        "title": "Madhav Institute of Technology and Science Gwalior - Campus Election",
        "description": "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
    }
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict):
                data = {}
            if "election" not in data:
                data["election"] = default_election
            if "votes" not in data or not isinstance(data["votes"], dict):
                data["votes"] = {}
            for c in CANDIDATES:
                if c not in data["votes"]:
                    data["votes"][c] = 0
            if "users" not in data or not isinstance(data["users"], list):
                data["users"] = []
            if "votedUsers" not in data or not isinstance(data["votedUsers"], list):
                data["votedUsers"] = []
            if "nominations" not in data or not isinstance(data["nominations"], list):
                data["nominations"] = []
            return data
        except Exception as e:
            print("Error reading data.json:", e)

    data = {
        "election": default_election,
        "users": [],
        "votes": {c: 0 for c in CANDIDATES},
        "votedUsers": [],
        "nominations": []
    }
    save_data(data)
    return data

def save_data(data):
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print("Error saving data.json:", e)

store = init_data()

class EVotingHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def send_json(self, status_code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def parse_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length > 0:
            raw = self.rfile.read(length).decode("utf-8")
            return json.loads(raw)
        return {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path == "/api/results":
            candidate_list = list(store["votes"].keys()) if store.get("votes") else CANDIDATES
            total = sum(store["votes"].get(c, 0) for c in candidate_list)
            results = []
            for c in candidate_list:
                votes = store["votes"].get(c, 0)
                pct = round((votes / total) * 100) if total > 0 else 0
                results.append({
                    "candidate": c,
                    "votes": votes,
                    "percentage": pct,
                    "commutativeScore": votes * 100
                })

            leader = None
            if total > 0:
                sorted_results = sorted(results, key=lambda x: x["votes"], reverse=True)
                if sorted_results[0]["votes"] > 0:
                    leader = sorted_results[0]["candidate"]

            self.send_json(200, {
                "results": results,
                "total": total,
                "leader": leader,
                "election": store.get("election", {
                    "title": "Madhav Institute of Technology and Science Gwalior - Campus Election",
                    "description": "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
                }),
                "scoringSystem": "Commutative Scoring (S = Σ v_i, Order-Independent)"
            })
            return

        elif parsed.path == "/api/candidates":
            self.send_json(200, {
                "election": store.get("election", {
                    "title": "Madhav Institute of Technology and Science Gwalior - Campus Election",
                    "description": "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
                }),
                "candidates": CANDIDATE_PROFILES
            })
            return

        elif parsed.path == "/api/election":
            self.send_json(200, {
                "election": store.get("election", {
                    "title": "Madhav Institute of Technology and Science Gwalior - Campus Election",
                    "description": "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
                })
            })
            return

        elif parsed.path == "/api/nomination":
            noms = store.get("nominations", [])
            self.send_json(200, {"nominations": noms, "total": len(noms)})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        try:
            body = self.parse_body()
        except Exception:
            self.send_json(400, {"error": "Invalid JSON body"})
            return

        try:
            if parsed.path == "/api/register":
                name = (body.get("name") or "").strip()
                email = (body.get("email") or "").strip().lower()
                password = body.get("password") or ""

                if not name or not email or not password:
                    self.send_json(400, {"error": "Name, email, and password are required"})
                    return
                if len(password) < 6:
                    self.send_json(400, {"error": "Password must be at least 6 characters"})
                    return

                if any(u.get("email", "").lower() == email for u in store.get("users", [])):
                    self.send_json(400, {"error": "An account with this email already exists"})
                    return

                id_verified = bool(body.get("idVerified"))
                student_id = (body.get("studentId") or "").strip()
                department = (body.get("department") or "").strip()

                new_user = {
                    "name": name,
                    "email": email,
                    "password": password,
                    "idVerified": id_verified,
                    "studentId": student_id,
                    "department": department
                }
                if "users" not in store:
                    store["users"] = []
                store["users"].append(new_user)
                save_data(store)
                self.send_json(201, {
                    "message": "Registration successful",
                    "user": {
                        "name": name,
                        "email": email,
                        "idVerified": id_verified,
                        "studentId": student_id,
                        "department": department
                    }
                })
                return

            elif parsed.path == "/api/login":
                email = (body.get("email") or "").strip().lower()
                password = body.get("password") or ""

                if not email or not password:
                    self.send_json(400, {"error": "Email and password are required"})
                    return

                user = next((u for u in store.get("users", []) if u.get("email", "").lower() == email and u.get("password") == password), None)
                if not user:
                    self.send_json(401, {"error": "Invalid email or password"})
                    return

                self.send_json(200, {
                    "message": "Login successful",
                    "user": {
                        "name": user["name"],
                        "email": user["email"],
                        "idVerified": user.get("idVerified", True),
                        "studentId": user.get("studentId", "0901CS221045"),
                        "department": user.get("department", "Computer Science & Engineering")
                    }
                })
                return

            elif parsed.path == "/api/id-login":
                student_id = (body.get("studentId") or "0901CS221045").strip()
                name = (body.get("name") or "Aman Verma").strip()
                department = (body.get("department") or "Computer Science & Engineering").strip()
                email = (body.get("email") or f"{student_id.lower()}@mitsgwalior.in").strip().lower()

                if "users" not in store:
                    store["users"] = []

                user = next((u for u in store["users"] if u.get("email", "").lower() == email), None)
                if not user:
                    user = {
                        "name": name,
                        "email": email,
                        "password": f"mits@{student_id[-4:] if len(student_id) >= 4 else '2026'}",
                        "idVerified": True,
                        "studentId": student_id,
                        "department": department
                    }
                    store["users"].append(user)
                else:
                    user["idVerified"] = True
                    user["studentId"] = student_id
                    user["department"] = department
                save_data(store)

                self.send_json(200, {
                    "message": "Student ID authentication successful",
                    "user": {
                        "name": user["name"],
                        "email": user["email"],
                        "idVerified": True,
                        "studentId": student_id,
                        "department": department
                    }
                })
                return

            elif parsed.path == "/api/vote":
                email = (body.get("email") or "").strip().lower()
                candidate = (body.get("candidate") or "").strip()

                if not email or not candidate:
                    self.send_json(400, {"error": "Email and candidate choice are required"})
                    return

                if "votedUsers" not in store:
                    store["votedUsers"] = []
                if email in store["votedUsers"]:
                    self.send_json(400, {"error": "You have already cast your vote in this election"})
                    return

                if "votes" not in store or not isinstance(store["votes"], dict):
                    store["votes"] = {}

                # Accept any candidate dynamically (including write-in / newly nominated candidates)
                if candidate not in store["votes"]:
                    store["votes"][candidate] = 0

                store["votes"][candidate] = store["votes"].get(candidate, 0) + 1
                store["votedUsers"].append(email)
                save_data(store)
                self.send_json(200, {"message": "Vote recorded successfully", "candidate": candidate})
                return

            elif parsed.path == "/api/nomination":
                first_name = (body.get("firstName") or "").strip()
                last_name = (body.get("lastName") or "").strip()
                student_id = (body.get("studentId") or "").strip()
                school_email = (body.get("schoolEmail") or "").strip().lower()
                representative = (body.get("representative") or "").strip()
                vice_rep = (body.get("viceRepresentative") or "").strip()
                student_class = (body.get("studentClass") or "").strip()
                contact_number = (body.get("contactNumber") or "").strip()
                reason = (body.get("reason") or "").strip()

                if not first_name or not last_name or not student_id or not school_email or not representative:
                    self.send_json(400, {"error": "Please fill in all required fields including your name, student ID, email, and representative choice."})
                    return

                if "nominations" not in store:
                    store["nominations"] = []

                nomination = {
                    "id": f"nom_{int(datetime.now().timestamp() * 1000)}",
                    "voterName": f"{first_name} {last_name}",
                    "studentId": student_id,
                    "studentClass": student_class,
                    "schoolEmail": school_email,
                    "contactNumber": contact_number,
                    "representative": representative,
                    "viceRepresentative": vice_rep,
                    "reason": reason,
                    "submittedAt": datetime.now().isoformat()
                }
                store["nominations"].append(nomination)

                # Initialize nominated candidate into votes pool
                if "votes" not in store:
                    store["votes"] = {}
                if representative not in store["votes"]:
                    store["votes"][representative] = 0
                if vice_rep and vice_rep not in store["votes"]:
                    store["votes"][vice_rep] = 0

                save_data(store)
                self.send_json(201, {"message": "Nomination submitted successfully!", "nomination": nomination})
                return

            elif parsed.path == "/api/election":
                title = (body.get("title") or "").strip()
                description = (body.get("description") or "").strip()
                candidates = body.get("candidates", [])

                if not title:
                    self.send_json(400, {"error": "Election title is required"})
                    return

                store["election"] = {
                    "title": title,
                    "description": description or "Active democratic student election at MITS Gwalior."
                }
                if isinstance(candidates, list) and candidates:
                    store["votes"] = {c.strip(): 0 for c in candidates if isinstance(c, str) and c.strip()}
                    store["votedUsers"] = []

                save_data(store)
                self.send_json(200, {"message": "Election created successfully", "election": store["election"]})
                return

            elif parsed.path == "/api/reset":
                store["users"] = []
                store["votes"] = {c: 0 for c in CANDIDATES}
                store["votedUsers"] = []
                store["nominations"] = []
                save_data(store)
                self.send_json(200, {"message": "Election data reset successfully"})
                return

            self.send_json(404, {"error": "API endpoint not found"})
        except Exception as e:
            self.send_json(500, {"error": f"Internal server error: {str(e)}"})

if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), EVotingHandler) as httpd:
        print("=========================================")
        print(f"  MITS Gwalior E-Voting Server running!")
        print(f"  Local URL: http://localhost:{PORT}")
        print("=========================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
            httpd.server_close()
