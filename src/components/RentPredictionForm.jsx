import React, { useState, useEffect } from "react";
import axios from "axios";
import "../App.css";

const RentPredictionForm = () => {
  const [formData, setFormData] = useState({
    bhk: 2,
    size_sqft: 1000,
    floor: "1",
    area_type: "Normal",
    location: "",
    furnished: "No",
    tenant_preference: "Both",
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locations, setLocations] = useState([]);

  // Fetch available locations on component mount
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/locations");
        setLocations(response.data);
      } catch (err) {
        console.error("Error fetching locations:", err);
      }
    };
    fetchLocations();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear previous prediction when form changes
    setPrediction(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/predict-rent",
        {
          ...formData,
          bhk: parseInt(formData.bhk),
          size_sqft: parseInt(formData.size_sqft),
        }
      );

      setPrediction(response.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to predict rent. Please try again."
      );
      console.error("Error predicting rent:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rent-prediction-container" style={styles.container}>
      <h2 style={styles.title}>🏠 Rent Prediction Calculator</h2>
      <p style={styles.subtitle}>
        Get an estimated rent for your property based on its features
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGrid}>
          {/* BHK */}
          <div style={styles.formGroup}>
            <label style={styles.label}>BHK (Bedrooms) *</label>
            <input
              type="number"
              name="bhk"
              value={formData.bhk}
              onChange={handleChange}
              min="1"
              max="10"
              required
              style={styles.input}
            />
          </div>

          {/* Size */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Size (sq. ft.) *</label>
            <input
              type="number"
              name="size_sqft"
              value={formData.size_sqft}
              onChange={handleChange}
              min="100"
              max="10000"
              required
              style={styles.input}
            />
          </div>

          {/* Floor */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Floor *</label>
            <select
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="Ground">Ground</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>

          {/* Area Type */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Area Type *</label>
            <select
              name="area_type"
              value={formData.area_type}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="Normal">Normal</option>
              <option value="Good">Good</option>
              <option value="Moderate">Moderate</option>
              <option value="Super">Super</option>
            </select>
          </div>

          {/* Location */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Location *</label>
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="">Select Location</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Furnished */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Furnished *</label>
            <select
              name="furnished"
              value={formData.furnished}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          {/* Tenant Preference */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Tenant Preference *</label>
            <select
              name="tenant_preference"
              value={formData.tenant_preference}
              onChange={handleChange}
              required
              style={styles.select}
            >
              <option value="Both">Both</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Family">Family</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            ...(loading ? styles.buttonDisabled : {}),
          }}
        >
          {loading ? "Predicting..." : "Predict Rent"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div style={styles.errorBox}>
          <p style={styles.errorText}>❌ {error}</p>
        </div>
      )}

      {/* Prediction Result */}
      {prediction && (
        <div style={styles.resultBox}>
          <h3 style={styles.resultTitle}>Prediction Result</h3>
          <div style={styles.rentAmount}>
            ₹{prediction.predicted_rent.toLocaleString("en-IN")}
            <span style={styles.perMonth}>/month</span>
          </div>
          <div style={styles.confidence}>
            Confidence: {(prediction.confidence * 100).toFixed(0)}%
          </div>
          <div style={styles.inputSummary}>
            <h4>Input Summary:</h4>
            <ul style={styles.summaryList}>
              <li>{prediction.input_features.bhk} BHK</li>
              <li>{prediction.input_features.size_sqft} sq. ft.</li>
              <li>Floor: {prediction.input_features.floor}</li>
              <li>Area: {prediction.input_features.area_type}</li>
              <li>Location: {prediction.input_features.location}</li>
              <li>Furnished: {prediction.input_features.furnished}</li>
              <li>Tenant: {prediction.input_features.tenant_preference}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "40px auto",
    padding: "30px",
    backgroundColor: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: "10px",
    textAlign: "center",
  },
  subtitle: {
    fontSize: "1rem",
    color: "#7f8c8d",
    textAlign: "center",
    marginBottom: "30px",
  },
  form: {
    width: "100%",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "#34495e",
    marginBottom: "8px",
  },
  input: {
    padding: "12px",
    fontSize: "1rem",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    outline: "none",
    transition: "border-color 0.3s",
  },
  select: {
    padding: "12px",
    fontSize: "1rem",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    outline: "none",
    backgroundColor: "#fff",
    cursor: "pointer",
    transition: "border-color 0.3s",
  },
  button: {
    width: "100%",
    padding: "15px",
    fontSize: "1.1rem",
    fontWeight: "bold",
    color: "#fff",
    backgroundColor: "#3498db",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background-color 0.3s",
  },
  buttonDisabled: {
    backgroundColor: "#95a5a6",
    cursor: "not-allowed",
  },
  errorBox: {
    marginTop: "20px",
    padding: "15px",
    backgroundColor: "#ffe6e6",
    borderLeft: "4px solid #e74c3c",
    borderRadius: "8px",
  },
  errorText: {
    color: "#c0392b",
    margin: 0,
  },
  resultBox: {
    marginTop: "30px",
    padding: "25px",
    backgroundColor: "#e8f8f5",
    borderLeft: "4px solid #27ae60",
    borderRadius: "8px",
  },
  resultTitle: {
    fontSize: "1.5rem",
    color: "#27ae60",
    marginBottom: "15px",
  },
  rentAmount: {
    fontSize: "3rem",
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: "10px",
  },
  perMonth: {
    fontSize: "1.2rem",
    color: "#7f8c8d",
    fontWeight: "normal",
  },
  confidence: {
    fontSize: "1rem",
    color: "#16a085",
    marginBottom: "20px",
  },
  inputSummary: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "1px solid #bdc3c7",
  },
  summaryList: {
    listStyle: "none",
    padding: 0,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
    marginTop: "10px",
  },
};

export default RentPredictionForm;
