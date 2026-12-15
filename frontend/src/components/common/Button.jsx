import React from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { FaArrowRight, FaCheck, FaExclamationCircle } from 'react-icons/fa';
import './Button.css';

/**
 * Reusable portfolio button supporting semantic variants (`primary`, `secondary`, `outline`,
 * `project`, `download`, `submit`, `icon`, `nav`) independently from page-specific CSS motion
 * (`magnetic-gold`, `silver-sweep`, `editorial-underline`, `technical-scan`, `directional-reveal`,
 * `metallic-shine`, `magnetic-submit`, `document-progress`).
 */
export function Button({
  children,
  variant = 'primary',
  animation = '',
  status = 'idle', // 'idle' | 'loading' | 'success' | 'error'
  to,
  href,
  download,
  target,
  rel,
  onClick,
  type = 'button',
  className = '',
  disabled = false,
  withArrow = false,
  shimmer = true,
  ...props
}) {
  const inRouter = useInRouterContext();
  const resolvedVariant = variant || 'primary';
  const combinedClassName = [
    'btn',
    `btn-${resolvedVariant}`,
    animation ? `btn-anim-${animation}` : '',
    status && status !== 'idle' ? `is-${status}` : '',
    shimmer ? 'btn-shimmer' : '',
    withArrow ? 'btn-with-arrow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {status === 'loading' && <span className="btn-status-spinner" aria-hidden="true" />}
      {status === 'success' && <FaCheck className="btn-status-icon" aria-hidden="true" />}
      {status === 'error' && <FaExclamationCircle className="btn-status-icon" aria-hidden="true" />}
      <span className="btn-label">{children}</span>
      {withArrow && <FaArrowRight className="btn-arrow-icon" aria-hidden="true" />}
    </>
  );

  if (to) {
    if (inRouter) {
      return (
        <Link to={to} className={combinedClassName} onClick={onClick} {...props}>
          {content}
        </Link>
      );
    }
    return (
      <a href={to} className={combinedClassName} onClick={onClick} {...props}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={combinedClassName}
        download={download}
        target={target}
        rel={rel}
        onClick={onClick}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={combinedClassName}
      onClick={onClick}
      disabled={disabled || status === 'loading'}
      aria-busy={status === 'loading' ? 'true' : undefined}
      {...props}
    >
      {content}
    </button>
  );
}

export default Button;
