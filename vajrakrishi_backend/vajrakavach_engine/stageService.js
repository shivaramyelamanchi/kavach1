const cropKnowledge = require("./knowledge/cropKnowledge.json");
const { getCanonicalCrop } = require("./cropIdentity");

function getStage(crop, das) {
    const canonicalCrop = getCanonicalCrop(crop);

    if (!canonicalCrop) {
        return "Unknown Stage";
    }

    const record = cropKnowledge.find(

        item =>
            item.crop === canonicalCrop &&
            das >= item.DASStart &&
            das <= item.DASEnd

    );

    if (record) {

        return record.stage;
    }

    return "Unknown Stage";
}

module.exports = getStage;
