import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import './Button.css';

export function Button({
  children,
  variant = 'primary',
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
  const combinedClassName = [
    'btn',
    `btn-${variant}`,
    shimmer ? 'btn-shimmer' : '',
    withArrow ? 'btn-with-arrow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span className="btn-label">{children}</span>
      {withArrow && <FaArrowRight className="btn-arrow-icon" aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={combinedClassName} onClick={onClick} {...props}>
        {content}
      </Link>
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
      disabled={disabled}
      {...props}
    >
      {content}
    </button>
  );
}

export default Button;
