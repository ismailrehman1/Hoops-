// The health check: a tiny answer that proves the server is up.
exports.getHealth = (req, res) => {
  res.json({ ok: true })
}
