import { createGlobalStyle } from 'styled-components'
import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import Gallery from './components/Gallery'

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html { scroll-behavior: smooth; }

  body {
    font-family: 'Noto Sans KR', -apple-system, sans-serif;
    background: #f4f1ec;
    color: #111;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  a { text-decoration: none; color: inherit; }

  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: #f4f1ec; }
  ::-webkit-scrollbar-thumb { background: #ccc; border-radius: 2px; }
`

function App() {
  return (
    <>
      <GlobalStyle />
      <Header />
      <main>
        <Hero />
        <About />
        <Gallery />
      </main>
    </>
  )
}

export default App
