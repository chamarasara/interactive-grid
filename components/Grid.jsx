import { useRef, useState, useEffect } from 'react'
import Box from './Box'

const COLUMNS = 10
const GAP = 12
const ROW_HEIGHT = 90

const Grid = ({ initialBoxes = [] }) => {
  const containerRef = useRef(null)
  const [boxes, setBoxes] = useState(initialBoxes)
  const [selectedId, setSelectedId] = useState(null)

  // Calculate column width based on container width
  const getMetrics = () => {
    const cont = containerRef.current
    if (!cont) return { colWidth: 0, gap: GAP }
    const colWidth = (cont.clientWidth - GAP * (COLUMNS - 1)) / COLUMNS
    return { colWidth, gap: GAP }
  }

  // Update a box in state
  const updateBox = (id, patch) =>
    setBoxes(prev => prev.map(b => (b.id === id ? { ...b, ...patch } : b)))

  // Snap box to grid
  const snapToGrid = (id, rect) => {
    const cont = containerRef.current
    if (!cont || !rect) return

    const { colWidth, gap } = getMetrics()
    const left = rect.left - cont.getBoundingClientRect().left
    const top = rect.top - cont.getBoundingClientRect().top

    let colStart = Math.round(left / (colWidth + gap)) + 1
    colStart = Math.max(1, Math.min(COLUMNS, colStart))

    let colSpan = Math.max(1, Math.round(rect.width / (colWidth + gap)))
    if (colStart + colSpan - 1 > COLUMNS) colSpan = COLUMNS - colStart + 1

    let rowStart = Math.max(1, Math.round(top / ROW_HEIGHT) + 1)
    let rowSpan = Math.max(1, Math.round(rect.height / ROW_HEIGHT))

    updateBox(id, { col: colStart, colSpan, row: rowStart, rowSpan, w: rect.width, h: rect.height })
  }

  // Deselect box when clicking outside container
  useEffect(() => {
    const handler = e => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(e.target)) setSelectedId(null)
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  return (
    <div className="grid-container bg-white p-4 rounded shadow" ref={containerRef}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`,
          columnGap: `${GAP}px`,
          rowGap: `${GAP}px`,
          gridAutoRows: `${ROW_HEIGHT}px`,
          position: 'relative'
        }}
      >
        {boxes.map(box => (
          <Box
            key={box.id}
            box={box}
            selected={selectedId === box.id}
            onSelect={() => setSelectedId(box.id)}
            onUpdate={p => updateBox(box.id, p)}
            onDeselect={rect => { snapToGrid(box.id, rect); setSelectedId(null) }}
            containerRef={containerRef}
            gridConfig={{ columns: COLUMNS, gap: GAP, rowHeight: ROW_HEIGHT }}
          />
        ))}
      </div>
    </div>
  )
}

export default Grid
