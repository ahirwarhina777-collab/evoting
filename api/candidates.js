const { CANDIDATE_PROFILES, getData, setCors } = require("./_store");

module.exports = (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const store = getData();
  const election = store.election || {
    title: "Madhav Institute of Technology and Science Gwalior - Campus Election",
    description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
  };

  return res.status(200).json({
    election,
    candidates: CANDIDATE_PROFILES
  });
};
