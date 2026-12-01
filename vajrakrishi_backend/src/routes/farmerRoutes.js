const express = require("express");
const router = express.Router();

const Farmer = require("../models/Farmer");

function validateFieldCoordinates(fieldCoordinates) {
  if (!Array.isArray(fieldCoordinates) || fieldCoordinates.length < 3) {
    return "Field coordinates must contain at least three vertices.";
  }

  for (let index = 0; index < fieldCoordinates.length; index += 1) {
    const point = fieldCoordinates[index];

    if (!Array.isArray(point) || point.length !== 2) {
      return `Vertex ${index + 1} must contain latitude and longitude.`;
    }

    const [latitude, longitude] = point;

    if (
      (typeof latitude === "string" && latitude.trim() === "") ||
      (typeof longitude === "string" && longitude.trim() === "") ||
      latitude == null ||
      longitude == null
    ) {
      return `Vertex ${index + 1} needs both latitude and longitude.`;
    }

    if (
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude)) ||
      Number(latitude) < -90 ||
      Number(latitude) > 90 ||
      Number(longitude) < -180 ||
      Number(longitude) > 180
    ) {
      return `Vertex ${index + 1} has an invalid latitude or longitude.`;
    }
  }

  return null;
}

function validateFieldCoordinatesInRequest(req, res) {
  if (!Object.prototype.hasOwnProperty.call(req.body, "fieldCoordinates")) {
    return true;
  }

  const validationError = validateFieldCoordinates(req.body.fieldCoordinates);

  if (!validationError) {
    return true;
  }

  res.status(400).json({
    success: false,
    message: validationError,
  });

  return false;
}

router.post("/", async (req, res) => {
  try {
    if (!validateFieldCoordinatesInRequest(req, res)) {
      return;
    }

    const farmer = await Farmer.create(req.body);

    res.status(201).json({
      success: true,
      data: farmer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const farmers = await Farmer.find();

    res.json({
      success: true,
      count: farmers.length,
      data: farmers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// Update Farmer
router.put("/:id", async (req, res) => {
    try {
      if (!validateFieldCoordinatesInRequest(req, res)) {
        return;
      }
  
      const farmer = await Farmer.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      );
  
      if (!farmer) {
        return res.status(404).json({
          success: false,
          message: "Farmer not found"
        });
      }
  
      res.json({
        success: true,
        data: farmer
      });
  
    } catch (error) {
  
      res.status(500).json({
        success: false,
        message: error.message
      });
  
    }
  });

  // Get single farmer
router.get("/:id", async (req, res) => {
  try {

    const farmer = await Farmer.findById(req.params.id);

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found"
      });
    }

    res.json({
      success: true,
      data: farmer
    });

  } catch (error) {
    
    console.error("REPORT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
});

module.exports = router;
