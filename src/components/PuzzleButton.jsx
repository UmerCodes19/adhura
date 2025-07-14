import Draggable from 'react-draggable';
import './PuzzleButton.css';

function PuzzleButton({ id, text, position, clipPath, onSnap, isSnapped }) {
  return (
    <Draggable
      onStop={(e, data) => onSnap(id, data.x, data.y)}
      position={position}
    >
      <div
        className={`puzzle-piece ${isSnapped ? 'snapped' : ''}`}
        style={{
          clipPath: clipPath,
          left: position.x,
          top: position.y,
        }}
      >
        {text}
      </div>
    </Draggable>
  );
}
