// src/App.js
import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import Modal from "./components/Modal/Modal";
import ComparisonView from "./components/ComparisonView"; // <-- Import ComparisonView (will create)
import HomePage from "./pages/HomePage";
import PropertiesPage from "./pages/PropertiesPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import RentPredictionPage from "./pages/RentPredictionPage"; // <-- New import
import NotFoundPage from "./pages/NotFoundPage";
import "./App.css";
import propertiesData from "./data/properties.json";

const MAX_COMPARE_ITEMS = 3; // Set max comparison limit

function App() {
  // Use properties from JSON file
  const sampleProperties = propertiesData;
  // --- Modal States ---
  const [showComparisonModal, setShowComparisonModal] = useState(false); // <-- State for Compare Modal

  // --- Comparison State ---
  const [comparisonList, setComparisonList] = useState([]); // Array of property IDs

  // --- Toggle Comparison Function ---
  const toggleComparison = (propertyId) => {
    setComparisonList((prevList) => {
      if (prevList.includes(propertyId)) {
        // Remove from comparison
        return prevList.filter((id) => id !== propertyId);
      } else {
        // Add to comparison (if limit not reached)
        if (prevList.length < MAX_COMPARE_ITEMS) {
          return [...prevList, propertyId];
        } else {
          // Optional: Show a message that limit is reached
          alert(
            `You can only compare up to ${MAX_COMPARE_ITEMS} properties at a time.`
          );
          return prevList; // Return unchanged list if limit reached
        }
      }
    });
  };

  // --- Modal Handlers (Updated) ---
  const handleOpenComparison = () => {
    setShowComparisonModal(true);
  }; // <-- Handler for Compare
  const handleCloseModals = () => {
    // Close all modals
    setShowComparisonModal(false); // <-- Close Compare Modal
    // Optional: Clear comparison list when closing comparison modal?
    // setComparisonList([]);
  };

  // --- Prepare data for Comparison View ---
  const comparisonProperties = sampleProperties.filter((p) =>
    comparisonList.includes(p.id)
  );

  return (
    <div className="App">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Pass comparison state/handlers to pages */}
          <Route
            path="/"
            element={
              <HomePage
                properties={sampleProperties}
                comparisonList={comparisonList}
                onToggleComparison={toggleComparison}
              />
            }
          />
          <Route
            path="/properties"
            element={
              <PropertiesPage
                properties={sampleProperties}
                comparisonList={comparisonList}
                onToggleComparison={toggleComparison}
                onOpenCompare={handleOpenComparison}
              />
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/property/:propertyId"
            element={<PropertyDetailsPage properties={sampleProperties} />}
          />
          <Route path="/rent-prediction" element={<RentPredictionPage />} />{" "}
          {/* <-- New route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      {/* --- Modals --- */}
      {/* --- Comparison Modal --- */}
      <Modal
        show={showComparisonModal}
        onClose={handleCloseModals}
        title="Compare Properties"
      >
        <ComparisonView propertiesToCompare={comparisonProperties} />
      </Modal>
    </div>
  );
}

export default App;
