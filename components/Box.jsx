import { useEffect, useRef, useState } from 'react'

export default function Box({ box, selected, onSelect, onUpdate, onDeselect, containerRef }) {
  const elRef = useRef(null)
  const selRef = useRef(false)           // Tracks previous selected state
  const dragState = useRef(null)         // Stores drag start info
  const resizeState = useRef(null)       // Stores resize start info

  // Grid-aligned style (used when unselected)
  const gridStyle = {
    gridColumn: `${box.col} / span ${box.colSpan}`,
    gridRow: `${box.row} / span ${box.rowSpan}`,
    minHeight: '40px',
  }

  // Absolute style (used when selected)
  const [absStyle, setAbsStyle] = useState({
    left: 0,
    top: 0,
    width: box.w || 100,
    height: box.h || 80,
  })

  // Update absolute style when box becomes selected
  useEffect(() => {
    if (selected) {
      const cont = containerRef.current
      const el = elRef.current
      if (!cont || !el) return
      const c = cont.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      setAbsStyle({
        left: r.left - c.left,
        top: r.top - c.top,
        width: r.width,
        height: r.height,
      })
    }
  }, [selected])

  // Dragging logic
  useEffect(() => {
    const el = elRef.current
    if (!el) return

    const down = e => {
      if (!selected) return
      e.stopPropagation()
      el.setPointerCapture(e.pointerId)
      dragState.current = {
        startX: e.clientX,
        startY: e.clientY,
        startLeft: absStyle.left,
        startTop: absStyle.top,
      }
    }

    const move = e => {
      if (!selected || !dragState.current) return
      const st = dragState.current
      const dX = e.clientX - st.startX
      const dY = e.clientY - st.startY
      setAbsStyle(s => ({
        ...s,
        left: Math.max(0, st.startLeft + dX),
        top: Math.max(0, st.startTop + dY),
      }))
    }

    const up = () => {
      dragState.current = null
    }

    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)

    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [selected, absStyle])

  // Resizing logic
  useEffect(() => {
    if (!selected) return
    const handle = elRef.current?.querySelector('.handle')
    if (!handle) return

    const down = e => {
      e.stopPropagation()
      handle.setPointerCapture(e.pointerId)
      resizeState.current = {
        startX: e.clientX,
        startY: e.clientY,
        startW: absStyle.width,
        startH: absStyle.height,
      }
    }

    const move = e => {
      if (!resizeState.current) return
      const dW = e.clientX - resizeState.current.startX
      const dH = e.clientY - resizeState.current.startY
      setAbsStyle(s => ({
        ...s,
        width: Math.max(40, resizeState.current.startW + dW),
        height: Math.max(40, resizeState.current.startH + dH),
      }))
    }

    const up = () => {
      resizeState.current = null
    }

    handle.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)

    return () => {
      handle.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [absStyle, selected]) // ✅ Added selected to dependency

  // Snap back to grid when deselected
  useEffect(() => {
    if (!selected && selRef.current) {
      const r = elRef.current.getBoundingClientRect()
      onDeselect && onDeselect(r)
    }
    selRef.current = selected
  }, [selected])

  return (
    <div
      ref={elRef}
      onClick={e => {
        e.stopPropagation()
        onSelect && onSelect()
      }}
      style={
        selected
          ? {
              position: 'absolute',
              left: absStyle.left,
              top: absStyle.top,
              width: absStyle.width,
              height: absStyle.height,
              zIndex: 50,
            }
          : gridStyle
      }
      className={`border rounded p-3 bg-white shadow ${
        selected ? 'ring-2 ring-indigo-300' : ''
      }`}
    >
      {/* Container for box content */}
      <div
        className="w-full h-full relative"
        style={{ minHeight: 40, overflow: 'visible' }} //  visible for resize handle
      >
        <div>{box.content}</div>

        {/* Resize handle */}
        {selected && (
          <div
            className="handle bg-gray-400 border"
            style={{
              width: 16,
              height: 16,
              right: -8,
              bottom: -8,
              position: 'absolute',
              cursor: 'nwse-resize',
            }}
          />
        )}
      </div>
    </div>
  )
}
