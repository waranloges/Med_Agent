/**
 * SkeletonBubble — Anti-Gravity Shimmer Loading skeleton.
 * Replaces a generic spinner with a "typing" shimmer effect.
 */

export default function SkeletonBubble() {
  return (
    <div className="skeleton-bubble-wrap">
      <div className="skeleton-avatar" />
      <div className="skeleton-bubble">
        {/* Typing dots — appears while AI processes */}
        <div className="typing-dots">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
        {/* Shimmer lines of varying widths */}
        <div className="skeleton-line" style={{ width: '85%' }} />
        <div className="skeleton-line" style={{ width: '65%' }} />
        <div className="skeleton-line" style={{ width: '75%' }} />
      </div>
    </div>
  );
}
