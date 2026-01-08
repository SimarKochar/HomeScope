# Backend Interview Guide - HomeScope Project

This document provides detailed explanations for backend-related interview questions with actual implementation examples from the HomeScope project.

---

## 1. How did you implement the Flask API for your application?

### Detailed Explanation

Flask is a lightweight Python web framework used to build RESTful APIs. Our Flask backend serves as the bridge between the React frontend and the machine learning model, handling HTTP requests, data processing, and predictions.

### Architecture Overview

1. **RESTful API Design**: Created endpoints following REST principles
2. **CORS Configuration**: Enabled cross-origin requests for React frontend
3. **Model Integration**: Loaded pre-trained ML model and encoders using joblib
4. **Data Management**: Loaded rental property data from JSON files
5. **Error Handling**: Implemented try-catch blocks for robust error handling

### Implementation in Our Project

#### app.py - Flask Application Setup

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend communication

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

# Load rental data from JSON
try:
    with open('rental_data.json', 'r', encoding='utf-8') as f:
        rental_properties = json.load(f)
    print(f"✅ Loaded {len(rental_properties)} rental properties")
except Exception as e:
    print(f"⚠️ Warning: Could not load rental data - {str(e)}")
    rental_properties = []

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

**Why Flask?**

- Lightweight and minimal boilerplate code
- Easy integration with Python ML libraries (scikit-learn, numpy, pandas)
- Built-in development server for testing
- Flexible routing system
- Native JSON support

### API Endpoints Implemented

#### 1. Get All Rental Properties (with Filtering)

```python
@app.route('/api/rental-properties', methods=['GET'])
def get_rental_properties():
    """Get rental properties with optional filters"""
    # Extract query parameters
    bhk_filter = request.args.get('bhk', type=int)
    location = request.args.get('location')
    furnished = request.args.get('furnished')
    min_rent = request.args.get('minRent', type=int)
    max_rent = request.args.get('maxRent', type=int)
    limit = request.args.get('limit', type=int, default=50)

    # Start with all properties
    filtered_properties = rental_properties.copy()

    # Apply filters conditionally
    if bhk_filter:
        filtered_properties = [p for p in filtered_properties if p['bhk'] == bhk_filter]

    if location:
        filtered_properties = [
            p for p in filtered_properties
            if location.lower() in p['location'].lower()
        ]

    if furnished:
        filtered_properties = [
            p for p in filtered_properties
            if p['furnished'].lower() == furnished.lower()
        ]

    if min_rent:
        filtered_properties = [p for p in filtered_properties if p['rent'] >= min_rent]

    if max_rent:
        filtered_properties = [p for p in filtered_properties if p['rent'] <= max_rent]

    # Return filtered results with total count
    return jsonify({
        "total": len(filtered_properties),
        "properties": filtered_properties[:limit]
    })
```

**Request Example:**

```
GET http://localhost:5000/api/rental-properties?bhk=3&location=Bangalore&minRent=20000&maxRent=50000
```

**Response Example:**

```json
{
  "total": 15,
  "properties": [
    {
      "id": 1,
      "bhk": 3,
      "location": "Koramangala, Bangalore",
      "rent": 35000,
      "furnished": "Semi-Furnished",
      "size": 1500
    }
  ]
}
```

#### 2. Get Single Property by ID

```python
@app.route('/api/rental-properties/<int:property_id>', methods=['GET'])
def get_rental_property(property_id):
    """Get a single rental property by ID"""
    # Find property by ID using next() and generator expression
    property_data = next(
        (p for p in rental_properties if p['id'] == property_id),
        None
    )

    if property_data:
        return jsonify(property_data)

    # Return 404 if not found
    return jsonify({"error": "Property not found"}), 404
```

**Request Example:**

```
GET http://localhost:5000/api/rental-properties/5
```

**Response (Success):**

```json
{
  "id": 5,
  "bhk": 2,
  "location": "Indiranagar, Bangalore",
  "rent": 28000,
  "furnished": "Furnished",
  "size": 1200,
  "floor": 3,
  "tenant_preference": "Family"
}
```

**Response (Not Found):**

```json
{
  "error": "Property not found"
}
```

#### 3. Get Available Locations

```python
@app.route('/api/locations', methods=['GET'])
def get_locations():
    """Get unique locations from rental data"""
    # Extract all locations, convert to set for uniqueness, then sort
    locations = sorted(list(set([p['location'] for p in rental_properties])))
    return jsonify(locations)
```

**Response Example:**

```json
[
  "Banashankari",
  "Basavanagudi",
  "Bellandur",
  "Electronic City",
  "Indiranagar",
  "Koramangala",
  "Marathahalli",
  "Whitefield"
]
```

#### 4. Health Check Endpoint

```python
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "API is running"
    })
```

### CORS Configuration

**What is CORS?**
Cross-Origin Resource Sharing (CORS) allows the React app (running on `http://localhost:3000`) to make requests to the Flask API (running on `http://localhost:5000`).

```python
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow all origins (development only)
```

**For Production:**

```python
# More secure - specify allowed origins
CORS(app, resources={
    r"/api/*": {
        "origins": ["https://yourdomain.com"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

### Key Features Implemented

1. **Query Parameters**: Used `request.args.get()` for filtering
2. **Type Conversion**: Used `type=int` for automatic parameter conversion
3. **Default Values**: Used `default=50` for optional parameters
4. **List Comprehension**: Efficient filtering with Python list comprehensions
5. **Generator Expressions**: Memory-efficient search with `next()`
6. **HTTP Status Codes**: Proper 200 (success) and 404 (not found) responses
7. **JSON Serialization**: Automatic with `jsonify()`

---

## 2. How did you integrate Machine Learning with the Flask API?

### Detailed Explanation

Machine learning integration involves loading a pre-trained model, preprocessing input data, making predictions, and returning results through the API. We used scikit-learn's joblib for model persistence and label encoders for categorical features.

### ML Model Architecture

1. **Model Type**: Regression model for rent prediction
2. **Features**: 7 input features (BHK, size, floor, area type, location, furnished status, tenant preference)
3. **Encoding**: Label encoders for categorical variables
4. **Prediction**: Real-time prediction through API endpoint

### Implementation

#### Loading Model and Encoders

```python
import joblib

# Load trained model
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
```

**Why joblib?**

- Efficient serialization of large numpy arrays
- Faster than Python's pickle for ML models
- Preserves model state perfectly
- Industry standard for scikit-learn models

#### Rent Prediction Endpoint

```python
@app.route('/api/predict-rent', methods=['POST'])
def predict_rent():
    """Predict rent for a property based on features using ML model"""
    try:
        # Check if model is loaded
        if model is None:
            return jsonify({"error": "Model not loaded"}), 500

        # Extract data from request body
        data = request.json

        # Extract features with default values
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

        # Encode categorical features with error handling
        try:
            area_type_encoded = le_area_type.transform([area_type])[0]
        except:
            area_type_encoded = 0  # Use default if not in training data

        try:
            location_encoded = le_location.transform([location])[0]
        except:
            location_encoded = 0  # Use most common location

        try:
            furnished_encoded = le_furnished.transform([furnished])[0]
        except:
            furnished_encoded = 0

        try:
            tenant_pref_encoded = le_tenant_pref.transform([tenant_preference])[0]
        except:
            tenant_pref_encoded = 0

        # Prepare features for prediction (must match training order)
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

        # Calculate confidence based on feature quality
        confidence = 0.75 if location_encoded > 0 else 0.60

        # Return prediction with input features for transparency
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
```

### Data Preprocessing Pipeline

**Why Encoding is Necessary:**
Machine learning models only understand numbers. Categorical variables like "Furnished", "Semi-Furnished", "Unfurnished" need to be converted to numeric values.

**Label Encoding Example:**

```
Furnished       → 0
Semi-Furnished  → 1
Unfurnished     → 2
```

**Feature Engineering:**

```python
# Floor Conversion Logic
floor_mapping = {
    'ground': 0,
    'lower basement': -1,
    'upper basement': -1,
    '1': 1,
    '2': 2,
    ...
}
```

### Request/Response Examples

**Request:**

```javascript
// Frontend call using axios
const response = await axios.post("http://localhost:5000/api/predict-rent", {
  bhk: 3,
  size_sqft: 1500,
  floor: 5,
  area_type: "Super Area",
  location: "Koramangala",
  furnished: "Semi-Furnished",
  tenant_preference: "Family",
});
```

**Response:**

```json
{
  "predicted_rent": 42500.75,
  "input_features": {
    "bhk": 3,
    "size_sqft": 1500,
    "floor": 5,
    "area_type": "Super Area",
    "location": "Koramangala",
    "furnished": "Semi-Furnished",
    "tenant_preference": "Family"
  },
  "confidence": 0.75,
  "message": "Prediction successful"
}
```

### Error Handling Strategy

1. **Model Not Loaded**: Return 500 error if model fails to load
2. **Unknown Categories**: Use default encoding (0) for unseen values
3. **Missing Features**: Provide default values with `data.get('key', default)`
4. **Invalid Input**: Catch all exceptions and return 400 error with message

### Key ML Concepts Used

1. **Model Persistence**: Saving trained model with joblib
2. **Label Encoding**: Converting categorical to numerical
3. **Feature Engineering**: Floor number conversion
4. **Prediction API**: Real-time inference through REST endpoint
5. **Confidence Scoring**: Heuristic confidence based on data quality
6. **Error Handling**: Graceful degradation with unknown categories

---

## 3. How did you handle data validation and error handling in the API?

### Detailed Explanation

Proper error handling ensures the API is robust and provides meaningful feedback when things go wrong. We implemented multiple layers of validation and error handling.

### Error Handling Layers

#### 1. Model Loading (Startup Error Handling)

```python
try:
    model = joblib.load('rent_prediction_model.pkl')
    print("✅ Model loaded successfully!")
except Exception as e:
    print(f"⚠️ Warning: Could not load model - {str(e)}")
    model = None  # Allow API to start even if model fails
```

**Why this approach?**

- API can still serve rental property data even if ML model fails
- Provides clear logging for debugging
- Graceful degradation instead of complete failure

#### 2. Endpoint-Level Error Handling

```python
@app.route('/api/predict-rent', methods=['POST'])
def predict_rent():
    try:
        # Check if model is available
        if model is None:
            return jsonify({"error": "Model not loaded"}), 500

        # Main prediction logic
        data = request.json
        # ... processing ...

    except Exception as e:
        # Catch any unexpected errors
        return jsonify({"error": str(e)}), 400
```

#### 3. Input Validation with Default Values

```python
# Extract with type conversion and defaults
bhk = data.get('bhk', 2)  # Default to 2 BHK
size_sqft = data.get('size_sqft', 1000)  # Default to 1000 sq ft
floor = data.get('floor', 1)  # Default to floor 1
```

**Benefits:**

- API doesn't crash if optional fields are missing
- Provides sensible defaults for missing data
- Frontend doesn't need to send every field

#### 4. Categorical Encoding Error Handling

```python
# Handle unknown categories gracefully
try:
    location_encoded = le_location.transform([location])[0]
except:
    # If location not in training data, use default
    location_encoded = 0
    print(f"⚠️ Unknown location: {location}, using default encoding")
```

**Why this matters:**

- User might enter a new location not in training data
- Model can still make prediction with default value
- Better UX than showing error message

### Validation Examples

#### Query Parameter Validation

```python
@app.route('/api/rental-properties', methods=['GET'])
def get_rental_properties():
    # Type conversion with defaults
    bhk_filter = request.args.get('bhk', type=int)  # Auto converts to int or None
    min_rent = request.args.get('minRent', type=int)
    max_rent = request.args.get('maxRent', type=int)
    limit = request.args.get('limit', type=int, default=50)

    # Safe filtering - only apply if parameter exists
    if bhk_filter:
        filtered_properties = [p for p in properties if p['bhk'] == bhk_filter]

    # Validate rent range
    if min_rent and max_rent and min_rent > max_rent:
        return jsonify({"error": "minRent cannot be greater than maxRent"}), 400
```

#### 404 Handling

```python
@app.route('/api/rental-properties/<int:property_id>', methods=['GET'])
def get_rental_property(property_id):
    property_data = next(
        (p for p in rental_properties if p['id'] == property_id),
        None
    )

    if property_data:
        return jsonify(property_data)

    # Clear 404 response
    return jsonify({
        "error": "Property not found",
        "property_id": property_id
    }), 404
```

### HTTP Status Codes Used

```python
# Success responses
return jsonify(data), 200  # OK (default)

# Client error responses
return jsonify({"error": "Property not found"}), 404  # Not Found
return jsonify({"error": "Invalid input"}), 400  # Bad Request

# Server error responses
return jsonify({"error": "Model not loaded"}), 500  # Internal Server Error
```

### Logging for Debugging

```python
# Success logging
print(f"✅ Loaded {len(rental_properties)} rental properties")
print("✅ Model and encoders loaded successfully!")

# Warning logging
print(f"⚠️ Warning: Could not load model - {str(e)}")
print(f"⚠️ Unknown location: {location}, using default encoding")

# Error logging
print(f"❌ Error in prediction: {str(e)}")
```

### Data Validation Best Practices

1. **Type Conversion**: Use `type=int` for automatic validation
2. **Default Values**: Use `default=50` for optional parameters
3. **None Checks**: Use `if bhk_filter:` to check existence
4. **Try-Except Blocks**: Wrap risky operations
5. **Meaningful Errors**: Return descriptive error messages
6. **Status Codes**: Use appropriate HTTP status codes
7. **Logging**: Print helpful messages for debugging

---

## 4. How did you structure your Flask application and manage dependencies?

### Detailed Explanation

Proper project structure and dependency management are crucial for maintainability, deployment, and collaboration.

### Project Structure

```
backend/
├── app.py                          # Main Flask application
├── requirements.txt                # Python dependencies
├── rental_data.json               # Property data
├── rent_prediction_model.pkl      # Trained ML model
├── encoders/                      # Label encoders directory
│   ├── area_type_encoder.pkl
│   ├── location_encoder.pkl
│   ├── furnished_encoder.pkl
│   └── tenant_preference_encoder.pkl
└── README.md                      # Backend documentation
```

### Dependency Management

#### requirements.txt

```txt
flask==3.0.0
flask-cors==4.0.0
numpy==1.26.0
pandas==2.1.0
scikit-learn==1.3.0
joblib==1.3.2
python-dotenv==1.0.0
openpyxl==3.1.5
```

**Why these dependencies?**

| Package       | Version | Purpose                             |
| ------------- | ------- | ----------------------------------- |
| flask         | 3.0.0   | Web framework for REST API          |
| flask-cors    | 4.0.0   | Handle cross-origin requests        |
| numpy         | 1.26.0  | Numerical operations for ML         |
| pandas        | 2.1.0   | Data manipulation and analysis      |
| scikit-learn  | 1.3.0   | ML model training and prediction    |
| joblib        | 1.3.2   | Model serialization/deserialization |
| python-dotenv | 1.0.0   | Environment variable management     |
| openpyxl      | 3.1.5   | Excel file reading (data import)    |

### Installation and Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run Flask server
python app.py
```

### Environment Variables (Production)

```python
# Using python-dotenv for configuration
from dotenv import load_dotenv
import os

load_dotenv()  # Load .env file

# Configuration
DEBUG = os.getenv('DEBUG', 'False') == 'True'
PORT = int(os.getenv('PORT', 5000))
HOST = os.getenv('HOST', '0.0.0.0')
MODEL_PATH = os.getenv('MODEL_PATH', 'rent_prediction_model.pkl')

if __name__ == '__main__':
    app.run(debug=DEBUG, host=HOST, port=PORT)
```

**.env file:**

```env
DEBUG=False
PORT=5000
HOST=0.0.0.0
MODEL_PATH=models/rent_prediction_model.pkl
DATABASE_URL=postgresql://user:pass@localhost/dbname
```

### Flask Application Configuration

```python
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)

# Configuration
app.config['JSON_SORT_KEYS'] = False  # Preserve JSON key order
app.config['JSONIFY_PRETTYPRINT_REGULAR'] = True  # Pretty print JSON
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max request size

# CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})
```

### Modular Structure (Scalability)

For larger applications, split into modules:

```
backend/
├── app.py                    # Application factory
├── config.py                 # Configuration classes
├── requirements.txt
├── routes/
│   ├── __init__.py
│   ├── properties.py        # Property routes
│   └── predictions.py       # Prediction routes
├── models/
│   ├── __init__.py
│   └── ml_model.py          # ML model wrapper
└── utils/
    ├── __init__.py
    └── validators.py        # Input validation helpers
```

**Modular app.py:**

```python
from flask import Flask
from flask_cors import CORS
from routes.properties import properties_bp
from routes.predictions import predictions_bp

def create_app():
    app = Flask(__name__)
    CORS(app)

    # Register blueprints
    app.register_blueprint(properties_bp, url_prefix='/api')
    app.register_blueprint(predictions_bp, url_prefix='/api')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
```

**Blueprint example (routes/properties.py):**

```python
from flask import Blueprint, jsonify, request

properties_bp = Blueprint('properties', __name__)

@properties_bp.route('/rental-properties', methods=['GET'])
def get_rental_properties():
    # Route logic here
    pass
```

### Development vs Production

```python
import os

if os.environ.get('FLASK_ENV') == 'production':
    # Production settings
    app.config['DEBUG'] = False
    app.config['TESTING'] = False
else:
    # Development settings
    app.config['DEBUG'] = True
    app.config['TESTING'] = True
```

### Key Concepts

1. **Virtual Environments**: Isolate project dependencies
2. **requirements.txt**: Freeze exact versions for reproducibility
3. **Environment Variables**: Separate config from code
4. **Blueprints**: Modular route organization
5. **Application Factory**: Create app instance for testing
6. **Configuration Classes**: Manage different environments

---

## 5. How did you deploy and test your Flask API?

### Detailed Explanation

Testing and deployment ensure the API works correctly and is accessible to users. We implemented manual testing, considered automated testing, and prepared for deployment.

### Local Testing

#### Running the Server

```bash
# Development mode (auto-reload on code changes)
python app.py

# Or using Flask CLI
export FLASK_APP=app.py
export FLASK_ENV=development
flask run

# Custom port
flask run --port=8000
```

**Console Output:**

```
✅ Model and encoders loaded successfully!
✅ Loaded 500 rental properties
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://0.0.0.0:5000
Press CTRL+C to quit
```

#### Manual Testing with Tools

**1. Browser (GET Requests)**

```
http://localhost:5000/api/health
http://localhost:5000/api/rental-properties
http://localhost:5000/api/locations
```

**2. Postman**

```
Method: POST
URL: http://localhost:5000/api/predict-rent
Headers: Content-Type: application/json
Body (JSON):
{
  "bhk": 3,
  "size_sqft": 1500,
  "floor": 5,
  "area_type": "Super Area",
  "location": "Koramangala",
  "furnished": "Semi-Furnished",
  "tenant_preference": "Family"
}
```

**3. cURL (Command Line)**

```bash
# GET request
curl http://localhost:5000/api/health

# POST request with data
curl -X POST http://localhost:5000/api/predict-rent \
  -H "Content-Type: application/json" \
  -d '{
    "bhk": 3,
    "size_sqft": 1500,
    "floor": 5,
    "area_type": "Super Area",
    "location": "Koramangala",
    "furnished": "Semi-Furnished",
    "tenant_preference": "Family"
  }'
```

**4. Python Requests (Testing Script)**

```python
import requests

# Test health endpoint
response = requests.get('http://localhost:5000/api/health')
print(response.json())

# Test prediction endpoint
prediction_data = {
    "bhk": 3,
    "size_sqft": 1500,
    "floor": 5,
    "area_type": "Super Area",
    "location": "Koramangala",
    "furnished": "Semi-Furnished",
    "tenant_preference": "Family"
}

response = requests.post(
    'http://localhost:5000/api/predict-rent',
    json=prediction_data
)
print(response.json())
```

### Automated Testing (Unit Tests)

```python
# test_app.py
import unittest
import json
from app import app

class FlaskAPITestCase(unittest.TestCase):
    def setUp(self):
        """Set up test client"""
        self.app = app
        self.client = self.app.test_client()
        self.app.testing = True

    def test_health_endpoint(self):
        """Test health check endpoint"""
        response = self.client.get('/api/health')
        data = json.loads(response.data)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'healthy')

    def test_get_rental_properties(self):
        """Test getting rental properties"""
        response = self.client.get('/api/rental-properties')
        data = json.loads(response.data)

        self.assertEqual(response.status_code, 200)
        self.assertIn('properties', data)
        self.assertIsInstance(data['properties'], list)

    def test_get_single_property(self):
        """Test getting a single property by ID"""
        response = self.client.get('/api/rental-properties/1')
        self.assertEqual(response.status_code, 200)

    def test_get_nonexistent_property(self):
        """Test 404 for non-existent property"""
        response = self.client.get('/api/rental-properties/999999')
        self.assertEqual(response.status_code, 404)

    def test_predict_rent(self):
        """Test rent prediction endpoint"""
        test_data = {
            "bhk": 3,
            "size_sqft": 1500,
            "floor": 5,
            "area_type": "Super Area",
            "location": "Koramangala",
            "furnished": "Semi-Furnished",
            "tenant_preference": "Family"
        }

        response = self.client.post(
            '/api/predict-rent',
            data=json.dumps(test_data),
            content_type='application/json'
        )
        data = json.loads(response.data)

        self.assertEqual(response.status_code, 200)
        self.assertIn('predicted_rent', data)
        self.assertIsInstance(data['predicted_rent'], (int, float))

if __name__ == '__main__':
    unittest.main()
```

**Running Tests:**

```bash
python -m unittest test_app.py
```

### Deployment Options

#### 1. Heroku Deployment

**Procfile:**

```
web: gunicorn app:app
```

**runtime.txt:**

```
python-3.11.0
```

**requirements.txt (add gunicorn):**

```
gunicorn==21.2.0
```

**Deploy Commands:**

```bash
heroku login
heroku create homescope-api
git push heroku main
heroku logs --tail
```

#### 2. AWS EC2 Deployment

```bash
# SSH into EC2 instance
ssh -i key.pem ubuntu@ec2-instance-ip

# Install dependencies
sudo apt update
sudo apt install python3-pip
pip3 install -r requirements.txt

# Run with gunicorn
gunicorn --bind 0.0.0.0:5000 app:app

# Or use systemd for auto-restart
sudo nano /etc/systemd/system/flask-api.service
```

**systemd service file:**

```ini
[Unit]
Description=Flask API
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/backend
Environment="PATH=/home/ubuntu/venv/bin"
ExecStart=/home/ubuntu/venv/bin/gunicorn --bind 0.0.0.0:5000 app:app

[Install]
WantedBy=multi-user.target
```

#### 3. Docker Deployment

**Dockerfile:**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

**Build and Run:**

```bash
docker build -t homescope-api .
docker run -p 5000:5000 homescope-api
```

### Production Considerations

1. **Use Production WSGI Server**: Replace Flask dev server with Gunicorn/uWSGI
2. **Enable HTTPS**: Use SSL certificates (Let's Encrypt)
3. **Environment Variables**: Never hardcode secrets
4. **Logging**: Use proper logging instead of print statements
5. **Error Monitoring**: Integrate Sentry or similar
6. **Rate Limiting**: Prevent API abuse
7. **Caching**: Use Redis for frequently accessed data
8. **Database**: Move from JSON to PostgreSQL/MongoDB
9. **Load Balancing**: Use Nginx as reverse proxy
10. **Monitoring**: Set up health checks and alerts

### CORS Configuration for Production

```python
from flask_cors import CORS

# Development - Allow all origins
CORS(app)

# Production - Restrict to specific domain
CORS(app, resources={
    r"/api/*": {
        "origins": ["https://homescope.com", "https://www.homescope.com"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
```

---

## 6. What are the key differences between Flask and other frameworks?

### Comparison Table

| Feature               | Flask                 | Django        | FastAPI               | Express.js           |
| --------------------- | --------------------- | ------------- | --------------------- | -------------------- |
| **Language**          | Python                | Python        | Python                | JavaScript           |
| **Type**              | Micro-framework       | Full-stack    | Modern API            | Minimal              |
| **Learning Curve**    | Easy                  | Moderate      | Easy                  | Easy                 |
| **Built-in Features** | Minimal               | Extensive     | Moderate              | Minimal              |
| **ORM**               | None (use SQLAlchemy) | Built-in      | None (use SQLAlchemy) | None (use Sequelize) |
| **Admin Panel**       | No                    | Yes           | No                    | No                   |
| **Async Support**     | Limited               | Yes           | Native                | Native               |
| **Performance**       | Good                  | Good          | Excellent             | Excellent            |
| **API Development**   | Good                  | Overkill      | Excellent             | Excellent            |
| **Best For**          | ML APIs, Prototypes   | Full web apps | High-performance APIs | Node.js ecosystem    |

### Why We Chose Flask

1. **Python Ecosystem**: Seamless integration with scikit-learn, numpy, pandas
2. **Simplicity**: Minimal boilerplate for ML model deployment
3. **Flexibility**: No enforced structure, easy to customize
4. **Quick Prototyping**: Fast development cycle
5. **Community**: Extensive documentation and libraries

---

## Summary

This backend implementation showcases:

1. **RESTful API Design**: Clean, intuitive endpoints following REST principles
2. **ML Integration**: Real-time predictions with pre-trained models
3. **Error Handling**: Robust validation and graceful error recovery
4. **Data Management**: Efficient filtering and querying
5. **CORS Configuration**: Proper cross-origin resource sharing
6. **Project Structure**: Organized, maintainable codebase
7. **Testing**: Manual and automated testing approaches
8. **Deployment Ready**: Considerations for production deployment

All implementations use Flask best practices with proper error handling, logging, and modular design.
