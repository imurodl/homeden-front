import React from 'react';

export const ImageModal = ({ isOpen, imageSrc, imageAlt, onClose }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="image-modal-backdrop" onClick={handleBackdropClick}>
      <div className="image-modal-content">
        <button className="image-modal-close" onClick={onClose}>
          ✕
        </button>
        <img 
          src={imageSrc} 
          alt={imageAlt} 
          className="image-modal-img"
        />
      </div>
    </div>
  );
};