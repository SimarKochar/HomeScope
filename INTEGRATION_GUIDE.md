# Property Data & Rent Prediction Integration Guide

## Overview

This guide explains how to integrate your property data and rent prediction model with the HomeScope React application.

## Part 1: Adding Your Property Data

### Option A: Using Static JSON Data (Simple - No Backend Required)

1. **Edit `src/data/properties.json`** with your actual property data:

```json
[
  {
    "id": 1,
    "title": "Your Property Title",
    "imageUrl": "path/to/image.jpg",
    "price": 500000,
    "rent": 25000,
    "address": "Full address",
    "bedrooms": 3,
    "bathrooms": 2,
    "sqft": 1500,
    "type": "apartment",
    "furnished": "semi-furnished",
    "parking": true,
    "description": "Property description",
    "amenities": ["gym", "pool"],
    "latitude": 12.9716,
    "longitude": 77.5946
  }
]
```

2. **Update App.jsx** to use local data:

```jsx
import { useProperties } from "./hooks/useProperties";

function App() {
  const { properties, loading, error } = useProperties(true); // true = use local data
  // Rest of your code...
}
```

### Option B: Using Backend API (Dynamic - Recommended for Production)

1. **Set up the backend** (see Part 2 below)

2. **Create `.env` file** in root directory:

```
REACT_APP_API_URL=http://localhost:5000/api
```

3. **Update App.jsx**:

```jsx
const { properties, loading, error } = useProperties(false); // false = fetch from API
```

## Part 2: Setting Up the Backend with Rent Prediction Model

### Step 1: Backend Setup

1. **Create virtual environment**:

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
```

2. **Install dependencies**:

```bash
pip install -r requirements.txt
```

3. **Add your trained model**:

- Create a `backend/models/` directory
- Save your model: `joblib.dump(model, 'models/rent_prediction_model.pkl')`

### Step 2: Update Backend Code

**Edit `backend/app.py`**:

1. Uncomment model loading:

```python
MODEL_PATH = 'models/rent_prediction_model.pkl'
model = joblib.load(MODEL_PATH)
```

2. Update predict_rent function with your actual model:

```python
@app.route('/api/predict-rent', methods=['POST'])
def predict_rent():
    data = request.json

    # Prepare features exactly as your model expects
    features = [
        data.get('bedrooms'),
        data.get('bathrooms'),
        data.get('sqft'),
        # Add all features your model needs
    ]

    # Make prediction
    predicted_rent = model.predict([features])[0]

    return jsonify({
        "predicted_rent": float(predicted_rent),
        "confidence": 0.85  # If available
    })
```

3. Replace sample properties with your actual data:

```python
# Option 1: Hardcoded list
properties = [ ... your properties ... ]

# Option 2: Read from file
import json
with open('data/properties.json', 'r') as f:
    properties = json.load(f)

# Option 3: Use database (SQLite, PostgreSQL, etc.)
```

### Step 3: Run the Backend

```bash
python app.py
```

Server will run at `http://localhost:5000`

## Part 3: Adding Rent Prediction to Frontend

### Create a Rent Prediction Component

**Create `src/components/RentPredictor/RentPredictor.jsx`**:

```jsx
import React, { useState } from "react";
import { usePredictRent } from "../../hooks/useProperties";

const RentPredictor = () => {
  const { prediction, loading, predictRent } = usePredictRent();
  const [formData, setFormData] = useState({
    bedrooms: 2,
    bathrooms: 1,
    sqft: 1000,
    furnished: "unfurnished",
    parking: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await predictRent(formData);
  };

  return (
    <div className="rent-predictor">
      <h2>Predict Rent</h2>
      <form onSubmit={handleSubmit}>
        {/* Add form inputs */}
        <button type="submit" disabled={loading}>
          {loading ? "Predicting..." : "Predict Rent"}
        </button>
      </form>
      {prediction && (
        <div className="prediction-result">
          <h3>Predicted Rent: ₹{prediction.predicted_rent}</h3>
        </div>
      )}
    </div>
  );
};

export default RentPredictor;
```

## Part 4: Data Format Requirements

### Property Object Structure

```javascript
{
  id: number,              // Unique identifier
  title: string,           // Property title
  imageUrl: string,        // Image URL or path
  price: number,           // Sale price (optional)
  rent: number,            // Monthly rent (optional)
  address: string,         // Full address
  bedrooms: number,        // Number of bedrooms
  bathrooms: number,       // Number of bathrooms
  sqft: number,            // Area in square feet
  type: string,            // 'apartment', 'house', 'villa'
  furnished: string,       // 'fully-furnished', 'semi-furnished', 'unfurnished'
  parking: boolean,        // Has parking
  description: string,     // Property description
  amenities: array,        // List of amenities
  latitude: number,        // GPS coordinates (optional)
  longitude: number        // GPS coordinates (optional)
}
```

## Quick Start Steps

1. **For testing with local data**:

   - Edit `src/data/properties.json` with your data
   - No backend needed
   - Properties will display immediately

2. **For full integration with ML model**:
   - Set up backend (follow Part 2)
   - Add your trained model to `backend/models/`
   - Update `app.py` with your model's prediction logic
   - Run backend: `python app.py`
   - Run frontend: `npm start`

## Need Help?

Common issues:

- **CORS errors**: Backend has CORS enabled, ensure it's running
- **Model not loading**: Check model path and joblib version compatibility
- **Feature mismatch**: Ensure features sent from frontend match model training features
- **Images not showing**: Use absolute URLs or place images in `public/images/`

For more help, check the README files in backend and frontend directories.
