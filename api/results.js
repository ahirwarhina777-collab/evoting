const { CANDIDATES, getData, setCors } = require("./_store");

module.exports = (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const store = getData();
  const candidateList = (store.votes && Object.keys(store.votes).length > 0)
    ? Object.keys(store.votes)
    : CANDIDATES;

  let total = 0;
  for (const name of candidateList) {
    total += (typeof store.votes[name] === "number" ? store.votes[name] : 0);
  }

  const results = candidateList.map(name => {
    const votes = (typeof store.votes[name] === "number") ? store.votes[name] : 0;
    const percentage = total > 0 ? Math.round((votes / total) * 100) : 0;
    const commutativeScore = votes * 100; // 1 vote = 100 cumulative points (order-invariant)
    return {
      candidate: name,
      votes,
      percentage,
      commutativeScore
    };
  });

  // Determine current leader
  let leader = null;
  if (total > 0) {
    const sorted = [...results].sort((a, b) => b.votes - a.votes);
    if (sorted[0].votes > (sorted[1] ? sorted[1].votes : -1)) {
      leader = sorted[0].candidate;
    }
  }

  const election = store.election || {
    title: "Madhav Institute of Technology and Science Gwalior - Campus Election",
    description: "Official Student Representative & Leadership Election at Madhav Institute of Technology and Science Gwalior."
  };

  return res.status(200).json({
    results,
    total,
    leader,
    election,
    scoringSystem: "Commutative Scoring (S = Σ v_i, Order-Independent)"
  });
};
