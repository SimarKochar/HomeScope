// src/components/ComparisonView.js
import React from "react";

// Helper to format price (same as elsewhere)
const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const ComparisonView = ({ propertiesToCompare }) => {
  // Define the features/rows you want to display
  const features = [
    { key: "image", label: "Image" },
    { key: "rent", label: "Rent", format: formatPrice },
    { key: "location", label: "Location" },
    { key: "bhk", label: "BHK" },
    { key: "size", label: "Size (sq. ft.)" },
    { key: "floor", label: "Floor" },
    { key: "furnished", label: "Furnished Status" },
    { key: "areaType", label: "Area Type" },
    { key: "tenantPreference", label: "Tenant Preference" },
    // Add more features if needed
  ];

  if (!propertiesToCompare || propertiesToCompare.length < 2) {
    return (
      <p className="comparison-message">
        Please select at least 2 properties to compare.
      </p>
    );
  }

  return (
    <div className="comparison-view">
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Feature</th> {/* Header for feature names */}
            {/* Create a header cell for each property */}
            {propertiesToCompare.map((property) => (
              <th key={property.id}>
                {/* Display address or a shorter identifier */}
                {
                  (property.Location || property.address || "Property").split(
                    ","
                  )[0]
                }{" "}
                {/* Show first part of address */}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Iterate over the defined features to create rows */}
          {features.map((feature) => (
            <tr key={feature.key}>
              {/* First cell is the feature label */}
              <td>{feature.label}</td>
              {/* Subsequent cells display the data for each property */}
              {propertiesToCompare.map((property) => {
                // Handle dual field structure compatibility
                let value;
                if (feature.key === "image") {
                  value = property.image || property.imageUrl;
                } else if (feature.key === "rent") {
                  value = property.rent || property.Rent || property.price;
                } else if (feature.key === "location") {
                  value = property.Location || property.address;
                } else if (feature.key === "bhk") {
                  value = property.BHK || property.bedrooms;
                } else if (feature.key === "size") {
                  value =
                    property["Size (sq. ft.)"] ||
                    property.size ||
                    property.sqft;
                } else if (feature.key === "floor") {
                  value = property.Floor;
                } else if (feature.key === "furnished") {
                  value = property.Furnished || property.furnishing;
                } else if (feature.key === "areaType") {
                  value = property["Area Type"] || property.area_type;
                } else if (feature.key === "tenantPreference") {
                  value =
                    property["Tenant Preference"] || property.tenant_preference;
                } else {
                  value = property[feature.key];
                }

                return (
                  <td key={property.id}>
                    {feature.key === "image" ? (
                      <img
                        src={value}
                        alt={property.Location || property.address}
                        className="compare-img"
                      />
                    ) : // Use formatter if defined, otherwise display raw value or '-'
                    feature.format ? (
                      feature.format(value)
                    ) : (
                      value || "-"
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ComparisonView;
