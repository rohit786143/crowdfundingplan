"use client";

import React from "react";

export function HeroGlobeSpinner() {
  return (
    <div aria-hidden="true" className="hero-globe-spinner">
      <div className="hero-globe-backdrop" />
      <img
        src="/images/ref/hero-globe-exact.png"
        alt=""
        className="hero-globe-img"
      />
    </div>
  );
}
