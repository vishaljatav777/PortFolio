import React from 'react';
import { motion as Motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './AnimatedList.css';

/**
 * React Bits-style AnimatedList wrapper (Motion staggered children).
 */
export function AnimatedList({ items = [], renderItem, className = '' }) {
  const reducedMotion = useReducedMotion();

  return (
    <ul className={`rb-animated-list ${className}`.trim()}>
      {items.map((item, index) => {
        const content = typeof renderItem === 'function' ? renderItem(item, index) : item;
        if (reducedMotion) {
          return (
            <li key={item?.id || index} className="rb-animated-list-item">
              {content}
            </li>
          );
        }

        return (
          <Motion.li
            key={item?.id || index}
            className="rb-animated-list-item"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.36) }}
          >
            {content}
          </Motion.li>
        );
      })}
    </ul>
  );
}

export default AnimatedList;
