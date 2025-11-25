import Grid from '../components/Grid'

const Home = () => {
  // Initial boxes for the grid
  const initial = [
    { id: 'a', col: 1, colSpan: 3, row: 1, rowSpan: 1, content: 'Box A', w: 300, h: 80 },
    { id: 'b', col: 4, colSpan: 4, row: 1, rowSpan: 1, content: 'Box B', w: 400, h: 80 },
    { id: 'c', col: 8, colSpan: 3, row: 1, rowSpan: 2, content: 'Box C', w: 300, h: 170 }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-semibold mb-6">
        10-column Grid — Select & Resize Demo
      </h1>

      {/* Grid component with initial boxes */}
      <Grid initialBoxes={initial} />

      <p className="mt-6 text-sm text-gray-600">
        Click a box to select it. Drag or resize. Click outside to snap.
      </p>
    </div>
  )
}

export default Home
