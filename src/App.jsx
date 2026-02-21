import React from 'react'
import { Routes, Route, NavLink, Link } from 'react-router-dom'
import Home from './pages/Home'
import Basics from './pages/Basics'
import Visualizer from './pages/Visualizer'
import Walkthroughs from './pages/Walkthroughs'
import Shor from './pages/algorithms/Shor'
import Grover from './pages/algorithms/Grover'

export default function App() {
  return (
    <div className="app">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="site-logo">
            <span className="logo-icon">⚛</span>
            Quantum Learning
          </Link>
          <nav className="site-nav">
            <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              Home
            </NavLink>
            <NavLink to="/basics" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              Basics
            </NavLink>
            <NavLink to="/visualizer" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              Visualizer
            </NavLink>
            <NavLink to="/walkthroughs" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              Walkthroughs
            </NavLink>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/"                    element={<Home />} />
          <Route path="/basics"              element={<Basics />} />
          <Route path="/visualizer"          element={<Visualizer />} />
          <Route path="/walkthroughs"        element={<Walkthroughs />} />
          <Route path="/walkthroughs/shor"   element={<Shor />} />
          <Route path="/walkthroughs/grover" element={<Grover />} />
        </Routes>
      </main>

      <footer className="site-footer">
        Built for learning quantum computing &mdash; interactive visualizations &amp; algorithm walkthroughs
      </footer>
    </div>
  )
}
