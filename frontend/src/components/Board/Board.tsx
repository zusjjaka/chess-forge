import { Chessboard } from 'react-chessboard'
import './Board.css'

interface BoardProps {
  position: string
  orientation: 'white' | 'black'
  allowDragging?: boolean
  onPieceDrop?: (
    sourceSquare: string,
    targetSquare: string,
  ) => boolean
}

export default function Board({
  position,
  orientation,
  allowDragging = true,
  onPieceDrop,
}: BoardProps) {
  return (
    <div className="board">
      <Chessboard
        options={{
          position,
          boardOrientation: orientation,
          allowDragging,
          onPieceDrop: ({
            sourceSquare,
            targetSquare,
          }) => {
            if (
              !sourceSquare ||
              !targetSquare ||
              !onPieceDrop
            ) {
              return false
            }

            return onPieceDrop(
              sourceSquare,
              targetSquare,
            )
          },
          darkSquareStyle: {
            backgroundColor: 'var(--board-dark)',
          },
          lightSquareStyle: {
            backgroundColor: 'var(--board-light)',
          },
        }}
      />
    </div>
  )
}