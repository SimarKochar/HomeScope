# Frontend Interview Guide - HomeScope Project

This document provides detailed explanations for frontend-related interview questions with actual implementation examples from the HomeScope project.

---

## 1. How did you implement the comparison feature in React?

### Detailed Explanation

The comparison feature allows users to select multiple properties and view them side-by-side in a modal. This was implemented using React state management and component composition.

### Architecture

1. **State Management**: Used `useState` at the App level to manage comparison list
2. **Prop Drilling**: Passed comparison state and handlers down to child components
3. **Modal Component**: Created a reusable modal for displaying comparison view
4. **Toggle Logic**: Implemented add/remove functionality for properties

### Implementation in Our Project

#### App.jsx - State Management
```jsx
import { useState } from 'react';
import properties from './data/properties.json';

function App() {
  // Comparison state at the top level
  const [comparisonList, setComparisonList] = useState([]);

  // Toggle function to add/remove properties from comparison
  const toggleComparison = (property) => {
    setComparisonList(prevList => {
      const isAlreadyInComparison = prevList.some(p => p.id === property.id);
      
      if (isAlreadyInComparison) {
        // Remove from comparison
        return prevList.filter(p => p.id !== property.id);
      } else if (prevList.length < 3) {
        // Add to comparison (max 3 properties)
        return [...prevList, property];
      }
      return prevList;
    });
  };

  const clearComparison = () => setComparisonList([]);

  return (
    <Router>
      {/* Pass comparison props to child components */}
      <Routes>
        <Route path="/properties" element={
          <PropertiesPage 
            comparisonList={comparisonList}
            toggleComparison={toggleComparison}
          />
        } />
      </Routes>
      
      {/* Show comparison modal when properties selected */}
      {comparisonList.length > 0 && (
        <ComparisonModal 
          properties={comparisonList}
          onClose={clearComparison}
        />
      )}
    </Router>
  );
}
```

#### PropertyCard.jsx - Toggle Button
```jsx
const PropertyCard = ({ property, comparisonList, toggleComparison }) => {
  const isInComparison = comparisonList?.some(p => p.id === property.id);
  
  return (
    <div className="property-card">
      <img src={property.image} alt={property.Location || property.address} />
      
      <div className="card-content">
        <h3>{property.Location || property.address}</h3>
        <p className="price">₹{(property.rent || property.Rent).toLocaleString()}/month</p>
        
        {/* Comparison button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleComparison(property);
          }}
          className={`compare-btn ${isInComparison ? 'active' : ''}`}
        >
          {isInComparison ? 'Remove from Compare' : 'Add to Compare'}
        </button>
      </div>
    </div>
  );
};
```

#### ComparisonView.jsx - Modal Display
```jsx
const ComparisonView = ({ properties }) => {
  return (
    <div className="comparison-grid">
      {properties.map(property => (
        <div key={property.id} className="comparison-card">
          <img src={property.image} alt={property.Location || property.address} />
          <h3>{property.Location || property.address}</h3>
          
          {/* Side-by-side comparison of features */}
          <div className="comparison-details">
            <div className="detail-row">
              <span className="label">Rent:</span>
              <span className="value">₹{(property.rent || property.Rent).toLocaleString()}</span>
            </div>
            <div className="detail-row">
              <span className="label">BHK:</span>
              <span className="value">{property.BHK || property.bedrooms}</span>
            </div>
            <div className="detail-row">
              <span className="label">Size:</span>
              <span className="value">{property['Size (sq. ft.)'] || property.size} sq. ft.</span>
            </div>
            <div className="detail-row">
              <span className="label">Furnished:</span>
              <span className="value">{property.Furnished || property.furnishing}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
```

### Key Features Implemented

1. **Maximum Limit**: Restricted to 3 properties for comparison
2. **Visual Feedback**: Button changes appearance when property is in comparison
3. **Event Handling**: Used `e.preventDefault()` to prevent navigation when clicking compare button inside Link component
4. **Conditional Rendering**: Modal only shows when comparison list has items
5. **Array Methods**: Used `some()` for checking existence, `filter()` for removal, spread operator for addition

### Why This Approach?

- **Centralized State**: Managing comparison at App level ensures consistency across all pages
- **Reusable Logic**: Toggle function can be reused across different components
- **Performance**: Only re-renders affected components when comparison list changes
- **User Experience**: Clear visual feedback and intuitive add/remove functionality

---

## 2. How did you handle dynamic search and filtering of properties?

### Detailed Explanation

Dynamic filtering allows users to search properties by location, filter by BHK, rent range, and other criteria. This was implemented using controlled components, state management, and array filtering methods.

### Implementation Strategy

1. **Filter State**: Store all filter criteria in a single state object
2. **Controlled Inputs**: Bind input values to state
3. **Filter Logic**: Apply multiple filters using array methods
4. **Real-time Updates**: Filters apply immediately on input change

### Implementation in Our Project

#### PropertiesPage.jsx - Filter State & Logic
```jsx
import { useState, useMemo } from 'react';
import properties from '../data/properties.json';

const PropertiesPage = () => {
  // Filter state
  const [filters, setFilters] = useState({
    searchLocation: '',
    bhk: '',
    minRent: '',
    maxRent: '',
    furnished: '',
    areaType: ''
  });

  // Update filter function
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Apply all filters using useMemo for performance
  const filteredProperties = useMemo(() => {
    return properties.filter(property => {
      // Location search (case-insensitive, partial match)
      const location = (property.Location || property.address || '').toLowerCase();
      const searchTerm = filters.searchLocation.toLowerCase();
      if (searchTerm && !location.includes(searchTerm)) {
        return false;
      }

      // BHK filter
      if (filters.bhk && (property.BHK || property.bedrooms) !== parseInt(filters.bhk)) {
        return false;
      }

      // Rent range filter
      const rent = property.rent || property.Rent || property.price || 0;
      if (filters.minRent && rent < parseInt(filters.minRent)) {
        return false;
      }
      if (filters.maxRent && rent > parseInt(filters.maxRent)) {
        return false;
      }

      // Furnished filter
      if (filters.furnished && property.Furnished !== filters.furnished) {
        return false;
      }

      // Area Type filter
      if (filters.areaType && property['Area Type'] !== filters.areaType) {
        return false;
      }

      return true;
    });
  }, [filters]);

  return (
    <div className="properties-page">
      {/* Filter Panel */}
      <div className="filter-panel">
        <h3>Filter Properties</h3>
        
        {/* Location Search */}
        <div className="filter-group">
          <label>Search Location</label>
          <input
            type="text"
            placeholder="Enter location..."
            value={filters.searchLocation}
            onChange={(e) => handleFilterChange('searchLocation', e.target.value)}
          />
        </div>

        {/* BHK Filter */}
        <div className="filter-group">
          <label>BHK</label>
          <select
            value={filters.bhk}
            onChange={(e) => handleFilterChange('bhk', e.target.value)}
          >
            <option value="">All</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
          </select>
        </div>

        {/* Rent Range Filter */}
        <div className="filter-group">
          <label>Rent Range</label>
          <div className="rent-range">
            <input
              type="number"
              placeholder="Min"
              value={filters.minRent}
              onChange={(e) => handleFilterChange('minRent', e.target.value)}
            />
            <span>to</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxRent}
              onChange={(e) => handleFilterChange('maxRent', e.target.value)}
            />
          </div>
        </div>

        {/* Furnished Filter */}
        <div className="filter-group">
          <label>Furnished Status</label>
          <select
            value={filters.furnished}
            onChange={(e) => handleFilterChange('furnished', e.target.value)}
          >
            <option value="">All</option>
            <option value="Furnished">Furnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Unfurnished">Unfurnished</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        <button 
          onClick={() => setFilters({
            searchLocation: '',
            bhk: '',
            minRent: '',
            maxRent: '',
            furnished: '',
            areaType: ''
          })}
          className="clear-filters-btn"
        >
          Clear All Filters
        </button>
      </div>

      {/* Results Display */}
      <div className="properties-results">
        <p className="results-count">
          Showing {filteredProperties.length} of {properties.length} properties
        </p>
        
        <PropertyList properties={filteredProperties} />
      </div>
    </div>
  );
};
```

### Performance Optimization

#### Using useMemo Hook
```jsx
// Prevents re-filtering on every render
// Only re-computes when filters change
const filteredProperties = useMemo(() => {
  return properties.filter(property => {
    // Complex filtering logic
  });
}, [filters]); // Dependency array - only recompute when filters change
```

### Real-World Data Handling

Our project handles dual field structures for backward compatibility:

```jsx
// Handles both old and new data formats
const location = (property.Location || property.address || '').toLowerCase();
const rent = property.rent || property.Rent || property.price || 0;
const bhk = property.BHK || property.bedrooms;
```

### Key Features

1. **Partial Matching**: Location search uses `.includes()` for substring matching
2. **Case Insensitive**: Convert to lowercase for consistent searching
3. **Multiple Filters**: All filters work together (AND logic)
4. **Clear Functionality**: Reset all filters with one click
5. **Results Count**: Show how many properties match filters
6. **Performance**: `useMemo` prevents unnecessary re-filtering

---

## 3. How did you make the UI responsive?

### Detailed Explanation

Responsive design ensures the application works seamlessly across desktop, tablet, and mobile devices. We used CSS Grid, Flexbox, media queries, and mobile-first approach.

### Responsive Strategies Implemented

1. **CSS Grid**: For property listings with automatic column adjustment
2. **Flexbox**: For navigation, cards, and alignment
3. **Media Queries**: Breakpoints for different screen sizes
4. **Viewport Units**: For fluid typography and spacing
5. **Mobile-First**: Design for small screens first, enhance for larger

### Implementation in Our Project

#### App.css - Property Grid (Desktop First)
```css
/* Property List Grid - Responsive columns */
.properties-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Tablet - 2 columns */
@media (max-width: 1024px) {
  .properties-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
    padding: 1.5rem;
  }
}

/* Mobile - 1 column */
@media (max-width: 768px) {
  .properties-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1rem;
  }
}
```

#### PropertyCard.css - Responsive Card Design
```css
.property-card {
  background: var(--card-bg);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.property-card img {
  width: 100%;
  height: 250px;
  object-fit: cover;
}

/* Tablet adjustments */
@media (max-width: 1024px) {
  .property-card img {
    height: 200px;
  }
}

/* Mobile adjustments */
@media (max-width: 768px) {
  .property-card {
    border-radius: 8px;
  }
  
  .property-card img {
    height: 180px;
  }
  
  .card-content {
    padding: 1rem;
  }
  
  .property-card h3 {
    font-size: 1.1rem;
  }
  
  .price {
    font-size: 1.3rem;
  }
}
```

#### Navbar.jsx - Mobile Navigation
```css
/* Navbar Base Styles */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: var(--primary-color);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-links {
  display: flex;
  gap: 2rem;
  list-style: none;
}

/* Mobile Navigation */
@media (max-width: 768px) {
  .navbar {
    padding: 1rem;
  }
  
  .nav-links {
    display: none; /* Hidden by default on mobile */
    flex-direction: column;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--primary-color);
    padding: 1rem;
    gap: 1rem;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  }
  
  .nav-links.active {
    display: flex; /* Show when hamburger clicked */
  }
  
  .hamburger-menu {
    display: block; /* Show hamburger on mobile */
    font-size: 1.5rem;
    background: none;
    border: none;
    color: white;
    cursor: pointer;
  }
}

/* Desktop - Hide hamburger */
@media (min-width: 769px) {
  .hamburger-menu {
    display: none;
  }
}
```

#### Comparison Modal - Responsive Layout
```css
.comparison-modal {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.15);
  padding: 2rem;
  z-index: 1000;
  max-height: 70vh;
  overflow-y: auto;
}

.comparison-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
}

/* Tablet - 2 columns */
@media (max-width: 1024px) {
  .comparison-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }
}

/* Mobile - 1 column, scrollable */
@media (max-width: 768px) {
  .comparison-modal {
    padding: 1rem;
    max-height: 80vh;
  }
  
  .comparison-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .comparison-card {
    font-size: 0.9rem;
  }
}
```

#### Rent Prediction Form - Responsive Form Layout
```css
.rent-prediction-form {
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background: var(--card-bg);
  border-radius: 12px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

/* Mobile - Single column form */
@media (max-width: 768px) {
  .rent-prediction-form {
    padding: 1.5rem 1rem;
    margin: 1rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr; /* Stack inputs vertically */
    gap: 1rem;
  }
  
  .form-group label {
    font-size: 0.9rem;
  }
  
  .form-group input,
  .form-group select {
    padding: 0.75rem;
    font-size: 1rem;
  }
  
  .submit-button {
    width: 100%; /* Full width button on mobile */
    padding: 1rem;
  }
}
```

#### Property Details Page - Responsive Layout
```css
.property-details {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 2rem;
}

.property-details-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
}

.property-image {
  width: 100%;
  height: 500px;
  object-fit: cover;
  border-radius: 12px;
}

/* Tablet */
@media (max-width: 1024px) {
  .property-details-content {
    gap: 2rem;
  }
  
  .property-image {
    height: 400px;
  }
}

/* Mobile - Stack vertically */
@media (max-width: 768px) {
  .property-details {
    padding: 1rem;
    margin: 1rem 0;
  }
  
  .property-details-content {
    grid-template-columns: 1fr; /* Single column */
    gap: 1.5rem;
  }
  
  .property-image {
    height: 250px;
  }
  
  .details-section h2 {
    font-size: 1.5rem;
  }
  
  .info-grid {
    grid-template-columns: 1fr; /* Stack info items */
  }
}
```

### Responsive Typography

```css
/* Base font sizes using rem units */
html {
  font-size: 16px; /* Base size */
}

h1 {
  font-size: 2.5rem; /* 40px */
}

h2 {
  font-size: 2rem; /* 32px */
}

h3 {
  font-size: 1.5rem; /* 24px */
}

p {
  font-size: 1rem; /* 16px */
  line-height: 1.6;
}

/* Mobile - Reduce font sizes */
@media (max-width: 768px) {
  html {
    font-size: 14px; /* Scales all rem units down */
  }
  
  h1 {
    font-size: 2rem;
  }
  
  h2 {
    font-size: 1.75rem;
  }
  
  h3 {
    font-size: 1.25rem;
  }
}
```

### Breakpoints Used

```css
/* Our Standard Breakpoints */
/* Mobile: 0 - 768px */
/* Tablet: 769px - 1024px */
/* Desktop: 1025px+ */

/* Example usage */
@media (max-width: 768px) {
  /* Mobile styles */
}

@media (min-width: 769px) and (max-width: 1024px) {
  /* Tablet styles */
}

@media (min-width: 1025px) {
  /* Desktop styles */
}
```

### Key Responsive Features

1. **Fluid Grid**: `repeat(auto-fill, minmax(300px, 1fr))` automatically adjusts columns
2. **Touch Targets**: Minimum 44x44px for mobile buttons
3. **Readable Text**: Larger font sizes on mobile, proper line-height
4. **Image Optimization**: `object-fit: cover` maintains aspect ratios
5. **Navigation**: Hamburger menu on mobile, full nav on desktop
6. **Forms**: Stack vertically on mobile, side-by-side on desktop

---

## 4. What React hooks did you use and why?

### Detailed Explanation

React Hooks allow functional components to use state and lifecycle features. We used several hooks throughout the project for different purposes.

### Hooks Used in Our Project

#### 1. useState - State Management

**Purpose**: Manage component state in functional components

**Implementation in RentPredictionForm.jsx**
```jsx
import { useState } from 'react';

const RentPredictionForm = () => {
  // Form input state
  const [formData, setFormData] = useState({
    bhk: '',
    size: '',
    floor: '',
    area_type: '',
    location: '',
    furnished: '',
    tenant_preference: ''
  });

  // Locations from API
  const [locations, setLocations] = useState([]);

  // Prediction result
  const [prediction, setPrediction] = useState(null);

  // Loading state
  const [loading, setLoading] = useState(false);

  // Error state
  const [error, setError] = useState(null);

  // Update form data
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/predict-rent', formData);
      setPrediction(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to predict rent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
};
```

**Why useState?**
- Simple and straightforward state management
- Each state variable is independent
- Easy to update with setter functions
- Re-renders component when state changes

#### 2. useEffect - Side Effects & API Calls

**Purpose**: Fetch data, set up subscriptions, manually change DOM

**Implementation in RentPredictionForm.jsx**
```jsx
import { useEffect } from 'react';
import axios from 'axios';

const RentPredictionForm = () => {
  const [locations, setLocations] = useState([]);

  // Fetch locations when component mounts
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/locations');
        setLocations(response.data.locations);
      } catch (error) {
        console.error('Error fetching locations:', error);
      }
    };

    fetchLocations();
  }, []); // Empty dependency array = run once on mount

  return (
    <select name="location" value={formData.location} onChange={handleInputChange}>
      <option value="">Select Location</option>
      {locations.map(loc => (
        <option key={loc} value={loc}>{loc}</option>
      ))}
    </select>
  );
};
```

**Why useEffect?**
- Separate side effects from render logic
- Control when effects run with dependency array
- Fetch data after component mounts
- Clean up subscriptions when component unmounts

**Dependency Array Examples**
```jsx
// Run once on mount
useEffect(() => {
  fetchData();
}, []);

// Run when 'id' changes
useEffect(() => {
  fetchPropertyDetails(id);
}, [id]);

// Run on every render (avoid this!)
useEffect(() => {
  console.log('Rendered');
}); // No dependency array
```

#### 3. useMemo - Performance Optimization

**Purpose**: Memoize expensive calculations to avoid re-computing on every render

**Implementation in PropertiesPage.jsx**
```jsx
import { useMemo } from 'react';

const PropertiesPage = () => {
  const [filters, setFilters] = useState({
    searchLocation: '',
    bhk: '',
    minRent: '',
    maxRent: ''
  });

  // Expensive filtering operation - only recompute when filters change
  const filteredProperties = useMemo(() => {
    console.log('Filtering properties...'); // Only logs when filters change
    
    return properties.filter(property => {
      // Complex filtering logic
      const location = (property.Location || '').toLowerCase();
      const searchTerm = filters.searchLocation.toLowerCase();
      
      if (searchTerm && !location.includes(searchTerm)) {
        return false;
      }

      const rent = property.rent || property.Rent || 0;
      if (filters.minRent && rent < parseInt(filters.minRent)) {
        return false;
      }
      
      if (filters.maxRent && rent > parseInt(filters.maxRent)) {
        return false;
      }

      return true;
    });
  }, [filters]); // Only recompute when filters change

  return (
    <div>
      <p>Showing {filteredProperties.length} properties</p>
      <PropertyList properties={filteredProperties} />
    </div>
  );
};
```

**Why useMemo?**
- Prevents unnecessary calculations
- Improves performance for expensive operations
- Only re-computes when dependencies change
- Reduces re-renders of child components

**Without useMemo (Performance Issue)**
```jsx
// BAD: Filters on EVERY render
const PropertiesPage = () => {
  const [filters, setFilters] = useState({...});
  
  // This runs on EVERY render, even if filters didn't change
  const filteredProperties = properties.filter(property => {
    // filtering logic
  });
  
  return <PropertyList properties={filteredProperties} />;
};
```

#### 4. useParams - React Router Params

**Purpose**: Access URL parameters from React Router

**Implementation in PropertyDetailsPage.jsx**
```jsx
import { useParams } from 'react-router-dom';
import properties from '../data/properties.json';

const PropertyDetailsPage = () => {
  // Get property ID from URL
  const { id } = useParams();

  // Find property by ID
  const property = properties.find(p => p.id === parseInt(id));

  // Handle property not found
  if (!property) {
    return (
      <div className="error-message">
        <h2>Property not found</h2>
        <Link to="/properties">Back to Properties</Link>
      </div>
    );
  }

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const rent = property.rent || property.Rent || property.price || 0;

  return (
    <div className="property-details">
      <h1>{property.Location || property.address}</h1>
      <p className="price">{formatPrice(rent)}/month</p>
      {/* Display property details */}
    </div>
  );
};
```

**Route Configuration in App.jsx**
```jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Router>
      <Routes>
        {/* :id is a dynamic parameter */}
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
      </Routes>
    </Router>
  );
}
```

**Why useParams?**
- Access dynamic route parameters
- Type-safe parameter extraction
- Works seamlessly with React Router
- Essential for detail pages

#### 5. useNavigate - Programmatic Navigation

**Purpose**: Navigate programmatically after actions

**Example Implementation (not currently in project, but common use)**
```jsx
import { useNavigate } from 'react-router-dom';

const PropertyForm = () => {
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      await saveProperty(formData);
      // Navigate to success page after saving
      navigate('/properties');
    } catch (error) {
      console.error('Error saving property:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
};
```

### Custom Hook Pattern (Not currently implemented, but common)

**useProperties Hook - Example of Custom Hook**
```jsx
// hooks/useProperties.js
import { useState, useEffect } from 'react';
import axios from 'axios';

export const useProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/rental-properties');
        setProperties(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  return { properties, loading, error };
};

// Usage in component
const PropertiesPage = () => {
  const { properties, loading, error } = useProperties();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <PropertyList properties={properties} />;
};
```

### Hook Rules We Follow

1. **Only call hooks at the top level** - Never inside loops, conditions, or nested functions
2. **Only call hooks from React functions** - Function components or custom hooks
3. **Name custom hooks with "use" prefix** - Convention for identification

### Hooks Summary Table

| Hook | Purpose | Used In | Why |
|------|---------|---------|-----|
| useState | State management | Form inputs, toggles, lists | Track component state |
| useEffect | Side effects, API calls | Data fetching, subscriptions | Run code after render |
| useMemo | Performance optimization | Filtered lists, calculations | Avoid expensive recomputation |
| useParams | URL parameters | Property details page | Access route params |
| useNavigate | Programmatic navigation | Form submissions | Navigate after actions |

---

## 5. How did you implement routing in the React application?

### Detailed Explanation

React Router enables single-page application (SPA) navigation without full page reloads. We used React Router DOM v6 for declarative routing with nested routes and dynamic parameters.

### Implementation in Our Project

#### App.jsx - Main Router Configuration
```jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import RentPredictionPage from './pages/RentPredictionPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Router>
      <div className="app">
        {/* Navbar visible on all routes */}
        <Navbar />
        
        {/* Route Configuration */}
        <Routes>
          {/* Home Page */}
          <Route path="/" element={<HomePage />} />
          
          {/* Properties List */}
          <Route path="/properties" element={
            <PropertiesPage 
              comparisonList={comparisonList}
              toggleComparison={toggleComparison}
            />
          } />
          
          {/* Property Details - Dynamic Route with :id parameter */}
          <Route path="/property/:id" element={<PropertyDetailsPage />} />
          
          {/* Rent Prediction */}
          <Route path="/rent-prediction" element={<RentPredictionPage />} />
          
          {/* About Page */}
          <Route path="/about" element={<AboutPage />} />
          
          {/* Contact Page */}
          <Route path="/contact" element={<ContactPage />} />
          
          {/* 404 Not Found - Catch all routes */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        
        {/* Footer visible on all routes */}
        <Footer />
      </div>
    </Router>
  );
}

export default App;
```

### Navigation Components

#### Navbar.jsx - Link Components
```jsx
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">
          <h1>HomeScope</h1>
        </Link>
      </div>
      
      <ul className="nav-links">
        {/* Link components for client-side navigation */}
        <li>
          <Link to="/properties" className="nav-link">
            Properties
          </Link>
        </li>
        <li>
          <Link to="/rent-prediction" className="nav-link">
            Predict Rent
          </Link>
        </li>
        <li>
          <Link to="/about" className="nav-link">
            About Us
          </Link>
        </li>
        <li>
          <Link to="/contact" className="nav-link">
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
```

**Link vs `<a>` tag**
```jsx
// ❌ BAD: <a> causes full page reload
<a href="/properties">Properties</a>

// ✅ GOOD: <Link> does client-side navigation
<Link to="/properties">Properties</Link>
```

#### PropertyCard.jsx - Navigating to Details
```jsx
import { Link } from 'react-router-dom';

const PropertyCard = ({ property }) => {
  return (
    <Link to={`/property/${property.id}`} className="property-card-link">
      <div className="property-card">
        <img src={property.image} alt={property.Location} />
        <div className="card-content">
          <h3>{property.Location}</h3>
          <p className="price">₹{property.rent?.toLocaleString()}/month</p>
          <p className="bhk">{property.BHK} BHK</p>
        </div>
      </div>
    </Link>
  );
};
```

### Dynamic Routing

#### PropertyDetailsPage.jsx - Using URL Parameters
```jsx
import { useParams, useNavigate } from 'react-router-dom';
import properties from '../data/properties.json';

const PropertyDetailsPage = () => {
  // Extract ID from URL
  const { id } = useParams();
  const navigate = useNavigate();

  // Find property by ID
  const property = properties.find(p => p.id === parseInt(id));

  // Handle not found
  if (!property) {
    return (
      <div className="not-found">
        <h2>Property Not Found</h2>
        <button onClick={() => navigate('/properties')}>
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="property-details">
      <h1>{property.Location}</h1>
      {/* Property details */}
      
      {/* Programmatic navigation */}
      <button onClick={() => navigate('/properties')}>
        Back to All Properties
      </button>
    </div>
  );
};
```

**How Dynamic Routes Work**
```
URL: /property/1
Route Pattern: /property/:id
Extracted Params: { id: "1" }

URL: /property/5
Route Pattern: /property/:id
Extracted Params: { id: "5" }
```

### Programmatic Navigation

#### Using useNavigate Hook
```jsx
import { useNavigate } from 'react-router-dom';

const SomeComponent = () => {
  const navigate = useNavigate();

  const handleAction = () => {
    // Navigate to different route
    navigate('/properties');
    
    // Navigate with state
    navigate('/property/1', { state: { from: 'search' } });
    
    // Go back
    navigate(-1);
    
    // Go forward
    navigate(1);
    
    // Replace current entry (doesn't add to history)
    navigate('/login', { replace: true });
  };

  return <button onClick={handleAction}>Navigate</button>;
};
```

### NotFoundPage - 404 Handling

```jsx
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/" className="home-link">
        Go to Home Page
      </Link>
    </div>
  );
};

export default NotFoundPage;
```

**Route Configuration for 404**
```jsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/properties" element={<PropertiesPage />} />
  {/* ... other routes */}
  
  {/* Catch-all route - MUST be last */}
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

### Active Link Styling

```jsx
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav>
      <NavLink 
        to="/properties" 
        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
      >
        Properties
      </NavLink>
    </nav>
  );
};
```

**CSS for Active Links**
```css
.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  transition: background 0.3s;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  background: rgba(255, 255, 255, 0.2);
  border-bottom: 2px solid white;
  font-weight: bold;
}
```

### Route Structure Overview

```
/                          → HomePage (Landing page with hero section)
/properties                → PropertiesPage (List all properties)
/property/:id              → PropertyDetailsPage (Single property details)
/rent-prediction           → RentPredictionPage (ML rent prediction form)
/about                     → AboutPage (Team and company info)
/contact                   → ContactPage (Contact form)
*                          → NotFoundPage (404 error page)
```

### Benefits of React Router in Our Project

1. **Single Page Application**: No full page reloads, faster navigation
2. **Dynamic Routes**: Property details work for any property ID
3. **Nested Routes**: Navbar and Footer persist across all pages
4. **Programmatic Navigation**: Navigate after form submission or actions
5. **URL Parameters**: Clean URLs like `/property/5` instead of query strings
6. **404 Handling**: Catch-all route for invalid URLs
7. **Active Link Styling**: Visual feedback for current page

### React Router v6 Features Used

- `<BrowserRouter>`: HTML5 history API for clean URLs
- `<Routes>`: Container for route definitions
- `<Route>`: Individual route configuration
- `<Link>`: Client-side navigation links
- `<NavLink>`: Links with active state
- `useParams()`: Extract URL parameters
- `useNavigate()`: Programmatic navigation
- `Navigate`: Redirect component

---

## Summary

These frontend implementations showcase:

1. **State Management**: Effective use of `useState` for comparison, filters, and forms
2. **Performance**: `useMemo` optimization for filtering operations
3. **Responsive Design**: Mobile-first CSS with flexbox/grid and media queries
4. **Routing**: Complete SPA navigation with dynamic routes
5. **API Integration**: Axios calls with proper error handling and loading states
6. **User Experience**: Comparison feature, dynamic filtering, and responsive UI

All implementations use React best practices with functional components, hooks, and modern CSS techniques.
