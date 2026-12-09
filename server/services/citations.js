// A claim is "verified" only if it points to a known source and its quoted
// passage actually appears in that source. Everything else is "unsupported".
function verifyClaims(claims, sources) {
  return claims.map((c) => {
    const src = sources.find((s) => s.id === c.sourceId);
    const supported =
      !!src && !!c.passage && src.text.toLowerCase().includes(c.passage.toLowerCase());
    return { ...c, status: supported ? "verified" : "unsupported" };
  });
}

module.exports = { verifyClaims };
