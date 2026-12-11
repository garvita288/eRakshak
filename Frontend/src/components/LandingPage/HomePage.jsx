
import React from "react";

import Navbar from "./Navbar";
import MainPage from "./MainPage";
import FeatureStrip from "./FeatureStrip";
import ServicesSection from "./ServicesSection";
import HowItWorks from "./HowItWorks";
import WhyChooseUs from "./WhyChooseUs";
import Footer from "./Footer";
import Contact from "./Contact";

function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-white">

      <Navbar />

      <main className="w-full flex-1">

        <MainPage />

        <FeatureStrip />

        <ServicesSection />

        <HowItWorks />

        <WhyChooseUs />

        <Contact/>

      </main>

      <Footer />

    </div>
  );
}

export default HomePage;
