import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { useNavigate } from "react-router-dom";
import { createFarmer } from "../services/farmerApi";

export default function AddFarmerPage() {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    village: "",
    crop: "",
    variety: "",
    sowingDate: "",
    reportIntervalDays: 3,
    latitude: "",
    longitude: "",
    fieldVertices: [
      { latitude: "", longitude: "" },
      { latitude: "", longitude: "" },
      { latitude: "", longitude: "" },
      { latitude: "", longitude: "" },
    ],
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleVertexChange = (index, field, value) => {
    setFormData((current) => ({
      ...current,
      fieldVertices: current.fieldVertices.map((vertex, vertexIndex) =>
        vertexIndex === index ? { ...vertex, [field]: value } : vertex,
      ),
    }));
  };

  const addVertex = () => {
    setFormData((current) => ({
      ...current,
      fieldVertices: [
        ...current.fieldVertices,
        { latitude: "", longitude: "" },
      ],
    }));
  };

  const removeVertex = (index) => {
    setFormData((current) => {
      if (current.fieldVertices.length <= 3) {
        return current;
      }

      return {
        ...current,
        fieldVertices: current.fieldVertices.filter(
          (_, vertexIndex) => vertexIndex !== index,
        ),
      };
    });
  };

  const validateFieldVertices = (vertices) => {
    if (!Array.isArray(vertices) || vertices.length < 3) {
      return { error: "Enter at least three field vertices." };
    }

    const fieldCoordinates = [];

    for (let index = 0; index < vertices.length; index += 1) {
      const { latitude, longitude } = vertices[index];

      if (
        (typeof latitude === "string" && latitude.trim() === "") ||
        (typeof longitude === "string" && longitude.trim() === "") ||
        latitude == null ||
        longitude == null
      ) {
        return { error: `Vertex ${index + 1} needs both latitude and longitude.` };
      }

      const numericLatitude = Number(latitude);
      const numericLongitude = Number(longitude);

      if (
        !Number.isFinite(numericLatitude) ||
        !Number.isFinite(numericLongitude) ||
        numericLatitude < -90 ||
        numericLatitude > 90 ||
        numericLongitude < -180 ||
        numericLongitude > 180
      ) {
        return { error: `Vertex ${index + 1} has an invalid latitude or longitude.` };
      }

      fieldCoordinates.push([numericLatitude, numericLongitude]);
    }

    return { fieldCoordinates };
  };

  const handleSubmit = async () => {
    const coordinateValidation = validateFieldVertices(formData.fieldVertices);

    if (coordinateValidation.error) {
      alert(coordinateValidation.error);
      return;
    }

    try {
      const farmerDetails = { ...formData };
      delete farmerDetails.fieldVertices;
      const farmerData = {
        ...farmerDetails,
        fieldCoordinates: coordinateValidation.fieldCoordinates,
      };

      await createFarmer(farmerData);
      alert("Farmer saved successfully!");
      navigate("/farmers");
    } catch (error) {
      console.error(error);
      alert("Error saving farmer");
    }
  };

  // Professional design tokens matching the image_9c2cc1.jpg theme layout
  const colors = {
    bgCanvas: "#F8FAFC",
    primaryGreen: "#093A1A",
    textDark: "#0F172A",
    textMuted: "#64748B",
    cardBg: "#FFFFFF",
    cardBorder: "#E2E8F0",
    amberGold: "#F59E0B",
    mintBg: "#DCFCE7",
    mintText: "#15803D",
  };

  // State engines to compute isolated real-time animation values
  const [hoveredCard, setHoveredCard] = useState(null);
  const [focusedInput, setFocusedInput] = useState(null);
  const [btnHovered, setBtnHovered] = useState(false);

  // Dynamic style synthesis generator for card layout assets
  const getCardStyle = (cardId) => ({
    backgroundColor: colors.cardBg,
    border: `1px solid ${hoveredCard === cardId ? "rgba(9,58,26,0.2)" : colors.cardBorder}`,
    borderRadius: "16px",
    padding: "24px",
    boxShadow:
      hoveredCard === cardId
        ? "0 12px 20px -8px rgba(0,0,0,0.05), 0 4px 12px -2px rgba(9,58,26,0.03)"
        : "0 1px 3px rgba(0,0,0,0.01), 0 1px 2px rgba(0,0,0,0.02)",
    boxSizing: "border-box",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    transform: hoveredCard === cardId ? "translateY(-2px)" : "none",
    animation: "fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
  });

  // Dynamic style synthesis generator for form input text fields
  const getInputStyle = (inputName) => ({
    width: "100%",
    fontSize: "0.85rem",
    padding: "10px 14px",
    backgroundColor: focusedInput === inputName ? "#FFFFFF" : "#F8FAFC",
    border: `1px solid ${focusedInput === inputName ? colors.primaryGreen : colors.cardBorder}`,
    borderRadius: "8px",
    outline: "none",
    fontWeight: "500",
    color: colors.textDark,
    boxSizing: "border-box",
    transition: "all 0.2s ease-in-out",
    boxShadow:
      focusedInput === inputName ? "0 0 0 3px rgba(9,58,26,0.06)" : "none",
  });

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "8px",
  };

  return (
    <MainLayout>
      {/* Native keyframe stylesheet generation injection block */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Main interface layout content box */}
      <div
        style={{
          backgroundColor: colors.bgCanvas,
          minHeight: "100vh",
          padding: "40px 32px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: colors.textDark,
          textAlign: "left",
          boxSizing: "border-box",
        }}
      >
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          {/* SYSTEM COMMAND BANNER HEADER */}
          <div
            style={{
              marginBottom: "32px",
              borderBottom: `1px solid ${colors.cardBorder}`,
              paddingBottom: "24px",
              animation: "fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "6px",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <span
                style={{
                  backgroundColor: colors.mintBg,
                  color: colors.mintText,
                  fontSize: "10px",
                  fontWeight: "700",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  padding: "4px 8px",
                  borderRadius: "4px",
                }}
              >
                Onboard Console
              </span>
            </div>
            <h1
              style={{
                fontSize: "2rem",
                margin: 0,
                fontWeight: "800",
                color: colors.primaryGreen,
                letterSpacing: "-0.5px",
              }}
            >
              Onboard New Farm Profile
            </h1>
            <p
              style={{
                margin: "4px 0 0 0",
                fontSize: "0.9rem",
                color: colors.textMuted,
              }}
            >
              Configure target fields, agricultural metrics, and boundary
              polygon geo-fencing frameworks.
            </p>
          </div>

          {/* WORKSPACE DATA ENTRY CARD MATRICES */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "24px" }}
          >
            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
              {/* CARD 1: PRIMARY PROFILE IDENTIFICATION */}
              <div
                onMouseEnter={() => setHoveredCard("idDetails")}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  ...getCardStyle("idDetails"),
                  flex: "1 1 calc(50% - 12px)",
                  minWidth: "320px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  animationDelay: "0.05s",
                }}
              >
                <h3
                  style={{
                    fontSize: "13px",
                    fontWeight: "700",
                    color: colors.primaryGreen,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    margin: "0 0 4px 0",
                    borderBottom: `1px solid ${colors.bgCanvas}`,
                    paddingBottom: "8px",
                  }}
                >
                  👤 Farmer Identification Details
                </h3>

                <div>
                  <label style={labelStyle}>Farmer Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    onFocus={() => setFocusedInput("name")}
                    onBlur={() => setFocusedInput(null)}
                    style={getInputStyle("name")}
                  />
                </div>

                <div style={{ display: "flex", gap: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Mobile Number</label>
                    <input
                      type="text"
                      name="mobile"
                      placeholder="e.g. +91 XXXXX"
                      value={formData.mobile}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("mobile")}
                      onBlur={() => setFocusedInput(null)}
                      style={getInputStyle("mobile")}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Village Location</label>
                    <input
                      type="text"
                      name="village"
                      placeholder="Village name"
                      value={formData.village}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("village")}
                      onBlur={() => setFocusedInput(null)}
                      style={getInputStyle("village")}
                    />
                  </div>
                </div>
              </div>

              {/* CARD 2: AGRONOMIC METRICS MATRIX */}
              <div
                onMouseEnter={() => setHoveredCard("cropDetails")}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  ...getCardStyle("cropDetails"),
                  flex: "1 1 calc(50% - 12px)",
                  minWidth: "320px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  animationDelay: "0.1s",
                }}
              >
                <h3
                  style={{
                    fontSize: "13px",
                    fontWeight: "700",
                    color: colors.primaryGreen,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    margin: "0 0 4px 0",
                    borderBottom: `1px solid ${colors.bgCanvas}`,
                    paddingBottom: "8px",
                  }}
                >
                  🌾 Crop & Cultivation Metrics
                </h3>

                <div style={{ display: "flex", gap: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Crop (పైరు)</label>
                    <input
                      type="text"
                      name="crop"
                      placeholder="e.g. Maize"
                      value={formData.crop}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("crop")}
                      onBlur={() => setFocusedInput(null)}
                      style={getInputStyle("crop")}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Variety Name</label>
                    <input
                      type="text"
                      name="variety"
                      placeholder="e.g. Hybrid-37"
                      value={formData.variety}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("variety")}
                      onBlur={() => setFocusedInput(null)}
                      style={getInputStyle("variety")}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Sowing Calendar Date</label>
                  <input
                    type="date"
                    name="sowingDate"
                    value={formData.sowingDate}
                    onChange={handleChange}
                    onFocus={() => setFocusedInput("sowingDate")}
                    onBlur={() => setFocusedInput(null)}
                    style={getInputStyle("sowingDate")}
                  />
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Report Interval (Days)</label>
              <input
                type="number"
                name="reportIntervalDays"
                min="1"
                step="1"
                placeholder="e.g. 3"
                value={formData.reportIntervalDays}
                onChange={handleChange}
                onFocus={() => setFocusedInput("reportIntervalDays")}
                onBlur={() => setFocusedInput(null)}
                style={getInputStyle("reportIntervalDays")}
              />
              <p
                style={{
                  margin: "6px 0 0 0",
                  fontSize: "11px",
                  color: colors.textMuted,
                }}
              >
                Generate a new report after this many days.
              </p>
            </div>

            {/* CARD 3: ANCHOR TELEMETRY COORDINATES */}
            <div
              onMouseEnter={() => setHoveredCard("centerTelemetry")}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                ...getCardStyle("centerTelemetry"),
                width: "100%",
                animationDelay: "0.15s",
              }}
            >
              <h3
                style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: colors.primaryGreen,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  margin: "0 0 16px 0",
                  borderBottom: `1px solid ${colors.bgCanvas}`,
                  paddingBottom: "8px",
                }}
              >
                📍 Center Anchor Telemetry Point
              </h3>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 calc(50% - 8px)" }}>
                  <label style={labelStyle}>Center Latitude</label>
                  <input
                    type="number"
                    name="latitude"
                    placeholder="e.g. 14.6819"
                    value={formData.latitude}
                    onChange={handleChange}
                    onFocus={() => setFocusedInput("latitude")}
                    onBlur={() => setFocusedInput(null)}
                    style={{
                      ...getInputStyle("latitude"),
                      fontFamily: "monospace",
                    }}
                    step="any"
                  />
                </div>
                <div style={{ flex: "1 1 calc(50% - 8px)" }}>
                  <label style={labelStyle}>Center Longitude</label>
                  <input
                    type="number"
                    name="longitude"
                    placeholder="e.g. 77.6006"
                    value={formData.longitude}
                    onChange={handleChange}
                    onFocus={() => setFocusedInput("longitude")}
                    onBlur={() => setFocusedInput(null)}
                    style={{
                      ...getInputStyle("longitude"),
                      fontFamily: "monospace",
                    }}
                    step="any"
                  />
                </div>
              </div>
            </div>

            {/* CARD 4: FIELD BOUNDARY POLYGON GEOMATICS MATRIX */}
            <div
              onMouseEnter={() => setHoveredCard("polygonMatrix")}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                ...getCardStyle("polygonMatrix"),
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                animationDelay: "0.2s",
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: "13px",
                    fontWeight: "700",
                    color: colors.primaryGreen,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    margin: "0 0 4px 0",
                    borderBottom: `1px solid ${colors.bgCanvas}`,
                    paddingBottom: "8px",
                  }}
                >
                  📐 Field Boundary Vertices
                </h3>
                <p
                  style={{
                    margin: "6px 0 0 0",
                    fontSize: "11px",
                    color: colors.textMuted,
                    fontWeight: "500",
                  }}
                >
                  Enter boundary vertices in walking order. Add vertices for
                  irregular fields; at least three are required.
                </p>
              </div>

              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                {formData.fieldVertices.map((vertex, index) => (
                  <div
                    key={`vertex-${index}`}
                    style={{
                      flex: "1 1 calc(50% - 8px)",
                      minWidth: "280px",
                      padding: "16px",
                      backgroundColor: colors.bgCanvas,
                      border: `1px solid ${colors.cardBorder}`,
                      borderRadius: "12px",
                      boxSizing: "border-box",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                      <span style={{ fontSize: "10px", fontWeight: "800", color: colors.amberGold, textTransform: "uppercase", letterSpacing: "1px" }}>
                        Vertex {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeVertex(index)}
                        disabled={formData.fieldVertices.length <= 3}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: formData.fieldVertices.length <= 3 ? colors.textMuted : "#B91C1C",
                          cursor: formData.fieldVertices.length <= 3 ? "not-allowed" : "pointer",
                          fontSize: "11px",
                          fontWeight: "700",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="number"
                        placeholder="Latitude (-90 to 90)"
                        value={vertex.latitude}
                        onChange={(event) => handleVertexChange(index, "latitude", event.target.value)}
                        onFocus={() => setFocusedInput(`vertex-${index}-latitude`)}
                        onBlur={() => setFocusedInput(null)}
                        style={{ ...getInputStyle(`vertex-${index}-latitude`), backgroundColor: "#FFFFFF", fontFamily: "monospace" }}
                        step="any"
                      />
                      <input
                        type="number"
                        placeholder="Longitude (-180 to 180)"
                        value={vertex.longitude}
                        onChange={(event) => handleVertexChange(index, "longitude", event.target.value)}
                        onFocus={() => setFocusedInput(`vertex-${index}-longitude`)}
                        onBlur={() => setFocusedInput(null)}
                        style={{ ...getInputStyle(`vertex-${index}-longitude`), backgroundColor: "#FFFFFF", fontFamily: "monospace" }}
                        step="any"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addVertex}
                style={{
                  alignSelf: "flex-start",
                  border: `1px solid ${colors.primaryGreen}`,
                  backgroundColor: "#FFFFFF",
                  color: colors.primaryGreen,
                  borderRadius: "8px",
                  padding: "10px 14px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: "700",
                }}
              >
                + Add vertex
              </button>

              <div style={{ display: "none" }} aria-hidden="true">
                {/* POINT 1 */}
                <div
                  style={{
                    flex: "1 1 calc(50% - 8px)",
                    minWidth: "280px",
                    padding: "16px",
                    backgroundColor: colors.bgCanvas,
                    border: `1px solid ${colors.cardBorder}`,
                    borderRadius: "12px",
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: colors.amberGold,
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      display: "block",
                      marginBottom: "10px",
                    }}
                  >
                    📍 Corner Point 1
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="number"
                      name="point1Lat"
                      placeholder="Latitude"
                      value={formData.point1Lat}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point1Lat")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point1Lat"),
                        backgroundColor:
                          focusedInput === "point1Lat" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                    <input
                      type="number"
                      name="point1Lon"
                      placeholder="Longitude"
                      value={formData.point1Lon}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point1Lon")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point1Lon"),
                        backgroundColor:
                          focusedInput === "point1Lon" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                  </div>
                </div>

                {/* POINT 2 */}
                <div
                  style={{
                    flex: "1 1 calc(50% - 8px)",
                    minWidth: "280px",
                    padding: "16px",
                    backgroundColor: colors.bgCanvas,
                    border: `1px solid ${colors.cardBorder}`,
                    borderRadius: "12px",
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: colors.amberGold,
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      display: "block",
                      marginBottom: "10px",
                    }}
                  >
                    📍 Corner Point 2
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="number"
                      name="point2Lat"
                      placeholder="Latitude"
                      value={formData.point2Lat}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point2Lat")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point2Lat"),
                        backgroundColor:
                          focusedInput === "point2Lat" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                    <input
                      type="number"
                      name="point2Lon"
                      placeholder="Longitude"
                      value={formData.point2Lon}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point2Lon")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point2Lon"),
                        backgroundColor:
                          focusedInput === "point2Lon" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                  </div>
                </div>

                {/* POINT 3 */}
                <div
                  style={{
                    flex: "1 1 calc(50% - 8px)",
                    minWidth: "280px",
                    padding: "16px",
                    backgroundColor: colors.bgCanvas,
                    border: `1px solid ${colors.cardBorder}`,
                    borderRadius: "12px",
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: colors.amberGold,
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      display: "block",
                      marginBottom: "10px",
                    }}
                  >
                    📍 Corner Point 3
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="number"
                      name="point3Lat"
                      placeholder="Latitude"
                      value={formData.point3Lat}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point3Lat")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point3Lat"),
                        backgroundColor:
                          focusedInput === "point3Lat" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                    <input
                      type="number"
                      name="point3Lon"
                      placeholder="Longitude"
                      value={formData.point3Lon}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point3Lon")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point3Lon"),
                        backgroundColor:
                          focusedInput === "point3Lon" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                  </div>
                </div>

                {/* POINT 4 */}
                <div
                  style={{
                    flex: "1 1 calc(50% - 8px)",
                    minWidth: "280px",
                    padding: "16px",
                    backgroundColor: colors.bgCanvas,
                    border: `1px solid ${colors.cardBorder}`,
                    borderRadius: "12px",
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: colors.amberGold,
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      display: "block",
                      marginBottom: "10px",
                    }}
                  >
                    📍 Corner Point 4
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="number"
                      name="point4Lat"
                      placeholder="Latitude"
                      value={formData.point4Lat}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point4Lat")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point4Lat"),
                        backgroundColor:
                          focusedInput === "point4Lat" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                    <input
                      type="number"
                      name="point4Lon"
                      placeholder="Longitude"
                      value={formData.point4Lon}
                      onChange={handleChange}
                      onFocus={() => setFocusedInput("point4Lon")}
                      onBlur={() => setFocusedInput(null)}
                      style={{
                        ...getInputStyle("point4Lon"),
                        backgroundColor:
                          focusedInput === "point4Lon" ? "#FFFFFF" : "#FFFFFF",
                        fontFamily: "monospace",
                      }}
                      step="any"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECURITY SUBMISSION DISPATCH PANEL */}
          <div
            style={{
              marginTop: "32px",
              textAlign: "center",
              animation: "fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
              animationDelay: "0.25s",
            }}
          >
            <button
              onClick={handleSubmit}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              style={{
                width: "100%",
                maxWidth: "260px",
                backgroundColor: btnHovered ? "#062311" : colors.primaryGreen,
                color: "#FFFFFF",
                border: "none",
                borderRadius: "8px",
                fontSize: "0.85rem",
                fontWeight: "700",
                padding: "14px 24px",
                cursor: "pointer",
                boxShadow: btnHovered
                  ? "0 6px 16px rgba(9,58,26,0.25)"
                  : "0 1px 3px rgba(0,0,0,0.1)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                transform: btnHovered ? "translateY(-1px)" : "none",
              }}
            >
              💾 Save Profile Row
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
