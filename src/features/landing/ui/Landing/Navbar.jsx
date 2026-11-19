import { Link } from "react-router-dom";
import LogoImg from "/Image/Logo.png";

const Navbar = () => {
    return (
        <nav
            aria-label="Public navigation"
            className="flex justify-between items-center px-4 sm:px-6 md:px-10 py-3 bg-ink border-b border-line-strong"
        >
            <Link
                to="/"
                aria-label="ResolveNow home"
                className="flex items-center gap-2 min-h-11 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
                <img
                    src={LogoImg}
                    className="w-8 h-8 rounded-lg bg-rust"
                    alt="ResolveNow logo"
                />

                <span className="font-display font-semibold text-xl text-paper">ResolveNow</span>
            </Link>

            <div className="flex items-center gap-4 font-ui">
                <Link
                    to="/support"
                    className="hidden sm:inline-flex min-h-11 px-5 py-2 items-center rounded-full border border-paper/20 text-paper-soft hover:border-rust hover:text-paper transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                    Support
                </Link>

                <Link
                    to="/login"
                    className="min-h-11 px-5 md:px-6 py-2 inline-flex items-center rounded-full bg-action text-paper text-sm font-medium hover:bg-action-hover active:bg-action-pressed transition-colors duration-150 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                    Log in
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
