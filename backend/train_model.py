import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import json

# Load the JSON data
with open('rental_data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Convert to DataFrame
df = pd.DataFrame(data)

print("Dataset shape:", df.shape)
print("\nFirst few rows:")
print(df.head())
print("\nData types:")
print(df.dtypes)
print("\nMissing values:")
print(df.isnull().sum())

# Prepare features
# Encode categorical variables
le_area_type = LabelEncoder()
le_location = LabelEncoder()
le_furnished = LabelEncoder()
le_tenant_pref = LabelEncoder()

df['area_type_encoded'] = le_area_type.fit_transform(df['area_type'])
df['location_encoded'] = le_location.fit_transform(df['location'])
df['furnished_encoded'] = le_furnished.fit_transform(df['furnished'])
df['tenant_preference_encoded'] = le_tenant_pref.fit_transform(df['tenant_preference'])

# Convert floor to numeric (handle 'Ground' floor)
df['floor_numeric'] = df['floor'].apply(lambda x: 0 if str(x).lower() == 'ground' else int(x) if str(x).isdigit() else 1)

# Select features for the model
feature_columns = [
    'bhk', 
    'size_sqft', 
    'floor_numeric',
    'area_type_encoded',
    'location_encoded',
    'furnished_encoded',
    'tenant_preference_encoded'
]

X = df[feature_columns]
y = df['rent']

# Split the data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print(f"\nTraining set size: {X_train.shape[0]}")
print(f"Test set size: {X_test.shape[0]}")

# Train the model
print("\nTraining Random Forest model...")
model = RandomForestRegressor(
    n_estimators=100,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# Evaluate the model
y_pred = model.predict(X_test)
mae = mean_absolute_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

print(f"\nModel Performance:")
print(f"Mean Absolute Error: ₹{mae:.2f}")
print(f"R² Score: {r2:.4f}")

# Feature importance
feature_importance = pd.DataFrame({
    'feature': feature_columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

print("\nFeature Importance:")
print(feature_importance)

# Save the model and encoders
joblib.dump(model, 'rent_prediction_model.pkl')
joblib.dump(le_area_type, 'encoders/area_type_encoder.pkl')
joblib.dump(le_location, 'encoders/location_encoder.pkl')
joblib.dump(le_furnished, 'encoders/furnished_encoder.pkl')
joblib.dump(le_tenant_pref, 'encoders/tenant_preference_encoder.pkl')

print("\nModel and encoders saved successfully!")

# Test prediction
sample_data = {
    'bhk': 2,
    'size_sqft': 1500,
    'floor_numeric': 2,
    'area_type': 'Normal',
    'location': 'Sudhama',
    'furnished': 'Yes',
    'tenant_preference': 'Both'
}

sample_encoded = {
    'bhk': sample_data['bhk'],
    'size_sqft': sample_data['size_sqft'],
    'floor_numeric': sample_data['floor_numeric'],
    'area_type_encoded': le_area_type.transform([sample_data['area_type']])[0],
    'location_encoded': le_location.transform([sample_data['location']])[0],
    'furnished_encoded': le_furnished.transform([sample_data['furnished']])[0],
    'tenant_preference_encoded': le_tenant_pref.transform([sample_data['tenant_preference']])[0]
}

sample_features = [[sample_encoded[col] for col in feature_columns]]
predicted_rent = model.predict(sample_features)[0]

print(f"\nSample Prediction:")
print(f"Input: {sample_data}")
print(f"Predicted Rent: ₹{predicted_rent:.2f}")
