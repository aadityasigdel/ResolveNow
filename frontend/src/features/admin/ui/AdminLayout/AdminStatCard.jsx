/**
 * Themed stat tile. Colour comes from global tokens (.stat-tile), so the
 * legacy gradientFrom / gradientTo props are intentionally no longer used.
 */
const AdminStatCard = ({ label, value, children }) => (
    <div className="stat-tile">
        <p className="stat-tile-label">{label}</p>
        <h3 className="stat-tile-value">{value}</h3>
        {children}
    </div>
);

export default AdminStatCard;
