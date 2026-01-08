// API service for backend communication
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
    // Fetch all properties
    static async getProperties() {
        try {
            const response = await fetch(`${API_BASE_URL}/properties`);
            if (!response.ok) throw new Error('Failed to fetch properties');
            return await response.json();
        } catch (error) {
            console.error('Error fetching properties:', error);
            throw error;
        }
    }

    // Fetch single property by ID
    static async getPropertyById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/properties/${id}`);
            if (!response.ok) throw new Error('Failed to fetch property');
            return await response.json();
        } catch (error) {
            console.error('Error fetching property:', error);
            throw error;
        }
    }

    // Predict rent for a property
    static async predictRent(propertyData) {
        try {
            const response = await fetch(`${API_BASE_URL}/predict-rent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(propertyData),
            });
            if (!response.ok) throw new Error('Failed to predict rent');
            return await response.json();
        } catch (error) {
            console.error('Error predicting rent:', error);
            throw error;
        }
    }

    // Search properties with filters
    static async searchProperties(filters) {
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const response = await fetch(`${API_BASE_URL}/properties?${queryParams}`);
            if (!response.ok) throw new Error('Failed to search properties');
            return await response.json();
        } catch (error) {
            console.error('Error searching properties:', error);
            throw error;
        }
    }
}

export default ApiService;
