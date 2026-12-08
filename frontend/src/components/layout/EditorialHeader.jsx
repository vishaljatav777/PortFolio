import React from 'react';
import { ScrollReveal } from '../animations';
import './EditorialHeader.css';

/**
 * Reusable luxury editorial page/section header featuring tabular index numbering,
 * metallic hairline divider, serif Cormorant Garamond title, and optional side action.
 */
export function EditorialHeader({
  id,
  eyebrow,
  indexLabel,
  title,
  subtitle,
  headingTag = 'h2',
  align = 'left',
  action = null,
  className = '',
}) {
  const Heading = headingTag;
  const isCentered = align === 'center';

  return (
    <ScrollReveal
      className={`editorial-header ${isCentered ? 'editorial-header-center' : ''} ${className}`.trim()}
      yOffset={16}
    >
      <div className="editorial-header-top">
        {(indexLabel || eyebrow) && (
          <div className="editorial-kicker-row">
            {indexLabel && <span className="editorial-index">{indexLabel}</span>}
            {eyebrow && <span className="editorial-kicker">{eyebrow}</span>}
          </div>
        )}
        <div className="editorial-rule" aria-hidden="true" />
      </div>

      <div className="editorial-header-main">
        <div className="editorial-title-block">
          <Heading id={id} className="editorial-title">{title}</Heading>
          {subtitle && <p className="editorial-subtitle">{subtitle}</p>}
        </div>

        {action && !isCentered && <div className="editorial-header-action">{action}</div>}
      </div>

      {action && isCentered && <div className="editorial-header-action is-centered">{action}</div>}
    </ScrollReveal>
  );
}

export default EditorialHeader;
