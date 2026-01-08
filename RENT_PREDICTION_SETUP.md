# 🏠 HomeScope - Rent Prediction Integration

This document explains the rent prediction feature integration into the HomeScope application.

## 📋 What's Been Added

### Backend Features

1. **Machine Learning Model** - Random Forest model trained on 10,000 rental properties
2. **Data Processing** - Excel to JSON converter for rental data
3. **New API Endpoints**:
   - `GET /api/rental-properties` - Get filtered rental properties
   - `GET /api/rental-properties/:id` - Get specific property
   - `GET /api/locations` - Get all available locations
   - `POST /api/predict-rent` - Predict rent based on property features

### Frontend Features

1. **RentPredictionForm Component** - Interactive form for rent prediction
2. **RentPredictionPage** - Dedicated page for rent prediction
3. **Navigation** - Added "Rent Prediction" link to navbar

## 🚀 Setup Instructions

### Backend Setup

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Install required packages:**

   ```bash
   pip install flask flask-cors pandas numpy scikit-learn joblib openpyxl
   ```

   Or use requirements.txt:

   ```bash
   pip install -r requirements.txt
   ```

3. **Train the model (already done, but to retrain):**

   ```bash
   python train_model.py
   ```

   This will:

   - Load rental_data.json (10,000 properties)
   - Train a Random Forest model
   - Save model to `rent_prediction_model.pkl`
   - Save encoders to `encoders/` directory

4. **Start the Flask backend:**

   ```bash
   python app.py
   ```

   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to main directory:**

   ```bash
   cd c:\Users\HP\Downloads\homescope-main
   ```

2. **Install axios (required for API calls):**

   ```bash
   npm install axios
   ```

3. **Start the React frontend:**

   ```bash
   npm start
   ```

   Frontend will run on `http://localhost:3000`

## 📊 Model Performance

- **Mean Absolute Error**: ₹6,030
- **R² Score**: -0.0826 (indicates room for improvement with more features)
- **Features Used**:
  - BHK (Number of bedrooms)
  - Size (sq. ft.)
  - Floor number
  - Area type (Normal, Good, Moderate, Super)
  - Location (80+ unique locations)
  - Furnished status (Yes/No)
  - Tenant preference (Both, Bachelor, Family)

## 🎯 How to Use

1. Navigate to `http://localhost:3000/rent-prediction`
2. Fill in the property details:
   - Number of bedrooms (BHK)
   - Size in square feet
   - Floor number
   - Area type
   - Location (dropdown with all available locations)
   - Furnished status
   - Tenant preference
3. Click "Predict Rent"
4. View the predicted monthly rent with confidence score

## 📁 Files Added/Modified

### Backend Files

- ✅ `rental_data_refined.xlsx` - Original Excel data (10,000 properties)
- ✅ `rental_data.json` - Converted JSON data
- ✅ `convert_excel_to_json.py` - Data conversion script
- ✅ `train_model.py` - Model training script
- ✅ `rent_prediction_model.pkl` - Trained ML model
- ✅ `encoders/` - Label encoders for categorical features
- ✅ `app.py` - Updated with new API endpoints
- ✅ `requirements.txt` - Updated dependencies

### Frontend Files

- ✅ `src/components/RentPredictionForm.jsx` - Prediction form component
- ✅ `src/pages/RentPredictionPage.jsx` - Rent prediction page
- ✅ `src/App.jsx` - Added route for rent prediction
- ✅ `src/components/Navbar/Navbar.jsx` - Added navigation link

## 🔧 API Examples

### Predict Rent

```bash
curl -X POST http://localhost:5000/api/predict-rent \
  -H "Content-Type: application/json" \
  -d '{
    "bhk": 2,
    "size_sqft": 1500,
    "floor": "2",
    "area_type": "Normal",
    "location": "Sudhama Nagar",
    "furnished": "Yes",
    "tenant_preference": "Both"
  }'
```

### Get Rental Properties

```bash
curl "http://localhost:5000/api/rental-properties?bhk=2&limit=10"
```

### Get Locations

```bash
curl http://localhost:5000/api/locations
```

## 📈 Next Steps for Improvement

1. **Model Enhancement**:

   - Add more features (proximity to amenities, parking, etc.)
   - Try different algorithms (XGBoost, Neural Networks)
   - Feature engineering (location clusters, price per sqft)

2. **Frontend Enhancements**:

   - Add data visualization (charts, graphs)
   - Show similar properties based on predictions
   - Compare predicted vs actual rents

3. **Backend Improvements**:
   - Add database integration (PostgreSQL/MongoDB)
   - Implement caching for predictions
   - Add user authentication for saving predictions

## 🐛 Troubleshooting

### Backend won't start

- Ensure all packages are installed: `pip install -r requirements.txt`
- Check if model file exists: `rent_prediction_model.pkl`
- Verify encoders directory exists with encoder files

### Frontend can't connect to backend

- Ensure backend is running on port 5000
- Check CORS is enabled in Flask app
- Install axios: `npm install axios`

### Model predictions seem off

- Retrain the model: `python train_model.py`
- Check if input features match training data format
- Verify location exists in the trained locations list

## 📝 Data Source

The rental data includes:

- 10,000 rental properties
- 80+ unique locations
- Rent range: ₹500 - ₹40,000/month
- Size range: 100 - 3,000 sq. ft.
- 1-4 BHK configurations

---

**Need help?** Check the console logs in both frontend and backend for detailed error messages.
