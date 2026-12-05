import React from 'react';
import { ElectricBorder, GridScan } from '../../animations';

/**
 * 403 Forbidden Animation:
 * Locked perimeter security shield framed inside ElectricBorder & GridScan.
 */
export function Forbidden403() {
  return (
    <ElectricBorder
      color="var(--error-danger, #CF6464)"
      secondaryColor="var(--silver-gunmetal, #565656)"
      speed={4}
      borderRadius={10}
      className="err-rb-electric-wrap"
    >
      <div className="err-anim err-anim-403" data-animation="403" aria-hidden="true">
        <GridScan />

        <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
          <path
            d="M120 14 L164 32 V64 C164 90 145 108 120 116 C95 108 76 90 76 64 V32 Z"
            fill="none"
            className="err-403-aura"
          />

          <g className="err-403-gate-left">
            <line x1="26" y1="48" x2="72" y2="48" className="err-barrier-bar" />
            <line x1="34" y1="65" x2="72" y2="65" className="err-barrier-bar" />
            <line x1="26" y1="82" x2="72" y2="82" className="err-barrier-bar" />
          </g>
          <g className="err-403-gate-right">
            <line x1="168" y1="48" x2="214" y2="48" className="err-barrier-bar" />
            <line x1="168" y1="65" x2="206" y2="65" className="err-barrier-bar" />
            <line x1="168" y1="82" x2="214" y2="82" className="err-barrier-bar" />
          </g>

          <path
            d="M120 20 L158 36 V64 C158 86 142 102 120 110 C98 102 82 86 82 64 V36 Z"
            className="err-403-shield"
          />

          <g className="err-403-lock">
            <path
              d="M111 58 V50 C111 45 115 41 120 41 C125 41 129 45 129 50 V58"
              fill="none"
              className="err-403-shackle"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <rect x="106" y="58" width="28" height="22" rx="4" className="err-403-lock-body" />
            <circle cx="120" cy="69" r="2.6" fill="var(--error-bg)" />
          </g>
        </svg>
      </div>
    </ElectricBorder>
  );
}

export default Forbidden403;
