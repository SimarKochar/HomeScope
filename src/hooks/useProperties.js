// Custom hook for managing property data
import { useState, useEffect } from 'react';
import ApiService from '../services/api';
import propertyDataJSON from '../data/properties.json';

export const useProperties = (useLocalData = false) => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProperties = async () => {
            setLoading(true);
            setError(null);

            try {
                if (useLocalData) {
                    // Use local JSON data
                    setProperties(propertyDataJSON);
                } else {
                    // Fetch from API
                    const data = await ApiService.getProperties();
                    setProperties(data);
                }
            } catch (err) {
                setError(err.message);
                // Fallback to local data if API fails
                setProperties(propertyDataJSON);
            } finally {
                setLoading(false);
            }
        };

        fetchProperties();
    }, [useLocalData]);

    return { properties, loading, error };
};

export const usePredictRent = () => {
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const predictRent = async (propertyData) => {
        setLoading(true);
        setError(null);

        try {
            const result = await ApiService.predictRent(propertyData);
            setPrediction(result);
            return result;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { prediction, loading, error, predictRent };
};
