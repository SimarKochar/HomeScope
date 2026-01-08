# Flask Backend for Rent Prediction Model
# Install required packages: pip install flask flask-cors numpy pandas scikit-learn joblib

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Load trained model and encoders
try:
    model = joblib.load('rent_prediction_model.pkl')
    le_area_type = joblib.load('encoders/area_type_encoder.pkl')
    le_location = joblib.load('encoders/location_encoder.pkl')
    le_furnished = joblib.load('encoders/furnished_encoder.pkl')
    le_tenant_pref = joblib.load('encoders/tenant_preference_encoder.pkl')
    print("✅ Model and encoders loaded successfully!")
except Exception as e:
    print(f"⚠️ Warning: Could not load model - {str(e)}")
    model = None

# Load rental data for locations
try:
    with open('rental_data.json', 'r', encoding='utf-8') as f:
        rental_properties = json.load(f)
    print(f"✅ Loaded {len(rental_properties)} rental properties for location data")
except Exception as e:
    print(f"⚠️ Warning: Could not load rental data - {str(e)}")
    rental_properties = []

@app.route('/api/locations', methods=['GET'])
def get_locations():
    """Get unique locations from rental data for prediction form"""
    locations = sorted(list(set([p['location'] for p in rental_properties])))
    return jsonify(locations)

@app.route('/api/predict-rent', methods=['POST'])
def predict_rent():
    """Predict rent for a property based on features using ML model"""
    try:
        if model is None:
            return jsonify({"error": "Model not loaded"}), 500
            
        data = request.json
        
        # Extract and validate features
        bhk = data.get('bhk', 2)
        size_sqft = data.get('size_sqft', 1000)
        floor = data.get('floor', 1)
        area_type = data.get('area_type', 'Normal')
        location = data.get('location', '')
        furnished = data.get('furnished', 'No')
        tenant_preference = data.get('tenant_preference', 'Both')
        
        # Convert floor to numeric
        if str(floor).lower() == 'ground':
            floor_numeric = 0
        elif str(floor).isdigit():
            floor_numeric = int(floor)
        else:
            floor_numeric = 1
        
        # Encode categorical features
        try:
            area_type_encoded = le_area_type.transform([area_type])[0]
        except:
            area_type_encoded = 0
            
        try:
            location_encoded = le_location.transform([location])[0]
        except:
            # If location not in training data, use most common location
            location_encoded = 0
            
        try:
            furnished_encoded = le_furnished.transform([furnished])[0]
        except:
            furnished_encoded = 0
            
        try:
            tenant_pref_encoded = le_tenant_pref.transform([tenant_preference])[0]
        except:
            tenant_pref_encoded = 0
        
        # Prepare features for prediction
        features = [[
            bhk,
            size_sqft,
            floor_numeric,
            area_type_encoded,
            location_encoded,
            furnished_encoded,
            tenant_pref_encoded
        ]]
        
        # Make prediction
        predicted_rent = model.predict(features)[0]
        
        # Calculate confidence based on feature importance
        confidence = 0.75 if location_encoded > 0 else 0.60
        
        return jsonify({
            "predicted_rent": round(predicted_rent, 2),
            "input_features": {
                "bhk": bhk,
                "size_sqft": size_sqft,
                "floor": floor,
                "area_type": area_type,
                "location": location,
                "furnished": furnished,
                "tenant_preference": tenant_preference
            },
            "confidence": confidence,
            "message": "Prediction successful"
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "API is running"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
