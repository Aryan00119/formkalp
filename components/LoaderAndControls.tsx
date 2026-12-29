'use client';

import React from 'react';

export default function LoaderAndControls() {
  return (
    <div style={{ display: 'contents' }}>
      <div aria-hidden="true" className="fk-scroll-track">
        <span id="fkScrollProgress"></span>
      </div>
      <a className="skip-link" href="#home-hero">
        Skip to content
      </a>
      <button aria-label="Back to top" className="back-top" id="backTop" type="button">
        ↑
      </button>
      <div aria-hidden="true" id="pageTransition"></div>
    </div>
  );
}
