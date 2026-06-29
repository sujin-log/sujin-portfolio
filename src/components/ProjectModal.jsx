import styled, { keyframes } from 'styled-components'
import { useEffect, useRef, useState } from 'react'
import imgDiagnosisMain from '../img/건강진단 메인.png'
import imgDiagnosisSelf from '../img/자가진단.png'
import imgInsurance from '../img/펫보험 가입.png'
import imgReturnList from '../img/반품검수 목록.png'
import imgReturnDetail from '../img/반품검수 상세.png'
import imgInbound from '../img/입고처리.png'

const ADN_CAFE = {
  overview:
    '카페 프랜차이즈의 재고·인사·재무·전자결재를 통합 관리하는 ERP 시스템. 본사와 매장주 간 역할 권한을 세션 기반으로 분리하여, 같은 화면에서 각자에게 맞는 데이터만 보이도록 설계했습니다.',
  period: '2026.02.09 – 2026.03.24',
  team: '5인 팀 프로젝트',
  myRole: '재고(Stock) 도메인 · 일간 품질 관리 · 형상관리(Git 담당)',
  theme: {
    accent: '#8b5e34',
    bg: '#f4f1ec',
    soft: 'rgba(139, 94, 52, 0.08)',
  },
  links: [
    {
      label: 'Notion 협업',
      href: 'https://app.notion.com/p/KH-2-30465c43112f8075bc7afc5563d18712',
    },
    {
      label: 'GitHub',
      href: 'https://github.com/sujin-log/Adn-Cafe-Erp',
    },
  ],
  features: [
    {
      title: '반품 검수 (일간 품질 관리)',
      accent: '#6366f1',
      flow: ['반품 요청 접수', '검수 대기(W)', '상세 조회', '판정 입력', '승인(A) / 반려(R)'],
      items: [
        'Fetch API (async/await)로 GET /api/itemcheck/list 호출 — 상품명·매장명 검색어와 페이지 번호를 쿼리 파라미터로 전달',
        '상태값을 statusMap({ A: 승인, R: 반려, W: 대기 }) 객체로 매핑하여 테이블 행마다 색상 배지(status-on / status-off / status-wait)로 렌더링',
        '행 클릭 시 loadDetail(returnNo) 호출 → GET /api/itemcheck/{returnNo} 응답값을 JSP 모달 폼 필드에 바인딩하여 상세 팝업 표시',
        'saveCheck()에서 PUT /api/itemcheck로 { returnNo, status } JSON 전송 → 저장 성공 시 모달 닫고 목록 갱신',
        'Backend: HttpSession에서 deptCode·empNo를 꺼내 CheckMapper에 전달, MyBatis <script> + <if test="deptCode == \'310104\'"> 동적 SQL로 매장주는 자기 매장 반품만, 본사는 전체 조회',
        'RETURN_REQ, ITEM, STORE, ITEM_CHECK 4개 테이블 JOIN + Oracle OFFSET/FETCH로 페이징 처리',
      ],
      screenshotHeight: 260,
      screenshots: [
        { label: '반품 검수 목록 화면', src: imgReturnList },
        { label: '검수 상세 / 판정 모달', src: imgReturnDetail },
      ],
      codeSnippets: [
        {
          label: '01',
          title: '세션 기반 권한 분기 — MyBatis 동적 SQL',
          desc: 'deptCode가 매장주(310104)일 때만 WHERE절에 STORE_CODE 서브쿼리가 추가됩니다. 쿼리 한 벌로 본사·매장주 두 권한을 처리했습니다.',
          lang: 'SQL',
          code:
`SELECT
    R.RETURN_NO,
    I.ITEM_NAME    AS itemName,
    S.STORE_NAME   AS storeName,
    R.STATUS,
    C.PROCESS_RESULT AS processResult,
    R.CREATED_AT   AS createdAt
FROM RETURN_REQ R
INNER JOIN ITEM I  ON R.PRODUCTS_NO = I.ITEM_NO
INNER JOIN STORE S ON R.STORE_CODE  = S.STORE_CODE
LEFT  JOIN ITEM_CHECK C ON R.RETURN_NO = C.RETURN_NO
<where>
    <if test="deptCode == '310104'">
        AND R.STORE_CODE = (
            SELECT STORE_CODE FROM STORE
            WHERE  OWNER_EMP_NO = #{empNo}
        )
    </if>
    <if test="keyword != null and keyword != ''">
        AND I.ITEM_NAME LIKE '%' || #{keyword} || '%'
    </if>
</where>
ORDER BY TO_NUMBER(R.RETURN_NO) DESC
OFFSET #{pvo.offset} ROWS FETCH NEXT #{pvo.boardLimit} ROWS ONLY`,
        },
        {
          label: '02',
          title: '검수 상태 렌더링 + PUT 저장 (Vanilla JS)',
          desc: 'statusMap 객체로 A/R/W → 텍스트·CSS 클래스 매핑, Fetch API PUT으로 검수 결과를 서버에 저장합니다.',
          lang: 'JavaScript',
          code:
`// 상태 배지 렌더링
const rawStatus = (vo.status || 'W').toUpperCase().charAt(0);
const statusMap = {
    'A': { text: '승인', cls: 'status-on'   },
    'R': { text: '반려', cls: 'status-off'  },
    'W': { text: '대기', cls: 'status-wait' },
};
const { text, cls } = statusMap[rawStatus] ?? statusMap['W'];
// → <span class="status \${cls}">\${text}</span>

// 검수 결과 저장
async function saveCheck() {
    const returnNo = document.getElementById('returnNo').value;
    const status   = document.getElementById('checkStatus').value;

    const resp = await fetch('/api/itemcheck', {
        method : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ returnNo, status }),
    });

    if (resp.ok) {
        closeDetail();
        loadList(1);
    }
}`,
        },
      ],
    },
    {
      title: '입고 처리',
      accent: '#10b981',
      flow: ['입고 정보 입력', 'ITEM 재고 수량 증가', '입고 이력 INSERT', '완료'],
      items: [
        'processInbound() 서비스 메서드에서 updateItemStock → insertInboundLog 순서로 실행, @Transactional로 두 작업을 하나의 트랜잭션으로 묶음',
        'UPDATE ITEM SET STOCK = STOCK + #{quantity} 로 기존 재고에 입고 수량을 누적 반영',
        '삽입 시 TOTAL_PRICE = NVL(#{quantity}, 0) * NVL(#{unitPrice}, 0) 인라인 계산, DB 시퀀스(SEQ_INBOUND.NEXTVAL DEFAULT)로 IN_NO 자동 채번',
        'updateItemStock 결과가 0이면 RuntimeException throw → @Transactional 롤백으로 이력 저장도 취소, 재고와 이력 불일치 방지',
        'Frontend: Fetch API로 GET /api/inbound/selectList 호출, voList.map()으로 테이블 행 문자열 생성 후 innerHTML 일괄 교체, 단가·합계는 toLocaleString()으로 포맷',
        "DELETED_YN = 'N' 필터 + ORDER BY IN_NO DESC + Oracle OFFSET/FETCH 페이징",
      ],
      screenshots: [{ label: '입고 처리 / 목록 화면', src: imgInbound }],
      codeSnippets: [
        {
          label: '01',
          title: '입고 처리 트랜잭션 — 재고 수정 + 이력 저장 원자성 보장',
          desc: '재고 수정이 실패하면 RuntimeException을 던져 @Transactional이 전체를 롤백합니다. ITEM 수정과 INBOUND 이력이 항상 함께 성공하거나 함께 취소됩니다.',
          lang: 'Java',
          code:
`@Transactional
public void processInbound(InboundVo vo) {
    // 1. ITEM 테이블 재고 수량 증가
    int result = inboundMapper.updateItemStock(
        vo.getItemNo(), vo.getQuantity()
    );

    if (result > 0) {
        // 2. 성공 시에만 입고 이력 INSERT
        inboundMapper.insertInboundLog(vo);
    } else {
        // 3. 실패 시 RuntimeException → 전체 롤백
        throw new RuntimeException(
            "해당 품목을 찾을 수 없어 재고 수정에 실패했습니다."
        );
    }
}`,
        },
      ],
    },
    {
      title: '형상관리 (Git 담당)',
      accent: '#f59e0b',
      flow: ['브랜치 전략 수립', '기능 브랜치 생성', 'PR 리뷰 · 병합', '충돌 해결'],
      items: [
        'main / develop / feature/{기능명} 3단계 브랜치 구조 수립 및 팀 전체 적용',
        '팀원 PR 코드 리뷰 및 develop 브랜치 병합 담당',
        '동일 파일 동시 수정으로 인한 충돌 발생 시 직접 해결하고 팀원에게 원인 공유',
        'Git이 처음인 팀원 대상으로 커밋 컨벤션(feat / fix / refactor 등) 가이드 정리 및 배포',
      ],
      screenshots: [],
    },
  ],
  trouble: [
    {
      title: '세션 기반 권한 분기 — 쿼리 한 벌로 두 역할 처리',
      problem:
        '본사 직원과 매장주가 같은 GET /api/itemcheck/list API를 사용하는데, 매장주는 자기 매장 반품만, 본사는 전체를 봐야 했습니다. 서비스에서 if-else로 분기하면 쿼리가 두 벌이 되고 유지보수가 어려워지는 문제가 있었습니다.',
      solution:
        'HttpSession에서 deptCode와 empNo를 꺼내 Mapper 파라미터로 함께 전달하고, MyBatis <if test="deptCode == \'310104\'"> 조건 안에서만 "AND R.STORE_CODE = (SELECT STORE_CODE FROM STORE WHERE OWNER_EMP_NO = #{empNo})" 절이 동적으로 추가되도록 작성했습니다. 쿼리 한 벌로 두 권한을 모두 처리했습니다.',
    },
    {
      title: '입고 처리 원자성 보장 — 재고 수정과 이력 저장의 동기화',
      problem:
        '재고 수량 수정(ITEM 테이블)과 입고 이력 저장(INBOUND 테이블)을 순서대로 실행할 때, 재고는 바뀌었는데 이력이 누락되거나, 반대로 이력만 남고 재고가 변경되지 않는 불일치 상황이 발생할 수 있었습니다.',
      solution:
        'Service에서 updateItemStock의 반환값(int result)을 result > 0으로 검사한 뒤에만 insertInboundLog를 실행하고, 실패 시 RuntimeException을 throw했습니다. @Transactional이 걸린 processInbound() 메서드 전체가 롤백되어 두 작업이 항상 함께 성공하거나 함께 취소되도록 보장했습니다.',
    },
  ],
  stack: {
    Backend: ['Java', 'Spring Boot', 'MyBatis', 'Oracle'],
    Frontend: ['JSP', 'JavaScript (Fetch API)', 'HTML5 · CSS3'],
    Tools: ['Git', 'GitHub', 'IntelliJ IDEA', 'Tomcat'],
  },
}

const PETANDI = {
  overview:
    '반려동물을 위한 비대면 건강진단 및 펫보험 통합 관리 서비스. 병원 방문이 부담될 때 집에서 먼저 건강 상태를 확인하고, 보험까지 한 곳에서 관리할 수 있습니다.',
  period: '2026.04 – 2026.06',
  team: '5인 팀 프로젝트',
  myRole: 'DB 설계 · 건강진단 · 펫보험 기능 구현',
  theme: {
    accent: '#00a97b',
    bg: '#f4f1ec',
    soft: 'rgba(0, 169, 123, 0.08)',
  },
  links: [
    {
      label: 'Notion 협업',
      href: 'https://app.notion.com/p/KH-1-E1I4-d3a65c43112f83f384df01bf967d47f7',
    },
    {
      label: 'GitHub',
      href: 'https://github.com/LeeHJ0110/khFinal',
    },
  ],
  features: [
    {
      title: '건강진단',
      accent: '#00a97b',
      flow: ['신청 가능', '건강진단 신청', '신청중', '수의사 평가', '재신청 가능'],
      items: [
        '반려동물 선택 후 건강진단 신청',
        '강아지 / 고양이별 문진표 분리',
        '수면·운동·식사·피부·눈·치아 SCORE 형태로 저장',
        '눈·피부·치아 이미지 AWS S3 업로드',
        '수의사 평가 저장 및 반려 처리',
        '신청 상태값으로 중복 신청 방지',
      ],
      screenshotHeight: 340,
      screenshots: [
        { label: '건강진단 신청 메인', src: imgDiagnosisMain },
        { label: '자가진단 입력 화면', src: imgDiagnosisSelf },
      ],
      codeSnippets: [
        {
          label: '01',
          title: '중복 신청 방지 — existsByPetEntity_IdAndDiagnosisReqStatus()',
          desc: 'DelYn.Y(진행 중)인 신청이 이미 있으면 새 신청을 차단합니다. 동일 반려동물의 중복 신청이 불가능합니다.',
          lang: 'Java',
          code:
`boolean exists = diagnosisReqRepository
    .existsByPetEntity_IdAndDiagnosisReqStatus(
        petId, DelYn.Y
    );

if (exists) {
    throw new CustomException(
        ErrorCode.DIAGNOSIS_ALREADY_IN_PROGRESS
    );
}`,
        },
        {
          label: '02',
          title: '평가 완료 후 상태 전환 — closeDiagnosis()',
          desc: '수의사 평가 완료 또는 반려 처리 시 DelYn.Y → N으로 변경하여 보호자가 재신청 가능한 상태로 전환합니다.',
          lang: 'Java',
          code:
`// 수의사 평가 완료 또는 반려 처리 시
// DiagnosisReqStatus DelYn.Y → N 으로 변경
diagnosisReq.closeDiagnosis();
diagnosisReqRepository.save(diagnosisReq);`,
        },
        {
          label: '03',
          title: 'S3 이미지 — 카테고리별 경로 분리 저장',
          desc: 'diagnosis/eye, diagnosis/skin 등 카테고리별로 경로를 분리 저장합니다. 빈 파일은 업로드 대상에서 제외합니다.',
          lang: 'Java',
          code:
`for (DiagnosisImageDto dto : imageList) {
    if (dto.getFile().isEmpty()) continue;

    String path = "diagnosis/" + dto.getCategory();
    String url  = s3Uploader.upload(dto.getFile(), path);

    diagnosisImageRepository.save(
        DiagnosisImageEntity.builder()
            .diagnosisReq(diagnosisReq)
            .imageUrl(url)
            .originalName(dto.getFile()
                .getOriginalFilename())
            .build()
    );
}`,
        },
        {
          label: '04',
          title: '수의사 / 관리자 접근 권한 — 백엔드·프론트 이중 보호',
          desc: '@PreAuthorize로 API를 보호하고, 프론트에서 JWT payload의 role을 추출하여 이중으로 접근을 제어합니다.',
          lang: 'Java / JavaScript',
          code:
`// 백엔드: 수의사·관리자 전용 API
@PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
@GetMapping("/diagnosis/list")
public ResponseEntity<?> getDiagnosisList() { ... }

// 프론트엔드: JWT payload에서 role 추출 후 접근 제어
useEffect(() => {
    const role = getLoginRole();
    if (role !== 'DOCTOR' && role !== 'ADMIN') {
        alert('접근 권한이 없습니다.');
        navigate('/'); return;
    }
    fetchDiagnosisList();
}, []);`,
        },
      ],
    },
    {
      title: '펫보험',
      accent: '#f59e0b',
      flow: ['가입 신청', '진료확인서 제출', '수단 등록', '신청중', '관리자 승인', '정기결제', '가입완료'],
      items: [
        '반려동물 나이 기준 보험료 자동 계산',
        '진료확인서 제출 기능',
        '카카오페이 정기결제 수단 등록 (SID 저장)',
        '관리자 승인 후 저장된 SID로 정기결제 실행',
        '가입 상태값으로 중복 가입 방지',
        '월별 결제 이력 조회',
      ],
      screenshots: [{ label: '펫보험 가입 화면', src: imgInsurance }],
      codeSnippets: [
        {
          label: '01',
          title: '보험료 자동 계산 — Promise.all() 일괄 조회',
          desc: '선택한 반려동물의 생년월일을 기준으로 전체 상품 보험료를 한 번에 비동기 조회합니다.',
          lang: 'JavaScript',
          code:
`const prices = await Promise.all(
    products.map((product) =>
        api.get('/insurance/price', {
            params: {
                productId: product.id,
                birthDate: selectedPet.birthDate,
            },
        })
    )
);`,
        },
        {
          label: '02',
          title: '카카오페이 SID 저장 → 관리자 승인 시 결제 실행',
          desc: '신청 단계에서 SID를 저장하고, 관리자가 승인할 때 저장된 SID로 실제 정기결제를 실행합니다.',
          lang: 'Java',
          code:
`// 신청 단계: tid + pgToken → 승인 → sid 저장
String sid = kakaoPayClient
    .approveSubscription(tid, pgToken);
application.updateKakaoPaySid(sid);

// 관리자 승인 시: 저장된 sid로 정기결제 실행
kakaoPayClient.requestSubscriptionPayment(
    application.getKakaoPaySid(),
    productName, monthlyPrice
);`,
        },
        {
          label: '03',
          title: '중복 가입 방지 — WAITING / APPROVED 상태 체크',
          desc: '신청중(WAITING) 또는 가입완료(APPROVED) 이력이 있으면 중복 가입을 차단합니다.',
          lang: 'Java',
          code:
`boolean exists = insuranceRepository
    .existsByPetEntity_IdAndStatusIn(
        petId,
        List.of(InsuranceStatus.WAITING,
                InsuranceStatus.APPROVED)
    );

if (exists) {
    throw new CustomException(
        ErrorCode.INSURANCE_ALREADY_EXISTS
    );
}`,
        },
        {
          label: '04',
          title: '월별 총 결제 금액 — useMemo 최적화',
          desc: 'paidAt 기준 월별 그룹화 후 성공 건만 합산합니다. filteredHistory가 변경될 때만 재계산합니다.',
          lang: 'JavaScript',
          code:
`const monthlyTotal = useMemo(() => {
    return filteredHistory
        .filter((h) => h.status === 'SUCCESS')
        .reduce((sum, h) => sum + h.amount, 0);
}, [filteredHistory]);`,
        },
      ],
    },
  ],
  trouble: [
    {
      title: 'DB 컬럼 길이 제한으로 인한 서버 중단',
      problem:
        '서버가 반복적으로 중단되는 문제가 있었습니다. 로그를 확인해 보니 특정 DB 컬럼이 500자 제한으로 설정되어 있었고, 저장하려는 내용이 해당 길이를 초과하면서 오류가 발생하고 있었습니다.',
      solution:
        '해당 컬럼 타입을 TEXT로 변경하여 긴 내용도 정상적으로 저장될 수 있도록 수정했습니다. 이 경험을 통해 서버 오류를 확인할 때 코드뿐만 아니라 DB 컬럼 타입과 제약조건까지 함께 확인해야 한다는 점을 배웠습니다.',
    },
    {
      title: '카카오페이 결제 승인 시점 분리',
      problem:
        '보험 가입 신청과 실제 결제를 같은 흐름에서 처리하면 관리자 승인 전 결제가 먼저 발생할 수 있는 문제가 있었습니다.',
      solution:
        '신청 단계에서는 결제 수단만 등록하고 SID를 저장한 뒤, 관리자 승인 시 저장된 SID로 실제 결제를 실행하도록 흐름을 분리했습니다.',
    },
    {
      title: '건강진단 질문·답변 DTO 재구성',
      problem:
        'DB에서 조회한 질문과 답변 목록을 그대로 내려주면 프론트에서 카테고리별 분류를 모두 처리해야 해서 화면 코드가 복잡해지는 문제가 있었습니다.',
      solution:
        '백엔드에서 상세조회 응답 DTO를 구성할 때 질문, 답변, 이미지를 화면 구조에 맞게 재구성했습니다. 이를 통해 프론트는 데이터 가공보다 렌더링에 집중할 수 있도록 개선했습니다.',
    },
  ],
  stack: {
    Backend: ['Java', 'Spring Boot', 'Spring Data JPA', 'PostgreSQL', 'JWT'],
    Frontend: ['React', 'JavaScript', 'Axios', 'Redux Toolkit', 'styled-components'],
    Infra: ['AWS S3', 'AWS RDS', 'Docker'],
  },
  retrospective: {
    summary:
      '신청, 평가, 승인, 결제처럼 단계가 이어지는 기능을 맡으면서 단순 CRUD보다 상태값을 기준으로 다음 동작을 제한하고 연결하는 과정이 중요하다는 것을 알게 되었습니다.',
    learned: [
      {
        title: '상태값 기준으로 흐름 제어',
        text:
          '건강진단은 진행 중인 신청 여부에 따라 재신청 가능 여부가 달라졌고, 펫보험은 신청중·가입완료 상태에 따라 중복 가입을 막아야 했습니다. 상태값을 기준으로 화면 버튼과 API 처리를 함께 맞추는 과정이 중요했습니다.',
      },
      {
        title: '외부 API는 호출보다 흐름이 중요',
        text:
          'AWS S3 이미지 업로드와 카카오페이 정기결제를 연동하면서, 단순히 API를 호출하는 것보다 어느 시점에 저장하고 승인하고 결제할지를 서비스 흐름에 맞게 나누는 것이 더 중요하다는 점을 배웠습니다.',
      },
      {
        title: '화면에 맞는 응답 구조 구성',
        text:
          '상세 화면에서 질문, 답변, 이미지를 그대로 내려주면 프론트에서 처리할 내용이 많아졌습니다. 화면에서 필요한 형태로 DTO를 구성하면서 백엔드 응답 구조의 중요성을 느꼈습니다.',
      },
    ],
    improvement:
      '초반에 상태값과 API 응답 구조를 먼저 정리하지 못해 중간에 로직을 수정하는 일이 있었습니다. 다음 프로젝트에서는 기능 구현 전에 상태 흐름과 응답 구조를 먼저 잡고 개발하려고 합니다.',
  },
}

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true)
          io.unobserve(el)
        }
      },
      { threshold: 0.06 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(32px)',
        transition: `opacity 0.65s cubic-bezier(.22,1,.36,1) ${delay}ms, transform 0.65s cubic-bezier(.22,1,.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function ProjectModal({ project, onClose }) {
  const c =
    project.id === 'petandi'
      ? PETANDI
      : project.id === 'adncafe'
        ? ADN_CAFE
        : null

  const [activeSnippet, setActiveSnippet] = useState(null)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    setActiveSnippet(null)
  }, [project])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const fn = (e) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null)
        else onClose()
      }
    }
    window.addEventListener('keydown', fn)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', fn)
    }
  }, [onClose, lightbox])

  if (!c) return null

  const theme = c.theme ?? {
    accent: '#00a97b',
    bg: '#f4f1ec',
    soft: 'rgba(0, 169, 123, 0.08)',
  }

  return (
    <>
    <Overlay>
      <NavBar $bg={theme.bg}>
        <BackBtn onClick={onClose} $accent={theme.accent}>
          ← Back
        </BackBtn>
        <NavNum $accent={theme.accent}>{project.num}</NavNum>
      </NavBar>

      <PageScroll>
        <Hero $accent={theme.accent} $bg={theme.bg}>
          <HeroMeta>
            <MetaItem>
              <MetaVal>{c.period}</MetaVal>
            </MetaItem>

            <MetaItem>
              <MetaVal>{c.team}</MetaVal>
            </MetaItem>

            <MetaItem>
              <MetaVal>{c.myRole}</MetaVal>
            </MetaItem>
          </HeroMeta>

          <HeroTitle $accent={theme.accent}>{project.title}</HeroTitle>
          <HeroDesc>{c.overview}</HeroDesc>

          {c.links && (
            <HeroLinks>
              {c.links.map((link) => (
                <HeroLink
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  $accent={theme.accent}
                >
                  {link.label} ↗
                </HeroLink>
              ))}
            </HeroLinks>
          )}
        </Hero>

        <Content>
          {c.features.map((f) => (
            <Reveal key={f.title}><FeatureBlock>
              <SectionLabel $accent={f.accent}>{f.title}</SectionLabel>

              <FlowRow>
                {f.flow.map((step, i) => (
                  <FlowFrag key={step}>
                    <FStep $accent={f.accent}>{step}</FStep>
                    {i < f.flow.length - 1 && <FArrow>→</FArrow>}
                  </FlowFrag>
                ))}
              </FlowRow>

              <FList>
                {f.items.map((item) => (
                  <FItem key={item}>
                    <FDot $accent={f.accent} />
                    {item}
                  </FItem>
                ))}
              </FList>

              <ScreenRow>
                {f.screenshots.map((ss) =>
                  ss.src ? (
                    <ScreenImg key={ss.label} src={ss.src} alt={ss.label} $height={f.screenshotHeight} onClick={() => setLightbox(ss.src)} />
                  ) : (
                    <ScreenPlaceholder key={ss.label}>
                      <PlaceholderLabel>{ss.label}</PlaceholderLabel>
                    </ScreenPlaceholder>
                  )
                )}
              </ScreenRow>

              {f.codeSnippets && f.codeSnippets.length > 0 && (
                <FeatureCodeGallery>
                  <FeatureCodeLabel $accent={f.accent}>Core Code</FeatureCodeLabel>

                  <CodeGalleryGrid>
                    {f.codeSnippets.map((s) => {
                      const key = `${f.title}-${s.label}`
                      const isActive = activeSnippet?.key === key

                      return (
                        <CodeGalleryCard
                          key={key}
                          type="button"
                          $active={isActive}
                          $accent={f.accent}
                          onClick={() => setActiveSnippet(isActive ? null : { ...s, key })}
                        >
                          <CodeGalleryPreview>
                            <pre>{s.code}</pre>
                          </CodeGalleryPreview>

                          <CodeGalleryInfo>
                            <CodeGalleryIcon>
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <polyline points="16 18 22 12 16 6" />
                                <polyline points="8 6 2 12 8 18" />
                              </svg>
                            </CodeGalleryIcon>

                            <CodeGalleryLabel>{s.title}</CodeGalleryLabel>
                            <CodeGalleryLang $accent={f.accent}>{s.lang}</CodeGalleryLang>
                          </CodeGalleryInfo>
                        </CodeGalleryCard>
                      )
                    })}
                  </CodeGalleryGrid>

                  {activeSnippet && activeSnippet.key?.startsWith(f.title) && (
                    <CodeExpandPanel $accent={f.accent}>
                      <CodeExpandHeader>
                        <CodeExpandMeta>
                          <CodeNum>{activeSnippet.label}</CodeNum>
                          <CodeLang $accent={f.accent}>{activeSnippet.lang}</CodeLang>
                        </CodeExpandMeta>

                        <CodeExpandTitle>{activeSnippet.title}</CodeExpandTitle>
                        <CodeExpandDesc>{activeSnippet.desc}</CodeExpandDesc>
                      </CodeExpandHeader>

                      <Pre>{activeSnippet.code}</Pre>
                    </CodeExpandPanel>
                  )}
                </FeatureCodeGallery>
              )}
            </FeatureBlock></Reveal>
          ))}

          <Reveal><Hr /></Reveal>

          <Reveal>
          <BlockSection>
            <BlockLabel>Trouble Shooting</BlockLabel>

            <TroubleList>
              {c.trouble.map((t, i) => (
                <TroubleItem key={t.title} style={{ animationDelay: `${i * 90}ms` }}>
                  <TroubleIndex>{String(i + 1).padStart(2, '0')}</TroubleIndex>

                  <TroubleContent>
                    <TroubleTitle>{t.title}</TroubleTitle>

                    <TroubleDetail>
                      <TroubleRow>
                        <TroubleLabel $type="problem">Problem</TroubleLabel>
                        <TroubleText>{t.problem}</TroubleText>
                      </TroubleRow>

                      <TroubleRow>
                        <TroubleLabel $type="solution">Solution</TroubleLabel>
                        <TroubleText>{t.solution}</TroubleText>
                      </TroubleRow>
                    </TroubleDetail>
                  </TroubleContent>
                </TroubleItem>
              ))}
            </TroubleList>
          </BlockSection>
          </Reveal>

          {c.retrospective && (
            <>
              <Reveal><Hr /></Reveal>

              <Reveal>
              <BlockSection>
                <BlockLabel>Learned</BlockLabel>

                <LearnSection>
                  <LearnHeader>
                    <LearnTitle>프로젝트를 통해 배운 점</LearnTitle>
                    <LearnSummary>
                      {c.retrospective.summary}
                    </LearnSummary>
                  </LearnHeader>

                  <LearnList>
                    {c.retrospective.learned.map((item, index) => (
                      <LearnItem key={item.title}>
                        <LearnNo>{String(index + 1).padStart(2, '0')}</LearnNo>

                        <LearnContent>
                          <LearnItemTitle>{item.title}</LearnItemTitle>
                          <LearnText>{item.text}</LearnText>
                        </LearnContent>
                      </LearnItem>
                    ))}
                  </LearnList>

                </LearnSection>
              </BlockSection>
              </Reveal>
            </>
          )}

          <Reveal><Hr /></Reveal>

          <Reveal>
          <BlockSection>
            <BlockLabel>Tech Stack</BlockLabel>

            <StackGrid>
              {Object.entries(c.stack).map(([cat, items]) => (
                <SCol key={cat}>
                  <SCat>{cat}</SCat>

                  <STags>
                    {items.map((item, i) => (
                      <STag key={item} style={{ animationDelay: `${i * 40}ms` }}>{item}</STag>
                    ))}
                  </STags>
                </SCol>
              ))}
            </StackGrid>
          </BlockSection>
          </Reveal>
        </Content>
      </PageScroll>
    </Overlay>

    {lightbox && (
      <LightboxOverlay onClick={() => setLightbox(null)}>
        <LightboxImg src={lightbox} alt="" onClick={(e) => e.stopPropagation()} />
        <LightboxClose onClick={() => setLightbox(null)}>✕</LightboxClose>
      </LightboxOverlay>
    )}
    </>
  )
}

export default ProjectModal

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
`

const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
`

const popIn = keyframes`
  from { opacity: 0; transform: scale(0.96) translateY(6px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
`

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 500;
  background: #f4f1ec;
  display: flex;
  flex-direction: column;
  animation: ${fadeIn} 0.25s ease both;
`

const NavBar = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 48px;
  border-bottom: 1px solid rgba(17, 17, 17, 0.08);
  background: ${({ $bg }) => $bg ?? '#f4f1ec'};
  animation: ${slideDown} 0.35s ease both;

  @media (max-width: 640px) {
    padding: 16px 24px;
  }
`

const BackBtn = styled.button`
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 800;
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  cursor: pointer;
  padding: 0;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.5px;
  transition: opacity 0.2s, transform 0.2s;

  &:hover {
    opacity: 0.65;
    transform: translateX(-3px);
  }
`

const NavNum = styled.p`
  font-size: 11px;
  font-weight: 900;
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 2px;
  opacity: 0.45;
`

const PageScroll = styled.div`
  flex: 1;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 2px;
  }

  &::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 2px;
  }
`

const Hero = styled.div`
  position: relative;
  overflow: hidden;
  padding: 88px 48px 68px;
  border-bottom: 1px solid rgba(17, 17, 17, 0.08);
  background: ${({ $bg }) => $bg ?? '#f4f1ec'};
  animation: ${fadeIn} 0.3s ease both;

  &::before {
    content: '';
    position: absolute;
    left: 48px;
    bottom: 0;
    width: 180px;
    height: 3px;
    background: ${({ $accent }) => $accent ?? '#00a97b'};
  }

  &::after {
    content: '';
    position: absolute;
    right: 60px;
    bottom: 56px;
    width: 150px;
    height: 150px;
    border: 1px solid ${({ $accent }) => `${$accent}22`};
    border-radius: 999px;
    pointer-events: none;
  }

  @media (max-width: 640px) {
    padding: 56px 24px 44px;

    &::before {
      left: 24px;
      width: 120px;
    }

    &::after {
      right: -48px;
      bottom: -48px;
    }
  }
`

const HeroMeta = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 32px;
  animation: ${slideUp} 0.55s 0.1s ease both;
`

const MetaItem = styled.div``

const MetaKey = styled.p`
  font-size: 9px;
  font-weight: 900;
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 5px;
  opacity: 0.65;
`

const MetaVal = styled.p`
  font-size: 13px;
  font-weight: 700;
  color: rgba(17, 17, 17, 0.68);
`

const HeroTitle = styled.h1`
  position: relative;
  z-index: 1;
  font-size: clamp(52px, 8vw, 104px);
  font-weight: 900;
  letter-spacing: -3px;
  line-height: 0.95;
  color: #111;
  margin-bottom: 24px;
  animation: ${slideUp} 0.65s 0.2s ease both;

  &::selection {
    background: ${({ $accent }) => `${$accent}33`};
  }
`

const HeroDesc = styled.p`
  position: relative;
  z-index: 1;
  font-size: 16px;
  color: rgba(17, 17, 17, 0.62);
  line-height: 1.8;
  max-width: 680px;
  word-break: keep-all;
  animation: ${slideUp} 0.55s 0.32s ease both;
`

const HeroLinks = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
  animation: ${slideUp} 0.5s 0.45s ease both;
`

const HeroLink = styled.a`
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid ${({ $accent }) => `${$accent}55`};
  background: rgba(255, 255, 255, 0.62);
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  text-decoration: none;
  font-size: 12px;
  font-weight: 900;
  font-family: 'JetBrains Mono', monospace;
  box-shadow: 0 10px 24px rgba(17, 17, 17, 0.04);
  transition:
    transform 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    background: #fff;
    box-shadow: 0 16px 34px rgba(17, 17, 17, 0.1);
  }
`

const Content = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 80px 48px 120px;

  @media (max-width: 640px) {
    padding: 48px 24px 80px;
  }
`

const FeatureBlock = styled.div`
  margin-bottom: 72px;
`

const SectionLabel = styled.h2`
  font-size: 24px;
  font-weight: 900;
  color: ${({ $accent }) => $accent};
  margin-bottom: 20px;
`

const FlowRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 24px;
`

const FlowFrag = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`

const FStep = styled.div`
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
  border: 1px solid ${({ $accent }) => $accent}44;
  background: ${({ $accent }) => $accent}0d;
  font-family: 'JetBrains Mono', monospace;
  transition: transform 0.2s ease, background 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    background: ${({ $accent }) => $accent}1a;
  }
`

const FArrow = styled.span`
  font-size: 11px;
  color: #ccc;
`

const FList = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 36px;
`

const FItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 15px;
  color: #444;
  line-height: 1.6;
  transition: transform 0.2s ease, color 0.2s ease;

  &:hover {
    transform: translateX(5px);
    color: #222;
  }
`

const FDot = styled.span`
  flex-shrink: 0;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: ${({ $accent }) => $accent};
  margin-top: 8px;
`

const ScreenRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
`

const ScreenImg = styled.img`
  width: 100%;
  display: block;
  border-radius: 6px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.10);
  cursor: zoom-in;
  transition: box-shadow 0.2s;
  &:hover { box-shadow: 0 6px 28px rgba(0,0,0,0.18); }
  ${({ $height }) => $height && `
    height: ${$height}px;
    object-fit: cover;
    object-position: top center;
  `}
`

const ScreenPlaceholder = styled.div`
  width: 100%;
  aspect-ratio: 16/9;
  background: #f5f5f5;
  border: 1px dashed rgba(0,0,0,0.15);
  background: rgba(0,0,0,0.02);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
`


const PlaceholderLabel = styled.p`
  font-size: 11px;
  color: #bbb;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.5px;
`

const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(0,0,0,0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${fadeIn} 0.2s ease both;
  cursor: zoom-out;
`

const LightboxImg = styled.img`
  max-width: 90vw;
  max-height: 90vh;
  border-radius: 6px;
  box-shadow: 0 24px 80px rgba(0,0,0,0.5);
  cursor: default;
`

const LightboxClose = styled.button`
  position: fixed;
  top: 24px;
  right: 28px;
  background: none;
  border: none;
  color: rgba(255,255,255,0.7);
  font-size: 22px;
  cursor: pointer;
  line-height: 1;
  transition: color 0.2s;
  &:hover { color: #fff; }
`

const Hr = styled.div`
  height: 1px;
  background: rgba(0,0,0,0.07);
  margin: 0 0 64px;
`

const BlockSection = styled.div`
  margin-bottom: 64px;
`

const BlockHeader = styled.div`
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 40px;
  margin-bottom: 28px;

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 10px;
  }
`

const BlockLabel = styled.p`
  font-size: 11px;
  font-weight: 700;
  color: #bbb;
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 24px;
`

const BlockDesc = styled.p`
  margin: 0;
  max-width: 620px;
  font-size: 14px;
  line-height: 1.8;
  color: rgba(17, 17, 17, 0.52);
  word-break: keep-all;
`

const TroubleList = styled.div`
  border-top: 1px solid rgba(17, 17, 17, 0.12);
`

const TroubleItem = styled.div`
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 28px;
  padding: 34px 0;
  border-bottom: 1px solid rgba(17, 17, 17, 0.1);
  transition: padding-left 0.25s ease, background 0.25s ease;
  border-radius: 2px;
  animation: ${slideUp} 0.5s ease both;

  &:hover {
    padding-left: 10px;
    background: rgba(0, 0, 0, 0.016);
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 28px 0;
  }
`

const TroubleIndex = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 900;
  color: #00a97b;
`

const TroubleContent = styled.div``

const TroubleTitle = styled.h3`
  margin: 0 0 22px;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.35;
  letter-spacing: -0.7px;
  color: #111;
  word-break: keep-all;
`

const TroubleDetail = styled.div`
  display: grid;
  gap: 16px;
`

const TroubleRow = styled.div`
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 18px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
`

const TroubleLabel = styled.p`
  margin: 2px 0 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: ${({ $type }) => ($type === 'problem' ? '#ef4444' : '#00a97b')};
`

const TroubleText = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.85;
  color: rgba(17, 17, 17, 0.58);
  word-break: keep-all;
`

const FeatureCodeGallery = styled.div`
  margin-top: 28px;
`

const FeatureCodeLabel = styled.p`
  font-size: 10px;
  font-weight: 700;
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 14px;
  opacity: 0.7;
`

const CodeGalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 16px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`

const CodeGalleryCard = styled.button`
  display: flex;
  flex-direction: column;
  text-align: left;
  cursor: pointer;
  background: ${({ $active }) => ($active ? '#111' : '#1a1a1a')};
  border: 1px solid ${({ $active, $accent }) =>
    $active ? ($accent ?? '#00a97b') : 'rgba(255,255,255,0.07)'};
  border-radius: 6px;
  overflow: hidden;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: ${({ $active, $accent }) =>
      $active ? ($accent ?? '#00a97b') : 'rgba(255,255,255,0.18)'};
    box-shadow: 0 8px 24px rgba(0,0,0,0.3);
  }
`

const CodeGalleryPreview = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
  background: #0d0d0d;
  padding: 12px;

  pre {
    margin: 0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 7px;
    line-height: 1.65;
    color: rgba(0, 196, 138, 0.55);
    white-space: pre;
    pointer-events: none;
    user-select: none;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 55%;
    background: linear-gradient(to bottom, transparent, #0d0d0d);
  }
`

const CodeGalleryInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-top: 1px solid rgba(255,255,255,0.06);
`

const CodeGalleryIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 3px;
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.4);
`

const CodeGalleryLabel = styled.span`
  flex: 1;
  font-size: 11px;
  font-weight: 700;
  color: rgba(255,255,255,0.75);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const CodeGalleryLang = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: ${({ $accent }) => $accent ?? '#00a97b'};
  flex-shrink: 0;
`

const CodeExpandPanel = styled.div`
  margin-top: 12px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid ${({ $accent }) =>
    $accent ? $accent + '40' : 'rgba(0,169,123,0.25)'};
  animation: ${popIn} 0.3s cubic-bezier(0.22,1,0.36,1) both;
`

const CodeExpandHeader = styled.div`
  padding: 16px 20px 14px;
  background: #fafafa;
  border-bottom: 1px solid rgba(0,0,0,0.06);
`

const CodeExpandMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
`

const CodeExpandTitle = styled.p`
  font-size: 14px;
  font-weight: 700;
  color: #111;
  margin-bottom: 4px;
  word-break: keep-all;
`

const CodeExpandDesc = styled.p`
  font-size: 12px;
  color: #888;
  line-height: 1.6;
  word-break: keep-all;
`

const CodeNum = styled.span`
  font-size: 10px;
  font-weight: 700;
  color: rgba(0,0,0,0.25);
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 1px;
`

const CodeLang = styled.span`
  font-size: 10px;
  font-weight: 700;
  color: ${({ $accent }) => $accent ?? '#00c48a'};
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 1px;
  text-transform: uppercase;
`

const Pre = styled.pre`
  margin: 0;
  padding: 24px;
  background: #1a1a1a;
  color: #e2e2e2;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  line-height: 1.75;
  overflow-x: auto;
  white-space: pre;
  tab-size: 4;

  &::-webkit-scrollbar {
    height: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #444;
  }
`

const LearnSection = styled.div`
  padding: 34px 0 0;
  border-top: 1px solid rgba(17, 17, 17, 0.1);
`

const LearnHeader = styled.div`
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 40px;
  padding-bottom: 34px;
  border-bottom: 1px solid rgba(17, 17, 17, 0.08);

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 14px;
  }
`

const LearnTitle = styled.h3`
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #111;
`

const LearnSummary = styled.p`
  margin: 0;
  max-width: 680px;
  font-size: 15px;
  line-height: 1.85;
  color: rgba(17, 17, 17, 0.62);
  word-break: keep-all;
`

const LearnList = styled.div`
  display: flex;
  flex-direction: column;
`

const LearnItem = styled.div`
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 24px;
  padding: 26px 0;
  border-bottom: 1px solid rgba(17, 17, 17, 0.08);
  transition: background 0.25s ease, padding-left 0.25s ease;
  border-radius: 2px;

  &:hover {
    background: rgba(0, 0, 0, 0.016);
    padding-left: 8px;
  }

  @media (max-width: 560px) {
    grid-template-columns: 42px 1fr;
    gap: 16px;
  }
`

const LearnNo = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 900;
  color: #00a97b;
`

const LearnContent = styled.div``

const LearnItemTitle = styled.p`
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 900;
  color: #111;
  letter-spacing: -0.3px;
`

const LearnText = styled.p`
  margin: 0;
  font-size: 14px;
  color: rgba(17, 17, 17, 0.58);
  line-height: 1.8;
  word-break: keep-all;
`

const ImproveBox = styled.div`
  margin-top: 28px;
  padding: 24px 28px;
  border-left: 3px solid #00a97b;
  background: rgba(255, 255, 255, 0.42);
  border-top: 1px solid rgba(17, 17, 17, 0.06);
  border-right: 1px solid rgba(17, 17, 17, 0.06);
  border-bottom: 1px solid rgba(17, 17, 17, 0.06);
`

const ImproveLabel = styled.p`
  margin: 0 0 10px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 1.8px;
  text-transform: uppercase;
  color: #00a97b;
`

const ImproveTitle = styled.p`
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 900;
  color: #111;
`

const StackGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`

const SCol = styled.div``

const SCat = styled.p`
  font-size: 10px;
  font-weight: 700;
  color: #bbb;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: 'JetBrains Mono', monospace;
  margin-bottom: 12px;
`

const STags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`

const STag = styled.span`
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 12px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  color: #555;
  border: 1px solid rgba(0,0,0,0.1);
  font-family: 'JetBrains Mono', monospace;
  animation: ${popIn} 0.4s ease both;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.05);
    border-color: rgba(0, 0, 0, 0.2);
    transform: translateY(-2px);
  }
`