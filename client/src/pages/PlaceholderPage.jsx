
const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="placeholder-card">
      <div className="placeholder-icon">✦</div>

      <h2>{title}</h2>

      <p>{description}</p>

      <span>Coming in the next development step</span>
    </div>
  );
};

export default PlaceholderPage;
