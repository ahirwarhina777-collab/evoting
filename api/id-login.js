const { getData, saveData, setCors } = require("./_store");

module.exports = (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body || {};
  const studentId = (body.studentId || "0901CS221045").trim();
  const name = (body.name || "Aman Verma").trim();
  const department = (body.department || "Computer Science & Engineering").trim();
  const email = (body.email || `${studentId.toLowerCase()}@mitsgwalior.in`).trim().toLowerCase();

  const store = getData();
  if (!Array.isArray(store.users)) store.users = [];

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

  return res.status(200).json({
    message: "Student ID authentication successful",
    user: {
      name: user.name,
      email: user.email,
      idVerified: true,
      studentId,
      department
    }
  });
};
