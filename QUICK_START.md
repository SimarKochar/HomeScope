# 🚀 Quick Start Guide - HomeScope Rent Prediction

## Start the Application

### Terminal 1 - Backend (Flask)

```bash
cd c:\Users\HP\Downloads\homescope-main\backend
python app.py
```

✅ Backend will start at: `http://localhost:5000`

### Terminal 2 - Frontend (React)

```bash
cd c:\Users\HP\Downloads\homescope-main
npm start
```

✅ Frontend will start at: `http://localhost:3000`

## Access Rent Prediction

1. Open browser: `http://localhost:3000`
2. Click "Rent Prediction" in the navigation bar
3. Fill in the property details
4. Click "Predict Rent"

## Test the API Directly

### Predict Rent (Example)

```bash
curl -X POST http://localhost:5000/api/predict-rent ^
  -H "Content-Type: application/json" ^
  -d "{\"bhk\": 2, \"size_sqft\": 1500, \"floor\": \"2\", \"area_type\": \"Normal\", \"location\": \"Sudhama Nagar\", \"furnished\": \"Yes\", \"tenant_preference\": \"Both\"}"
```

### Get All Locations

```bash
curl http://localhost:5000/api/locations
```

### Get Rental Properties

```bash
curl "http://localhost:5000/api/rental-properties?bhk=2&limit=5"
```

## What You Have

✅ **10,000 rental properties** in JSON format  
✅ **Trained ML model** (Random Forest) for rent prediction  
✅ **Flask API** with 4 new endpoints  
✅ **React component** with beautiful UI  
✅ **80+ locations** with real rental data

## Features in the Form

- **BHK**: 1-10 bedrooms
- **Size**: 100-10,000 sq. ft.
- **Floor**: Ground to 10th floor
- **Area Type**: Normal, Good, Moderate, Super
- **Location**: 80+ real locations (dropdown)
- **Furnished**: Yes/No
- **Tenant Preference**: Both, Bachelor, Family

## Expected Output

```json
{
  "predicted_rent": 15750.5,
  "input_features": {
    "bhk": 2,
    "size_sqft": 1500,
    "floor": "2",
    "area_type": "Normal",
    "location": "Sudhama Nagar",
    "furnished": "Yes",
    "tenant_preference": "Both"
  },
  "confidence": 0.75,
  "message": "Prediction successful"
}
```

---

🎉 **You're all set!** Start both servers and navigate to the Rent Prediction page.
