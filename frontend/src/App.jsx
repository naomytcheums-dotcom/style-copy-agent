import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import GenerationDetail from './pages/GenerationDetail.jsx'
import './App.css'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/generations/:id" element={<GenerationDetail />} />
      </Routes>
    </Layout>
  )
}

export default App
