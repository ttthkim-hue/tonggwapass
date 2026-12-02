export type DistributionMode = 'buying_agent' | 'official_import';
export type RiskLevel = 'required' | 'caution' | 'low';

export interface KcInput {
  productName: string;
  specText: string;
  distributionMode: DistributionMode;
  hasPowerOrBattery: boolean;
  hasWireless: boolean;
  isForChildrenUnder13: boolean;
  touchesFoodOrMouth: boolean;
  isChemicalOrCosmetic: boolean;
}

export interface RegulationFinding {
  id: string;
  lawName: string;
  shortTitle: string;
  level: RiskLevel;
  summary: string;
  matchedItems: string[];
  legalBasis: string;
  buyingAgentRule: string;
  officialPortalName: string;
  officialPortalUrl: string;
}

export interface KcAssessmentResult {
  overallLevel: RiskLevel;
  headline: string;
  subHeadline: string;
  findings: RegulationFinding[];
  mandatoryNotices: string[];
  recommendedLabelCategory: 'general' | 'electric' | 'children' | 'food_contact';
  actionChecklist: string[];
}

interface RuleItem {
  label: string;
  keywords: string[];
  buyingAgentBanned?: boolean;
  tier: '안전인증' | '안전확인' | '공급자적합성' | '적합인증' | '적합등록' | '수입식품정밀검사' | '생활화학·화장품';
}

const ELECTRIC_HIGH_RISK_RULES: RuleItem[] = [
  // === 주(住): 전기·가전·조명·배터리 ===
  {
    label: '[주·전열] AC 직결 전열기구(전기장판·온수매트·전기히터·고데기·드라이기)',
    keywords: ['전기장판', '전기요', '온수매트', '전기히터', '온풍기', '고데기', '헤어드라이어', '드라이기', '커피포트', '전기주전자', '전기밥솥', '에어프라이어', '토스터', '다리미', '전기포트', '멀티쿠커', '와플메이커', '인덕션', '전기그릴'],
    buyingAgentBanned: true,
    tier: '안전인증',
  },
  {
    label: '[주·전원] 전원 어댑터·충전기·전선·멀티탭(직류전원장치)',
    keywords: ['어댑터', '어뎁터', '충전기', '고속충전', '멀티탭', '전선', '코드셋', '플러그', '220v', 'ac전원', '파워서플라이', '전원공급장치', 'gan 충전', '전기자동차 충전기'],
    buyingAgentBanned: true,
    tier: '안전인증',
  },
  {
    label: '[주·배터리] 리튬 이차전지·보조배터리·배터리팩(단전지·모듈)',
    keywords: ['리튬', '보조배터리', '배터리팩', '18650', '리튬이온', '리튬폴리머', '충전식 배터리', '파워뱅크', 'battery', '인산철', 'lifepo4', '캠핑 파워뱅크'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[주·가전] 소형 전동·공조·주방가전(가습기·선풍기·공기청정기·청소기·믹서기)',
    keywords: ['가습기', '선풍기', '서큘레이터', '공기청정기', '청소기', '로봇청소기', '제습기', '미니냉장고', '블렌더', '믹서기', '착즙기', '식품건조기', '음식물처리기'],
    buyingAgentBanned: false,
    tier: '안전확인',
  },
  {
    label: '[주·조명] LED 등기구·스탠드·무드등·형광등 안정기',
    keywords: ['led', '무드등', '스탠드', '조명', '천장등', '펜던트등', '식물생장등', '네온사인', '할로겐', '안정기'],
    buyingAgentBanned: false,
    tier: '안전확인',
  },
  {
    label: '[주·미용기기] 전동 미용·안마기기(마사지건·전동칫솔·면도기·LED마스크)',
    keywords: ['마사지건', '안마기', '전동칫솔', '면도기', '이발기', '제모기', '피부미용기', '갈바닉', '고주파 마사지기', 'usb'],
    buyingAgentBanned: false,
    tier: '안전확인',
  },
  {
    label: '[주·가구] 가정용 가구·서랍장(전도 안전)·매트리스·온열침구',
    keywords: ['서랍장', '옷장', '책장', '식탁', '침대', '매트리스', '라텍스', '메모리폼', '이층침대', '수납장'],
    buyingAgentBanned: false,
    tier: '공급자적합성',
  },
  {
    label: '[주·압력/레저] 가정용 압력냄비·압력솥·물놀이기구·헬멧·전동킥보드',
    keywords: ['압력솥', '압력냄비', '헬멧', '자전거 헬멧', '보호대', '물놀이기구', '튜브', '구명조끼', '전동킥보드', '전기자전거', '스노보드', '스케이트'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  // === 의(衣): 의류·섬유·가죽·신발·안경 ===
  {
    label: '[의·섬유] 성인 가정용 섬유제품(의류·내의·침구·커튼·타월 — 안전기준준수)',
    keywords: ['의류', '티셔츠', '바지', '자켓', '코트', '패딩', '니트', '원피스', '속옷', '양말', '침구', '이불', '베개커버', '커튼', '수건', '타월', '모자', '머플러'],
    buyingAgentBanned: false,
    tier: '공급자적합성',
  },
  {
    label: '[의·가죽/신발] 가죽제품·가방·벨트·신발(아릴아민·폼알데하이드·크롬 안전기준)',
    keywords: ['가죽', '가죽가방', '가죽지갑', '가죽벨트', '가죽자켓', '구두', '운동화', '부츠', '슬리퍼', '지갑', '가방', '신발'],
    buyingAgentBanned: false,
    tier: '공급자적합성',
  },
  {
    label: '[의·안경] 선글라스·안경테·도수 물안경(광학·니켈 용출 안전기준)',
    keywords: ['선글라스', '안경테', '블루라이트 차단안경', '물안경', '고글', '스키고글'],
    buyingAgentBanned: false,
    tier: '공급자적합성',
  },
  {
    label: '[주·반려동물] 반려동물 전자·급식·위생기기(자동급식기·정수기·드라이룸)',
    keywords: ['자동급식기', '반려동물 정수기', '고양이 화장실', '펫 드라이룸', '펫 히터', '강아지 이발기'],
    buyingAgentBanned: false,
    tier: '안전확인',
  },
];

const RADIO_RULES: RuleItem[] = [
  {
    label: '[전파·무선] 무선통신 기기(블루투스·Wi-Fi·무선충전·RF·드론)',
    keywords: ['블루투스', 'bluetooth', '와이파이', 'wifi', 'wi-fi', '무선충전', '맥세이프', 'magsafe', 'qi', 'nfc', 'rfid', '드론', 'rc카', '무선마이크', '이어폰', '헤드폰', '스피커', '무선마우스', '무선키보드', '트래커', 'gps', '지그비', 'zigbee', 'matter', '리모컨', '무선'],
    buyingAgentBanned: true,
    tier: '적합인증',
  },
  {
    label: '[전파·웨어러블] 스마트워치·스마트링·키즈워치·헬스밴드',
    keywords: ['스마트워치', '키즈워치', '스마트밴드', '스마트링', '워치', '심박계'],
    buyingAgentBanned: true,
    tier: '적합인증',
  },
  {
    label: '[전파·스마트홈] IoT 허브·스마트플러그·IP카메라·CCTV·도어락',
    keywords: ['스마트플러그', '도어락', '스마트도어락', 'ip카메라', '홈캠', 'cctv', '블랙박스', '공유기', '라우터', '베이비모니터'],
    buyingAgentBanned: true,
    tier: '적합인증',
  },
  {
    label: '[전파·디지털] 전자파 발생 디지털·전동 기기(USB·모터·회로 내장)',
    keywords: ['웹캠', '모니터', '허브', '도킹스테이션', '키보드', '마우스', '전동', '모터', '디지털', '전자저울', '온도계', '스마트', '프로젝터', 'led', '미니pc', '태블릿', '외장ssd'],
    buyingAgentBanned: true,
    tier: '적합등록',
  },
  {
    label: '[전파·차량용] 차량용 무선충전 거치대·TPMS·안드로이드오토 동글',
    keywords: ['차량용 충전기', '차량용 무선충전', '카플레이 동글', '안드로이드오토', 'tpms', '차량용 공기압', '차량용 점프스타터'],
    buyingAgentBanned: true,
    tier: '적합인증',
  },
];

const CHILDREN_RULES: RuleItem[] = [
  {
    label: '[아동·안전인증] 어린이 안전인증 필수 품목(카시트·물놀이 기구·어린이 놀이기구·비비탄총)',
    keywords: ['카시트', '주니어 카시트', '어린이 물놀이', '유아 튜브', '아기 튜브', '어린이 구명조끼', '실내 미끄럼틀', '어린이 그네', '트램펄린', '비비탄'],
    buyingAgentBanned: true,
    tier: '안전인증',
  },
  {
    label: '[아동·완구] 어린이 안전확인 완구(장난감·블록·인형·슬라임·모래놀이·촉감놀이)',
    keywords: ['장난감', '완구', '블록', '레고', '인형', '피규어', '슬라임', '클레이', '모래놀이', '자석블록', '보드게임', '소꿉놀이', '딸랑이', '모빌', 'toy'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[아동·영유아] 36개월 미만 유아용 섬유·침구·유모차·보행기·아기띠',
    keywords: ['유모차', '보행기', '아기띠', '힙시트', '유아복', '아기옷', '신생아옷', '배냇저고리', '턱받이', '속싸개', '아기 이불', '유아 매트', '범퍼침대', '아기욕조', '베이비', 'baby'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[아동·수유/구강] 유아용 젖병·치발기·공갈젖꼭지·이유식기(어린이+식약처 이중 규제)',
    keywords: ['치발기', '공갈젖꼭지', '쪽쪽이', '젖병', '젖꼭지', '유아 빨대컵', '아기 식판', '이유식 스푼', '이유식기'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[아동·학용품] 만 13세 이하 학용품(필통·색연필·크레용·지우개·물감·가위)',
    keywords: ['학용품', '필통', '색연필', '크레용', '크레파스', '지우개', '수채화 물감', '어린이 가위', '연필깎이', '스케치북'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[아동·탈것] 어린이용 자전거·킥보드·인라인·어린이 헬멧',
    keywords: ['어린이 자전거', '유아 킥보드', '어린이 킥보드', '유아 세발자전거', '밸런스바이크', '어린이 인라인', '유아 헬멧'],
    buyingAgentBanned: true,
    tier: '안전확인',
  },
  {
    label: '[아동·의류/생활] 36개월 초과~만 13세 이하 아동용 의류·신발·가방·가구·장신구',
    keywords: ['아동복', '키즈', '어린이', '유아', '아동', '주니어', '초등', '책가방', '어린이 우산', '아동 신발', '어린이 선글라스', '아동 가방', '어린이 책상', '어린이 의자', '어린이 목걸이', '어린이 반지', 'kids'],
    buyingAgentBanned: false,
    tier: '공급자적합성',
  },
];

const FOOD_CONTACT_RULES: RuleItem[] = [
  {
    label: '[식·음용용기] 텀블러·보온병·물병·머그컵·빨대(스테인리스·플라스틱·유리)',
    keywords: ['텀블러', '머그컵', '보온병', '물병', '워터보틀', '컵', '유리컵', '와인잔', '빨대', '스테인리스 빨대', '티팟', '주전자'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
  {
    label: '[식·식기] 접시·그릇·수저·포크·도시락통·밀폐용기',
    keywords: ['접시', '그릇', '식기', '도자기 그릇', '수저', '젓가락', '포크', '나이프', '커트러리', '도시락통', '밀폐용기', '반찬통', '김치통', '샐러드볼'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
  {
    label: '[식·조리도구] 프라이팬·냄비·도마·식칼·주걱·국자·집게',
    keywords: ['프라이팬', '냄비', '도마', '식칼', '주방칼', '주방가위', '주걱', '국자', '뒤집개', '채반', '찜기', '강판', '감자칼', '집게'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
  {
    label: '[식·실리콘/베이킹] 실리콘 몰드·에어프라이어 종이호일·베이킹 틀·유산지',
    keywords: ['실리콘', '실리콘 몰드', '실리콘 찜기', '실리콘 주걱', '베이킹', '몰드', '에어프라이어 종이', '종이호일', '유산지', '오븐팬', '얼음틀', '아이스큐브'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
  {
    label: '[식·커피/가전접촉] 커피머신·커피드리퍼·그라인더·제빙기·분유포트(식품 접촉부)',
    keywords: ['커피드리퍼', '커피머신', '에스프레소 머신', '그라인더', '제빙기', '분유포트', '전기티포트', '탄산수제조기', '우유거품기'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
  {
    label: '[식·가공식품/건기식] 해외 식품·건강기능식품·차·영양제(수입식품신고+금지성분 확인)',
    keywords: ['영양제', '비타민', '프로틴', '단백질 쉐이크', '홍차', '녹차 티백', '원두', '커피캡슐', '초콜릿', '과자', '젤리', '분유', '이유식'],
    buyingAgentBanned: true,
    tier: '수입식품정밀검사',
  },
];

const CHEMICAL_COSMETIC_RULES: RuleItem[] = [
  {
    label: '[주·방향/탈취] 생활화학제품 — 방향제·디퓨저·향초·캔들·인센스·탈취제(초록누리 신고)',
    keywords: ['디퓨저', '방향제', '차량용 방향제', '향초', '캔들', '소이캔들', '탈취제', '섬유탈취제', '인센스', '룸스프레이', '사쉐'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
  {
    label: '[주·세정/세탁] 생활화학제품 — 세정제·세탁세제·섬유유연제·표백제·얼룩제거제',
    keywords: ['세제', '세탁세제', '세정제', '욕실세정제', '주방세제', '섬유유연제', '표백제', '얼룩제거제', '배수구 클리너', '곰팡이 제거제', '캡슐세제'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
  {
    label: '[주·접착/코팅] 생활화학제품 — 접착제·본드·코팅제·광택제·방수스프레이·워셔액',
    keywords: ['접착제', '본드', '순간접착제', '실리콘 실란트', '코팅제', '유리막 코팅제', '광택제', '방수스프레이', '워셔액', '녹제거제', '윤활유'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
  {
    label: '[주·살균/방충] 살생물제품 — 살균제·소독제·방충제·모기기피제·제습제(승인 필수)',
    keywords: ['살균제', '소독제', '방충제', '모기기피', '벌레퇴치', '바퀴벌레약', '개미약', '항균 스프레이', '기피제'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
  {
    label: '[뷰티·화장품] 수입 화장품·향수·헤어·바디케어(화장품책임판매업·표준통관예정보고)',
    keywords: ['화장품', '크림', '세럼', '앰플', '토너', '로션', '립스틱', '향수', '샴푸', '바디워시', '선크림', '마스크팩', '클렌징폼', '네일젤'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
  {
    label: '[위생·의약외품/의료기기] 치약·가글·생리대·마스크·체온계·혈압계·저주파·콘택트렌즈',
    keywords: ['치약', '가글', '구강청결제', '생리대', '보건용 마스크', '손소독제', '체온계', '혈압계', '저주파', '혈당계', '콘택트렌즈', '보청기', '의료기기'],
    buyingAgentBanned: true,
    tier: '생활화학·화장품',
  },
];

function matchRules(text: string, rules: RuleItem[]): RuleItem[] {
  const normalized = text.toLowerCase();
  return rules.filter((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
  );
}

export function evaluateKcCompliance(input: KcInput): KcAssessmentResult {
  const combined = `${input.productName} ${input.specText}`.trim();
  const isAgent = input.distributionMode === 'buying_agent';

  const electricMatches = matchRules(combined, ELECTRIC_HIGH_RISK_RULES);
  const radioMatches = matchRules(combined, RADIO_RULES);
  const childrenMatches = matchRules(combined, CHILDREN_RULES);
  const foodMatches = matchRules(combined, FOOD_CONTACT_RULES);
  const chemMatches = matchRules(combined, CHEMICAL_COSMETIC_RULES);

  const findings: RegulationFinding[] = [];

  // 1. 전안법
  const electricBanned = electricMatches.some((m) => m.buyingAgentBanned);
  const electricLevel: RiskLevel =
    electricBanned || (input.hasPowerOrBattery && !isAgent)
      ? 'required'
      : input.hasPowerOrBattery || electricMatches.length > 0
      ? 'caution'
      : 'low';

  findings.push({
    id: 'kc_elec',
    lawName: '전기용품 및 생활용품 안전관리법 (전안법)',
    shortTitle: 'KC 안전인증·안전확인·공급자적합성',
    level: electricLevel,
    summary:
      electricLevel === 'required'
        ? isAgent && electricBanned
          ? '구매대행 특례 제외 고위험 품목(AC 전열·충전기·리튬배터리 등) 가능성이 높습니다. KC인증 없이 판매 시 통관 보류 및 행정처분 대상입니다.'
          : '정식 사입 수입 시 모델별 KC 안전인증·안전확인 또는 공급자적합성 시험성적서 확보가 필수입니다.'
        : electricLevel === 'caution'
        ? isAgent
          ? '전안법 안전관리 대상일 수 있으며, 구매대행 특례 허용 품목인지 국가기술표준원 고시 대조 후 상세페이지 법정 고지문구 삽입이 필요합니다.'
          : '생활용품·소형가전 해당 여부에 따라 공급자적합성 또는 안전확인 대상이 달라지므로 정격전압·재질 확인이 필요합니다.'
        : '입력 정보 기준 고위험 전기·생활용품 키워드가 감지되지 않았습니다. 정격전압(30V 초과 여부)과 재질만 최종 확인하세요.',
    matchedItems: electricMatches.map((m) => `${m.label} [${m.tier}]`),
    legalBasis: '전안법 제5조·제15조·제23조 및 제35조의2(구매대행 특례)',
    buyingAgentRule: electricBanned
      ? '구매대행 특례 불가(고위험 전기·배터리 품목은 KC인증 필수)'
      : '특례 허용 품목에 한해 KC마크 없이 가능하나 법정 고지문구 필수 표기',
    officialPortalName: '제품안전정보센터 (안전관리대상 조회)',
    officialPortalUrl: 'https://www.safetykorea.kr/',
  });

  // 2. 전파법
  const radioLevel: RiskLevel =
    input.hasWireless || radioMatches.some((m) => m.tier === '적합인증')
      ? 'required'
      : radioMatches.length > 0 || input.hasPowerOrBattery
      ? 'caution'
      : 'low';

  findings.push({
    id: 'kc_radio',
    lawName: '전파법 (방송통신기자재등의 적합성평가)',
    shortTitle: 'KC 전파인증·전자파 적합등록',
    level: radioLevel,
    summary:
      radioLevel === 'required'
        ? '블루투스·Wi-Fi·무선충전·RF 등 무선 기능 포함 시 적합인증 필수입니다. 개인 자가사용 1대 면제는 판매·구매대행에 적용되지 않습니다.'
        : radioLevel === 'caution'
        ? 'USB 전원·디지털 회로·모터가 포함된 기기는 전자파 적합등록 대상일 수 있어 수입 전 동일 모델 인증 이력 조회가 필요합니다.'
        : '무선통신·전자회로 키워드가 감지되지 않았습니다. 전원·회로가 없는 단순 무전원 제품이면 전파법 비대상입니다.',
    matchedItems: radioMatches.map((m) => `${m.label} [${m.tier}]`),
    legalBasis: '전파법 제58조의2(적합성평가) 및 제84조(미인증 판매 벌칙)',
    buyingAgentRule: '판매 목적 구매대행은 자가사용 1대 면제 미적용(동일 모델 기인증 여부 확인 필수)',
    officialPortalName: '국립전파연구원 적합성평가 현황 검색',
    officialPortalUrl: 'https://www.rra.go.kr/',
  });

  // 3. 어린이제품 안전특별법
  const childBanned = childrenMatches.some((m) => m.buyingAgentBanned);
  const childrenLevel: RiskLevel =
    input.isForChildrenUnder13 || childBanned
      ? 'required'
      : childrenMatches.length > 0
      ? 'caution'
      : 'low';

  findings.push({
    id: 'kc_children',
    lawName: '어린이제품 안전 특별법',
    shortTitle: '만 13세 이하 어린이제품 KC',
    level: childrenLevel,
    summary:
      childrenLevel === 'required'
        ? isAgent
          ? '만 13세 이하 완구·유아용 섬유·유모차·학용품 등은 어린이제품 KC 대상이며, 안전인증·안전확인 품목 다수가 구매대행 금지 또는 엄격 제한됩니다.'
          : '어린이제품은 유해물질(프탈레이트·납·카드뮴) 시험 및 KC 마크·한글표시사항 부착이 법적 의무입니다.'
        : childrenLevel === 'caution'
        ? '아동용 섬유·가방 등 공급자적합성 대상 품목일 수 있으므로 사용연령 표기 및 안전기준 준수 확인이 필요합니다.'
        : '만 13세 이하 대상 키워드가 감지되지 않았습니다. 단, 성인용이라도 캐릭터·완구 형태면 어린이제품으로 간주될 수 있습니다.',
    matchedItems: childrenMatches.map((m) => `${m.label} [${m.tier}]`),
    legalBasis: '어린이제품 안전 특별법 제17조·제22조·제25조',
    buyingAgentRule: '어린이용 완구·유아섬유 등 안전인증/확인 품목은 무인증 구매대행 제재 위험 극대',
    officialPortalName: '국가기술표준원 어린이제품 안전관리',
    officialPortalUrl: 'https://www.safetykorea.kr/',
  });

  // 4. 수입식품안전관리특별법
  const foodLevel: RiskLevel =
    input.touchesFoodOrMouth || foodMatches.length > 0 ? 'required' : 'low';

  findings.push({
    id: 'mfds_food_contact',
    lawName: '수입식품안전관리 특별법 (식약처)',
    shortTitle: '식품용 기구·용기·포장 수입신고·정밀검사',
    level: foodLevel,
    summary:
      foodLevel === 'required'
        ? '음식·입에 닿는 기구·용기는 판매 목적 수입 시 식약처 정식 수입신고 및 재질별 정밀검사가 필수입니다. 미신고 구매대행·판매는 세관 폐기 및 고발 1순위입니다.'
        : '식품·구강 접촉 키워드가 감지되지 않았습니다. 주방·식기·텀블러 용도가 아니라면 식약처 기구 검사 비대상입니다.',
    matchedItems: foodMatches.map((m) => `${m.label} [${m.tier}]`),
    legalBasis: '수입식품안전관리 특별법 제20조(수입신고) 및 식품위생법 제10조(표시기준)',
    buyingAgentRule: '식품용 기구·용기(텀블러·식기·조리기구 등)는 식약처 신고 없이 판매 목적 구매대행 불가',
    officialPortalName: '식약처 수입식품정보마루',
    officialPortalUrl: 'https://impfood.mfds.go.kr/',
  });

  // 5. 생활화학제품/화장품 추가 감지 시 별도 경고
  if (input.isChemicalOrCosmetic || chemMatches.length > 0) {
    findings.push({
      id: 'chem_cosmetic',
      lawName: '화학제품안전법(환경부) · 화장품법(식약처)',
      shortTitle: '안전확인대상생활화학제품 / 화장품 책임판매업',
      level: 'required',
      summary:
        '방향제·캔들·세정제 등은 환경부 안전확인대상생활화학제품 신고 필수(구매대행 금지)이며, 화장품 정식 수입은 화장품책임판매업 등록이 필요합니다.',
      matchedItems:
        chemMatches.length > 0
          ? chemMatches.map((m) => `${m.label} [${m.tier}]`)
          : ['생활화학·피부도포 제품 직접 선택'],
      legalBasis: '생활화학제품 및 살생물제의 안전관리에 관한 법률 제10조 / 화장품법 제3조',
      buyingAgentRule: '안전확인대상생활화학제품은 원칙적으로 구매대행 금지 품목',
      officialPortalName: '초록누리 (생활환경안전정보시스템)',
      officialPortalUrl: 'https://ecolife.me.go.kr/',
    });
  }

  const requiredCount = findings.filter((f) => f.level === 'required').length;
  const cautionCount = findings.filter((f) => f.level === 'caution').length;
  const overallLevel: RiskLevel =
    requiredCount > 0 ? 'required' : cautionCount > 0 ? 'caution' : 'low';

  const headline =
    overallLevel === 'required'
      ? `통관·판매 전 필수 인증/신고 ${requiredCount}건이 감지되었습니다`
      : overallLevel === 'caution'
      ? `사전 확인·고지문구 필수 항목 ${cautionCount}건이 있습니다`
      : '4대 고위험 규제 키워드는 감지되지 않았습니다 (기본 한글표시사항 확인)';

  const subHeadline = isAgent
    ? '구매대행 유통 기준 사전 스크리닝 결과입니다. 발주 전 반드시 품목별 특례 제외 여부를 대조하세요.'
    : '정식 사입·수입 유통 기준 사전 스크리닝 결과입니다. 선적 전 시험성적서 및 한글표시사항 라벨을 준비하세요.';

  const mandatoryNotices: string[] = [];
  if (isAgent) {
    mandatoryNotices.push(
      '[전안법 구매대행 필수 고지] 이 제품은 구매대행을 통하여 유통되는 제품입니다. 이 제품은 「전기용품 및 생활용품 안전관리법」에 따른 안전관리대상 제품입니다.'
    );
    if (childrenLevel !== 'low') {
      mandatoryNotices.push(
        '[어린이제품 안내] 본 상품은 만 13세 이하 어린이 대상 제품 여부를 반드시 확인해야 하며, 어린이제품 안전인증·안전확인 대상 품목은 KC인증 없이 판매할 수 없습니다.'
      );
    }
    if (radioLevel !== 'low') {
      mandatoryNotices.push(
        '[전파법 주의] 전파법 적합성평가 대상 기기는 판매 목적 구매대행 시 자가사용 1대 면제 규정이 적용되지 않으므로, 국립전파연구원 기인증 모델 여부를 반드시 확인하세요.'
      );
    }
  } else {
    mandatoryNotices.push(
      '[정식 수입 판매자 필수] 국내 통관 완료 후 소비자에게 인도하기 전, 제품 또는 최소포장 단위에 법정 한글표시사항 스티커 및 KC마크·인증번호를 부착해야 합니다.'
    );
  }

  const recommendedLabelCategory: KcAssessmentResult['recommendedLabelCategory'] =
    foodLevel === 'required'
      ? 'food_contact'
      : childrenLevel === 'required'
      ? 'children'
      : electricLevel !== 'low' || radioLevel !== 'low'
      ? 'electric'
      : 'general';

  const actionChecklist: string[] = [
    '공급사(공장)로부터 영문 스펙시트(정격전압·재질·사용연령·배터리 용량) 확보',
    requiredCount > 0
      ? '해당 법령 공식 포털(제품안전정보센터·전파연구원·수입식품정보마루)에서 동일 모델 인증/검사 대상 여부 최종 조회'
      : '오픈마켓 상품정보제공고시(품명·제조국·수입자·A/S 연락처) 누락 없이 입력',
    '아래 한글표시사항 스티커 라벨 생성기에서 법정 항목 입력 후 인쇄용 라벨 출력',
  ];

  return {
    overallLevel,
    headline,
    subHeadline,
    findings,
    mandatoryNotices,
    recommendedLabelCategory,
    actionChecklist,
  };
}

export interface KoreanLabelData {
  category: 'general' | 'electric' | 'children' | 'food_contact';
  productName: string;
  modelName: string;
  materialOrRating: string;
  sizeOrTemp: string;
  kcNumber: string;
  mfgDate: string;
  manufacturer: string;
  importer: string;
  addressPhone: string;
  origin: string;
  ageOrNotice: string;
  caution: string;
}

export const KC_RULE_GROUPS = {
  electric: ELECTRIC_HIGH_RISK_RULES,
  radio: RADIO_RULES,
  children: CHILDREN_RULES,
  foodContact: FOOD_CONTACT_RULES,
  chemicalCosmetic: CHEMICAL_COSMETIC_RULES,
} as const;

export const LABEL_CATEGORY_FIELDS: Record<
  KoreanLabelData['category'],
  { title: string; materialLabel: string; sizeLabel: string; extraLabel: string }
> = {
  general: {
    title: '품질경영 및 공산품 안전관리법(전안법)에 의한 표시',
    materialLabel: '재질 / 혼용률',
    sizeLabel: '치수 / 규격',
    extraLabel: '제조연월',
  },
  electric: {
    title: '전기용품 및 생활용품 안전관리법에 의한 표시',
    materialLabel: '정격전압 / 소비전력',
    sizeLabel: 'KC 인증번호',
    extraLabel: '제조연월',
  },
  children: {
    title: '어린이제품 안전 특별법에 의한 표시',
    materialLabel: '재질',
    sizeLabel: 'KC 인증번호',
    extraLabel: '사용연령',
  },
  food_contact: {
    title: '식품위생법에 의한 한글표시사항 (기구·용기)',
    materialLabel: '재질 (접촉면 기준)',
    sizeLabel: '내열 / 내냉온도',
    extraLabel: '반품 및 교환처',
  },
};
