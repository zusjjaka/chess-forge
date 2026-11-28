import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useParams } from 'react-router'
import { Chess } from 'chess.js'

import Header from '../../components/layout/Header/Header'
import Footer from '../../components/layout/Footer/Footer'
import Board from '../../components/Board/Board'
import {
  ApiRequestError,
  getRepertoire,
  getRepertoireLines,
  patchRepertoireLines,
  type LineBatchCreate,
  type LineBatchUpdate,
  type Repertoire,
  type RepertoireLine,
} from '../../api/repertoires'
import './RepertoireEditorPage.css'

interface RepertoireLineDraft {
  key: string
  serverId: string | null
  originalMoves: string[] | null
  originalTag: string | null
  moves: string[]
  tag: string | null
  children: RepertoireLineDraft[]
}

interface Selection {
  lineKey: string
  ply: number
}

interface MoveMenu {
  lineKey: string
  moveIndex: number
}

interface InitialLine {
  parentId: string | null
}

function createKey(): string {
  return crypto.randomUUID()
}

function createRoot(): RepertoireLineDraft {
  return {
    key: createKey(),
    serverId: null,
    originalMoves: null,
    originalTag: null,
    moves: [],
    tag: null,
    children: [],
  }
}

function createGame(moves: string[]): Chess {
  const game = new Chess()

  for (const uci of moves) {
    const move = game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      ...(uci.length === 5 ? { promotion: uci[4] } : {}),
    })

    if (!move) {
      throw new Error(`Недопустимый ход: ${uci}`)
    }
  }

  return game
}

function cloneTree(
  line: RepertoireLineDraft,
): RepertoireLineDraft {
  return {
    ...line,
    moves: [...line.moves],
    originalMoves:
      line.originalMoves === null
        ? null
        : [...line.originalMoves],
    children: line.children.map(cloneTree),
  }
}

function makeUnsavedTree(
  line: RepertoireLineDraft,
): RepertoireLineDraft {
  return {
    key: createKey(),
    serverId: null,
    originalMoves: null,
    originalTag: null,
    moves: [...line.moves],
    tag: line.tag,
    children: line.children.map(makeUnsavedTree),
  }
}

function findLine(
  root: RepertoireLineDraft,
  key: string,
): RepertoireLineDraft | null {
  if (root.key === key) {
    return root
  }

  for (const child of root.children) {
    const result = findLine(child, key)

    if (result) {
      return result
    }
  }

  return null
}

function findPath(
  root: RepertoireLineDraft,
  key: string,
): RepertoireLineDraft[] | null {
  if (root.key === key) {
    return [root]
  }

  for (const child of root.children) {
    const childPath = findPath(child, key)

    if (childPath) {
      return [root, ...childPath]
    }
  }

  return null
}

function findParent(
  root: RepertoireLineDraft,
  childKey: string,
): RepertoireLineDraft | null {
  for (const child of root.children) {
    if (child.key === childKey) {
      return root
    }

    const result = findParent(child, childKey)

    if (result) {
      return result
    }
  }

  return null
}

function removeLine(
  root: RepertoireLineDraft,
  key: string,
): boolean {
  const index = root.children.findIndex(
    (child) => child.key === key,
  )

  if (index !== -1) {
    root.children.splice(index, 1)
    return true
  }

  for (const child of root.children) {
    if (removeLine(child, key)) {
      return true
    }
  }

  return false
}

function normalizeLine(line: RepertoireLineDraft): void {
  // Сначала нормализуем все дочерние линии.
  for (const child of line.children) {
    normalizeLine(child)
  }

  // Пока у линии ровно один ребёнок, объединяем их.
  while (line.children.length === 1) {
    const child = line.children[0]

    line.moves.push(...child.moves)
    line.children = child.children
  }
}

function getMovesBeforePosition(
  root: RepertoireLineDraft,
  selection: Selection,
): string[] {
  const path = findPath(root, selection.lineKey)

  if (!path || path.length === 0) {
    return []
  }

  const ancestorMoves = path
    .slice(0, -1)
    .flatMap((line) => line.moves)

  const currentLine = path[path.length - 1]

  return [
    ...ancestorMoves,
    ...currentLine.moves.slice(0, selection.ply),
  ]
}

function collectServerIds(
  line: RepertoireLineDraft,
  result = new Set<string>(),
): Set<string> {
  if (line.serverId) {
    result.add(line.serverId)
  }

  for (const child of line.children) {
    collectServerIds(child, result)
  }

  return result
}

function collectInitialLines(
  line: RepertoireLine,
  parentId: string | null,
  result: Map<string, InitialLine>,
): void {
  result.set(line.id, { parentId })

  for (const child of line.children) {
    collectInitialLines(child, line.id, result)
  }
}

function convertServerTree(
  line: RepertoireLine,
): RepertoireLineDraft {
  return {
    key: createKey(),
    serverId: line.id,
    originalMoves: [...line.moves],
    originalTag: line.tag,
    moves: [...line.moves],
    tag: line.tag,
    children: line.children.map(convertServerTree),
  }
}

function collectCreateOperations(
  line: RepertoireLineDraft,
  parent: RepertoireLineDraft | null,
  result: LineBatchCreate[],
): void {
  if (!line.serverId) {
    if (line.moves.length === 0) {
      throw new Error('Нельзя сохранить новую линию без ходов.')
    }

    const operation: LineBatchCreate = {
      client_key: line.key,
      moves: [...line.moves],
      tag: line.tag,
    }

    if (parent) {
      if (parent.serverId) {
        operation.parent_id = parent.serverId
      } else {
        operation.parent_client_key = parent.key
      }
    }

    result.push(operation)
  }

  for (const child of line.children) {
    collectCreateOperations(child, line, result)
  }
}

function collectUpdateOperations(
  line: RepertoireLineDraft,
  result: LineBatchUpdate[],
): void {
  if (line.serverId) {
    const operation: LineBatchUpdate = {
      line_id: line.serverId,
    }

    let changed = false

    if (
      line.originalMoves !== null &&
      JSON.stringify(line.moves) !==
        JSON.stringify(line.originalMoves)
    ) {
      operation.moves = [...line.moves]
      changed = true
    }

    if (line.tag !== line.originalTag) {
      operation.tag = line.tag
      changed = true
    }

    if (changed) {
      result.push(operation)
    }
  }

  for (const child of line.children) {
    collectUpdateOperations(child, result)
  }
}

function collectDeleteOperations(
  initialLines: Map<string, InitialLine>,
  currentIds: Set<string>,
): string[] {
  const deletedIds = new Set(
    [...initialLines.keys()].filter(
      (id) => !currentIds.has(id),
    ),
  )

  return [...deletedIds].filter((id) => {
    const parentId = initialLines.get(id)?.parentId

    return !parentId || !deletedIds.has(parentId)
  })
}

function lineHasChanges(
  line: RepertoireLineDraft,
): boolean {
  if (!line.serverId) {
    return (
      line.moves.length > 0 ||
      line.tag !== null ||
      line.children.some(lineHasChanges)
    )
  }

  if (
    line.originalMoves === null ||
    JSON.stringify(line.moves) !==
      JSON.stringify(line.originalMoves) ||
    line.tag !== line.originalTag
  ) {
    return true
  }

  return line.children.some(lineHasChanges)
}

function validateTree(
  root: RepertoireLineDraft,
  side: Repertoire['side'],
): string | null {
  function visit(
    line: RepertoireLineDraft,
    isRoot: boolean,
  ): string | null {
    if (line.moves.length === 0) {
      if (
        isRoot &&
        !line.serverId &&
        line.children.length === 0
      ) {
        return null
      }

      return 'В дереве есть линия без ходов.'
    }

    if (isRoot) {
      const validRootLength =
        side === 'white'
          ? line.moves.length % 2 === 1
          : line.moves.length % 2 === 0

      if (!validRootLength) {
        return side === 'white'
          ? 'Корневая линия белого репертуара должна содержать нечётное количество ходов.'
          : 'Корневая линия чёрного репертуара должна содержать чётное количество ходов.'
      }
    } else if (line.moves.length % 2 !== 0) {
      return 'Каждая дочерняя линия должна содержать чётное количество ходов. Завершите вариант перед сохранением.'
    }

    try {
      const parent = findParent(root, line.key)
      const movesBefore = parent
        ? getMovesBeforePosition(root, {
            lineKey: parent.key,
            ply: parent.moves.length,
          })
        : []

      createGame([...movesBefore, ...line.moves])
    } catch {
      return 'В дереве обнаружена недопустимая последовательность ходов.'
    }

    for (const child of line.children) {
      const error = visit(child, false)

      if (error) {
        return error
      }
    }

    return null
  }

  return visit(root, true)
}

export default function RepertoireEditorPage() {
  const { id } = useParams<{ id: string }>()

  const [tree, setTree] = useState<RepertoireLineDraft>(
    createRoot,
  )
  const [repertoire, setRepertoire] =
    useState<Repertoire | null>(null)
  const [revision, setRevision] = useState<number | null>(null)
  const [initialLines, setInitialLines] = useState<
    Map<string, InitialLine>
  >(new Map())

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [selection, setSelection] = useState<Selection>({
    lineKey: '',
    ply: 0,
  })
  const [menu, setMenu] = useState<MoveMenu | null>(null)
  const openMenuRef = useRef<HTMLSpanElement | null>(null)

  const selectedChildrenRef = useRef<Map<string, string>>(new Map())

  const [editingTagFor, setEditingTagFor] = useState<
    string | null
  >(null)
  const [tagDraft, setTagDraft] = useState('')

  const loadData = useCallback(async () => {
    if (!id) {
      setLoadError('В URL отсутствует ID репертуара.')
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError(null)
    setSaveError(null)
    setNotice(null)

    try {
      const loadedRepertoire = await getRepertoire(id)

      let loadedTree: RepertoireLineDraft
      const loadedInitialLines = new Map<string, InitialLine>()

      try {
        const serverTree = await getRepertoireLines(id)

        loadedTree = convertServerTree(serverTree)
        collectInitialLines(
          serverTree,
          null,
          loadedInitialLines,
        )
      } catch (error) {
        if (
          error instanceof ApiRequestError &&
          error.status === 404
        ) {
          loadedTree = createRoot()
        } else {
          throw error
        }
      }

      setRepertoire(loadedRepertoire)
      setRevision(loadedRepertoire.revision)

      selectedChildrenRef.current.clear()
      setTree(loadedTree)

      setInitialLines(loadedInitialLines)
      setSelection({
        lineKey: loadedTree.key,
        ply: 0,
      })
      setMenu(null)
      setEditingTagFor(null)
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить репертуар.',
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    const path = findPath(tree, selection.lineKey)

    if (!path) {
      return
    }

    for (let i = 1; i < path.length; i++) {
      const parent = path[i - 1]
      const child = path[i]

      selectedChildrenRef.current.set(parent.key, child.key)
    }
  }, [tree, selection.lineKey])

  useEffect(() => {
    if (!menu) {
      return
    }

    function handleOutsidePointerDown(event: PointerEvent) {
      const target = event.target

      if (
        target instanceof Node &&
        !openMenuRef.current?.contains(target)
      ) {
        setMenu(null)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenu(null)
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutsidePointerDown,
    )
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsidePointerDown,
      )
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menu])

  const currentLine = findLine(tree, selection.lineKey) ?? tree

  const movesBeforePosition = getMovesBeforePosition(tree, {
    ...selection,
    lineKey: currentLine.key,
  })

  const currentServerIds = collectServerIds(tree)
  const hasDeletedLines = [...initialLines.keys()].some(
    (serverId) => !currentServerIds.has(serverId),
  )
  const hasChanges =
    lineHasChanges(tree) || hasDeletedLines

  let displayedPosition = 'start'

  try {
    displayedPosition = createGame(movesBeforePosition).fen()
  } catch {
    // Не ломаем редактор из-за повреждённого локального дерева.
  }

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight'
      ) {
        return
      }

      const target = event.target

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          [
            'INPUT',
            'TEXTAREA',
            'SELECT',
            'BUTTON',
          ].includes(target.tagName))
      ) {
        return
      }

      event.preventDefault()

      const line = findLine(tree, selection.lineKey) ?? tree

      if (event.key === 'ArrowLeft') {
        const parent = findParent(tree, line.key)

        if (parent && selection.ply <= 1) {
          setSelection({
            lineKey: parent.key,
            ply: parent.moves.length,
          })
          return
        }

        if (selection.ply > 0) {
          setSelection({
            lineKey: line.key,
            ply: selection.ply - 1,
          })
          return
        }

        if (parent) {
          setSelection({
            lineKey: parent.key,
            ply: parent.moves.length,
          })
        }

        return
      }

      if (selection.ply < line.moves.length) {
        setSelection({
          lineKey: line.key,
          ply: selection.ply + 1,
        })
        return
      }

      if (line.children.length > 0) {
        const rememberedChildKey =
          selectedChildrenRef.current.get(line.key)

        const child =
          line.children.find(
            (item) => item.key === rememberedChildKey,
          ) ?? line.children[0]

        setSelection({
          lineKey: child.key,
          ply: Math.min(1, child.moves.length),
        })
      }
    },
    [tree, selection],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleKeyDown])

  function handlePieceDrop(
    sourceSquare: string,
    targetSquare: string,
  ): boolean {
    if (loading || saving) {
      return false
    }

    try {
      const game = createGame(movesBeforePosition)

      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      })

      if (!move) {
        return false
      }

      const uci =
        move.from +
        move.to +
        (move.promotion ? move.promotion : '')

      const nextTree = cloneTree(tree)
      const nextLine = findLine(nextTree, currentLine.key)

      if (!nextLine) {
        return false
      }

      const ply = selection.ply

      if (
        ply < nextLine.moves.length &&
        nextLine.moves[ply] === uci
      ) {
        setSelection({
          lineKey: nextLine.key,
          ply: ply + 1,
        })
        setMenu(null)
        setEditingTagFor(null)
        setSaveError(null)
        return true
      }

      if (ply === nextLine.moves.length) {
        const existingVariation = nextLine.children.find(
          (child) => child.moves[0] === uci,
        )

        if (existingVariation) {
          setSelection({
            lineKey: existingVariation.key,
            ply: Math.min(1, existingVariation.moves.length),
          })
          setMenu(null)
          setEditingTagFor(null)
          setSaveError(null)
          return true
        }
      }

      const isBlackMove = movesBeforePosition.length % 2 === 1

      const isOpponentMove =
        repertoire?.side === 'white'
          ? isBlackMove
          : !isBlackMove

      const isCreatingVariation =
        ply < nextLine.moves.length ||
        (ply === nextLine.moves.length &&
          nextLine.children.length > 0)

      if (isCreatingVariation && !isOpponentMove) {
        setSaveError(
          'Ответвления можно создавать только ходами соперника.',
        )
        return false
      }

      if (ply < nextLine.moves.length) {
        const continuation: RepertoireLineDraft = {
          key: createKey(),
          serverId: null,
          moves: nextLine.moves.slice(ply),
          originalMoves: null,
          tag: null,
          originalTag: null,
          children: nextLine.children.map(makeUnsavedTree),
        }

        const variation: RepertoireLineDraft = {
          key: createKey(),
          serverId: null,
          moves: [uci],
          originalMoves: null,
          tag: null,
          originalTag: null,
          children: [],
        }

        nextLine.moves = nextLine.moves.slice(0, ply)
        nextLine.children = [continuation, variation]

        setSelection({
          lineKey: variation.key,
          ply: 1,
        })
      } else if (nextLine.children.length > 0) {
        const variation: RepertoireLineDraft = {
          key: createKey(),
          serverId: null,
          moves: [uci],
          originalMoves: null,
          tag: null,
          originalTag: null,
          children: [],
        }

        nextLine.children.push(variation)

        setSelection({
          lineKey: variation.key,
          ply: 1,
        })
      } else {
        nextLine.moves.push(uci)

        setSelection({
          lineKey: nextLine.key,
          ply: nextLine.moves.length,
        })
      }

      setTree(nextTree)
      setMenu(null)
      setEditingTagFor(null)
      setSaveError(null)
      setNotice(null)

      return true
    } catch {
      return false
    }
  }

  function startEditingTag(line: RepertoireLineDraft) {
    setEditingTagFor(line.key)
    setTagDraft(line.tag ?? '')
    setMenu(null)
  }

  function saveTag(lineKey: string) {
    const nextTree = cloneTree(tree)
    const line = findLine(nextTree, lineKey)

    if (!line) {
      return
    }

    const trimmedTag = tagDraft.trim()
    line.tag = trimmedTag.length > 0 ? trimmedTag : null

    setTree(nextTree)
    setEditingTagFor(null)
    setTagDraft('')
    setSaveError(null)
    setNotice(null)
  }

  function cancelEditingTag() {
    setEditingTagFor(null)
    setTagDraft('')
  }

  function deleteMove(lineKey: string, moveIndex: number) {
    const nextTree = cloneTree(tree)
    const line = findLine(nextTree, lineKey)

    if (!line) {
      return
    }

    if (moveIndex === 0 && line.key !== nextTree.key) {
      const parent = findParent(nextTree, line.key)

      if (!parent) {
        return
      }

      removeLine(nextTree, line.key)
      normalizeLine(parent)

      setSelection({
        lineKey: parent.key,
        ply: parent.moves.length,
      })
    } else {
      line.moves = line.moves.slice(0, moveIndex)
      line.children = []

      setSelection({
        lineKey: line.key,
        ply: line.moves.length,
      })
    }

    setTree(nextTree)
    setMenu(null)
    setEditingTagFor(null)
    setSaveError(null)
    setNotice(null)
  }

  async function saveChanges() {
    if (
      !id ||
      !repertoire ||
      revision === null ||
      saving ||
      !hasChanges
    ) {
      return
    }

    setSaveError(null)
    setNotice(null)

    const validationError = validateTree(tree, repertoire.side)

    if (validationError) {
      setSaveError(validationError)
      return
    }

    const create: LineBatchCreate[] = []
    const update: LineBatchUpdate[] = []

    collectCreateOperations(tree, null, create)
    collectUpdateOperations(tree, update)

    const currentIds = collectServerIds(tree)
    const deleted = collectDeleteOperations(
      initialLines,
      currentIds,
    )

    if (
      create.length === 0 &&
      update.length === 0 &&
      deleted.length === 0
    ) {
      return
    }

    setSaving(true)

    try {
      const result = await patchRepertoireLines(id, {
        revision,
        create,
        update,
        delete: deleted,
      })

      setRevision(result.revision)

      await loadData()
      setNotice('Изменения сохранены.')
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Не удалось сохранить изменения.',
      )
    } finally {
      setSaving(false)
    }
  }

  function renderLine(
    line: RepertoireLineDraft,
    offset: number,
  ): ReactNode {
    return (
      <div className="repertoire-editor-line" key={line.key}>
        <div className="repertoire-editor-move-sequence">
          {line.moves.map((move, index) => {
            const globalPly = offset + index

            const isSelected =
              selection.lineKey === line.key &&
              selection.ply === index + 1

            const isMenuOpen =
              menu?.lineKey === line.key &&
              menu.moveIndex === index

            const startsVariationWithBlack =
              index === 0 &&
              line.key !== tree.key &&
              globalPly % 2 === 1

            return (
              <span
                className="repertoire-editor-move-item"
                key={`${line.key}-${index}`}
              >
                {globalPly % 2 === 0 && (
                  <span className="repertoire-editor-move-number">
                    {Math.floor(globalPly / 2) + 1}.
                  </span>
                )}

                {startsVariationWithBlack && (
                  <span className="repertoire-editor-move-ellipsis">
                    ...
                  </span>
                )}

                <button
                  type="button"
                  className={`repertoire-editor-move ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  onClick={() => {
                    setSelection({
                      lineKey: line.key,
                      ply: index + 1,
                    })
                    setMenu(null)
                  }}
                  aria-pressed={isSelected}
                >
                  {move}
                </button>

                <span
                  className="repertoire-editor-move-menu-wrapper"
                  ref={isMenuOpen ? openMenuRef : null}
                >
                  <button
                    type="button"
                    className="repertoire-editor-move-menu-trigger"
                    aria-label={`Действия для хода ${move}`}
                    aria-expanded={isMenuOpen}
                    onClick={() => {
                      setMenu(
                        isMenuOpen
                          ? null
                          : {
                              lineKey: line.key,
                              moveIndex: index,
                            },
                      )
                    }}
                  >
                    ⋯
                  </button>

                  {isMenuOpen && (
                    <span className="repertoire-editor-move-menu">
                      <button
                        type="button"
                        className="repertoire-editor-tag-action"
                        aria-label="Изменить тег линии"
                        title="Изменить тег линии"
                        onClick={() => startEditingTag(line)}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
                          <circle cx="7.5" cy="7.5" r="1" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="repertoire-editor-delete-action"
                        aria-label="Удалить ход и продолжение"
                        title="Удалить ход и продолжение"
                        onClick={() => deleteMove(line.key, index)}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="m19 6-1 14H6L5 6" />
                          <path d="M10 10v6" />
                          <path d="M14 10v6" />
                        </svg>
                      </button>
                    </span>
                  )}
                </span>
              </span>
            )
          })}

          {line.tag && (
            <span className="repertoire-editor-line-tag">
              {line.tag}
            </span>
          )}
        </div>

        {editingTagFor === line.key && (
          <form
            className="repertoire-editor-tag-editor"
            onSubmit={(event) => {
              event.preventDefault()
              saveTag(line.key)
            }}
          >
            <input
              type="text"
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              placeholder="Например, Главная линия"
              maxLength={100}
              autoFocus
              aria-label="Тег линии"
            />

            <button type="submit">Сохранить</button>

            <button
              type="button"
              className="repertoire-editor-tag-cancel"
              onClick={cancelEditingTag}
            >
              Отмена
            </button>
          </form>
        )}

        {line.children.length > 0 && (
          <div className="repertoire-editor-variations">
            {line.children.map((child) =>
              renderLine(child, offset + line.moves.length),
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="repertoire-editor-page">
      <Header />

      <main className="repertoire-editor-main">
        <div className="repertoire-editor-container">
          <div className="repertoire-editor-toolbar">
            <div className="repertoire-editor-heading">
              <div className="repertoire-editor-title-row">
                <h1>
                  {repertoire?.name ?? 'Редактор репертуара'}
                </h1>

                {repertoire && (
                  <span className="repertoire-editor-side">
                    {repertoire.side === 'white'
                      ? 'За белых'
                      : 'За чёрных'}
                  </span>
                )}
              </div>

              {repertoire?.description?.trim() ? (
                <p className="repertoire-editor-description">
                  {repertoire.description}
                </p>
              ) : (
                <p className="repertoire-editor-description is-empty">
                  Описание репертуара не добавлено.
                </p>
              )}
            </div>
          </div>

          {loading && (
            <p className="repertoire-editor-status">
              Загрузка репертуара...
            </p>
          )}

          {loadError && (
            <div className="repertoire-editor-error" role="alert">
              <p>{loadError}</p>
              <button
                type="button"
                onClick={() => void loadData()}
              >
                Повторить загрузку
              </button>
            </div>
          )}

          {!loading && !loadError && (
            <>
              <div className="repertoire-editor-workspace">
                <section className="repertoire-editor-board-section">
                  <div className="repertoire-editor-board">
                    <Board
                      position={displayedPosition}
                      orientation={repertoire?.side ?? 'white'}
                      allowDragging={!saving}
                      onPieceDrop={handlePieceDrop}
                    />
                  </div>
                </section>
                <section className="repertoire-editor-moves-section">
                  <div className="repertoire-editor-moves-list">
                    {tree.moves.length === 0 &&
                    tree.children.length === 0 ? (
                      <p className="repertoire-editor-empty">
                        Сделайте первый ход на доске
                      </p>
                    ) : (
                      renderLine(tree, 0)
                    )}
                  </div>

                  <div className="repertoire-editor-moves-footer">
                    <button
                      type="button"
                      className="repertoire-editor-save-button"
                      onClick={() => void saveChanges()}
                      disabled={
                        !hasChanges ||
                        loading ||
                        saving ||
                        Boolean(loadError)
                      }
                    >
                      {saving
                        ? 'Сохранение...'
                        : 'Сохранить изменения'}
                    </button>
                  </div>
                </section>
              </div>

              <div className="repertoire-editor-feedback" aria-live="polite">
                {saveError && (
                  <p className="repertoire-editor-error" role="alert">
                    {saveError}
                  </p>
                )}

                {notice && (
                  <p className="repertoire-editor-status" role="status">
                    {notice}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
