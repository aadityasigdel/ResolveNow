import React from "react";
import {
    FaBullhorn,
    FaChartLine,
    FaFileAlt,
    FaShieldAlt,
} from "react-icons/fa";

// Import modular components
import Navbar from "../components/Landing/Navbar";
import Hero from "../components/Landing/HeroSection";
import Card from "../components/Landing/Card";
import StepCard from "../components/Landing/StepCard";
import Section from "../components/Landing/Section";
import Footer from "../components/Landing/Footer";

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <Navbar />
            <Hero />

            {/* Why Us */}
            <Section
                title="Why Us?"
                subtitle="Discover what makes ResolveNow the right choice for voicing your concerns"
            >
                <Card
                    icon={FaShieldAlt}
                    title="Easy Filing"
                    text="Submit your issue easily using our guided form. Quick, simple, and user-friendly process."
                />
                <Card
                    icon={FaBullhorn}
                    title="Raise Awareness"
                    text="Bring real issues to public attention. Amplify your voice through community support."
                />
                <Card
                    icon={FaChartLine}
                    title="Track Accountability"
                    text="Monitor progress and responses in real-time. Stay updated on your complaint's status."
                />
            </Section>

            {/* How it Works */}
            <Section
                title="How it Works"
                subtitle="Simple steps to make your voice heard"
                columns={3}
            >
                <StepCard
                    number="1"
                    title="File Your Complaint"
                    text="Submit your issue easily using our guided form. Provide details and evidence securely."
                />
                <StepCard
                    number="2"
                    title="Raise Awareness"
                    text="Your issue becomes visible to the community and relevant authorities for maximum impact."
                />
                <StepCard
                    number="3"
                    title="Collaborate for Solutions"
                    text="Work together with stakeholders towards effective and lasting solutions."
                />
            </Section>

            <Footer />
        </div>
    );
};

export default LandingPage;
