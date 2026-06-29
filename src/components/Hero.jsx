import styled, { keyframes } from 'styled-components'

function Hero() {
  return (
    <Section>
      <TitleArea>
        <HeroMeta>Portfolio · 2026</HeroMeta>

        <TitleWrap>
          <BigTitle>Full-Stack</BigTitle>
          <BigTitle>Developer</BigTitle>
        </TitleWrap>

        <TagRow>
          <Tag>Java · Spring Boot</Tag>
          <Tag>React</Tag>
          <Tag>PostgreSQL</Tag>
          <Tag>AWS · Docker</Tag>
        </TagRow>
      </TitleArea>

      <BottomBar>
        <BottomDesc>
          데이터 흐름을 이해하고<br />
          안정적인 서비스 흐름을 구현합니다.
        </BottomDesc>

        <ScrollLink href="#projects">
          <ScrollLine />
          <ScrollLabel>Projects ↓</ScrollLabel>
        </ScrollLink>
      </BottomBar>
    </Section>
  )
}

export default Hero

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const Section = styled.section`
  min-height: calc(100vh - 52px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  padding: 120px 48px 48px;
  background: #f4f1ec;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);

  animation: ${fadeUp} 0.75s ease both;

  @media (max-width: 640px) {
    min-height: calc(100vh - 48px);
    padding: 96px 24px 36px;
  }
`

const TitleArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;

  max-width: 760px;
`

const HeroMeta = styled.p`
  margin: 0 0 18px;

  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2.4px;
  text-transform: uppercase;

  color: rgba(17, 17, 17, 0.32);
`

const TitleWrap = styled.div`
  display: flex;
  flex-direction: column;
`

const BigTitle = styled.h1`
  margin: 0;

  font-size: clamp(54px, 8.6vw, 118px);
  font-weight: 900;
  line-height: 0.9;
  letter-spacing: -5px;

  color: #111;

  @media (max-width: 640px) {
    font-size: clamp(48px, 16vw, 72px);
    letter-spacing: -3px;
  }
`

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  margin-top: 34px;
`

const Tag = styled.span`
  display: inline-flex;
  align-items: center;

  height: 30px;
  padding: 0 15px;

  border: 1px solid rgba(17, 17, 17, 0.18);
  border-radius: 999px;

  font-size: 12px;
  font-weight: 700;
  color: rgba(17, 17, 17, 0.55);
  letter-spacing: 0.2px;

  transition:
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    color: #111;
    border-color: rgba(17, 17, 17, 0.42);
  }
`

const BottomBar = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  padding-top: 32px;
  border-top: 1px solid rgba(0, 0, 0, 0.08);

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
  }
`

const BottomDesc = styled.p`
  margin: 0;

  font-size: 15px;
  font-weight: 500;
  color: rgba(17, 17, 17, 0.58);
  line-height: 1.75;
  word-break: keep-all;
`

const ScrollLink = styled.a`
  display: flex;
  align-items: center;
  gap: 12px;

  text-decoration: none;
  cursor: pointer;

  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.5;
  }
`

const ScrollLine = styled.div`
  width: 42px;
  height: 1px;
  background: rgba(17, 17, 17, 0.28);
`

const ScrollLabel = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  color: rgba(17, 17, 17, 0.34);
  letter-spacing: 1px;
`