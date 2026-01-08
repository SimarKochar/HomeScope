# Backend Setup for Rent Prediction

## Installation

1. Create a virtual environment:

```bash
python -m venv venv
```

2. Activate virtual environment:

- Windows: `venv\Scripts\activate`
- Mac/Linux: `source venv/bin/activate`

3. Install dependencies:

```bash
pip install -r requirements.txt
```

## Running the Backend

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### 1. Get all properties

```
GET /api/properties
Query params: bedrooms, minPrice, maxPrice
```

### 2. Get single property

```
GET /api/properties/:id
```

### 3. Predict rent

```
POST /api/predict-rent
Body: {
  "bedrooms": 3,
  "bathrooms": 2,
  "sqft": 1800,
  "furnished": "semi-furnished",
  "parking": true,
  "amenities": ["gym", "pool"]
}
```

### 4. Health check

```
GET /api/health
```

## Integrating Your ML Model

1. Save your trained model:

```python
import joblib
joblib.dump(your_model, 'models/rent_prediction_model.pkl')
```

2. Load it in app.py:

```python
model = joblib.load('models/rent_prediction_model.pkl')
```

3. Update the predict_rent function to use your model's features and prediction method.
