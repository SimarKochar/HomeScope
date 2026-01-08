// src/pages/PropertyDetailsPage.js
import React from "react";
import { useParams, Link } from "react-router-dom";
// --- Import Icons ---
import { FaBed, FaBath } from "react-icons/fa"; // Font Awesome icons
import { MdSquareFoot } from "react-icons/md"; // Material Design icons
// --- End Icon Import ---

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const PropertyDetailsPage = ({ properties }) => {
  const { propertyId } = useParams();
  const property = properties.find((p) => p.id === parseInt(propertyId));

  if (!property) {
    // ... (keep not found section) ...
    return (
      <div className="property-details-not-found">
        <h2>Property Not Found</h2>
        <p>Sorry, we couldn't find the property you're looking for.</p>
        <Link to="/properties">Back to Properties</Link>
      </div>
    );
  }

  // Extract fields with fallbacks for new property structure
  const {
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
    description,
    Furnished,
    Area_Type,
    Tenant_Preference,
    Floor,
    Contact_Info,
  } = property;

  // Use new field names or fall back to old field names
  const displayPrice = rent || Rent || price;
  const displayAddress = Location || address;
  const displayBedrooms = BHK || bedrooms;
  const displaySqft = Size_sq_ft || sqft;
  const displayTitle = title || displayAddress;

  return (
    <div className="property-details-container">
      {/* Image Section (Consider making it a gallery later) */}
      <div className="property-details-image-section">
        <img
          src={imageUrl}
          alt={`View of ${displayAddress}`}
          className="details-main-image"
        />
        {/* Placeholder for more images/gallery controls */}
      </div>

      {/* Info Section */}
      <div className="property-details-info-section">
        <h1 className="details-address">{displayTitle}</h1>
        <p className="details-price">{formatPrice(displayPrice)}/month</p>

        {/* Specs Section with Icons */}
        <div className="details-specs">
          <div className="spec-item">
            <FaBed className="spec-icon" />
            <span>{displayBedrooms} BHK</span>
          </div>
          {bathrooms && (
            <div className="spec-item">
              <FaBath className="spec-icon" />
              <span>
                {bathrooms} bath{bathrooms !== 1 ? "s" : ""}
              </span>
            </div>
          )}
          {displaySqft && (
            <div className="spec-item">
              <MdSquareFoot className="spec-icon" />
              <span>{displaySqft.toLocaleString("en-US")} sqft</span>
            </div>
          )}
        </div>

        {/* Additional Info */}
        {(Floor || Furnished || Area_Type || Tenant_Preference) && (
          <div className="details-additional-info">
            {Floor && (
              <p>
                <strong>Floor:</strong> {Floor}
              </p>
            )}
            {Furnished && (
              <p>
                <strong>Furnished:</strong> {Furnished === "Yes" ? "Yes" : "No"}
              </p>
            )}
            {Area_Type && (
              <p>
                <strong>Area Type:</strong> {Area_Type}
              </p>
            )}
            {Tenant_Preference && (
              <p>
                <strong>Tenant Preference:</strong> {Tenant_Preference}
              </p>
            )}
            {Contact_Info && (
              <p>
                <strong>Contact:</strong> {Contact_Info}
              </p>
            )}
          </div>
        )}

        {/* Description Section */}
        <div className="details-description">
          <h3>Description</h3>
          <p>{description || "No description available."}</p>
        </div>

        {/* Features Section (Placeholder) */}
        {/* <div className="details-features">
                     <h3>Features</h3>
                     <ul>
                         <li>Feature 1</li>
                         <li>Feature 2</li>
                     </ul>
                 </div> */}

        {/* Map Section (Placeholder) */}
        {/* <div className="details-map">
                    <h3>Location</h3>
                    {/* Map component will go here */}
        {/* </div> */}

        <Link to="/properties" className="back-link">
          ← Back to Properties
        </Link>
      </div>
    </div>
  );
};

export default PropertyDetailsPage;
