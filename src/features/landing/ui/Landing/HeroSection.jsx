import { FaFileAlt } from "react-icons/fa";
import HeroImg from "../../../../assets/Landing/HeroImg.png";

const HeroSection = () => {
    return (
        <section className="text-center py-20 md:py-24 px-6 bg-gradient-to-b from-gray-900 to-gray-950">
            <img
                src={HeroImg}
                alt="Hero"
                className="mx-auto w-full max-w-lg aspect-w-3 aspect-h-2 object-contain"
            />

            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                    Together for a{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
                        Transparent
                    </span>{" "}
                    <span className="text-yellow-400">Society</span>
                </h1>
                <p className="text-gray-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
                    Join ResolveNow — where every complaint becomes a step
                    toward awareness, action, and a fairer society.
                </p>

                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <a
                        href="/login"
                        className=" cursor-pointer px-8 py-4 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] hover:from-[#0284C7] hover:to-[#5B21B6]  text-white flex items-center justify-center gap-3 font-medium transition-all duration-300 hover:scale-105 shadow-md "
                    >
                        <FaFileAlt /> File a Complaint
                    </a>
                    <a
                        href="#LearnMore"
                        className=" cursor-pointer px-8 py-4 rounded-full border-2 border-gray-600 text-gray-300 hover:border-blue-500 hover:text-blue-400 font-medium flex items-center justify-center gap-3 transition-all duration-300 hover:scale-105"
                    >
                        ℹ Learn More
                    </a>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
