import React from 'react';

const ProductCard = ({ product }) => {
  const handleClick = () => {
    window.open(product.product_url, '_blank', 'noopener noreferrer');
  };

  return (
    <div
      onClick={handleClick}
      style={{
        border: '2px solid var(--accent)',
        borderRadius: '20px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.3s',
        backgroundColor: 'var(--bg-card)',
        color: 'var(--text)',
        boxShadow: '0 8px 25px var(--shadow)',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-8px)';
        e.currentTarget.style.boxShadow = '0 15px 40px var(--shadow)';
        e.currentTarget.style.borderColor = 'var(--primary)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 8px 25px var(--shadow)';
        e.currentTarget.style.borderColor = 'var(--accent)';
      }}
    >
      {/* Product Image */}
      <div style={{ position: 'relative', marginBottom: '15px' }}>
        <img
          src={product.image_url}
          alt={product.title}
          style={{
            width: '100%',
            height: '220px',
            objectFit: 'cover',
            borderRadius: '15px',
            border: '2px solid var(--accent)',
            transition: 'border-color 0.3s'
          }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://via.placeholder.com/300x220?text=No+Image';
          }}
        />
        {/* Overlay on hover */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(124, 58, 237, 0.1)',
          borderRadius: '15px',
          opacity: 0,
          transition: 'opacity 0.3s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseOver={(e) => e.target.style.opacity = '1'}
        onMouseOut={(e) => e.target.style.opacity = '0'}
        >
          <span style={{
            color: 'var(--primary)',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: '8px 16px',
            borderRadius: '20px'
          }}>
            View Product →
          </span>
        </div>
      </div>

      {/* Product Title */}
      <h3 style={{
        margin: '15px 0 10px',
        fontSize: '18px',
        color: 'var(--highlight)',
        fontWeight: 'bold',
        lineHeight: '1.3',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
      }}>
        {product.title}
      </h3>

      {/* Product Tags */}
      <div style={{ marginBottom: '15px' }}>
        {product.tags && product.tags.slice(0, 3).map((tag, i) => (
          <span key={i} style={{
            display: 'inline-block',
            backgroundColor: 'var(--accent)',
            color: 'var(--text)',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            marginRight: '6px',
            marginBottom: '6px',
            fontWeight: '500'
          }}>
            {tag}
          </span>
        ))}
        {product.tags && product.tags.length > 3 && (
          <span style={{
            display: 'inline-block',
            color: 'var(--text)',
            opacity: 0.6,
            fontSize: '12px'
          }}>
            +{product.tags.length - 3} more
          </span>
        )}
      </div>

      {/* Seller Info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '10px',
        borderTop: '1px solid var(--accent)',
        opacity: 0.8
      }}>
        <span style={{
          fontSize: '14px',
          color: 'var(--text)',
          display: 'flex',
          alignItems: 'center',
          gap: '5px'
        }}>
          🏪 Handmade by Artisan
        </span>
        <span style={{
          fontSize: '12px',
          color: 'var(--primary)',
          fontWeight: 'bold'
        }}>
          Visit Store →
        </span>
      </div>
    </div>
  );
};

export default ProductCard;