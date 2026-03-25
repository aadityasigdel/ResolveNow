import { FaBullhorn, FaChartLine, FaShieldAlt } from "react-icons/fa";
import SEO from "../../../components/common/SEO";

// Import modular components
import Card from "../../../features/landing/components/Landing/Card";
import Footer from "../../../features/landing/components/Landing/Footer";
import Hero from "../../../features/landing/components/Landing/HeroSection";
import Navbar from "../../../features/landing/components/Landing/Navbar";
import Section from "../../../features/landing/components/Landing/Section";
import StepCard from "../../../features/landing/components/Landing/StepCard";

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-[#0F172A] text-white">
            <SEO 
                title="Community Based Problem Solving" 
                description="ResolveNow - Empowering communities to resolve issues collectively. Report, track, and solve local problems with ease." 
                url="/"
                verification="L8bslWVql6CDSFwYtm_26GT_Ei2WRArSvV_5fuHIQTc"
            />
            <Navbar />
            <Hero />

            <Section
                id="LearnMore"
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
