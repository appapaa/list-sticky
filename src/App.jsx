import { useState } from 'react'
import List from './List';
import './App.css'

const DATA = []
for (let i = 0; i < 1000; i++) {
  DATA.push({
    id: i,
    text: 'Number ' + i,
    height: 50 + Math.round(Math.random()) * 30
  })
}
const renderRow = ({ element }) => {
  return <div style={{ width: '100%', height: element.height }}>{element.text}</div>
}
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <List
        data={DATA}
        renderRow={renderRow}
      />
    </>
  )
}

export default App
