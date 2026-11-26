const { getData, saveData, setCors } = require("./_store");

module.exports = (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  const store = getData();
  if (!Array.isArray(store.nominations)) {
    store.nominations = [];
  }

  if (req.method === "GET") {
    return res.status(200).json({
      nominations: store.nominations,
      total: store.nominations.length
    });
  }

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch (e) {
        body = {};
      }
    }
    body = body || {};

    const {
      firstName,
      lastName,
      studentId,
      studentClass,
      schoolEmail,
      contactNumber,
      representative,
      viceRepresentative,
      reason
    } = body;

    if (!firstName || !lastName || !studentId || !schoolEmail || !representative) {
      return res.status(400).json({
        error: "Please fill in all required fields including your name, student ID, email, and representative choice."
      });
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

    // If nominated candidate isn't already tracked in votes, initialize them so they can be voted for!
    if (!store.votes) store.votes = {};
    if (!store.votes.hasOwnProperty(nomination.representative)) {
      store.votes[nomination.representative] = 0;
    }
    if (nomination.viceRepresentative && !store.votes.hasOwnProperty(nomination.viceRepresentative)) {
      store.votes[nomination.viceRepresentative] = 0;
    }

    saveData(store);

    return res.status(201).json({
      message: "Nomination submitted successfully!",
      nomination
    });
  }

  return res.status(405).json({ error: "Method not allowed" });
};
