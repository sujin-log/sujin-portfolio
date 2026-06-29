import styled, { keyframes } from 'styled-components'
import { useState } from 'react'
import ProjectModal from './ProjectModal'

const PROJECTS = [
  {
    id: 'petandi',
    num: '001',
    title: 'PET & I for',
    subtitle: '반려동물 비대면 건강진단 & 펫보험 통합 서비스',
    year: '2026',
    role: '건강진단 · 펫보험 · DB 설계',
    tags: ['React', 'Spring Boot', 'KakaoPay', 'AWS S3', 'PostgreSQL'],
    accent: '#00a97b',
    available: true,
  },
  {
    id: 'adncafe',
    num: '002',
    title: 'Adn-Cafe-Erp',
    subtitle: '카페 프랜차이즈 통합 ERP 시스템',
    year: '2026',
    role: '재고 도메인 · 일간 품질 관리',
    tags: ['Java', 'Spring Boot', 'MyBatis', 'Oracle', 'JSP · jQuery'],
    accent: '#6366f1',
    available: true,
  },
]

function ProjectRow({ project, index, onOpen }) {
  const [hovered, setHovered] = useState(false)

  return (
    <Row
      $available={project.available}
      $hovered={hovered}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => project.available && onOpen(project)}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <RowTop>
        <RowLeft>
          <RowNum $accent={project.accent}>{project.num}</RowNum>
          <RowTitle $hovered={hovered} $accent={project.accent}>
            {project.title}
          </RowTitle>
        </RowLeft>
        <RowRight>
          <RowYear>{project.year}</RowYear>
          {project.available && (
            <RowArrow $hovered={hovered}>→</RowArrow>
          )}
        </RowRight>
      </RowTop>

      <RowBottom $hovered={hovered}>
        <RowSubtitle>{project.subtitle}</RowSubtitle>
        <TagRow>
          {project.tags.map((tag) => (
            <Tag key={tag} $accent={project.accent} $hovered={hovered}>
              {tag}
            </Tag>
          ))}
        </TagRow>
      </RowBottom>

      <RowDivider $accent={project.accent} $hovered={hovered} />
    </Row>
  )
}

function Gallery() {
  const [selected, setSelected] = useState(null)

  return (
    <>
      <Section id="projects">
        <SectionHeader>
          <SectionLine />
          <SectionTitle>Selected Projects</SectionTitle>
          <SectionCount>{PROJECTS.length} works</SectionCount>
        </SectionHeader>

        <ProjectList>
          {PROJECTS.map((p, i) => (
            <ProjectRow key={p.id} project={p} index={i} onOpen={setSelected} />
          ))}
        </ProjectList>
      </Section>

      {selected && (
        <ProjectModal project={selected} onClose={() => setSelected(null)} />
      )}
    </>
  )
}

export default Gallery

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`

const Section = styled.section`
  padding: 100px 48px 140px;

  @media (max-width: 640px) { padding: 64px 24px 100px; }
`

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 64px;
`

const SectionLine = styled.div`
  width: 28px;
  height: 1px;
  background: #bbb;
`

const SectionTitle = styled.p`
  font-size: 11px;
  font-weight: 700;
  color: #aaa;
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  flex: 1;
`

const SectionCount = styled.p`
  font-size: 11px;
  color: #ccc;
  font-family: 'JetBrains Mono', monospace;
`

const ProjectList = styled.div`
  display: flex;
  flex-direction: column;
`

const Row = styled.div`
  position: relative;
  padding: 40px 0;
  cursor: ${({ $available }) => ($available ? 'pointer' : 'default')};
  animation: ${fadeUp} 0.5s ease both;
  transition: padding 0.3s ease;
  padding-left: ${({ $hovered, $available }) => ($hovered && $available ? '12px' : '0')};
`

const RowTop = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
`

const RowLeft = styled.div`
  display: flex;
  align-items: baseline;
  gap: 20px;
`

const RowNum = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 1px;
  opacity: 0.7;
`

const RowTitle = styled.h2`
  font-size: clamp(28px, 5vw, 52px);
  font-weight: 900;
  letter-spacing: -1.5px;
  color: ${({ $hovered, $accent }) => ($hovered ? $accent : '#111')};
  transition: color 0.25s;
  line-height: 1;
`

const RowRight = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`

const RowYear = styled.p`
  font-size: 12px;
  color: #bbb;
  font-family: 'JetBrains Mono', monospace;
`

const RowArrow = styled.span`
  font-size: 20px;
  color: #111;
  opacity: ${({ $hovered }) => ($hovered ? 1 : 0)};
  transform: ${({ $hovered }) => ($hovered ? 'translateX(0)' : 'translateX(-8px)')};
  transition: opacity 0.25s, transform 0.25s;
`

const RowBottom = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  opacity: ${({ $hovered }) => ($hovered ? 1 : 0.6)};
  transition: opacity 0.25s;

  @media (max-width: 640px) { flex-direction: column; align-items: flex-start; }
`

const RowSubtitle = styled.p`
  font-size: 14px;
  color: #777;
  font-weight: 400;
  max-width: 480px;
  line-height: 1.5;
  word-break: keep-all;
`

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;

  @media (max-width: 640px) { justify-content: flex-start; }
`

const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 10px;
  border-radius: 2px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: ${({ $hovered, $accent }) => ($hovered ? $accent : '#999')};
  border: 1px solid ${({ $hovered, $accent }) => ($hovered ? $accent + '44' : 'rgba(0,0,0,0.1)')};
  background: ${({ $hovered, $accent }) => ($hovered ? $accent + '0d' : 'transparent')};
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.25s;
`

const RowDivider = styled.div`
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 1px;
  background: ${({ $hovered, $accent }) =>
    $hovered ? $accent + '55' : 'rgba(0,0,0,0.08)'};
  transition: background 0.3s;
`
