import React from 'react';
import { AnimatedContent } from './AnimatedContent';
import './Masonry.css';

/**
 * React Bits-style responsive Masonry grid wrapper.
 */
export function Masonry({ items = [], renderItem, className = '' }) {
  return (
    <div className={`rb-masonry ${className}`.trim()}>
      {items.map((item, index) => (
        <AnimatedContent
          key={item?.id || index}
          className="rb-masonry-item"
          delay={Math.min(index * 0.07, 0.35)}
          distance={18}
        >
          {typeof renderItem === 'function' ? renderItem(item, index) : item}
        </AnimatedContent>
      ))}
    </div>
  );
}

export default Masonry;
