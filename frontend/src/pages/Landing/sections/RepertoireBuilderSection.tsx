
import { useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'

type VariantNode = {
  id: string
  move: string
  moves: string[]
  label: string
  children?: VariantNode[]
}

const moveTree: VariantNode[] = [
  {
    id: 'e4',
    move: '1. e4',
    moves: ['e4'],
    label: 'Итальянская партия',
    children: [
      {
        id: 'e5',
        move: '1... e5',
        moves: ['e4', 'e5'],
        label: 'Итальянская партия',
        children: [
          {
            id: 'nf3',
            move: '2. Nf3',
            moves: ['e4', 'e5', 'Nf3'],
            label: 'Итальянская партия',
            children: [
              {
                id: 'nc6',
                move: '2... Nc6',
                moves: ['e4', 'e5', 'Nf3', 'Nc6'],
                label: 'Итальянская партия',
                children: [
                  {
                    id: 'bc4',
                    move: '3. Bc4',
                    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
                    label: 'Итальянская партия',
                    children: [
                      {
                        id: 'nf6',
                        move: '3... Nf6',
                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'],
                        label: 'Жареная печень',
                        children: [
                          {
                            id: 'ng5',
                            move: '4. Ng5',
                            moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'],
                            label: 'Жареная печень',
                            children: [
                              {
                                id: 'd5',
                                move: '4... d5',
                                moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5'],
                                label: 'Жареная печень',
                                children: [
                                  {
                                    id: 'exd5',
                                    move: '5. exd5',
                                    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5'],
                                    label: 'Жареная печень',
                                    children: [
                                      {
                                        id: 'nxd5',
                                        move: '5... Nxd5',
                                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5'],
                                        label: 'Жареная печень',
                                        children: [
                                          {
                                            id: 'nxf7',
                                            move: '6. Nxf7',
                                            moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7'],
                                            label: 'Жареная печень',
                                            children: [
                                              {
                                                id: 'kxf7',
                                                move: '6... Kxf7',
                                                moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7'],
                                                label: 'Жареная печень',
                                                children: [
                                                  {
                                                    id: 'qf3',
                                                    move: '7. Qf3+',
                                                    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7', 'Qf3+'],
                                                    label: 'Жареная печень',
                                                    children: [
                                                      {
                                                        id: 'ke6',
                                                        move: '7... Ke6',
                                                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7', 'Qf3+', 'Ke6'],
                                                        label: 'Король в центре',
                                                      },
                                                      {
                                                        id: 'kg8',
                                                        move: '7... Kg8',
                                                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7', 'Qf3+', 'Kg8'],
                                                        label: 'Зевок мата',
                                                      },
                                                    ],
                                                  },
                                                ],
                                              },
                                            ],
                                          },
                                        ],
                                      },
                                    ],
                                  },
                                ],
                              },
                            ],
                          },
                        ],
                      },
                      {
                        id: 'bc5',
                        move: '3... Bc5',
                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
                        label: 'Гамбит Эванса',
                        children: [
                          {
                            id: 'b4',
                            move: '4. b4',
                            moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4'],
                            label: 'Гамбит Эванса',
                            children: [
                              {
                                id: 'bxb4',
                                move: '4... Bxb4',
                                moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4'],
                                label: 'Гамбит Эванса Принятый Вариант',
                                children: [
                                  {
                                    id: 'c3',
                                    move: '5. c3',
                                    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3'],
                                    label: 'Гамбит Эванса Принятый Вариант',
                                  },
                                ],
                              },
                            ],
                          },
                        ],
                      },
                      {
                        id: 'f5',
                        move: '3... f5',
                        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5'],
                        label: 'Гамбит Руссо',
                        children: [
                          {
                            id: 'd3',
                            move: '4. d3',
                            moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5', 'd3'],
                            label: 'Гамбит Руссо Пассивный вариант',
                            children: [
                              {
                                id: 'nf6-r',
                                move: '4... Nf6',
                                moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'f5', 'd3', 'Nf6'],
                                label: 'Гамбит Руссо Пассивный вариант',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

const pieceSymbols: Record<string, Record<string, string>> = {
  w: {
    p: '♙',
    n: '♘',
    b: '♗',
    r: '♖',
    q: '♕',
    k: '♔',
  },
  b: {
    p: '♟',
    n: '♞',
    b: '♝',
    r: '♜',
    q: '♛',
    k: '♚',
  },
}

function findNode(
  nodes: VariantNode[],
  id: string,
): VariantNode | undefined {
  for (const node of nodes) {
    if (node.id === id) {
      return node
    }

    const found = node.children
      ? findNode(node.children, id)
      : undefined

    if (found) {
      return found
    }
  }

  return undefined
}

function RepertoireBuilderSection() {
  const [activeNodeId, setActiveNodeId] = useState('nf6')

  const position = findNode(moveTree, activeNodeId) ?? moveTree[0]

  const chess = new Chess()

  for (const move of position.moves) {
    chess.move(move)
  }

  const pieces = chess.board().flatMap((rank) =>
    rank.map((piece) =>
      piece ? pieceSymbols[piece.color][piece.type] : '',
    ),
  )

  function renderNode(startNode: VariantNode): ReactNode {
    const line: VariantNode[] = []
    let current: VariantNode | undefined = startNode

    while (current) {
      line.push(current)

      if (current.children?.length !== 1) {
        break
      }

      current = current.children[0]
    }

    const lastNode = line[line.length - 1]
    const branches = lastNode.children ?? []

    return (
      <div className="builder-tree__line" key={startNode.id}>
        <div className="builder-tree__sequence">
          {line.map((node) => {
            const isActive = node.id === activeNodeId
            const [number, san] = node.move.split(' ')

            return (
              <button
                aria-pressed={isActive}
                className={`builder-tree__move${isActive ? ' builder-tree__move--active' : ''}`}
                key={node.id}
                onClick={() => setActiveNodeId(node.id)}
                type="button"
                title={node.label}
              >
                <span className="builder-tree__move-number">{number}</span>
                <span>{san}</span>
              </button>
            )
          })}
        </div>

        {branches.length > 1 && (
          <div className="builder-tree__children">
            {branches.map(renderNode)}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="section builder" id="repertoire-builder">
      <span id="builder" className="builder__anchor" aria-hidden="true" />
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">СТРОЙ СВОЮ СИСТЕМУ</span>
          <h2 className="section-title">
            Не просто запоминай.
            <br />
            <span>Понимай структуру.</span>
          </h2>
          <p className="section-description">
            Организуй дебютные варианты в понятное дерево и возвращайся
            к нужной позиции в несколько нажатий.
          </p>
        </div>

        <div className="builder-demo">
          <div className="builder-demo__board-area">
            <div className="builder-demo__toolbar">
              <span className="builder-demo__toolbar-title">
                Итальянская партия
              </span>
              <span className="builder-demo__badge">За белых</span>
            </div>

            <div className="chessboard" aria-label={position.label}>
              {pieces.map((piece, index) => {
                const row = Math.floor(index / 8)
                const col = index % 8
                const isDark = (row + col) % 2 === 1
                const isWhitePiece = '♙♘♗♖♕♔'.includes(piece)

                return (
                  <div
                    className={`chessboard__square${isDark ? ' chessboard__square--dark' : ''}`}
                    key={`${activeNodeId}-${index}`}
                  >
                    {piece && (
                      <span
                        className={`chessboard__piece${isWhitePiece ? ' chessboard__piece--white' : ' chessboard__piece--black'}`}
                      >
                        {piece}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="builder-demo__position">
              <span className="status-dot" />
              {position.label}
            </div>
          </div>

          <div className="builder-tree">
            <div className="builder-tree__header">
              <div>
                <span className="mini-label">ДЕРЕВО ВАРИАНТОВ</span>
                <h3>Основная линия</h3>
              </div>
              <span className="builder-tree__count">22 позиции · 4 линии</span>
            </div>

            <div className="builder-tree__moves">
              {moveTree.map(renderNode)}
            </div>

            <div className="builder-tree__note">
              <span className="builder-tree__note-icon">↳</span>
              <p>
                Выбери ход или ответ соперника, чтобы посмотреть
                соответствующую позицию.
              </p>
            </div>

            <div className="builder-tree__actions">
              <button className="builder-action builder-action--tag" type="button">
                Тег
              </button>
              <button className="builder-action builder-action--new" type="button">
                Новый вариант
              </button>
              <button className="builder-action builder-action--delete" type="button">
                Удалить
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default RepertoireBuilderSection
