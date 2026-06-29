import styled from 'styled-components'

const CAREER = [
  {
    period: '2025.11 — 2026.06',
    org: 'KH정보교육원',
    role: 'AWS 클라우드 기반 DevOps 개발자 양성과정',
    note:'Spring Boot, React, AWS 기반 팀 프로젝트 수행',
    type: 'edu',
  },
  {
    period: '2024.02 — 2025.08',
    org: '티앤디소프트',
    role: 'MSS 보안관제 · 네트워크/보안 운영',
    note: '로그 분석 · 보고서 자동화 보조 · 장애 초기 대응 · 방화벽 정책 운영',
    type: 'work',
  },
]

const CERTS = [
  { date: '2026.03', name: 'ADsP' },
  { date: '2023.07', name: '네트워크관리사 2급' },
  { date: '2022.12', name: '리눅스마스터 2급' },
]

const SKILLS = [
  { cat: 'Backend', items: ['Java', 'Spring Boot', 'Spring Data JPA', 'MyBatis', 'JWT'] },
  { cat: 'Frontend', items: ['React', 'JavaScript', 'Redux Toolkit', 'jQuery', 'HTML5 · CSS3'] },
  { cat: 'DB', items: ['PostgreSQL', 'Oracle'] },
  { cat: 'Infra / Tools', items: ['AWS S3', 'Docker', 'Git', 'Postman', 'IntelliJ · VS Code'] },
]

function About() {
  return (
    <Section id="about">
      <Inner>

        {/* ── 왼쪽: 기본 정보 + 소개 ── */}
        <Left>
          <Label>About Me</Label>
          <Name>김수진<Eng>Kim Sujin</Eng></Name>

          <InfoList>
            <InfoRow><InfoKey>생년월일</InfoKey><InfoVal>1999.03.23</InfoVal></InfoRow>
            <InfoRow><InfoKey>연락처</InfoKey><InfoVal>010-9127-9773</InfoVal></InfoRow>
            <InfoRow><InfoKey>이메일</InfoKey><InfoVal>kls0607@naver.com</InfoVal></InfoRow>
            <InfoRow><InfoKey>주소</InfoKey><InfoVal>경기도 수원시</InfoVal></InfoRow>
          </InfoList>

      <Bio>
  기능을 구현할 때 화면에 보이는 결과뿐만 아니라,
  데이터가 어떻게 전달되고 저장되는지도 함께 확인하려고 합니다.

  보안 운영 업무에서 로그를 분석하고 원인을 추적했던 경험을 바탕으로,
  프로젝트에서도 API, DB, 서버 흐름을 함께 보며 문제를 해결했습니다.

  Spring Boot, JPA, PostgreSQL, React, AWS 기반 프로젝트를 경험했습니다.
</Bio>
          

          <Links>
            <ALink href="https://github.com/sujin-log" target="_blank" rel="noopener noreferrer">GitHub ↗</ALink>
            <ALink href="https://app.notion.com/p/2af3ec7abfcf80518578eca293a9826a?v=2af3ec7abfcf804fb554000cf525f3f4" target="_blank" rel="noopener noreferrer">Notion ↗</ALink>
          </Links>
        </Left>

        {/* ── 오른쪽: 경력·학력 + 자격증 ── */}
        <Right>
          <RBlock>
            <RLabel>Career · Education</RLabel>
            {CAREER.map((c, i) => (
              <TimeRow key={i}>
                <TimePeriod>{c.period}</TimePeriod>
                <TimeContent>
                  <TimeOrg>{c.org}</TimeOrg>
                  <TimeRole>{c.role}</TimeRole>
                  <TimeNote>{c.note}</TimeNote>
                </TimeContent>
                <TypeBadge $type={c.type}>{c.type === 'work' ? 'Work' : 'Edu'}</TypeBadge>
              </TimeRow>
            ))}
          </RBlock>

          <RBlock>
            <RLabel>Certifications</RLabel>
            <CertList>
              {CERTS.map((cert) => (
                <CertRow key={cert.name}>
                  <CertDate>{cert.date}</CertDate>
                  <CertName>{cert.name}</CertName>
                </CertRow>
              ))}
            </CertList>
          </RBlock>
        </Right>
      </Inner>

      {/* ── Tech Stack ── */}
      <StackSection>
        <StackLabel>Tech Stack</StackLabel>
        <StackGrid>
          {SKILLS.map((s) => (
            <SkillRow key={s.cat}>
              <SkillCat>{s.cat}</SkillCat>
              <SkillTags>
                {s.items.map((item) => (
                  <SkillTag key={item}>{item}</SkillTag>
                ))}
              </SkillTags>
            </SkillRow>
          ))}
        </StackGrid>
      </StackSection>

      <FooterBar>
        <FooterTxt>김수진 · 2026</FooterTxt>
        <FooterTxt>Designed &amp; Built by 김수진</FooterTxt>
      </FooterBar>
    </Section>
  )
}

export default About

const Section = styled.section`
  background: #111;
  color: #f4f1ec;
`

const Inner = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 120px 48px 80px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 60px;
    padding: 80px 24px 60px;
  }
`

const Left = styled.div``

const Right = styled.div`
  display: flex;
  flex-direction: column;
  gap: 48px;
`

const Label = styled.p`
  font-size: 11px;
  font-weight: 700;
  color: rgba(244,241,236,0.3);
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 24px;
`

const Name = styled.h2`
  font-size: clamp(32px, 4vw, 44px);
  font-weight: 900;
  letter-spacing: -1px;
  margin-bottom: 28px;
  display: flex;
  align-items: baseline;
  gap: 16px;
`

const Eng = styled.span`
  font-size: clamp(14px, 2vw, 18px);
  font-weight: 500;
  color: rgba(244,241,236,0.3);
  letter-spacing: 1px;
`

const InfoList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid rgba(244,241,236,0.07);
`

const InfoRow = styled.div`
  display: flex;
  gap: 20px;
`

const InfoKey = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: rgba(244,241,236,0.25);
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.5px;
  width: 60px;
  flex-shrink: 0;
  padding-top: 1px;
`

const InfoVal = styled.span`
  font-size: 13px;
  color: rgba(244,241,236,0.6);
`

const Bio = styled.p`
  font-size: 14px;
  color: rgba(244,241,236,0.4);
  line-height: 1.85;
  margin-bottom: 12px;
  word-break: keep-all;
`

const Links = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 32px;
`

const ALink = styled.a`
  font-size: 13px;
  font-weight: 700;
  color: #00c48a;
  transition: opacity 0.2s;
  &:hover { opacity: 0.6; }
`

const RBlock = styled.div``

const RLabel = styled.p`
  font-size: 10px;
  font-weight: 700;
  color: rgba(244,241,236,0.2);
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 20px;
`

const TimeRow = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr auto;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid rgba(244,241,236,0.05);
  &:last-child { border-bottom: none; }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
`

const TimePeriod = styled.p`
  font-size: 10px;
  font-weight: 600;
  color: rgba(244,241,236,0.2);
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.3px;
  padding-top: 2px;
  white-space: nowrap;
`

const TimeContent = styled.div``

const TimeOrg = styled.p`
  font-size: 14px;
  font-weight: 700;
  color: rgba(244,241,236,0.85);
  margin-bottom: 3px;
`

const TimeRole = styled.p`
  font-size: 12px;
  color: rgba(244,241,236,0.45);
  margin-bottom: 2px;
`

const TimeNote = styled.p`
  font-size: 11px;
  color: rgba(244,241,236,0.25);
  font-family: 'JetBrains Mono', monospace;
`

const TypeBadge = styled.span`
  align-self: flex-start;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  padding: 3px 8px;
  border-radius: 2px;
  color: ${({ $type }) => ($type === 'work' ? '#f59e0b' : '#00c48a')};
  border: 1px solid ${({ $type }) => ($type === 'work' ? '#f59e0b44' : '#00c48a44')};
  background: ${({ $type }) => ($type === 'work' ? '#f59e0b0d' : '#00c48a0d')};
`

const CertList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

const CertRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`

const CertDate = styled.span`
  font-size: 10px;
  font-weight: 600;
  color: rgba(244,241,236,0.2);
  font-family: 'JetBrains Mono', monospace;
  width: 64px;
  flex-shrink: 0;
`

const CertName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: rgba(244,241,236,0.65);
`

const StackSection = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 48px 80px;

  @media (max-width: 640px) { padding: 0 24px 60px; }
`

const StackLabel = styled.p`
  font-size: 10px;
  font-weight: 700;
  color: rgba(244,241,236,0.2);
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 24px;
  padding-top: 40px;
  border-top: 1px solid rgba(244,241,236,0.06);
`

const StackGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;

  @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 480px) { grid-template-columns: 1fr; }
`

const SkillRow = styled.div``

const SkillCat = styled.p`
  font-size: 10px;
  font-weight: 700;
  color: rgba(244,241,236,0.2);
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 10px;
`

const SkillTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`

const SkillTag = styled.span`
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 2px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(244,241,236,0.4);
  border: 1px solid rgba(244,241,236,0.07);
  font-family: 'JetBrains Mono', monospace;
  transition: all 0.2s;
  &:hover {
    border-color: rgba(0,196,138,0.35);
    color: #00c48a;
  }
`

const FooterBar = styled.footer`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 48px;
  border-top: 1px solid rgba(244,241,236,0.06);

  @media (max-width: 640px) {
    padding: 20px 24px;
    flex-direction: column;
    gap: 6px;
  }
`

const FooterTxt = styled.p`
  font-size: 11px;
  color: rgba(244,241,236,0.15);
  font-family: 'JetBrains Mono', monospace;
`
