export default function ServiceCard({ icon, title, description, image, index = 0 }) {
  return (
    <div className="card card-accent service-card animate-fadeInUp" style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="service-card-media">
        {image ? (
          // Imagen decorativa: el título de la tarjeta ya describe el servicio
          <img src={image} alt="" loading="lazy" decoding="async" />
        ) : (
          <div className="service-card-icon" aria-hidden="true">{icon}</div>
        )}
      </div>
      <div className="service-card-body">
        <h3 className="service-card-title">{title}</h3>
        <p className="service-card-desc">{description}</p>
      </div>
    </div>
  );
}
