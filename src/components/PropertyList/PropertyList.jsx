// src/components/PropertyList/PropertyList.js
import React from "react";
import PropertyCard from "../PropertyCard/PropertyCard";

// Accept all necessary props from parent pages
const PropertyList = ({ properties, comparisonList, onToggleComparison }) => {
  // Handle case where no properties match filters/search
  if (!properties || properties.length === 0) {
    return (
      <p className="property-list-empty">
        No properties found matching your criteria.
      </p>
    );
  }

  // Render the list using PropertyCard for each item
  return (
    <div className="property-list-container">
      {properties.map((property) => {
        // Determine comparison status for the checkbox
        const isSelectedForCompare = comparisonList.includes(property.id);

        return (
          // Pass all relevant props down to each card
          <PropertyCard
            key={property.id}
            property={property}
            isSelectedForCompare={isSelectedForCompare}
            onToggleComparison={onToggleComparison}
          />
        );
      })}
    </div>
  );
};

export default PropertyList;
