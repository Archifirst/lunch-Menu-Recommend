const { getApiKeys } = require("./_lib/filtering");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { kakaoKey, googleKey } = getApiKeys();
  return res.status(200).json({
    ok: true,
    hasKakaoKey: Boolean(kakaoKey),
    hasGoogleKey: Boolean(googleKey)
  });
};
