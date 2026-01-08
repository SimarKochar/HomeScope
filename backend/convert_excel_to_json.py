import pandas as pd
import json

# Read the Excel file
df = pd.read_excel('rental_data_refined.xlsx')

# Convert to JSON format
properties_data = []

for index, row in df.iterrows():
    property_obj = {
        "id": index + 1,
        "bhk": int(row['BHK']),
        "rent": int(row['Rent']),
        "size_sqft": int(row['Size (sq. ft.)']),
        "floor": str(row['Floor']),
        "area_type": row['Area Type'],
        "location": row['Location'],
        "furnished": row['Furnished'],
        "tenant_preference": row['Tenant Preference']
    }
    properties_data.append(property_obj)

# Save to JSON file
with open('rental_data.json', 'w', encoding='utf-8') as f:
    json.dump(properties_data, f, indent=2, ensure_ascii=False)

print(f"Converted {len(properties_data)} properties to rental_data.json")
