// src/components/PropertyCard/PropertyCard.js
import React from "react";
import { Link } from "react-router-dom";

// Helper to format currency (ensure consistency, maybe move to utils later)
const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

// Accept all necessary props from PropertyList
const PropertyCard = ({
  property,
  isSelectedForCompare,
  onToggleComparison,
}) => {
  // Destructure property details for easier use
  const {
    id,
    imageUrl,
    title,
    price,
    rent,
    Rent,
    address,
    Location,
    bedrooms,
    BHK,
    bathrooms,
    sqft,
    Size_sq_ft,
    Furnished,
    Area_Type,
    Tenant_Preference,
    Contact_Info,
  } = property;

  // Use new field names or fall back to old field names
  const displayPrice = rent || Rent || price;
  const displayAddress = Location || address;
  const displayBedrooms = BHK || bedrooms;
  const displaySqft = Size_sq_ft || sqft;

  // Handler for the comparison checkbox change
  const handleCompareChange = (e) => {
    e.stopPropagation(); // Stop click from bubbling up to the Link
    onToggleComparison(id); // Call the toggle function passed from App.js
  };

  // Handler to prevent clicks on the checkbox container from navigating
  const handleCheckboxContainerClick = (e) => {
    e.stopPropagation();
  };

  return (
    // Card is wrapped in a Link for navigation
    <Link to={`/property/${id}`} className="property-card-link">
      <div className="property-card">
        {/* --- Comparison Checkbox --- */}
        {/* Wrap input and label in a div to handle click stopping */}
        <div
          className="compare-checkbox-container"
          onClick={handleCheckboxContainerClick}
        >
          <input
            type="checkbox"
            id={`compare-${id}`} // Unique ID for the label association
            className="compare-checkbox"
            checked={isSelectedForCompare}
            onChange={handleCompareChange}
            aria-label="Select property for comparison" // Accessibility label
          />
          {/* Label visually represents the checkbox */}
          <label
            htmlFor={`compare-${id}`}
            className="compare-checkbox-label"
            title={
              isSelectedForCompare
                ? "Remove from comparison"
                : "Add to comparison"
            }
          >
            {/* Visual checkmark is handled by CSS */}
          </label>
        </div>

        {/* Property Image */}
        <img
          src={imageUrl}
          alt={title || `Property at ${displayAddress}`}
          className="property-card-image"
        />

        {/* Property Content */}
        <div className="property-card-content">
          {title && <h3 className="property-card-title">{title}</h3>}
          <h3 className="property-card-price">
            {formatPrice(displayPrice)}/mo
          </h3>
          <p className="property-card-address">{displayAddress}</p>
          <div className="property-card-details">
            <span>{displayBedrooms} BHK</span>
            {bathrooms && (
              <>
                <span> • </span>
                <span>
                  {bathrooms} bath{bathrooms !== 1 ? "s" : ""}
                </span>
              </>
            )}
            {displaySqft && (
              <>
                <span> • </span>
                <span>{displaySqft.toLocaleString("en-US")} sqft</span>
              </>
            )}
          </div>
          {(Furnished || Area_Type) && (
            <div className="property-card-tags">
              {Furnished && (
                <span className="tag">
                  {Furnished === "Yes" ? "Furnished" : "Unfurnished"}
                </span>
              )}
              {Area_Type && <span className="tag">{Area_Type}</span>}
              {Tenant_Preference && (
                <span className="tag">{Tenant_Preference}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
