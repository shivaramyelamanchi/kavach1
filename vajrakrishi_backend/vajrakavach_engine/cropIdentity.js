const cropAliases = {
  "redgram": "Redgram",
  "red gram": "Redgram",
  "groundnut": "Groundnut",
  "ground nut": "Groundnut",
  "chilli": "Chilli",
  "castor": "Castor",
  "cotton": "Cotton",
  "maize": "Maize",
  "tomato": "Tomato",
  "bengal gram": "Bengal Gram",
  "paddy": "Paddy",
  "cauliflower": "Cauliflower",
  "chickpea": "Chickpea"
};

function normalizeCropInput(crop) {
  if (typeof crop !== "string") {
    return "";
  }

  return crop
    .trim()
    .replace(/[.,;:!?]+$/, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function getCanonicalCrop(crop) {
  return cropAliases[normalizeCropInput(crop)] || null;
}

module.exports = {
  getCanonicalCrop,
  normalizeCropInput
};
