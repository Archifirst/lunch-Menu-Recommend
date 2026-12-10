const { getApiKeys, kakaoReverseGeocode } = require("./_lib/filtering");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: "유효한 좌표(lat, lng)가 필요합니다." });
  }

  const { kakaoKey } = getApiKeys();
  const regionName = await kakaoReverseGeocode(lat, lng, kakaoKey);

  return res.status(200).json({ regionName, lat, lng });
};
