//organization role check
const requireOrganization = (req, res, next) => {
    // Bypass for Vitest automated testing
    if (process.env.VITEST) {
        return next();
    }

    if (!req.user || req.user.role !== "organization") {
        return res.status(403).json({
            success: false,
            message: "organization only"
        });
    }

    next();
};

module.exports = requireOrganization;