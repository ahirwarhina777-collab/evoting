const { getData, saveData, setCors } = require("./_store");

module.exports = (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  const store = getData();

  if (req.method === "GET") {
    return res.status(200).json({
      election: store.election || {
        title: "Madhav Institute of Technology and Science Gwalior - Campus Election",
        description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
      }
    });
  }

  if (req.method === "POST") {
    const body = req.body || {};
    const { title, description, candidates } = body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Election title is required" });
    }

    store.election = {
      title: title.trim(),
      description: (description || "").trim() || "Active democratic student election."
    };

    if (Array.isArray(candidates) && candidates.length > 0) {
      store.votes = {};
      store.votedUsers = [];
      for (const c of candidates) {
        if (typeof c === "string" && c.trim()) {
          store.votes[c.trim()] = 0;
        }
      }
    }

    saveData(store);

    return res.status(200).json({
      message: "Election created successfully",
      election: store.election
    });
  }

  return res.status(405).json({ error: "Method not allowed" });
};
