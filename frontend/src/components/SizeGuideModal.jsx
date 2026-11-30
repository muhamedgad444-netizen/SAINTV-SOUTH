import React, { useState } from 'react';

export default function SizeGuideModal({ brandName, sizeGuide, isOpen, onClose }) {
  const [unit, setUnit] = useState('cm');

  if (!isOpen || !sizeGuide) return null;

  const rows = sizeGuide[unit] || [];

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Size guide"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">{brandName} CAIRO FIT MATRIX</p>
            <h2>Atelier Garment Measurements</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close size guide"
          >
            ✕
          </button>
        </div>

        <div className="modal-unit-bar">
          <span>All silhouettes are cut with a relaxed Cairo studio drape. Take your true size.</span>
          <div className="density-toggle">
            <button
              type="button"
              className={`density-btn${unit === 'cm' ? ' is-active' : ''}`}
              onClick={() => setUnit('cm')}
            >
              CM
            </button>
            <button
              type="button"
              className={`density-btn${unit === 'in' ? ' is-active' : ''}`}
              onClick={() => setUnit('in')}
            >
              IN
            </button>
          </div>
        </div>

        <table className="spec-table">
          <thead>
            <tr>
              <th>Size</th>
              <th>Half Chest ({unit})</th>
              <th>Body Length ({unit})</th>
              <th>Shoulder ({unit})</th>
              <th>Sleeve ({unit})</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.size}>
                <td className="strong-cell">{r.size}</td>
                <td>{r.chest}</td>
                <td>{r.length}</td>
                <td>{r.shoulder}</td>
                <td>{r.sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
