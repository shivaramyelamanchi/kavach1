import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getFarmerById, updateFarmer } from "../services/farmerApi";

export default function EditFarmerPage() {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null); // Added to handle fetch failures gracefully

  // 1. LIFECYCLE MONITOR BLOCK (Function moved inside to solve React hook linting cleanly)
  useEffect(() => {
    const fetchFarmer = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getFarmerById(id);

        const farmer = result?.data ? result.data : result;

        if (farmer) {
          let parsedDateString = "";
          if (farmer.sowingDate) {
            const incomingDate = new Date(farmer.sowingDate);
            if (!isNaN(incomingDate.getTime())) {
              parsedDateString = incomingDate.toISOString().split("T")[0];
            }
          }

          let loadedVertices = [
            { latitude: "", longitude: "" },
            { latitude: "", longitude: "" },
            { latitude: "", longitude: "" },
            { latitude: "", longitude: "" },
          ];

          if (
            Array.isArray(farmer.fieldCoordinates) &&
            farmer.fieldCoordinates.length > 0
          ) {
            loadedVertices = farmer.fieldCoordinates.map((coord) => ({
              latitude:
                Array.isArray(coord) && coord[0] != null
                  ? String(coord[0])
                  : "",
              longitude:
                Array.isArray(coord) && coord[1] != null
                  ? String(coord[1])
                  : "",
            }));

            while (loadedVertices.length < 3) {
              loadedVertices.push({ latitude: "", longitude: "" });
            }
          }

          setFormData({
            name: farmer.name || "",
            mobile: farmer.mobile || "",
            village: farmer.village || "",
            crop: farmer.crop || "",
            variety: farmer.variety || "",
            sowingDate: parsedDateString,
            reportIntervalDays: farmer.reportIntervalDays || 3,
            latitude: farmer.latitude || "",
            longitude: farmer.longitude || "",
            fieldVertices: loadedVertices,
          });
        } else {
          setError("No farmer profile matched this record identifier.");
        }
      } catch (err) {
        console.error("🔴 Vajrakavach Fetch Pipeline Exception:", err);
        setError(
          "Failed to synchronize with node repository. Verify connectivity.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchFarmer();
    }
  }, [id]); // Correctly tracked without creating evaluation dependency loops

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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
        return {
          error: `Vertex ${index + 1} needs both latitude and longitude.`,
        };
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
        return {
          error: `Vertex ${index + 1} has an invalid latitude or longitude.`,
        };
      }

      fieldCoordinates.push([numericLatitude, numericLongitude]);
    }

    return { fieldCoordinates };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const coordinateValidation = validateFieldVertices(formData.fieldVertices);

    if (coordinateValidation.error) {
      alert(coordinateValidation.error);
      return;
    }

    try {
      setUpdating(true);
      const farmerDetails = { ...formData };
      delete farmerDetails.fieldVertices;
      const farmerData = {
        ...farmerDetails,
        fieldCoordinates: coordinateValidation.fieldCoordinates,
      };

      await updateFarmer(id, farmerData);
      alert("Farmer profile data synchronized successfully!");
      navigate("/farmers");
    } catch (err) {
      console.error("Update payload dispatch error:", err);
      alert("Update operation failed. Confirm backend connection parameters.");
    } finally {
      setUpdating(false);
    }
  };

  // Tailwind uniform styling tokens
  const inputClasses =
    "w-full text-xs px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0a361b] focus:bg-white transition-all font-medium text-gray-800 placeholder-gray-400";
  const labelClasses =
    "block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5";

  // Loading UI View State
  if (loading) {
    return (
      <MainLayout>
        <div className="text-center py-12 text-sm font-semibold text-gray-400 animate-pulse">
          🔄 Syncing database references with node repository...
        </div>
      </MainLayout>
    );
  }

  // Error UI View State (Prevents editing empty forms on network failure)
  if (error) {
    return (
      <MainLayout>
        <div className="max-w-md mx-auto text-center py-12 space-y-4">
          <div className="text-xl">⚠️</div>
          <p className="text-sm font-medium text-red-500">{error}</p>
          <button
            onClick={() => navigate("/farmers")}
            className="text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl transition-all"
          >
            Return to Directory
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-8 py-4 font-sans">
        {/* HEADER CONTROLS ACTIONS PANEL */}
        <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#0a361b] tracking-tight uppercase">
              Modify Field Directory Row
            </h1>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Editing Database Reference System UID:{" "}
              <span className="font-mono text-amber-600 font-bold">{id}</span>
            </p>
          </div>
          <button
            onClick={() => navigate("/farmers")}
            className="self-start sm:self-auto text-xs font-bold text-gray-500 hover:text-gray-800 bg-gray-50 hover:bg-gray-100 px-4 py-2.5 rounded-xl transition-all"
          >
            ← Return to Directory
          </button>
        </div>

        {/* CORE GRID FORM COMPONENT CONTAINER */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* COLUMN CARD 1: IDENTITY DETAILS */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-[#0a361b] uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-2">
                <span>👤</span> Agricultural Identity
              </h3>

              <div>
                <label className={labelClasses}>Primary Farmer Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter registered legal name"
                  className={inputClasses}
                  required
                />
              </div>

              <div>
                <label className={labelClasses}>Cellular Contact String</label>
                <input
                  type="text"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="e.g. +91 XXXXX XXXXX"
                  className={inputClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>Target Village Region</label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder="Enter village geographic sector"
                  className={inputClasses}
                />
              </div>
            </div>

            {/* COLUMN CARD 2: AGRICULTURAL METRICS */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-[#0a361b] uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-2">
                <span>🌾</span> Cultivation Crop Coordinates
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Crop (పైరు)</label>
                  <input
                    type="text"
                    name="crop"
                    value={formData.crop}
                    onChange={handleChange}
                    placeholder="e.g. Maize"
                    className={inputClasses}
                    required
                  />
                </div>
                <div>
                  <label className={labelClasses}>Variety Strain</label>
                  <input
                    type="text"
                    name="variety"
                    value={formData.variety}
                    onChange={handleChange}
                    placeholder="e.g. PBW-343"
                    className={inputClasses}
                  />
                </div>
              </div>

              <div>
                <label className={labelClasses}>Sowing Calendar Metric</label>
                <input
                  type="date"
                  name="sowingDate"
                  value={formData.sowingDate}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className={labelClasses}>Report Interval (Days)</label>
                <input
                  type="number"
                  name="reportIntervalDays"
                  min="1"
                  step="1"
                  placeholder="e.g. 3"
                  value={formData.reportIntervalDays}
                  onChange={handleChange}
                  className={inputClasses}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Generate a new report after this many days.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className={labelClasses}>Center Latitude</label>
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleChange}
                    placeholder="e.g. 14.6819"
                    className={`${inputClasses} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClasses}>Center Longitude</label>
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleChange}
                    placeholder="e.g. 77.6006"
                    className={`${inputClasses} font-mono`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3: FIELD BOUNDARY POLYGON COORDINATES */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-[#0a361b] uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-2">
              <span>🗺️</span> Field Boundary Polygon Coordinates
            </h3>
            <p className="text-[11px] text-gray-400 font-medium">
              Enter boundary vertices in walking order. Add vertices for irregular fields; at least three are required.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {formData.fieldVertices.map((vertex, index) => (
                <div
                  key={`vertex-${index}`}
                  className="p-4 bg-gray-50/50 border border-gray-100 rounded-xl space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                      Vertex {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeVertex(index)}
                      disabled={formData.fieldVertices.length <= 3}
                      className={`text-[11px] font-bold border-none bg-transparent ${
                        formData.fieldVertices.length <= 3
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-red-600 hover:text-red-800 cursor-pointer"
                      }`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="any"
                      placeholder="Latitude (-90 to 90)"
                      value={vertex.latitude}
                      onChange={(event) =>
                        handleVertexChange(index, "latitude", event.target.value)
                      }
                      className={`${inputClasses} font-mono bg-white`}
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Longitude (-180 to 180)"
                      value={vertex.longitude}
                      onChange={(event) =>
                        handleVertexChange(index, "longitude", event.target.value)
                      }
                      className={`${inputClasses} font-mono bg-white`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addVertex}
              className="inline-flex items-center text-xs font-bold text-[#0a361b] hover:text-[#062311] border border-[#0a361b] hover:bg-emerald-50 bg-white px-4 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              + Add vertex
            </button>
          </div>

          {/* MASTER ACTIONS DISPATCH CONTROLLER TRIGGER */}
          <div className="pt-4 text-center">
            <button
              type="submit"
              disabled={updating}
              className={`w-full md:w-64 bg-[#0a361b] hover:bg-[#062311] text-white text-xs font-bold py-4 rounded-xl cursor-pointer shadow-md transition-all tracking-wider uppercase border border-emerald-950 ${
                updating ? "opacity-50 cursor-not-allowed animate-pulse" : ""
              }`}
            >
              {updating
                ? "Syncing Database Row..."
                : "💾 Save Operational Changes"}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
