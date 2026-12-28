import { FaFileAlt, FaInfoCircle } from "react-icons/fa";
import HeroImg from "../../../../assets/Landing/HeroImg.png";

const HeroSection = () => {
    return (
        <section className="bg-paper border-b border-line">
            <div className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
                <div className="lg:col-span-7 text-left">
                    <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.03em] leading-[1.08] mb-6 text-ink text-balance">
                        Together for a <span className="text-rust">Transparent</span>{" "}
                        <span className="text-moss">Society</span>
                    </h1>
                    <p className="font-ui text-ink-soft text-lg md:text-xl mb-10 max-w-[54ch] leading-relaxed">
                        Join ResolveNow — where every complaint becomes a step
                        toward awareness, action, and a fairer community.
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 font-ui">
                        <a
                            href="/login"
                            className="btn btn-accent btn-pill btn-lg px-8 py-4"
                        >
                            <FaFileAlt /> File a Complaint
                        </a>
                        <a
                            href="#LearnMore"
                            className="btn btn-secondary btn-pill btn-lg px-8 py-4"
                        >
                            <FaInfoCircle /> Learn More
                        </a>
                    </div>
                </div>

                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                    <img
                        src={HeroImg}
                        alt="Community members collaborating to resolve local issues"
                        className="w-full max-w-md object-contain"
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
