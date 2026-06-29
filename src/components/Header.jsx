import styled from 'styled-components'
import { useState, useEffect } from 'react'

function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <Nav $scrolled={scrolled}>
      <Logo href="#">KIM SUJIN</Logo>
      <NavRight>
        <NavLink href="#projects">Projects</NavLink>
        <NavLink href="#about">About</NavLink>
        <GhLink href="https://github.com/sujin-log" target="_blank" rel="noopener noreferrer">
          GitHub ↗
        </GhLink>
      </NavRight>
    </Nav>
  )
}

export default Header

const Nav = styled.header`
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 200;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 48px;
  background: ${({ $scrolled }) => ($scrolled ? 'rgba(244,241,236,0.92)' : 'transparent')};
  backdrop-filter: ${({ $scrolled }) => ($scrolled ? 'blur(12px)' : 'none')};
  border-bottom: ${({ $scrolled }) => ($scrolled ? '1px solid rgba(0,0,0,0.06)' : 'none')};
  transition: all 0.3s ease;

  @media (max-width: 640px) { padding: 0 24px; }
`

const Logo = styled.a`
  font-size: 13px;
  font-weight: 900;
  color: #111;
  letter-spacing: 2px;
`

const NavRight = styled.div`
  display: flex;
  align-items: center;
  gap: 32px;
`

const NavLink = styled.a`
  font-size: 13px;
  font-weight: 500;
  color: #888;
  transition: color 0.2s;
  &:hover { color: #111; }

  @media (max-width: 480px) { display: none; }
`

const GhLink = styled.a`
  font-size: 12px;
  font-weight: 700;
  color: #00a97b;
  transition: opacity 0.2s;
  &:hover { opacity: 0.6; }
`
