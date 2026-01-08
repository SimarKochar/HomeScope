// src/pages/PropertiesPage.js
import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyList from "../components/PropertyList/PropertyList";

const MAX_COMPARE_ITEMS = 3; // Use the same constant as App.js

// Receive new props: comparisonList, onToggleComparison, onOpenCompare
const PropertiesPage = ({
  properties,
  favorites,
  onToggleFavorite,
  comparisonList,
  onToggleComparison,
  onOpenCompare, // Handler to open the comparison modal
}) => {
  // --- State for all filters ---
  const [searchParams] = useSearchParams();
  const urlSearchQuery = searchParams.get("search") || "";

  const [filters, setFilters] = useState({
    searchLocation: urlSearchQuery,
    bhk: "",
    minRent: "",
    maxRent: "",
    furnished: "",
    areaType: "",
  });

  const [sortOption, setSortOption] = useState("default");

  // Update filter function
  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  // Apply all filters using useMemo for performance
  const filteredAndSortedProperties = useMemo(() => {
    let result = [...properties];

    // Apply Location Search Filter
    if (filters.searchLocation) {
      const lowerCaseQuery = filters.searchLocation.toLowerCase();
      result = result.filter((p) => {
        const location = (p.Location || p.address || "").toLowerCase();
        const description = (p.description || "").toLowerCase();
        return (
          location.includes(lowerCaseQuery) ||
          description.includes(lowerCaseQuery)
        );
      });
    }

    // Apply BHK Filter
    if (filters.bhk) {
      result = result.filter((p) => {
        const bedrooms = p.BHK || p.bedrooms || 0;
        return bedrooms === parseInt(filters.bhk);
      });
    }

    // Apply Rent Range Filter
    const rent = (p) => p.rent || p.Rent || p.price || 0;
    if (filters.minRent) {
      result = result.filter((p) => rent(p) >= parseInt(filters.minRent));
    }
    if (filters.maxRent) {
      result = result.filter((p) => rent(p) <= parseInt(filters.maxRent));
    }

    // Apply Furnished Filter
    if (filters.furnished) {
      result = result.filter((p) => {
        const furnished = p.Furnished || p.furnishing || "";
        return furnished === filters.furnished;
      });
    }

    // Apply Area Type Filter
    if (filters.areaType) {
      result = result.filter((p) => {
        const areaType = p["Area Type"] || p.area_type || "";
        return areaType === filters.areaType;
      });
    }

    // Apply Sorting
    switch (sortOption) {
      case "price-asc":
        result.sort((a, b) => {
          const priceA = a.rent || a.Rent || a.price || 0;
          const priceB = b.rent || b.Rent || b.price || 0;
          return priceA - priceB;
        });
        break;
      case "price-desc":
        result.sort((a, b) => {
          const priceA = a.rent || a.Rent || a.price || 0;
          const priceB = b.rent || b.Rent || b.price || 0;
          return priceB - priceA;
        });
        break;
      case "beds-asc":
        result.sort((a, b) => {
          const bedsA = a.BHK || a.bedrooms || 0;
          const bedsB = b.BHK || b.bedrooms || 0;
          return bedsA - bedsB;
        });
        break;
      case "beds-desc":
        result.sort((a, b) => {
          const bedsA = a.BHK || a.bedrooms || 0;
          const bedsB = b.BHK || b.bedrooms || 0;
          return bedsB - bedsA;
        });
        break;
      default:
        break;
    }

    return result;
  }, [properties, filters, sortOption]);

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      searchLocation: "",
      bhk: "",
      minRent: "",
      maxRent: "",
      furnished: "",
      areaType: "",
    });
    setSortOption("default");
  };

  // Handle sort change
  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  // Check if we can compare (need 2 or 3 items)
  const canCompare =
    comparisonList.length >= 2 && comparisonList.length <= MAX_COMPARE_ITEMS;

  return (
    <div className="properties-page">
      <h1 className="page-title">All Properties</h1>

      {/* Filter Panel */}
      <div className="filter-panel">
        <h3>Filter Properties</h3>

        {/* Location Search */}
        <div className="filter-group">
          <label htmlFor="searchLocation">Search Location</label>
          <input
            id="searchLocation"
            type="text"
            placeholder="Enter location..."
            value={filters.searchLocation}
            onChange={(e) =>
              handleFilterChange("searchLocation", e.target.value)
            }
          />
        </div>

        {/* BHK Filter */}
        <div className="filter-group">
          <label htmlFor="bhk">BHK</label>
          <select
            id="bhk"
            value={filters.bhk}
            onChange={(e) => handleFilterChange("bhk", e.target.value)}
          >
            <option value="">All</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
            <option value="5">5 BHK</option>
          </select>
        </div>

        {/* Rent Range Filter */}
        <div className="filter-group">
          <label>Rent Range (₹)</label>
          <div className="rent-range">
            <input
              type="number"
              placeholder="Min"
              value={filters.minRent}
              onChange={(e) => handleFilterChange("minRent", e.target.value)}
            />
            <span>to</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxRent}
              onChange={(e) => handleFilterChange("maxRent", e.target.value)}
            />
          </div>
        </div>

        {/* Furnished Filter */}
        <div className="filter-group">
          <label htmlFor="furnished">Furnished Status</label>
          <select
            id="furnished"
            value={filters.furnished}
            onChange={(e) => handleFilterChange("furnished", e.target.value)}
          >
            <option value="">All</option>
            <option value="Furnished">Furnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Unfurnished">Unfurnished</option>
          </select>
        </div>

        {/* Area Type Filter */}
        <div className="filter-group">
          <label htmlFor="areaType">Area Type</label>
          <select
            id="areaType"
            value={filters.areaType}
            onChange={(e) => handleFilterChange("areaType", e.target.value)}
          >
            <option value="">All</option>
            <option value="Super Area">Super Area</option>
            <option value="Carpet Area">Carpet Area</option>
            <option value="Built Area">Built Area</option>
          </select>
        </div>

        {/* Sort Options */}
        <div className="filter-group">
          <label htmlFor="sort">Sort By</label>
          <select id="sort" value={sortOption} onChange={handleSortChange}>
            <option value="default">Default</option>
            <option value="price-asc">Rent (Low to High)</option>
            <option value="price-desc">Rent (High to Low)</option>
            <option value="beds-asc">BHK (Low to High)</option>
            <option value="beds-desc">BHK (High to Low)</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        <button onClick={handleClearFilters} className="clear-filters-btn">
          Clear All Filters
        </button>
      </div>

      {/* Results Display */}
      <div className="properties-results">
        <div className="results-header">
          <p className="results-count">
            Showing {filteredAndSortedProperties.length} of {properties.length}{" "}
            properties
          </p>

          {/* Compare Button */}
          {comparisonList.length > 0 && (
            <button
              className="compare-button"
              onClick={onOpenCompare}
              disabled={!canCompare}
              title={
                !canCompare
                  ? `Select ${
                      MAX_COMPARE_ITEMS === 3
                        ? "2 or 3"
                        : `2 to ${MAX_COMPARE_ITEMS}`
                    } properties to compare`
                  : "Compare selected properties"
              }
            >
              Compare ({comparisonList.length})
            </button>
          )}
        </div>

        {/* Property List */}
        <PropertyList
          properties={filteredAndSortedProperties}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          comparisonList={comparisonList}
          onToggleComparison={onToggleComparison}
        />
      </div>
    </div>
  );
};

export default PropertiesPage;
