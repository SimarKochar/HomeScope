# 🎨 Rent Prediction Feature - Visual Guide

## Navigation

```
┌─────────────────────────────────────────────────────────┐
│  HomeScope  |  Properties  |  Favorites  |  Rent        │
│                                            Prediction ⬅ NEW
└─────────────────────────────────────────────────────────┘
```

## Form Layout

```
╔══════════════════════════════════════════════════════════╗
║     🏠 Rent Prediction Calculator                        ║
║     Get an estimated rent for your property              ║
╠══════════════════════════════════════════════════════════╣
║                                                           ║
║  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     ║
║  │ BHK: [2]    │  │ Size: [1500]│  │ Floor: [2]  │     ║
║  └─────────────┘  └─────────────┘  └─────────────┘     ║
║                                                           ║
║  ┌─────────────┐  ┌──────────────────────────┐          ║
║  │ Area Type:  │  │ Location:                │          ║
║  │ [Normal ▼]  │  │ [Select Location... ▼]   │          ║
║  └─────────────┘  └──────────────────────────┘          ║
║                                                           ║
║  ┌─────────────┐  ┌─────────────────┐                   ║
║  │ Furnished:  │  │ Tenant Pref:    │                   ║
║  │ [Yes ▼]     │  │ [Both ▼]        │                   ║
║  └─────────────┘  └─────────────────┘                   ║
║                                                           ║
║         ┌────────────────────────────┐                   ║
║         │   Predict Rent             │                   ║
║         └────────────────────────────┘                   ║
╚══════════════════════════════════════════════════════════╝
```

## Prediction Result Display

```
╔══════════════════════════════════════════════════════════╗
║  Prediction Result                                        ║
╠══════════════════════════════════════════════════════════╣
║                                                           ║
║           ₹16,750 /month                                 ║
║                                                           ║
║           Confidence: 75%                                 ║
║                                                           ║
║  ──────────────────────────────────────────────          ║
║                                                           ║
║  Input Summary:                                           ║
║  • 2 BHK                  • Floor: 2                     ║
║  • 1500 sq. ft.           • Area: Normal                 ║
║  • Location: Sudhama Nagar • Furnished: Yes             ║
║  • Tenant: Both                                           ║
╚══════════════════════════════════════════════════════════╝
```

## Form Field Options

### BHK (Bedrooms)

```
1, 2, 3, 4, 5, 6, 7, 8, 9, 10
```

### Floor

```
Ground, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
```

### Area Type

```
• Normal    - Standard residential area
• Good      - Well-developed area
• Moderate  - Average neighborhood
• Super     - Premium locality
```

### Location (Sample - 80+ total)

```
Ashta, Bhagirathi Nagar, Bilkisganj, Budhni,
Chanakya Nagar, Cresent, Ganj, Gulab Vihar,
Housing Board, Jawahar Nagar, Murli Road,
Naplakheda, Nibu Kheda, Phanda, Railway Station,
Shyampura, Sudhama Nagar, and 60+ more...
```

### Furnished

```
• Yes - Property is furnished
• No  - Unfurnished property
```

### Tenant Preference

```
• Both      - Any tenant type
• Bachelor  - Single/unmarried tenants only
• Family    - Family tenants only
```

## Color Scheme

### Success (Prediction)

```
Background: Light Green (#e8f8f5)
Border: Green (#27ae60)
Text: Dark Green (#2c3e50)
```

### Error

```
Background: Light Red (#ffe6e6)
Border: Red (#e74c3c)
Text: Dark Red (#c0392b)
```

### Primary Button

```
Background: Blue (#3498db)
Text: White
Hover: Darker Blue
```

## Example Predictions

### Budget Property

```
Input:
- 1 BHK
- 600 sq. ft.
- Ground Floor
- Moderate Area
- Not Furnished
- Bachelor

Predicted: ₹8,500 - ₹12,000/month
```

### Mid-Range Property

```
Input:
- 2 BHK
- 1500 sq. ft.
- 2nd Floor
- Normal Area
- Furnished
- Both

Predicted: ₹15,000 - ₹18,000/month
```

### Premium Property

```
Input:
- 3 BHK
- 2500 sq. ft.
- 3rd Floor
- Super Area
- Furnished
- Family

Predicted: ₹25,000 - ₹30,000/month
```

## API Response Format

```json
{
  "predicted_rent": 16750.5,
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

## Loading States

### During Prediction

```
┌────────────────────────────┐
│   Predicting...            │  (Button disabled, grey)
└────────────────────────────┘
```

### After Prediction

```
┌────────────────────────────┐
│   Predict Rent             │  (Button active, blue)
└────────────────────────────┘
```

## Responsive Design

### Desktop (800px+)

- 2-column form layout
- Large prediction display
- Full-width button

### Mobile (<800px)

- Single-column form layout
- Stacked inputs
- Touch-friendly buttons

---

## User Journey

1. **Navigate** → Click "Rent Prediction" in navbar
2. **Fill Form** → Enter all property details
3. **Submit** → Click "Predict Rent" button
4. **Wait** → Loading state (1-2 seconds)
5. **View Result** → See predicted rent with details
6. **Modify** → Change inputs and predict again

---

This visual guide helps you understand what users will see and interact with! 🎨
