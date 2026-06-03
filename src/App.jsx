import { useState } from 'react'
import List from 'list-sticky';
import './App.css'

const DATA = []
for (let i = 0; i < 10000; i++) {
  DATA.push({
    id: i,
    text: 'Number ' + i,
    sticky: !(i % 10),
    // height: 50,
    height: 50 + Math.round(3 * Math.random()) * 30
  })
}
const renderRow = ({ element }) => {
  return <div style={{
    position: 'relative',
    width: '100%',
    height: element.height,
    backgroundColor: '#000',
    boxSizing: 'border-box',
    border: '1px solid #fff'
  }}>{element.text}</div>
}
function App() {
  const [data, setData] = useState(DATA);
  const [targetKey, setTargetIndex] = useState(0);
  window.setTargetIndex = setTargetIndex;
  window.setData = setData;
  return (
    <div style={{ height: '100vh', width: '100%' }} >
      <List
        targetKey={targetKey}
        data={data}
        renderRow={renderRow}
      />
    </div>
  )
}

export default App
