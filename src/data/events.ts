import type { CatalogEvent } from "@/lib/types";

/**
 * 운영자가 관리하는 이벤트 목록.
 * - 주최 측 원문에서 확인한 내용만 적는다. 확인하지 못한 값은 비워 둔다.
 * - fields에는 응모 폼을 직접 열어 확인한 항목만 적는다.
 * - 끝난 이벤트도 지우지 않는다. 사용자의 응모 기록이 이 목록을 참조한다. (마감된 응모 전 이벤트는 화면에서 숨긴다)
 * - id는 한 번 정하면 바꾸지 않는다.
 */
export const CATALOG: CatalogEvent[] = [
  {
    id: "seocho-2026-12-wish",
    title: "서초구 소식지 12월호: 2027년 새해 소원 보내기",
    host: "서초구",
    url: "https://www.seocho.go.kr/site/seocho/ex/poll/PollUserFForm.do?plIdx=PL00000250&searchType=S",
    prize: "모바일 상품권 2만 원 상당, 27명",
    deadline: "2026-12-20",
    announceDate: "2027-01-04",
    method: "comment",
    fields: ["name", "phone"],
    target: { minAge: 14 },
    tasks: ["새해 소원 쓰기", "거주지 동 입력"],
    auto: {
      questions: [
        {
          id: "wish",
          label: "2027년 새해 소원",
          hint: "채택되면 이름과 함께 2027년 1월호 소식지에 실릴 수 있어요.",
          multiline: true,
          maxLength: 1300,
        },
        { id: "dong", label: "거주지", hint: "동까지만 적어 주세요. 예: 양재1동", maxLength: 30 },
      ],
      consents: [
        { label: "만 14세 이상이에요", detail: "14세 미만은 법정대리인의 동의가 필요해 자동 응모할 수 없어요." },
        {
          label: "서초구의 개인정보 수집·이용에 동의해요",
          detail:
            "목적: 의견 확인, 중복 방지, 경품 발송. 항목: 이름, 휴대폰번호. 보유: 설문 종료 후 1년. 동의하지 않을 수 있지만 그러면 응모할 수 없어요.",
        },
      ],
      recipe: {
        form: "#PollUserFVo",
        expect: [
          { selector: "label[for=PQ00001724]", text: "새해 소원" },
          { selector: "label[for=PQ00001726]", text: "성명" },
          { selector: "label[for=PQ00001727]", text: "거주지" },
          { selector: "label[for=PQ00001728_1]", text: "만 14세 이상임" },
          { selector: "#label_radioAgree", text: "개인정보수집 이용에 동의" },
          { selector: ".regist-agree", text: "수집 항목 : 이름, 휴대폰번호" },
          { selector: ".regist-agree", text: "종료 후 1년" },
        ],
        fields: [
          { selector: "#puHp1", value: "phone.1" },
          { selector: "#puHp2", value: "phone.2" },
          { selector: "#puHp3", value: "phone.3" },
          { selector: "#PQ00001724", value: "answer.wish" },
          { selector: "#PQ00001726", value: "profile.name" },
          { selector: "#PQ00001727", value: "answer.dong" },
        ],
        checks: [{ selector: "#PQ00001728_1" }, { selector: "#agreeChk" }],
        submit: "input[type=submit]",
      },
    },
    note: "보낸 소원과 이름이 소식지에 실릴 수 있어요. 같은 네트워크에서 여러 명이 참여하면 제한될 수 있어요. 당첨자는 1월 4일 이후 문자로 안내해요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "seoul-2026-12-ppt-vote",
    title: "서울시 AI 활용 우수 PPT 시민투표",
    host: "서울특별시",
    url: "https://mvoting.seoul.go.kr/100269",
    prize: "모바일 커피 쿠폰, 100명",
    deadline: "2026-12-20",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    target: { regions: ["서울"] },
    tasks: ["작품 9건 중 최대 3건 투표"],
    note: "로그인 없이도 투표할 수 있어요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "gg-2026-12-panel",
    title: "경기도 온라인 여론조사 신규 패널 가입 이벤트",
    host: "경기도",
    url: "https://survey.gg.go.kr/app/cscenter/view.do?bbsSn=12&bbscttSn=82116",
    prize: "GS25 모바일 상품권 3천 원, 1,000명",
    deadline: "2026-12-20",
    announceDate: "2026-12-28",
    method: "signup",
    fields: ["name", "phone", "email", "birth", "gender"],
    target: { minAge: 14, regions: ["경기", "서울", "인천"] },
    tasks: ["휴대폰 본인인증", "비밀번호 만들기", "거주지역 선택"],
    note: "가입한 뒤에는 여론조사 안내를 문자, 알림톡, 이메일 중 하나 이상으로 받아야 해요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "gg-2026-12-newsletter-quiz",
    title: "나의 경기도 핫 연말 초성 퀴즈 4회차",
    host: "경기도",
    url: "https://www.gg.go.kr/myggd_hot/user/event26.do/",
    prize: "네이버페이 포인트 5천 원, 50명",
    deadline: "2026-12-21",
    deadlineTime: "23:30",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: ["phone"],
    tasks: ["뉴스레터 구독", "지난 호에서 글자 모아 퀴즈 풀기"],
    note: "21일 오후 11시 30분까지. 필요한 정보는 공고 안내 기준이에요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "nps-webzine-206-quiz",
    title: "국민연금 웹진 2026 하반기호 초성 퀴즈",
    host: "국민연금공단",
    url: "https://www.npswebzine.kr/html/vol206/event-02.php",
    applyUrl: "https://form.naver.com/response/85CTF0wqK8r",
    prize: "커피 기프티콘, 15명",
    deadline: "2026-12-25",
    deadlineTime: "23:30",
    announceDate: "2026-12-31",
    method: "quiz",
    fields: ["name", "phone", "email"],
    tasks: [],
    auto: {
      questions: [
        { id: "subscribe", label: "<내 곁에 국민연금> 구독 여부", hint: "웹진 소식지를 받고 있는지 골라 주세요. 이 폼에는 미구독이 '미구'로 적혀 있어요.", maxLength: 10, options: ["기존 구독", "신규 구독", "미구"], personal: true },
      ],
      consents: [
        { label: "정답을 '치매안심재산관리서비스'로 적어 응모해요", detail: "웹진 본문에 나온 서비스 이름이에요." },
        {
          label: "개인정보 수집·이용과 제3자 제공에 동의해요",
          detail: "항목: 이름, 연락처, 이메일, 답변. 목적: 이벤트 진행과 당첨 안내, 소식지 발송과 구독 관리. 받는 곳: 국민연금공단, 큐라인. 보관: 당첨자 안내 후 1개월.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/85CTF0wqK8r",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: "#nsv_page_control_next", text: "다음" },
              { selector: "form.nsv_survey_reply", text: "이 서비스의 이름은 무엇일까요?" },
            ],
            fields: [{ selector: "#nsv-survey-question-2-short-text-input", value: "text:치매안심재산관리서비스" }],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "참여 정보 입력" },
          { selector: "form.nsv_survey_reply", text: "개인정보 제 3자 제공 동의" },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
          { selector: "input[type=email].nsv_survey_question_respondent_input", value: "profile.email" },
          { question: "구독 여부 확인", value: "answer.subscribe" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-7-0" }, { selector: "#nsv-survey-question-personal-info-agree-v2-8-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    answers: [
      { label: "초성 퀴즈 정답", text: "치매안심재산관리서비스" },
    ],
    note: "25일 오후 11시 30분까지. 응모는 네이버 폼에서 해요. 정답은 문제 설명과 웹진 본문에서 확인했어요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "seoullove-2026-yearend",
    title: "서울사랑 송년 이벤트: 서울 명소 추천, 포토카드, 모의고사",
    host: "서울특별시 서울사랑",
    url: "https://love.seoul.go.kr/event/evt26yearEnd.do",
    prize: "모바일 커피 쿠폰, 세 이벤트 합계 300명",
    deadline: "2026-12-25",
    announceDate: "2026-12-29",
    method: "vote",
    fields: ["name", "phone"],
    tasks: ["명소 고르기, 포토카드 만들기, 모의고사 인증 중 하나 이상"],
    note: "이벤트마다 1인 1회. 주소까지 등록하면 추첨으로 250명에게 2027년 달력도 보내 드려요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "seoul-mvoting-2027-01-survey",
    title: "엠보팅 퀴즈 이벤트 및 서비스 이용 의견 조사",
    host: "서울특별시",
    url: "https://mvoting.seoul.go.kr/mvoting/voting/policyvote/selectPolicyvote.do?vote_no=100157",
    prize: "커피 기프티콘, 500명",
    deadline: "2027-01-05",
    announceDate: "",
    method: "quiz",
    fields: ["phone"],
    tasks: ["퀴즈 3문항 풀기", "이용 의견 답하기"],
    note: "퀴즈를 모두 맞혀야 추첨 대상이에요. AI나 매크로로 참여하면 추첨에서 제외될 수 있어요. 당첨자는 2027년 1월 중 개별 안내해요.",
    verifiedAt: "2026-12-17",
  },
  {
    id: "mediastat-2026-12-ox-quiz",
    title: "방송통계포털 12월 방송통계 OX 퀴즈",
    host: "정보통신정책연구원 방송통계포털",
    url: "https://mediastat.or.kr/kor/event/EventPage.html",
    prize: "통합 온라인 상품권 3만 원 1명, 치킨 세트 3명, 커피 기프티콘 200명",
    deadline: "2026-12-21",
    announceDate: "2026-12-23",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: ["이벤트 페이지에서 정답 O 고르고 이름·휴대전화번호 입력 후 응모"],
    answers: [{ label: "퀴즈 정답", text: "O", choice: true }],
    note: "정답자 중에서 추첨해요. 힌트는 방송통계포털 대시보드의 '방송사 수출입 총괄'이에요. 2024년 수출이 약 6억 1천만 달러, 수입이 약 7천4백만 달러라 정답은 O예요. 휴대폰 번호 하나로 한 번만 응모할 수 있어요. 방송통계포털이 자동 응모를 막고 있어 직접 응모해야 해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "mogef-2026-site-survey",
    title: "성평등가족부 대표 누리집 이용만족도 조사",
    host: "성평등가족부",
    url: "https://www.mogef.go.kr/cp/ocp/cp_ocp_s001d.do?evtKey=evt943&mid=evt800",
    prize: "커피·제과 상품권 1만 원 상당, 300명",
    deadline: "2026-12-20",
    announceDate: "2026-12-24",
    method: "survey",
    fields: ["name", "phone", "gender"],
    tasks: ["Google 계정 로그인", "누리집 이용 설문 12문항 답하기 (연령대, 직업 포함)"],
    note: "응모는 구글 폼에서 해요. 폼을 작성하려면 Google 계정으로 로그인해야 해요. 의견 칸에 비방이나 욕설을 쓰면 당첨에서 빠질 수 있어요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kwdi-gsis-2026-12-quiz",
    title: "성인지통계 12월 퀴즈 이벤트",
    host: "한국여성정책연구원 성인지통계",
    url: "https://gsis.kwdi.re.kr/gsis/kr/event/EventView.html",
    prize: "30명 추첨 (경품 종류는 공고에 없음)",
    deadline: "2026-12-31",
    announceDate: "2027-01-14",
    method: "quiz",
    fields: [],
    tasks: ["객관식 퀴즈 1문항 풀기", "다음 화면에서 응모 정보 입력"],
    answers: [
      { label: "고를 보기", text: "2번 (특정직, 51.7%)", choice: true },
    ],
    note: "정답을 골라야 응모 화면으로 넘어가요. 힌트는 성인지통계 주요통계의 인포그래픽 '중앙·지방자치단체 여성공무원 비율'이고, 정답은 그 인포그래픽 기준이에요. 당첨자는 성인지통계 알림 > 이벤트 > 당첨자발표에 올라와요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "nps-webzine-206-winter-draw",
    title: "국민연금 웹진 2026 하반기호 행운의 겨울 아이템 뽑기",
    host: "국민연금공단",
    url: "https://www.npswebzine.kr/html/vol206/event-01.php",
    prize: "커피 기프티콘 5천 원 상당 (인원은 공고에 없음)",
    deadline: "2026-12-25",
    deadlineTime: "23:30",
    announceDate: "",
    method: "signup",
    fields: ["name", "phone", "email"],
    tasks: ["웹진 구독 신청", "실타래 골라 바로 당첨 확인", "당첨되면 정보 입력"],
    note: "25일 오후 11시 30분까지. 구독자가 아니면 나중에 당첨이 취소돼요. 같은 이메일, IP, 이름, 전화번호로는 한 번만 참여할 수 있고, 웹진 이벤트 4종은 중복 당첨이 안 돼요. 경품은 12월 31일 오후 5시에 보내요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "nps-webzine-206-ox-quiz",
    title: "국민연금 웹진 2026 하반기호 OX 퀴즈",
    host: "국민연금공단",
    url: "https://www.npswebzine.kr/html/vol206/event-03.php",
    applyUrl: "https://form.naver.com/response/GPydxAZDVPH",
    prize: "편의점 기프티콘, 15명",
    deadline: "2026-12-25",
    deadlineTime: "23:30",
    announceDate: "2026-12-31",
    method: "quiz",
    fields: ["name", "phone", "email"],
    tasks: [],
    auto: {
      questions: [
        { id: "subscribe", label: "<내 곁에 국민연금> 구독 여부", hint: "웹진 소식지를 받고 있는지 골라 주세요.", maxLength: 10, options: ["기존 구독", "신규 구독", "미구독"], personal: true },
      ],
      consents: [
        { label: "OX 퀴즈 3문항 모두 O로 골라 응모해요", detail: "세 문장 모두 웹진 본문 내용과 맞아요." },
        {
          label: "개인정보 수집·이용과 제3자 제공에 동의해요",
          detail: "항목: 이름, 연락처, 이메일, 답변. 목적: 이벤트 진행과 당첨 안내, 소식지 발송과 구독 관리. 받는 곳: 국민연금공단, 큐라인. 보관: 당첨자 안내 후 1개월.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/GPydxAZDVPH",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: "#nsv_page_control_next", text: "다음" },
              { selector: "form.nsv_survey_reply", text: "생애 첫 연금보험료 지원제도" },
              { selector: "form.nsv_survey_reply", text: "군복무 크레딧" },
              { selector: "form.nsv_survey_reply", text: "치매안심 재산관리서비스" },
            ],
            fields: [
              { question: "생애 첫 연금보험료 지원제도", value: "text:O" },
              { question: "군복무 크레딧은 실제 복무기간", value: "text:O" },
              { question: "치매안심 재산관리서비스는", value: "text:O" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "참여 정보 입력" },
          { selector: "form.nsv_survey_reply", text: "개인정보 제 3자 제공 동의" },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
          { selector: "input[type=email].nsv_survey_question_respondent_input", value: "profile.email" },
          { question: "구독 여부 확인", value: "answer.subscribe" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-9-0" }, { selector: "#nsv-survey-question-personal-info-agree-v2-10-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    answers: [
      { label: "문장 1", text: "O", choice: true },
      { label: "문장 2", text: "O", choice: true },
      { label: "문장 3", text: "O", choice: true },
    ],
    note: "25일 오후 11시 30분까지. 응모는 네이버 폼에서 해요. 세 문장 모두 웹진 본문 내용과 맞아요. 웹진 이벤트 4종은 중복 당첨이 안 돼요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "nps-webzine-206-reader-voice",
    title: "국민연금 웹진 2026 하반기호 독자 목소리",
    host: "국민연금공단",
    url: "https://www.npswebzine.kr/html/vol206/event-04.php",
    applyUrl: "https://form.naver.com/response/Hm4WTfHaRAH",
    prize: "베이커리 기프티콘, 10명",
    deadline: "2026-12-25",
    deadlineTime: "23:30",
    announceDate: "2026-12-31",
    method: "survey",
    fields: ["name", "phone", "email"],
    tasks: [],
    auto: {
      questions: [
        { id: "review", label: "웹진 206호 소감이나 바라는 점", hint: "리뷰, 평가, 기대감 등 자유롭게 적어 주세요.", multiline: true, maxLength: 1000 },
        { id: "satisfaction", label: "웹진 만족도", hint: "", maxLength: 60, options: ["매우 만족","만족","보통","불만족","매우 불만족"] },
        { id: "fav1", label: "가장 즐겨보는 콘텐츠 1", hint: "여러 개 고를 수 있어요. 2번째부터는 비워도 돼요.", maxLength: 60, options: ["NPS 뉴스","NPS 칼럼","NPS 키워드 돋보기","연금 생애 설계 가이드","모두의 여행","꼬리에 꼬리를 무는 문화 탐구","그린 시그널 · 퓨처 시그널","이벤트"] },
        { id: "fav2", label: "가장 즐겨보는 콘텐츠 2", hint: "", maxLength: 60, options: ["NPS 뉴스","NPS 칼럼","NPS 키워드 돋보기","연금 생애 설계 가이드","모두의 여행","꼬리에 꼬리를 무는 문화 탐구","그린 시그널 · 퓨처 시그널","이벤트"], optional: true },
        { id: "fav3", label: "가장 즐겨보는 콘텐츠 3", hint: "", maxLength: 60, options: ["NPS 뉴스","NPS 칼럼","NPS 키워드 돋보기","연금 생애 설계 가이드","모두의 여행","꼬리에 꼬리를 무는 문화 탐구","그린 시그널 · 퓨처 시그널","이벤트"], optional: true },
        { id: "topic1", label: "더 다뤘으면 하는 주제 1", hint: "여러 개 고를 수 있어요. 2번째부터는 비워도 돼요.", maxLength: 60, options: ["국민연금 제도 및 정책","노후 준비 및 재무 관리","건강 및 의료","여행 및 문화생활","취미 및 자기계발","사회·문화 트렌드 및 최신 이슈","환경 및 지속가능한 생활","일상에 유용한 생활 정보"] },
        { id: "topic2", label: "더 다뤘으면 하는 주제 2", hint: "", maxLength: 60, options: ["국민연금 제도 및 정책","노후 준비 및 재무 관리","건강 및 의료","여행 및 문화생활","취미 및 자기계발","사회·문화 트렌드 및 최신 이슈","환경 및 지속가능한 생활","일상에 유용한 생활 정보"], optional: true },
        { id: "topic3", label: "더 다뤘으면 하는 주제 3", hint: "", maxLength: 60, options: ["국민연금 제도 및 정책","노후 준비 및 재무 관리","건강 및 의료","여행 및 문화생활","취미 및 자기계발","사회·문화 트렌드 및 최신 이슈","환경 및 지속가능한 생활","일상에 유용한 생활 정보"], optional: true },
        { id: "format1", label: "선호하는 콘텐츠 형태 1", hint: "여러 개 고를 수 있어요. 2번째부터는 비워도 돼요.", maxLength: 60, options: ["핵심 정보를 간결하게 정리한 카드뉴스·인포그래픽","전문가가 설명하는 심층 기사","인물 인터뷰 및 실제 사례를 담은 스토리형 기사","궁금증을 해결하는 Q&A","실생활에 활용할 수 있는 체크리스트·가이드","영상 콘텐츠"] },
        { id: "format2", label: "선호하는 콘텐츠 형태 2", hint: "", maxLength: 60, options: ["핵심 정보를 간결하게 정리한 카드뉴스·인포그래픽","전문가가 설명하는 심층 기사","인물 인터뷰 및 실제 사례를 담은 스토리형 기사","궁금증을 해결하는 Q&A","실생활에 활용할 수 있는 체크리스트·가이드","영상 콘텐츠"], optional: true },
        { id: "route", label: "웹진을 처음 알게 된 경로", hint: "", maxLength: 60, options: ["국민연금공단 홈페이지","국민연금공단 SNS(인스타그램, 블로그 등)","이메일 뉴스레터","인터넷 검색","지인 소개"] },
        { id: "subscribe", label: "웹진 구독 여부", hint: "", maxLength: 60, options: ["기존 구독","신규 구독","미구독"], personal: true },
        { id: "period", label: "웹진 구독 기간", hint: "", maxLength: 60, options: ["미구독","이번 호부터 구독","1년 미만","1년 이상~2년 미만","2년 이상~3년 미만","3년 이상"], personal: true },
        { id: "inconv1", label: "이용하면서 불편했던 점 1", hint: "여러 개 고를 수 있어요. 2번째부터는 비워도 돼요.", maxLength: 60, options: ["특별히 불편한 점이 없다","원하는 콘텐츠를 찾기 어렵다","글자 크기나 화면 구성이 보기 불편하다","모바일에서 이용하기 불편하다","콘텐츠를 읽거나 화면을 이동하는 데 시간이 오래 걸린다"] },
        { id: "inconv2", label: "이용하면서 불편했던 점 2", hint: "", maxLength: 60, options: ["특별히 불편한 점이 없다","원하는 콘텐츠를 찾기 어렵다","글자 크기나 화면 구성이 보기 불편하다","모바일에서 이용하기 불편하다","콘텐츠를 읽거나 화면을 이동하는 데 시간이 오래 걸린다"], optional: true },
        { id: "gender", label: "성별", hint: "", maxLength: 60, options: ["남성","여성"], personal: true },
        { id: "age", label: "연령대", hint: "", maxLength: 60, options: ["10대","20대","30대","40대","50대","60대","70대 이상"], personal: true },
      ],
      consents: [
        {
          label: "개인정보 수집·이용과 제3자 제공에 동의해요",
          detail: "항목: 이름, 연락처, 이메일, 답변. 목적: 이벤트 진행과 당첨 안내, 소식지 발송과 구독 관리. 받는 곳: 국민연금공단, 큐라인. 보관: 당첨자 안내 후 1개월.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/Hm4WTfHaRAH",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: "#nsv_page_control_next", text: "다음" },
              { selector: "form.nsv_survey_reply", text: "206호에 대한 전반적인 리뷰 소감" },
              { selector: "form.nsv_survey_reply", text: "얼마나 오랫동안 구독하셨나요?" },
            ],
            fields: [
              { selector: "#nsv-survey-question-2-short-text-input", value: "answer.review" },
              { question: "얼마나 만족하시나요?", value: "answer.satisfaction" },
              { question: "가장 즐겨보는 콘텐츠는", value: "answer.fav1" },
              { question: "가장 즐겨보는 콘텐츠는", value: "answer.fav2", optional: true },
              { question: "가장 즐겨보는 콘텐츠는", value: "answer.fav3", optional: true },
              { question: "더 많이 다뤘으면 하는 주제는", value: "answer.topic1" },
              { question: "더 많이 다뤘으면 하는 주제는", value: "answer.topic2", optional: true },
              { question: "더 많이 다뤘으면 하는 주제는", value: "answer.topic3", optional: true },
              { question: "어떤 형태의 콘텐츠를 가장 선호하시나요?", value: "answer.format1" },
              { question: "어떤 형태의 콘텐츠를 가장 선호하시나요?", value: "answer.format2", optional: true },
              { question: "처음 알게 된 경로는", value: "answer.route" },
              { question: "구독 여부를 알려 주세요.", value: "answer.subscribe" },
              { question: "얼마나 오랫동안 구독하셨나요?", value: "answer.period" },
              { question: "이용하면서 불편했던 점은", value: "answer.inconv1" },
              { question: "이용하면서 불편했던 점은", value: "answer.inconv2", optional: true },
              { question: "성별은 무엇인가요?", value: "answer.gender" },
              { question: "연령이 어떻게 되시나요?", value: "answer.age" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "참여 정보 입력" },
          { selector: "form.nsv_survey_reply", text: "개인정보 제 3자 제공 동의" },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
          { selector: "input[type=email].nsv_survey_question_respondent_input", value: "profile.email" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-9-0" }, { selector: "#nsv-survey-question-personal-info-agree-v2-10-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    note: "25일 오후 11시 30분까지. 응모는 네이버 폼에서 해요. 웹진 이벤트 4종은 중복 당첨이 안 돼요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "smc-webzine-290-crossword",
    title: "서울의회 웹진 12월호 낱말 퀴즈",
    host: "서울특별시의회",
    url: "https://kyungsungmedia.com/remote/service/seoul/2026/12/event_iframe.html",
    prize: "투썸플레이스 떠먹는 아이스박스와 아메리카노, 10명",
    deadline: "2026-12-30",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 가로 시민 / 상생 협력 / 책임 의정, 세로 알파쉽 / 기초의원 / 도시경쟁력으로 적어 응모해요",
          detail: "서울의회 웹진 12월호 기사에서 찾은 정답이에요. 힌트 기사는 퀴즈 페이지의 '힌트보기'에서 볼 수 있어요.",
        },
        {
          label: "서울특별시의회의 개인정보 수집·이용에 동의해요",
          detail:
            "수집하는 곳: 서울특별시의회, 경성미디어그룹. 목적: 웹진 이벤트 경품 발송. 항목: 이름, 휴대폰 번호. 보유: 동의한 날부터 경품을 줄 때까지. 동의하지 않으면 응모할 수 없어요.",
        },
      ],
      recipe: {
        form: "form.formbox",
        expect: [
          { selector: ".clue-section--across", text: "가장 많이 언급된 키워드는 ○○이다" },
          { selector: ".clue-section--across", text: "실력 있는 견제와 ○○ ○○으로" },
          { selector: ".clue-section--across", text: "승부하는 ○○ ○○을 펼치겠다" },
          { selector: ".clue-section--down", text: "길을 먼저 열어나가는 ○○○이 되는" },
          { selector: ".clue-section--down", text: "○○○○을 거쳐 서울시의원이 된" },
          { selector: ".clue-section--down", text: "미래 ○○○○○을 높이는" },
          { selector: "label[for=input_name]", text: "이름" },
          { selector: "label[for=input_phone]", text: "휴대폰 번호" },
          { selector: "label[for=input_agree]", text: "개인정보 수집·이용 동의" },
          { selector: ".agree-modal", text: "이름, 휴대폰 번호" },
          { selector: ".agree-modal", text: "경품 제공일까지" },
        ],
        fields: [
          { selector: "#answer01", value: "text:시민" },
          { selector: "#answer02", value: "text:상생 협력" },
          { selector: "#answer03", value: "text:책임 의정" },
          { selector: "#answer04", value: "text:알파쉽" },
          { selector: "#answer05", value: "text:기초의원" },
          { selector: "#answer06", value: "text:도시경쟁력" },
          { selector: "#input_name", value: "profile.name" },
          { selector: "#input_phone", value: "profile.phone" },
        ],
        checks: [{ selector: "#input_agree" }],
        submit: "button.btn-submit",
      },
    },
    note: "정답을 모두 맞힌 사람 중에서 추첨해요. 웹진 기사 기준 정답은 가로 ① 시민, ② 상생 협력, ③ 책임 의정, 세로 ① 알파쉽, ② 기초의원, ③ 도시경쟁력이에요. 당첨자는 2027년 1월호 웹진(webzine.smc.seoul.kr)에 나와요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "balance-2026-12-survey",
    title: "지방시대위원회 국민 의견 수렴 설문",
    host: "대통령 직속 지방시대위원회",
    url: "https://forms.gle/y8seVd2prmHmaRTo9",
    prize: "우수 응답자 상금 30만 원 1명, 10만 원 3명, 5만 원 6명. 그 밖의 참여자 중 네이버페이 5천 원 10명",
    deadline: "2026-12-20",
    announceDate: "2026-12-28",
    method: "survey",
    fields: ["phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "gender", label: "성별", hint: "", maxLength: 10, options: ["남성", "여성", "선택하지 않음"], personal: true },
        { id: "age", label: "연령대", hint: "", maxLength: 10, options: ["10대 이하", "20대", "30대", "40대", "50대", "60대 이상"], personal: true },
        {
          id: "region",
          label: "사는 지역",
          personal: true,
          hint: "",
          maxLength: 30,
          options: ["수도권(서울·인천·경기)", "전남광주통합특별시", "부울경(부산·울산·경남)", "충청권(대전·세종·충남·충북)", "대구·경북권", "강원특별자치도", "전북특별자치도", "제주특별자치도"],
        },
        { id: "job", label: "직업", hint: "", maxLength: 10, options: ["직장인", "학생", "자영업", "전업주부", "프리랜서", "취업준비생", "기타"], personal: true },
        { id: "interest", label: "주로 관심 있는 정책 분야", hint: "", maxLength: 20, options: ["일자리·경제", "교육·인재양성", "지역복지·생활환경", "교통·인프라", "문화·관광", "정치·행정", "기타"] },
        { id: "aware", label: "지방시대위원회를 알고 있었나요?", hint: "", maxLength: 10, options: ["예", "아니오"] },
        {
          id: "route",
          label: "지방시대위원회를 알게 된 경로",
          hint: "'예'를 고른 경우에만 물어요.",
          maxLength: 40,
          options: ["TV·신문·라디오 등 언론 보도", "지방시대위원회 공식 홈페이지", "지방시대위원회 SNS(인스타그램, 페이스북 등)", "정부기관·지자체 홍보자료"],
          optional: true,
        },
        {
          id: "need",
          label: "사는 지역이 더 살기 좋아지려면 가장 필요한 것",
          hint: "",
          maxLength: 40,
          options: ["양질의 일자리 창출 및 산업 기반 강화", "교통 및 대중교통 인프라 개선", "교육‧보육 및 의료 서비스 확대", "문화‧관광 활성화 및 생활환경 향상", "지방자치 역량 및 재정 자율성 강화"],
        },
        {
          id: "policy",
          label: "5극3특 국가균형발전 전략에 대한 생각",
          hint: "5개 초광역권과 3개 특별자치도를 기반으로 수도권 일극체제에서 벗어나 균형발전을 추진하는 전략이에요.",
          maxLength: 20,
          options: ["매우 찬성한다", "찬성하는 편이다", "잘 모르겠다", "보완이 필요하다", "반대한다"],
        },
        { id: "fix", label: "보완이 필요하다고 생각하는 이유", hint: "'보완이 필요하다'를 고른 경우에만 물어요.", multiline: true, maxLength: 1000, optional: true },
        { id: "oppose", label: "반대하는 이유", hint: "'반대한다'를 고른 경우에만 물어요.", multiline: true, maxLength: 1000, optional: true },
        {
          id: "actor",
          label: "지역균형성장에서 가장 중요한 주체",
          hint: "",
          maxLength: 20,
          options: ["중앙정부", "지방자치정부", "지역기업 및 스타트업", "지역 주민 및 청년층", "민간 연구‧교육기관"],
        },
        {
          id: "youth",
          label: "지역 정주와 청년 유입을 위해 가장 먼저 할 정책",
          hint: "",
          maxLength: 30,
          options: ["정주 주택‧생활환경 개선", "청년 창업‧취업 기회 확대", "교통‧교육‧의료망 접근성 향상", "지역 특화 산업 및 관광 활성화", "지방으로의 이전‧이주 인센티브 제공"],
        },
        {
          id: "future",
          label: "살고 싶은 권역의 모습",
          hint: "",
          maxLength: 40,
          options: ["출퇴근·통학이 1시간 이내 가능한 거점생활권", "지역산업과 연계된 고급 일자리 밀집 지역", "문화‧여가‧관광이 활성화된 생활권", "자연‧농어촌과 도시가 조화된 정주 환경", "자치와 재정이 자율적으로 운영되는 지역사회"],
        },
        { id: "ideal", label: "바라는 살기 좋은 지역의 모습", hint: "일자리, 주거, 교육, 의료, 문화 등", multiline: true, maxLength: 1000, optional: true },
        { id: "local", label: "지방에서 살기 위해 가장 필요한 것", hint: "교육, 일자리, 정치, 생활환경 등에서 필요한 변화", multiline: true, maxLength: 1000, optional: true },
        { id: "message", label: "지방시대위원회에 바라는 점", hint: "", multiline: true, maxLength: 1000, optional: true },
      ],
      consents: [
        {
          label: "개인정보 이용에 동의해요",
          detail: "폼의 '개인정보 이용에 동의하십니까?'에 '예'로 답해요. 항목: 휴대전화 번호. 경품 발송과 당첨자 안내에만 쓰여요. 동의하지 않으면 참여가 제한돼요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeqrH33vvJrhuV5UdAc7SXZPtKx8pthxKqvuTk0Tvs08Ptkmw/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "1. 귀하의 성별은 무엇입니까?" }],
            fields: [
              { selector: '[data-params*="[785414741,"]', value: "answer.gender" },
              { selector: '[data-params*="[294431091,"]', value: "answer.age" },
              { selector: '[data-params*="[1429988515,"]', value: "answer.region" },
              { selector: '[data-params*="[1917813990,"]', value: "answer.job" },
              { selector: '[data-params*="[1445201879,"]', value: "answer.interest" },
              { selector: '[data-params*="[1783357383,"]', value: "answer.aware" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "6-1. 지방시대위원회를 어떤 경로로 알게 되셨습니까?" }],
            fields: [{ selector: '[data-params*="[1717426218,"]', value: "answer.route", optional: true }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "7. 귀하가 거주하는 지역이 더 살기 좋아지기 위해" }],
            fields: [
              { selector: '[data-params*="[617806764,"]', value: "answer.need" },
              { selector: '[data-params*="[381408366,"]', value: "answer.policy" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "해당 정책에 보완이 필요하다고 생각하시는 이유" }],
            fields: [{ selector: '[data-params*="[609598282,"]', value: "answer.fix", optional: true }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "해당 정책에 반대하시는 이유" }],
            fields: [{ selector: '[data-params*="[1669380229,"]', value: "answer.oppose", optional: true }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "9. 지역균형성장을 실현하는 데 있어" }],
            fields: [
              { selector: '[data-params*="[1265619603,"]', value: "answer.actor" },
              { selector: '[data-params*="[1665263058,"]', value: "answer.youth" },
              { selector: '[data-params*="[2111213581,"]', value: "answer.future" },
              { selector: '[data-params*="[894180446,"]', value: "answer.ideal", optional: true },
              { selector: '[data-params*="[1333041916,"]', value: "answer.local", optional: true },
              { selector: '[data-params*="[1320390725,"]', value: "answer.message", optional: true },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "개인정보 이용에 동의하십니까?" }],
            fields: [
              { selector: '[data-params*="[650234370,"]', value: "profile.phone" },
              { selector: '[data-params*="[1676531564,"]', value: "text:예" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "#mG61Hd", text: "설문에 응해주셔서 감사합니다." }],
        fields: [],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    note: "응모는 구글 폼에서 해요. 5분 정도 걸려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "gangnam-life-376-crossword",
    title: "강남라이프 12월호 가로세로 퀴즈",
    host: "강남구",
    url: "https://www.gangnam.go.kr/gangnamlife/2026/html/vol376/sub02_06.html",
    prize: "20명 추첨 (경품 종류는 공고에 없음)",
    deadline: "2026-12-20",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "address",
          label: "경품 받을 주소",
          hint: "폼에 주소 칸이 하나뿐이라 상세주소까지 한 줄로 적어 주세요.",
          maxLength: 200,
        },
      ],
      consents: [
        {
          label: "정답을 가로 그린스마트쉼터, 영동전통시장 / 세로 강남글로벌빌리지센터, 어깨동무장학회로 적어 응모해요",
          detail: "강남라이프 12월호 기사에서 찾은 정답이에요. 낱말판에서 겹치는 칸(터, 장)도 서로 맞아요.",
        },
        {
          label: "강남라이프의 개인정보 수집·이용에 동의해요",
          detail:
            "목적: 경품 발송, 발송 관련 문의 처리. 항목: 성명, 휴대전화번호, 주소. 보유: 경품 발송일로부터 180일. 경품 발송은 하나로애드컴에 맡겨요. 동의하지 않으면 응모가 제한될 수 있어요.",
        },
      ],
      recipe: {
        form: "div.quiz_wrap",
        expect: [
          { selector: "div.quiz_wrap", text: "지붕에 매달린 산타 풍선을 만날 수 있는 쉼터의 이름" },
          { selector: "div.quiz_wrap", text: "에도 등장한 전통시장의 이름" },
          { selector: "div.quiz_wrap", text: "외국인들의 한국 생활을 돕는 이 센터의 이름" },
          { selector: "div.quiz_wrap", text: "2023년 시작한 장학회의 이름" },
          { selector: "div.quiz_wrap", text: "성명, 연락처(휴대전화번호), 주소" },
          { selector: "div.quiz_wrap", text: "경품 발송일로부터 180일까지" },
        ],
        fields: [
          { selector: "#input1", value: "text:스마트쉼터" },
          { selector: "#input2", value: "text:전통시장" },
          { selector: "#input3", value: "text:글로벌빌리지센터" },
          { selector: "#input4", value: "text:어깨동무장학회" },
          { selector: "#in1", value: "text:스" },
          { selector: "#in2", value: "text:마" },
          { selector: "#in3", value: "text:트" },
          { selector: "#in4", value: "text:쉼" },
          { selector: "#in5", value: "text:터" },
          { selector: "#in6", value: "text:전" },
          { selector: "#in7", value: "text:통" },
          { selector: "#in8", value: "text:시" },
          { selector: "#in9", value: "text:장" },
          { selector: "#in10", value: "text:글" },
          { selector: "#in11", value: "text:로" },
          { selector: "#in12", value: "text:벌" },
          { selector: "#in13", value: "text:빌" },
          { selector: "#in14", value: "text:리" },
          { selector: "#in15", value: "text:지" },
          { selector: "#in16", value: "text:센" },
          { selector: "#in17", value: "text:어" },
          { selector: "#in18", value: "text:깨" },
          { selector: "#in19", value: "text:동" },
          { selector: "#in20", value: "text:무" },
          { selector: "#in21", value: "text:학" },
          { selector: "#in22", value: "text:회" },
          { selector: "#txtName", value: "profile.name" },
          { selector: "#txtTel", value: "profile.phone" },
          { selector: "#txtMail", value: "answer.address" },
        ],
        checks: [{ selector: "#agree_yes" }],
        submit: "a.mailtr",
      },
    },
    note: "정답은 12월호 기사 기준이에요. 그린스마트쉼터는 '강남 여기 어때', 영동전통시장은 'K-컬처 인 강남', 강남글로벌빌리지센터는 '휴먼 강남', 어깨동무장학회는 '강남에 살아요' 기사에 나와요. 기사 본문의 단어로 채점해요. 당첨자 발표와 경품 발송은 2027년 1월 1일 이후예요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "keco-2026-12-mission-quiz",
    title: "한국환경공단 미션 퀴즈 이벤트",
    host: "한국환경공단",
    url: "https://blog.naver.com/PostView.naver?blogId=kecoprumy&logNo=224515796822",
    applyUrl: "https://form.naver.com/response/U5jXn9p7Uj",
    prize: "케이크 쿠폰 15명, 커피 쿠폰 85명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "quiz",
    fields: [],
    tasks: ["네이버 로그인", { text: "한국환경공단 블로그 이웃 추가와 게시물 좋아요", url: "https://blog.naver.com/kecoprumy/224515796822" }, { text: "정답과 인증샷을 네이버 폼에 제출", url: "https://form.naver.com/response/U5jXn9p7Uj" }, { text: "댓글로 친구 태그", url: "https://blog.naver.com/kecoprumy/224515796822" }],
    answers: [
      { label: "퀴즈 정답", text: "② 깨끗한 환경을 미래 세대까지 이어가는 것", url: "https://form.naver.com/response/U5jXn9p7Uj", choice: true },
    ],
    note: "공단 미션 '지속가능한 미래, 함께 누리는 환경'이 미래세대까지 깨끗한 환경을 누리게 하겠다는 뜻이라고 같은 글에 나와요. 당첨자는 12월 중 문자로 알려 줘요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "anseong-2026-top10-news-vote",
    title: "2026년 안성을 빛낸 10대 뉴스 투표",
    host: "안성시",
    url: "https://blog.naver.com/PostView.naver?blogId=anseongsi1&logNo=224515381359",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfb6L46RLEPiC2uz_7Ztna0Bs-S5PGouR_qCChmIweQ5ateYA/viewform",
    prize: "네이버페이 1만 원, 100명",
    deadline: "2026-12-20",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    tasks: [{ text: "안녕안성 SNS 계정 팔로우 (인스타그램)", url: "https://www.instagram.com/anseong_city/" }],
    auto: {
      questions: [
        { id: "pick1", label: "뽑을 뉴스 1", hint: "서로 다른 뉴스 3개를 골라 주세요. 폼은 정확히 3개를 골라야 받아요.", maxLength: 80, options: ["1. 첨단산업 도시로 힘찬 발걸음‥안성테크노밸리 준공·산업진흥원 출범","2. 미래 모빌리티의 심장이 뛴다‥현대차그룹 배터리 안성캠퍼스 연구시설 내년 가동 채비 끝","3. 대중교통은 촘촘하게, 도로는 시원하게‥교통 인프라 개선","4. 등하교도 귀갓길도 안심‥청소년 맞춤형 통학·귀가 지원","5. 안성맞춤 인재를 키우다‥자기주도학습센터 구축·장학사업 신설","6. 안성형 통합돌봄 본격 시행‥전국 선도 모델 제시","7. 외국인 주민 1만 5천 명 시대‥더불어 살아가는 상생 도시 조성","8. 함께 일군 지역경제 선순환‥사회연대경제 활성화 앞장","9. 고향사랑기부제 대외 우수성 입증‥생활밀착형 지정기부로 차별화","10. 문화관광의 새로운 도약‥칠곡호수공원 음악분수 개장·문화관광재단 출범 기반 마련","11. 금석천의 화려한 변신‥생태복원·물순환 기반 완성","12. 농사도 발전도 함께‥주민 주도 1MW급 영농형 태양광 준공","13. 버려진 땅에 햇빛을 담다‥공유부지 활용 공공형 햇빛연금 조성"] },
        { id: "pick2", label: "뽑을 뉴스 2", hint: "", maxLength: 80, options: ["1. 첨단산업 도시로 힘찬 발걸음‥안성테크노밸리 준공·산업진흥원 출범","2. 미래 모빌리티의 심장이 뛴다‥현대차그룹 배터리 안성캠퍼스 연구시설 내년 가동 채비 끝","3. 대중교통은 촘촘하게, 도로는 시원하게‥교통 인프라 개선","4. 등하교도 귀갓길도 안심‥청소년 맞춤형 통학·귀가 지원","5. 안성맞춤 인재를 키우다‥자기주도학습센터 구축·장학사업 신설","6. 안성형 통합돌봄 본격 시행‥전국 선도 모델 제시","7. 외국인 주민 1만 5천 명 시대‥더불어 살아가는 상생 도시 조성","8. 함께 일군 지역경제 선순환‥사회연대경제 활성화 앞장","9. 고향사랑기부제 대외 우수성 입증‥생활밀착형 지정기부로 차별화","10. 문화관광의 새로운 도약‥칠곡호수공원 음악분수 개장·문화관광재단 출범 기반 마련","11. 금석천의 화려한 변신‥생태복원·물순환 기반 완성","12. 농사도 발전도 함께‥주민 주도 1MW급 영농형 태양광 준공","13. 버려진 땅에 햇빛을 담다‥공유부지 활용 공공형 햇빛연금 조성"] },
        { id: "pick3", label: "뽑을 뉴스 3", hint: "", maxLength: 80, options: ["1. 첨단산업 도시로 힘찬 발걸음‥안성테크노밸리 준공·산업진흥원 출범","2. 미래 모빌리티의 심장이 뛴다‥현대차그룹 배터리 안성캠퍼스 연구시설 내년 가동 채비 끝","3. 대중교통은 촘촘하게, 도로는 시원하게‥교통 인프라 개선","4. 등하교도 귀갓길도 안심‥청소년 맞춤형 통학·귀가 지원","5. 안성맞춤 인재를 키우다‥자기주도학습센터 구축·장학사업 신설","6. 안성형 통합돌봄 본격 시행‥전국 선도 모델 제시","7. 외국인 주민 1만 5천 명 시대‥더불어 살아가는 상생 도시 조성","8. 함께 일군 지역경제 선순환‥사회연대경제 활성화 앞장","9. 고향사랑기부제 대외 우수성 입증‥생활밀착형 지정기부로 차별화","10. 문화관광의 새로운 도약‥칠곡호수공원 음악분수 개장·문화관광재단 출범 기반 마련","11. 금석천의 화려한 변신‥생태복원·물순환 기반 완성","12. 농사도 발전도 함께‥주민 주도 1MW급 영농형 태양광 준공","13. 버려진 땅에 햇빛을 담다‥공유부지 활용 공공형 햇빛연금 조성"] },
      ],
      consents: [
        {
          label: "안성시의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집 및 이용 동의'에 '동의합니다'로 답해요. 항목: 성함, 연락처. 경품 발송에 쓰여요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfb6L46RLEPiC2uz_7Ztna0Bs-S5PGouR_qCChmIweQ5ateYA/viewform",
        form: "#mG61Hd",
        expect: [
          { selector: "#mG61Hd", text: "2026년 안성을 빛낸 10대 뉴스를 3개 선택해주세요." },
          { selector: "#mG61Hd", text: "개인정보 수집 및 이용 동의" },
        ],
        fields: [
          { selector: '[data-params*="[679138279,"]', value: "answer.pick1" },
          { selector: '[data-params*="[679138279,"]', value: "answer.pick2" },
          { selector: '[data-params*="[679138279,"]', value: "answer.pick3" },
          { selector: '[data-params*="[1238319781,"]', value: "profile.name" },
          { selector: '[data-params*="[1803719267,"]', value: "profile.phone" },
          { selector: '[data-params*="[200818373,"]', value: "text:동의합니다" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    note: "응모는 구글 폼에서 해요. 참여자 중 무작위로 100명을 뽑고, 따로 발표 없이 당첨자에게 바로 보내요. 10대 뉴스는 12월 21일 안성시 홈페이지에 발표해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kotsa-2026-12-mileage-stats-vote",
    title: "자동차주행거리통계 새 항목 투표 (영상 퀴즈 포함)",
    host: "한국교통안전공단",
    url: "https://www.youtube.com/watch?v=kkW9eJUKt9k",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdC2MxpVigjskfRGYDJH-iuMQombZXOLEFo3luyyHajUh0K5Q/viewform",
    prize: "네이버페이 5천 원, 100명",
    deadline: "2026-12-18",
    announceDate: "2026-12-24",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "stat1", label: "새로 생겼으면 하는 통계 1", hint: "최대 3개까지 고를 수 있어요. 2, 3번째는 비워도 돼요.", maxLength: 60, options: ["① 시·군·구별 평균 주행거리","② 차 크기별 (경차·소형·중형·대형·SUV 등)","③ 제조사·모델별","④ 전기차·하이브리드·수소차를 각각 나눈 통계","⑤ 연식(차령)별","⑥ 주행거리 구간별 차량 비율 (예: 1년 1만km 미만 차는 몇 %?)","⑦ 사업용 세부 (택시·버스·화물·렌터카 등)","⑧ 운전자 연령대·성별별","⑨ 월별·계절별 변화"] },
        { id: "stat2", label: "새로 생겼으면 하는 통계 2", hint: "", maxLength: 60, options: ["① 시·군·구별 평균 주행거리","② 차 크기별 (경차·소형·중형·대형·SUV 등)","③ 제조사·모델별","④ 전기차·하이브리드·수소차를 각각 나눈 통계","⑤ 연식(차령)별","⑥ 주행거리 구간별 차량 비율 (예: 1년 1만km 미만 차는 몇 %?)","⑦ 사업용 세부 (택시·버스·화물·렌터카 등)","⑧ 운전자 연령대·성별별","⑨ 월별·계절별 변화"], optional: true },
        { id: "stat3", label: "새로 생겼으면 하는 통계 3", hint: "", maxLength: 60, options: ["① 시·군·구별 평균 주행거리","② 차 크기별 (경차·소형·중형·대형·SUV 등)","③ 제조사·모델별","④ 전기차·하이브리드·수소차를 각각 나눈 통계","⑤ 연식(차령)별","⑥ 주행거리 구간별 차량 비율 (예: 1년 1만km 미만 차는 몇 %?)","⑦ 사업용 세부 (택시·버스·화물·렌터카 등)","⑧ 운전자 연령대·성별별","⑨ 월별·계절별 변화"], optional: true },
        { id: "use", label: "고른 통계를 어디에 쓰고 싶은지, 바라는 점", hint: "폼에서 꼭 적어야 하는 칸이에요.", multiline: true, maxLength: 1000 },
      ],
      consents: [
        {
          label: "영상 퀴즈 정답을 ② 37.8km로 골라 응모해요",
          detail: "공단이 발표한 2025년 자동차주행거리통계에서 자동차 1대의 하루 평균 주행거리는 37.8km예요.",
        },
        {
          label: "한국교통안전공단의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집 및 이용에 대한 동의'에 '동의'로 답해요. 항목: 성명, 연락처. 경품 발송에 쓰여요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdC2MxpVigjskfRGYDJH-iuMQombZXOLEFo3luyyHajUh0K5Q/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "2025년 우리나라 자동차 1대의 하루 평균 주행거리는?" }],
            fields: [
              { selector: '[data-params*="[666088756,"]', value: "text:② 37.8km" },
              { selector: '[data-params*="[239826693,"]', value: "answer.stat1" },
              { selector: '[data-params*="[239826693,"]', value: "answer.stat2", optional: true },
              { selector: '[data-params*="[239826693,"]', value: "answer.stat3", optional: true },
              { selector: '[data-params*="[1494412579,"]', value: "answer.use" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "[role=listitem]", text: "개인정보 수집 및 이용에 대한 동의" }],
        fields: [
          { selector: '[data-params*="[1344103950,"]', value: "profile.name" },
          { selector: '[data-params*="[1687493508,"]', value: "profile.phone" },
          { selector: '[data-params*="[501650572,"]', value: "text:동의" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    note: "응모는 구글 폼에서 해요. 퀴즈 정답 37.8km는 공단 발표를 다룬 파이낸셜뉴스 2026년 6월 29일 기사에서 확인했어요(전년 38.7km보다 2.3% 줄었어요). 당첨자는 12월 24일에 발표해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "daeguwater-2026-12-ox-quiz",
    title: "대구상수도사업본부 겨울철 동파방지 OX퀴즈",
    host: "대구상수도사업본부",
    url: "https://blog.naver.com/PostView.naver?blogId=daeguwater&logNo=224509603517",
    applyUrl: "https://form.naver.com/response/KNGJGVBy05Z",
    prize: "투썸플레이스 아이스 아메리카노, 20명",
    deadline: "2026-12-18",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: ["name", "phone", "instagram"],
    tasks: [{ text: "인스타그램 @daeguwater 팔로우", url: "https://www.instagram.com/daeguwater/" }, { text: "인스타그램 이벤트 게시물에 정답 댓글", url: "https://www.instagram.com/daeguwater/" }],
    auto: {
      questions: [],
      consents: [
        { label: "OX퀴즈 정답을 X로 골라 응모해요", detail: "언 수도관에 뜨거운 물을 바로 부으면 관이 터질 수 있어 미지근한 물로 녹이라는 것이 일반적인 동파 대처 안내예요." },
        { label: "대구상수도사업본부의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처. 목적: 본인 확인, 이벤트 공지 전달, 경품 지급. 보유: 당첨자 발표 후 1개월." },
      ],
      recipe: {
        url: "https://form.naver.com/response/KNGJGVBy05Z",
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "form.nsv_survey_reply", text: "OX퀴즈의 정답은 뭘까요?" },
          { selector: "form.nsv_survey_reply", text: "이벤트에 참여한 인스타그램 계정 아이디를 알려주세요." },
          { selector: "form.nsv_survey_reply", text: "당첨자 발표 후 1개월" },
        ],
        fields: [
          { selector: "#nsv-survey-question-2-short-text-input", value: "profile.name" },
          { selector: "#nsv-survey-question-3-short-text-input", value: "profile.phone" },
          { selector: "#nsv-survey-question-4-short-text-input", value: "profile.instagram" },
        ],
        checks: [{ selector: "#nsv-survey-question-7-item-1" }, { selector: "#nsv-survey-question-personal-info-agree-v2-5-0" }],
        submit: "#nsv_page_control_submit",
      },
    },
    answers: [
      { label: "인스타그램 댓글로 남길 정답", text: "X", url: "https://www.instagram.com/daeguwater/" },
    ],
    note: "언 수도관에 뜨거운 물을 바로 부으면 관이 터질 수 있어, 미지근한 물이나 헤어드라이어로 천천히 녹이라는 것이 일반적인 동파 대처 안내예요. 당첨자는 12월 28일 대구상수도사업본부 SNS에 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "seoul-2026-top10-news-mvoting",
    title: "2026년, 당신에게 가장 큰 행복을 준 서울시 정책은?",
    host: "서울특별시",
    url: "https://news.seoul.go.kr/gov/archives/582305",
    applyUrl: "https://campaign.daum-kg.net/2026seoulnews/",
    prize: "치킨 기프티콘 50명, 커피 기프티콘 300명",
    deadline: "2026-12-18",
    announceDate: "2026-12-24",
    method: "vote",
    fields: [],
    tasks: [
      { text: "다음 「2026 서울시 10대 뉴스」 캠페인에서 투표", url: "https://campaign.daum-kg.net/2026seoulnews/" },
      { text: "또는 엠보팅에서 문자 본인인증 후 투표", url: "https://mvoting.seoul.go.kr/99953" },
      "정책 최대 3개 골라 투표",
    ],
    note: "서울시 공고에 투표 페이지가 두 곳(다음 공익캠페인, 서울시 엠보팅) 나와 있어요. 둘 중 한 곳에서 하면 돼요. 엠보팅은 문자 본인인증이 있어요. 다음 캠페인 경품은 DK비즈니스센터가 운영해요. 자동 응모는 하지 않아요. 당첨자는 12월 24일 11시에 투표 페이지에서 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "daegu-2026-policy-proposal-vote",
    title: "2026 대구시 상시 제안 심사 온라인 시민투표",
    host: "대구광역시",
    url: "https://blog.naver.com/PostView.naver?blogId=dgdonggu&logNo=224516955601",
    prize: "1만 원 상당 모바일 상품권, 50명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "vote",
    fields: [],
    tasks: [{ text: "토크 대구 로그인", url: "https://talk.daegu.go.kr/" }, "제안 2건 골라 투표"],
    note: "대구 시민만 참여할 수 있어요. 투표는 토크 대구 홈페이지의 투표 메뉴에서 해요. 시민투표 점수는 제안 심사에 30% 반영돼요. 문의: 대구시 소통민원과 053-803-2932.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "hanam-2026-top-news-vote",
    title: "2026년 하남시 올해의 시정 뉴스 투표",
    host: "하남시",
    url: "https://blog.naver.com/PostView.naver?blogId=hanam_story&logNo=224512733008",
    applyUrl: "https://form.naver.com/response/28uq88DlL2I",
    prize: "스타벅스 1만 원권, 100명",
    deadline: "2026-12-18",
    announceDate: "2026-12-22",
    method: "vote",
    fields: [],
    tasks: [{ text: "하남시 인스타그램 팔로우 (유튜브 구독, 시정소식지 구독과 셋 중 하나만 하면 돼요)", url: "https://www.instagram.com/hanam_city/" }, { text: "유튜브로 하려면 하남시 유튜브 구독", url: "https://www.youtube.com/channel/UCl_3liFibXWU0pIOpC60QHg" }, "구독 인증 사진 캡처", "네이버 폼에서 후보 20건 중 5건 고르고 인증 사진 첨부"],
    note: "12월 18일 오후 2시에 마감해요. 인증 사진 첨부가 있어 자동 응모는 하지 않아요. 당첨자는 12월 22일 하남시 SNS에 알려요. 중복 참여하면 추첨에서 빠져요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kab-2026-realestate-bigdata-survey",
    title: "부동산 빅데이터 플랫폼 서비스 및 기능 만족도 조사",
    host: "한국부동산원",
    url: "https://blog.naver.com/PostView.naver?blogId=kabblog&logNo=224507461895",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdiiirqDN6pZWzR1GgYs45-ZAZhrHs_MBltV1nOJLurQgsi6Q/viewform",
    prize: "소정의 상품, 10명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [{ text: "구글 폼에서 플랫폼 이용 경험과 만족도 21문항 답하기", url: "https://docs.google.com/forms/d/e/1FAIpQLSdiiirqDN6pZWzR1GgYs45-ZAZhrHs_MBltV1nOJLurQgsi6Q/viewform" }],
    note: "부동산 빅데이터 플랫폼을 써 본 사람을 위한 조사예요. 이용 빈도, 활용 목적과 1~5점 만족도 14문항을 실제 경험대로 답해야 해서 자동 응모는 하지 않아요. 성실히 답한 응답자 중에서 추첨해요. 응모는 forms.gle/zN4qXhk4gktsow4g7 에서 해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "sfac-2026-blog-content-vote",
    title: "서울문화재단 블로그 올해의 콘텐츠 투표",
    host: "서울문화재단",
    url: "https://blog.naver.com/PostView.naver?blogId=i_sfac&logNo=224512619722",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdgnOHqcOT-veL-1B1tw6vb-XzkLnS4de4duoo5fQ_9BkwTuw/viewform",
    prize: "배달의민족 상품권 1만 원 30명, 이디야커피 쿠폰 5천 원 20명 (채널 5곳 참여자 통합 추첨)",
    deadline: "2026-12-18",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    tasks: [{ text: "서울문화재단 네이버 블로그 이웃 추가", url: "https://blog.naver.com/i_sfac" }],
    auto: {
      questions: [
        { id: "nickname", label: "내 네이버 블로그 닉네임", hint: "이웃 추가를 확인하는 데 써요. 이웃 추가를 먼저 해 주세요.", maxLength: 50 },
        { id: "pick", label: "올해의 알짜 콘텐츠", hint: "후보 글은 이벤트 글에서 다시 볼 수 있어요.", maxLength: 80, options: ["1. [공지사항] 2027년 서울문화재단 예술지원 통합공모 공고","2. [서울문화재단] 대학로 주차장 모음집","3. [문화+서울] 전민철, 한국 발레가 기다려온 왕자의 탄생","4. [문화+시선] 김아라 연출 《사운드 오브 맥베스》","5. [주간문화추천] 매주 공연 · 전시 추천","6. [이달의 문화] 매달 공연/전시 프로그램 안내","7. [예술지원 선정작] 달마다 소개하는 선정작","8. [공간 인터뷰] 입주작가 인터뷰 — 도예가 김예슬","9. [스팍메이트] 서울청년문화패스 실사용자 찐 후기","10. [스팍메이트] 《바이브 에라》에서 발견한 시각예술의 새로운 가능성"] },
        { id: "reason", label: "그 글을 고른 이유", hint: "", maxLength: 200, optional: true },
        { id: "wish", label: "2027년에 다뤘으면 하는 주제나 예술가", hint: "구체적으로 적으면 당첨 확률이 올라간대요.", multiline: true, maxLength: 1000, optional: true },
      ],
      consents: [
        {
          label: "서울문화재단의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의합니다'로 답해요. 항목: 이름, 휴대폰 번호. 당첨자 확인과 경품 발송에 쓰고, 발송 뒤 바로 파기해요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdgnOHqcOT-veL-1B1tw6vb-XzkLnS4de4duoo5fQ_9BkwTuw/viewform",
        form: "#mG61Hd",
        expect: [
          { selector: "#mG61Hd", text: "블로그 닉네임을 적어 주세요 (이웃 추가 확인용)" },
          { selector: "#mG61Hd", text: "개인정보 수집 · 이용에 동의하십니까?" },
        ],
        fields: [
          { selector: '[data-params*="[1272761997,"]', value: "answer.nickname" },
          { selector: '[data-params*="[929493559,"]', value: "answer.pick" },
          { selector: '[data-params*="[196819676,"]', value: "answer.reason", optional: true },
          { selector: '[data-params*="[538491472,"]', value: "answer.wish", optional: true },
          { selector: '[data-params*="[1054128789,"]', value: "profile.name" },
          { selector: '[data-params*="[1197176281,"]', value: "profile.phone" },
          { selector: '[data-params*="[936909933,"]', value: "text:동의합니다" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "참여해 주셔서 감사합니다" },
      },
    },
    note: "응모는 구글 폼에서 해요. 당첨 안내 때 블로그 이웃이 아니면 당첨에서 빠져요. 페이스북, 인스타그램, 유튜브, 문화+서울 채널에도 같은 투표가 있어 채널마다 1번씩 응모 기회가 늘어나요(당첨은 1인 1회). 당첨자는 따로 연락해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "gdlib-2026-user-survey",
    title: "2026 강동구립도서관 이용자 인식조사",
    host: "강동구립도서관",
    url: "https://www.gdlibrary.or.kr/portal/menu/51/board/1/post/301724",
    prize: "소정의 상품(기프티콘), 참여자 추첨",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["phone"],
    tasks: [{ text: "공지 이미지의 도서관별 QR코드로 설문 열기", url: "https://www.gdlibrary.or.kr/portal/menu/51/board/1/post/301724" }, "도서관 이용 경험 설문 답하기"],
    note: "강동구립도서관 8곳 이용자를 위한 설문이에요. 주로 가는 도서관의 설문을 골라 답해요. 도서관에서 종이 설문지로도 참여할 수 있어요. 응모하려면 개인정보 제공 동의와 휴대전화 번호가 필요해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "nipa-2026-12-insight-escape",
    title: "NIPA 인사이트 방탈출 이벤트",
    host: "정보통신산업진흥원",
    url: "https://blog.naver.com/PostView.naver?blogId=with_nipa&logNo=224512099145",
    applyUrl: "https://forms.gle/2WSyp6mXYpMr5HW59",
    prize: "뚜레쥬르 짠! 눈사람 케이크, 정답자 중 12명",
    deadline: "2026-12-18",
    announceDate: "2026-12-24",
    method: "quiz",
    fields: [],
    tasks: [{ text: "NIPA 블로그 이웃 추가", url: "https://blog.naver.com/with_nipa" }, { text: "비밀댓글로 정답 남기기", url: "https://blog.naver.com/with_nipa/224512099145" }, "이웃 추가와 댓글 캡처", { text: "구글 로그인 후 구글 폼에 이름, 연락처, 캡처 제출", url: "https://forms.gle/2WSyp6mXYpMr5HW59" }],
    answers: [
      { label: "비밀댓글로 남길 정답 (한 번에)", text: "1. 기반 2. 플라이휠 3. 수직 계열화", url: "https://blog.naver.com/with_nipa/224512099145" },
      { label: "자물쇠 1", text: "기반" },
      { label: "자물쇠 2", text: "플라이휠" },
      { label: "자물쇠 3", text: "수직 계열화" },
    ],
    note: "정답은 최재홍 교수 인사이트 '아마존, AI 시대의 숨겨진 제국' 본문에 그대로 나와요. 캡처 첨부와 구글 로그인이 필요하고 공고에 매크로 참여를 막는다고 적혀 있어 자동 응모는 하지 않아요. 당첨자는 12월 24일에 따로 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kma-yeosu-2026-visitor-survey",
    title: "국립여수해양기상과학관 관람객 만족도 조사",
    host: "국립여수해양기상과학관",
    url: "https://science.kma.go.kr/yeosu/board/notice?idx=198&viewMode=view",
    applyUrl: "https://form.naver.com/response/EGfhPXp8mvh",
    prize: "스타벅스 기프티콘, 50명 추첨 (현장 인증하면 기념품)",
    deadline: "2026-12-20",
    announceDate: "2026-12-24",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["네이버 폼에서 관람 경험 설문 답하기", "추첨을 원하면 마지막에 개인정보 동의 후 이름, 연락처 적기"],
    note: "과학관을 다녀온 관람객이 전시, 관람 환경, 프로그램 만족도를 답하는 설문이라 자동 응모는 하지 않아요. 설문은 12월 20일 오후 5시 30분에 닫혀요. 참여 완료 화면을 캡처해 과학관 안내데스크에 보여 주면 기념품을 줘요. 당첨자는 12월 24일에 따로 연락하고, 과학관 누리집과 인스타그램에도 올려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "pyeongtaek-2027-health-needs-survey",
    title: "평택보건소 2027 통합건강증진사업 주민건강요구 설문",
    host: "평택시 평택보건소",
    url: "https://blog.naver.com/PostView.naver?blogId=pt_story&logNo=224488342460",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf6wzrr6-pQT_F_2lU5lOQ1ii82tHK1uFIpHmI_S5AMdFwOSQ/viewform",
    prize: "커피 쿠폰(2천 원 상당), 100명",
    deadline: "2026-12-20",
    announceDate: "",
    method: "survey",
    fields: ["phone"],
    target: { regions: ["경기 평택", "경기도 평택"] },
    tasks: ["구글 폼에서 건강 문제와 보건소 서비스 요구 15문항 답하기"],
    note: "평택 남·서부 시민 대상이에요. 본인의 건강 문제와 생활습관을 답하는 설문이라 자동 응모는 하지 않아요. 송탄보건소 설문은 12월 4일에 끝났어요. 문의: 평택보건소 031-8024-4412.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kofice-now-2026-12-quiz",
    title: "KOFICE NOW 12월호 뉴스레터 퀴즈",
    host: "한국국제문화교류진흥원",
    url: "https://blog.naver.com/PostView.naver?blogId=kofice&logNo=224503940929",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc8wa9Zi0QuaiDMR8vRO9Y6zWN1d9SCJVpQKdSyxHlPpbUndg/viewform",
    prize: "배달의민족 상품권 1만 원 5명, 투썸플레이스 상품권 5천 원 10명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "quiz",
    fields: ["email", "phone"],
    tasks: [{ text: "KOFICE NOW 뉴스레터 구독 (응모에 쓰는 이메일로)", url: "https://kofice.or.kr/www/newsletter/form.do?mnucd=347" }],
    auto: {
      questions: [],
      consents: [
        { label: "정답을 ① 남극 운석으로 골라 응모해요", detail: "12월호 트렁크씨어터프로젝트 인터뷰에 '공연과 함께 실제 남극 운석 전시와 퍼펫 워크숍도 진행했다'고 나와요." },
        { label: "한국국제문화교류진흥원의 개인정보 수집·이용에 동의해요", detail: "항목: 이메일, 연락처. 뉴스레터 구독 확인과 경품 발송에 쓰여요." },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSc8wa9Zi0QuaiDMR8vRO9Y6zWN1d9SCJVpQKdSyxHlPpbUndg/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "트렁크씨어터프로젝트는" }],
            fields: [{ selector: '[data-params*="[1790541180,"]', value: "text:남극 운석" }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "[role=listitem]", text: "뉴스레터를 구독 중인 이메일을 작성해 주세요." }],
        fields: [
          { selector: '[data-params*="[14320029,"]', value: "profile.email" },
          { selector: '[data-params*="[512782983,"]', value: "profile.phone" },
          { selector: '[data-params*="[1464072117,"]', value: "text:동의함" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "퀴즈 이벤트에 참여해주셔서 감사합니다" },
      },
    },
    answers: [{ label: "퀴즈 정답", text: "① 남극 운석", choice: true }],
    note: "정답자 중 뉴스레터를 실제로 구독한 사람만 추첨해요. 구독한 이메일과 응모 이메일이 같아야 해요. 당첨자는 12월 중 따로 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "rda-green-magazine-2026-12-quiz",
    title: "농촌진흥청 그린매거진 12월호 초성퀴즈",
    host: "농촌진흥청",
    url: "https://blog.naver.com/PostView.naver?blogId=rda2448&logNo=224494639692",
    applyUrl: "https://form.naver.com/response/Jzts7iAoZgG",
    prize: "지내들영농조합법인 삼색 보리쌀, 5명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone", "email", "instagram", "address"],
    tasks: [
      { text: "그린매거진 인스타그램 팔로우", url: "https://www.instagram.com/greenmagazine_rda/" },
      "네이버 폼에서 주소검색으로 주소 넣고 제출",
      { text: "인스타그램 이벤트 게시물에 '참여 완료' 댓글", url: "https://www.instagram.com/greenmagazine_rda/" },
    ],
    auto: {
      questions: [],
      consents: [
        { label: "정답을 '제주흑우'로 적어 응모해요", detail: "제주 토종 검은 소로 2013년 천연기념물로 지정됐어요. 공고의 힌트(제주 재래 소, 농촌진흥청 씨수소 정액 동결 보존)와 맞아요." },
        { label: "인스타그램 팔로우와 뉴스레터 구독에 '네'로 답해요", detail: "응모 전에 그린매거진 인스타그램을 팔로우해 주세요. 뉴스레터는 적은 이메일로 구독 신청돼요." },
        { label: "농촌진흥청 그린매거진의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처, 주소. 경품 발송에만 쓰고 당첨자 발표 후 일주일 뒤 파기해요." },
      ],
      recipe: {
        url: "https://form.naver.com/response/Jzts7iAoZgG",
        stopBeforeSubmit: true,
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "form.nsv_survey_reply", text: "정답은 무엇일까요?" },
          { selector: "form.nsv_survey_reply", text: "그린매거진 인스타그램을 팔로우하셨나요?" },
        ],
        fields: [
          { selector: "#nsv-survey-question-2-short-text-input", value: "text:제주흑우" },
          { selector: "#nsv-survey-question-4-short-text-input", value: "profile.instagram" },
          { selector: "#nsv-survey-question-6-short-text-input", value: "profile.email" },
          { selector: "input[type=text][placeholder^='이름']", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [
          { selector: "#nsv-survey-question-3-item-0" },
          { selector: "#nsv-survey-question-5-item-0" },
          { selector: "#nsv-survey-question-personal-info-agree-v2-10-0" },
        ],
      },
    },
    answers: [{ label: "초성퀴즈 정답", text: "제주흑우" }],
    note: "주소는 폼의 '주소검색'으로만 넣을 수 있어서, 자동 입력은 나머지 칸을 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요. 인스타그램 이벤트 게시물에 '참여 완료' 댓글도 남겨야 해요. 당첨자는 따로 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "ictr-2026-12-incheon-bid-quiz",
    title: "인천교통공사 2028 인천 유치 응원 SNS 퀴즈",
    host: "인천교통공사",
    url: "https://blog.naver.com/PostView.naver?blogId=iammetro&logNo=224512069145",
    applyUrl: "https://form.naver.com/response/K4liT8zzC51",
    prize: "BBQ 황금올리브치킨 세트 5명, 올리브영 상품권 1만 원 20명, 투썸플레이스 아이스 아메리카노 30명",
    deadline: "2026-12-20",
    announceDate: "2026-12-22",
    method: "quiz",
    fields: [],
    tasks: [
      { text: "인천교통공사 SNS 하나 구독 (블로그)", url: "https://blog.naver.com/iammetro" },
      { text: "또는 인스타그램 팔로우", url: "https://www.instagram.com/incheonmetro.official/" },
      { text: "또는 유튜브 구독", url: "https://www.youtube.com/channel/UCViMBGiRwF1BoB6cem82_yA" },
      "구독 화면 캡처",
      { text: "네이버 로그인 후 네이버 폼에 퀴즈 정답과 캡처 제출", url: "https://form.naver.com/response/K4liT8zzC51" },
    ],
    note: "퀴즈 문제는 네이버 폼 안에만 있고, 폼은 네이버 로그인이 필요해 미리 확인하지 못했어요. 구독 인증 캡처를 첨부해야 하고, 구독은 12월 31일까지 유지해야 해요. 페이스북 페이지(facebook.com/itc980415) 구독도 돼요. 정답자 중 추첨하고, 결과는 12월 22일에 발표해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "hira-2027-fortune-comment",
    title: "건강보험심사평가원 2027년, 나에게 찾아올 행운은? 이벤트",
    host: "건강보험심사평가원",
    url: "https://www.instagram.com/p/DhMTSkWiUZE/",
    applyUrl: "https://form.naver.com/response/8wKoGHbqV0X",
    prize: "메가MGC커피 아메리카노(HOT) 모바일 쿠폰, 50명",
    deadline: "2026-12-25",
    announceDate: "2026-12-30",
    method: "comment",
    fields: [],
    tasks: [
      { text: "인스타그램 @ok_hira 팔로우", url: "https://www.instagram.com/ok_hira/" },
      { text: "이벤트 게시물에서 캐릭터 하나 골라 선 따라가기", url: "https://www.instagram.com/p/DhMTSkWiUZE/" },
      { text: "선 끝에서 나온 2027년 운세를 댓글로 남기기", url: "https://www.instagram.com/p/DhMTSkWiUZE/" },
      { text: "네이버 로그인 후 이벤트 폼 작성", url: "https://form.naver.com/response/8wKoGHbqV0X" },
    ],
    note: "25일까지. 댓글과 이벤트 폼을 둘 다 해야 참여 완료예요. 히토, 토당이, 히랑이 중 마음에 드는 캐릭터를 골라 선을 따라가면 운세(부적)가 나와요. 당첨자는 30일에 이벤트 게시물 본문에서 발표해요. 폼은 네이버 로그인이 필요해 칸을 미리 확인하지 못했어요.",
    verifiedAt: "2026-12-25",
  },
  {
    id: "dubai-2026-12-travel-wishlist",
    title: "두바이관광청 2027 두바이 여행 위시리스트 댓글 이벤트",
    host: "두바이관광청",
    url: "https://blog.naver.com/dubaitourism/224528645353",
    applyUrl: "https://form.naver.com/response/BZxSfKOTH2p",
    prize: "신세계백화점 상품권 5만 원 1명, 네이버페이 포인트 3천 원 20명, 메가MGC커피 아메리카노(HOT) 20명",
    deadline: "2027-01-06",
    announceDate: "2027-01-11",
    method: "comment",
    fields: [],
    tasks: [
      { text: "두바이관광청 블로그 이웃 추가", url: "https://blog.naver.com/dubaitourism" },
      { text: "이벤트 글에 공감(♥) 누르기", url: "https://blog.naver.com/dubaitourism/224528645353" },
      { text: "참여 댓글을 남기고, 내 댓글에 대댓글 3개로 답하기", url: "https://blog.naver.com/dubaitourism/224528645353" },
      { text: "네이버 로그인 후 네이버 폼에 경품 받을 정보 입력", url: "https://form.naver.com/response/BZxSfKOTH2p" },
    ],
    note: "1월 6일까지. 대댓글은 ① 2026년 나의 최고의 여행 ② 2027년 두바이에서 꼭 해 보고 싶은 것 ③ 두바이 여행을 함께 떠나고 싶은 사람, 하나씩 따로 달아요. 추첨할 때 블로그 이웃이 아니면 당첨이 취소될 수 있어요. 글을 내 블로그나 SNS에 공유하고 공유 주소를 대댓글로 남기면 당첨 확률이 올라가요. 공고에 자동 입력 프로그램을 쓰면 당첨이 무효라고 적혀 있어 자동 응모는 하지 않아요. 당첨자는 1월 11일에 발표해요.",
    verifiedAt: "2026-12-25",
  },
  {
    id: "gumc-2026-sns-survey",
    title: "광주도시관리공사 SNS 만족도 조사 이벤트",
    host: "광주도시관리공사",
    url: "https://www.instagram.com/gumc_official/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdib2WfFPJERk9y8Ph1lMHjlRcGlmUclQYKDjgJQQVkX_7IHg/viewform",
    prize: "네이버페이 상품권 1만 원, 20명",
    deadline: "2026-12-25",
    announceDate: "2026-12-29",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [
      { text: "인스타그램 @gumc_official 팔로우", url: "https://www.instagram.com/gumc_official/" },
      { text: "이벤트 게시물에 좋아요와 '참여완료' 댓글 남기기", url: "https://www.instagram.com/gumc_official/" },
    ],
    auto: {
      questions: [
        { id: "sat", label: "SNS 콘텐츠 전반 만족도", hint: "이 폼은 1이 '매우 만족한다', 5가 '전혀 만족하지 않는다'예요.", maxLength: 1, options: ["1", "2", "3", "4", "5"] },
        { id: "role", label: "기관의 역할과 주요 사업을 잘 전달하는지", hint: "이 폼은 1이 '매우 그렇다', 5가 '전혀 그렇지 않다'예요.", maxLength: 1, options: ["1", "2", "3", "4", "5"] },
        { id: "learn", label: "주요 시설과 서비스를 얼마나 잘 알게 되었는지", hint: "이 폼은 1이 '매우 잘 알게 되었다', 5가 '전혀 알지 못했다'예요.", maxLength: 1, options: ["1", "2", "3", "4", "5"] },
        { id: "design", label: "사진·영상 디자인과 품질 만족도", hint: "이 폼은 1이 '매우 만족한다', 5가 '전혀 만족하지 않는다'예요.", maxLength: 1, options: ["1", "2", "3", "4", "5"] },
        {
          id: "wantSee",
          label: "앞으로 보고 싶은 콘텐츠",
          hint: "",
          maxLength: 40,
          options: ["공사의 주요 사업 및 활동 소개", "체육, 문화시설 및 공원 이용 정보", "환경, 수질 관리 등 환경 관련 정보", "시민 생활에 유용한 시설 및 서비스 안내", "직원들의 현장 이야기", "퀴즈 및 댓글 이벤트 등 참여형 콘텐츠"],
        },
        { id: "source", label: "광주도시관리공사 SNS를 알게 된 경로", hint: "", maxLength: 30, options: ["SNS 피드 게시물 추천을 통해서", "검색을 통해서", "친구 및 지인을 통해서", "홍보 이벤트를 통해서"], personal: true },
        { id: "improve", label: "SNS 운영에서 개선되었으면 하는 점", hint: "꼭 적어야 하는 칸이에요. 없으면 '지금처럼 유익한 소식 부탁드려요'처럼 짧게 적어도 돼요.", multiline: true, maxLength: 2000 },
        { id: "idea", label: "다뤘으면 하는 콘텐츠나 아이디어", hint: "꼭 적어야 하는 칸이에요.", multiline: true, maxLength: 2000 },
        { id: "gender", label: "성별", hint: "", maxLength: 2, options: ["남성", "여성"], personal: true },
        { id: "age", label: "연령대", hint: "", maxLength: 10, options: ["10대", "20대", "30대", "40대", "50대", "60대 이상"], personal: true },
      ],
      consents: [
        {
          label: "광주도시관리공사의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집 및 이용에 동의하시나요?'에 '예'를 골라요. 항목: 이름, 휴대전화 번호. 목적: 당첨자 경품 발송. 보관: 이벤트 종료와 경품 발송 뒤 바로 파기. 동의하지 않으면 추첨에서 빠져요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdib2WfFPJERk9y8Ph1lMHjlRcGlmUclQYKDjgJQQVkX_7IHg/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              { selector: "[role=listitem]", text: "1. 광주도시관리공사 SNS 콘텐츠 전반에 얼마나 만족하시나요?" },
              { selector: "[role=listitem]", text: "8. 광주도시관리공사 SNS에서 다뤘으면 하는 콘텐츠나 좋은 아이디어가 있다면 적어주세요." },
            ],
            fields: [
              { selector: "[data-params*=\"[466740784,\"]", value: "answer.sat" },
              { selector: "[data-params*=\"[498216059,\"]", value: "answer.role" },
              { selector: "[data-params*=\"[952572235,\"]", value: "answer.learn" },
              { selector: "[data-params*=\"[915619182,\"]", value: "answer.design" },
              { selector: "[data-params*=\"[1454913196,\"]", value: "answer.wantSee" },
              { selector: "[data-params*=\"[1466722692,\"]", value: "answer.source" },
              { selector: "[data-params*=\"[1884928722,\"]", value: "answer.improve" },
              { selector: "[data-params*=\"[676993454,\"]", value: "answer.idea" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [
          { selector: "[role=listitem]", text: "-수집 항목: 이름, 휴대전화 번호" },
          { selector: "[role=listitem]", text: "5. 개인정보 수집 및 이용에 동의하시나요?" },
        ],
        fields: [
          { selector: "[data-params*=\"[1906489375,\"]", value: "answer.gender" },
          { selector: "[data-params*=\"[478662651,\"]", value: "answer.age" },
          { selector: "[data-params*=\"[144811881,\"]", value: "profile.name" },
          { selector: "[data-params*=\"[565560834,\"]", value: "profile.phone" },
          { selector: "[data-params*=\"[599102133,\"]", value: "text:예" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    note: "25일까지. 인스타그램 팔로우, 설문 참여, 이벤트 게시물 좋아요와 '참여완료' 댓글까지 해야 참여 완료예요. 설문 만족도 문항은 1이 '매우 만족', 5가 '전혀 만족하지 않음'이에요. 당첨자는 29일에 발표해요.",
    verifiedAt: "2026-12-25",
  },
  {
    id: "dge-2026-12-depth-quiz",
    title: "대구교육청 AI 평가 플랫폼 퀴즈",
    host: "대구광역시교육청",
    url: "https://blog.naver.com/PostView.naver?blogId=dgeduon&logNo=224508956658",
    applyUrl: "https://forms.gle/gT8RAbrMFvzXP9U17",
    prize: "생딸기 프레지에 케이크, 25명",
    deadline: "2026-12-21",
    announceDate: "2026-12-24",
    method: "quiz",
    fields: [],
    tasks: [
      { text: "대구교육청 SNS 팔로우 (블로그 이웃 추가 등)", url: "https://blog.naver.com/dgeduon" },
      { text: "구글 로그인 후 구글 폼에 정답 응답", url: "https://forms.gle/gT8RAbrMFvzXP9U17" },
    ],
    answers: [
      { label: "퀴즈 정답", text: "뎁스(DEPTH)", url: "https://forms.gle/gT8RAbrMFvzXP9U17" },
      { label: "영어로만 적을 때", text: "DEPTH" },
    ],
    note: "정답은 대구교육청이 개발한 AI 기반 서·논·구술형 평가 플랫폼 '뎁스(DEPTH)'예요. 힌트(영어로 '깊이')와 매일신문 등 보도에서 확인했어요. 응모 구글 폼은 구글 로그인이 필요해 자동 응모는 하지 않아요. 당첨자는 12월 24일에 발표해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kmrb-2026-media-pledge-survey",
    title: "영상물등급위원회 「우리 가족 미디어 서약」 캠페인 설문",
    host: "영상물등급위원회",
    url: "https://docs.google.com/forms/d/e/1FAIpQLScEnR5A2K11BbPC6IqS9OUfgIMxGrkosXcUm49Gj2ADoSOdug/viewform",
    prize: "네이버페이 포인트 1만 원, 206명",
    deadline: "2026-12-18",
    announceDate: "2026-12-21",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["설문 응답 (약 3분)", "마지막에 개인정보 동의를 골라야 경품 응모가 돼요"],
    note: "만 14세 이상 누구나 참여할 수 있어요. 경품 응모는 개인정보 수집·이용에 동의하고 이름과 휴대전화 번호를 넣은 경우만이에요. 경품은 12월 중 보내요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "yangpyeong-2026-pr-survey",
    title: "양평군 군정홍보 선호도 및 실태 조사",
    host: "양평군",
    url: "https://form.naver.com/response/AXwqcHBrOdW",
    prize: "모바일 편의점 상품권 1만 원, 200명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["phone"],
    tasks: ["네이버 폼 설문 응답 (11문항)"],
    note: "오늘 밤 11시 30분에 마감돼요. 로그인 없이 참여할 수 있어요. 마지막에 연락처를 적어요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "cbitv-2026-satisfaction-survey",
    title: "2026년 충북인터넷방송 만족도 설문",
    host: "충청북도 (충북인터넷방송)",
    url: "https://itv.chungbuk.go.kr/www/addQestnarRspnsWebView.do?key=15&qestnarGroupNo=2&qestnarNo=32",
    prize: "모바일 상품권 1만 원, 200명",
    deadline: "2026-12-18",
    announceDate: "2026-12-22",
    method: "survey",
    fields: [],
    tasks: ["충북인터넷방송 설문 응답 (21문항)"],
    note: "참여자 중 전산 추첨으로 뽑고, 당첨자는 12월 22일 인터넷방송 홈페이지에서 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "comwel-2026-h2-info-service-survey",
    title: "근로복지공단 2026년 하반기 정보서비스 고객만족도 조사",
    host: "근로복지공단",
    url: "https://force.hyosungitx.com/web/answer/intro.ajax?campaignSeq=73a593a6-6733-4504-a3f1-112a6e37e6a0&surveySeq=85c184cc-faad-4546-b7ee-2de3f504fdf9&relationSurveySeq=ac0e0ffb-7bed-4776-8dae-fe384e41da9e&preview=false",
    prize: "모바일 기프티콘 5천 원, 200명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: [],
    tasks: ["설문 참여하기 눌러 응답"],
    note: "올해 하반기에 근로복지공단 대국민서비스(누리집 등)를 한 번 이상 이용한 사람이 대상이에요. 경품은 개인정보 수집·제공에 동의한 사람 중 추첨해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "arte-library-2026-renewal-survey",
    title: "arte라이브러리 디지털도서관 개편 만족도 조사",
    host: "한국문화예술교육진흥원",
    url: "https://form.naver.com/response/GBYgnFB5Gql",
    prize: "메가커피 아메리카노 100명, 네이버페이 5천 원 50명, 네이버페이 1만 원 15명",
    deadline: "2026-12-18",
    announceDate: "2026-12-22",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["네이버 폼 설문 응답 (4화면)"],
    note: "오늘 밤 11시 30분에 마감돼요. 로그인 없이 참여할 수 있어요. 당첨자는 arte라이브러리 공지/소식 이벤트 페이지에서 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "ggc-2026-homepage-survey",
    title: "경기도의회 홈페이지 만족도 설문조사",
    host: "경기도의회",
    url: "https://form.naver.com/response/JW5aCRYrKp9",
    prize: "기프티콘 (추첨)",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["phone"],
    tasks: ["네이버 폼 설문 응답 (23문항)", "만 14세 이상 '예', 휴대전화번호 수집 동의 '예'를 골라야 추첨 대상"],
    note: "오늘 자정까지예요. 로그인 없이 참여할 수 있어요. 앞쪽 문항에서 추첨 참여와 번호 수집에 동의해야 기프티콘 추첨에 들어가요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kinac-2026-newsletter-survey",
    title: "KINAC 뉴스레터 서비스 경험 및 만족도 설문",
    host: "한국원자력통제기술원",
    url: "https://form.naver.com/response/8K10AYdT4q",
    prize: "BHC 3만 원 10명, 교보문고 2만 원 10명, 네이버페이 1만 원 50명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["네이버 폼 설문 응답 (3화면)"],
    note: "오늘 자정까지예요. 로그인 없이 참여할 수 있어요. 마지막 화면에 이름과 휴대폰 번호를 남겨야 추첨 대상이에요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "itkc-2026-youtube-survey",
    title: "한국고전번역원 공식 유튜브 이용자 만족도 조사",
    host: "한국고전번역원",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeqpmXAj9jz_vSHLNCWWj4UK4U5H1xsrWW0q9zKtJf41FuVkQ/viewform",
    prize: "메가MGC커피 쿠폰, 50명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["구글 폼 설문 응답 (20문항)", "마지막에 '동의합니다 (경품 응모)' 고르고 이름·휴대전화 번호 입력"],
    note: "로그인 없이 참여할 수 있어요. 18번은 바라는 점을 직접 써야 하는 필수 문항이에요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "nabo-2026-yesanchunchu-reader-survey",
    title: "국회예산정책처 '예산춘추' 독자 만족도 조사",
    host: "국회예산정책처",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeXHl-N7qJPe0RvJQvumXbC9hw8U3sZQ8pLmpmLE8T4e2grcA/viewform",
    prize: "아이패드 미니 1명, 음료 쿠폰 5천 원 50명",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["구글 폼 설문 응답 (7문항)"],
    note: "메일링 서비스 이용 독자 대상 조사예요. 7번은 바라는 점을 직접 써야 하는 필수 문항이에요. 휴대폰 번호는 010-0000-0000 형식으로 적어요. 1등은 주소와 제세공과금 때문에 따로 연락해요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "kofice-2026-homepage-survey",
    title: "KOFICE 홈페이지 이용자 만족도 조사",
    host: "한국국제문화교류진흥원",
    url: "https://kofice.or.kr/www/bbs/list.do?mnucd=342",
    applyUrl: "https://forms.gle/rhnFpdm7X8H3MtUv7",
    prize: "추첨 경품",
    deadline: "2026-12-18",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["구글 폼 설문 응답 (11문항)"],
    note: "로그인 없이 참여할 수 있어요. 연락처는 010-0000-0000 형식으로 적어요. 경품 내용은 진흥원 공지의 이벤트 안내를 확인하세요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "seocho-2026-12-stats-quiz",
    title: "서초구 12월호 통계 퀴즈",
    host: "서초구",
    url: "https://form.naver.com/response/85YnVNpouhk",
    prize: "추첨 상품",
    deadline: "2026-12-18",
    announceDate: "2026-12-21",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: ["네이버 폼에서 O/X 2문제 풀기"],
    note: "두 문제를 모두 맞힌 사람 중 추첨해요. 폼 안내에 마감이 12월 18일과 20일로 섞여 있어 18일로 잡았어요. 정답은 12월 넷째 주 카드뉴스에서 공개돼요. 당첨자는 문자로 알려요.",
    verifiedAt: "2026-12-18",
  },
  {
    id: "sh-2026-12-integrity-quiz",
    title: "SH 청렴일보 도전! 시민 팩트체커 퀴즈",
    host: "서울주택도시개발공사(SH)",
    url: "https://blog.naver.com/PostView.naver?blogId=together_sh&logNo=224516962032",
    applyUrl: "https://form.naver.com/response/IMG7wP92VsG",
    prize: "커피 기프티콘, 100명",
    deadline: "2026-12-24",
    deadlineTime: "18:00",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "vote",
          label: "SH 청렴도 향상에 가장 도움이 될 시책",
          hint: "간단 정책투표예요. 퀴즈 정답과 추첨에는 영향이 없어요.",
          maxLength: 60,
          options: [
            "부패방지 및 규범준수 통합인증(ISO) 취득",
            "기관장이 직접 주도하는 청렴활동(청렴특강, 캠페인, 점검회의 등)",
            "시민 의견 수렴 활성화(외부체감도조사, 청렴 클린콜 등)",
            "부패취약분야 집중 개선(고객 1:1 심층인터뷰 및 담당부서 워크숍)",
            "퇴직자 전관특혜 방지를 위한 제도개선 및 교육",
          ],
        },
        { id: "opinion", label: "2027년에 SH가 새로 했으면 하는 청렴 노력", hint: "비워도 돼요.", multiline: true, maxLength: 1000, optional: true },
      ],
      consents: [
        {
          label: "퀴즈 3문제를 공고 본문의 정답으로 골라 응모해요",
          detail: "1번 '부패방지 및 규범준수 국제표준 통합인증'(ISO 37001·37301), 2번 '모바일 청렴 클린콜'(연 2회), 3번 'SH 퇴직자의 윤리적 행동지침'.",
        },
        { label: "SH의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1개월." },
      ],
      recipe: {
        url: "https://form.naver.com/response/IMG7wP92VsG",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "1/3" },
              { selector: "form.nsv_survey_reply", text: "취득한 국제표준인증은 무엇일까요?" },
            ],
            fields: [
              { question: "취득한 국제표준인증은 무엇일까요?", value: "text:부패방지 및 규범준수 국제표준 통합인증" },
              { question: "연 2회 실시하는 활동은 무엇일까요?", value: "text:모바일 청렴 클린콜" },
              { question: "새로 마련한 지침은 무엇일까요?", value: "text:SH 퇴직자의 윤리적 행동지침" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "2/3" },
              { selector: "form.nsv_survey_reply", text: "간단 정책투표!" },
            ],
            fields: [
              { question: "간단 정책투표!", value: "answer.vote" },
              { question: "새롭게 추진했으면 하는 '청렴' 관련 노력", value: "answer.opinion", optional: true },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: ".nsv_survey_reply_progress_bar_text", text: "3/3" },
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "개인정보 수집 및 이용 동의" },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-13-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    answers: [
      { label: "1번 국제표준인증", text: "부패방지 및 규범준수 국제표준 통합인증" },
      { label: "2번 연 2회 활동", text: "모바일 청렴 클린콜" },
      { label: "3번 퇴직자 지침", text: "SH 퇴직자의 윤리적 행동지침" },
    ],
    note: "24일 오후 6시까지. 응모는 공고 아래 네이버 폼에서 해요. 정답은 모두 공고 본문(SH 청렴일보)에 나와요. 경품 응모 정보(이름, 연락처)를 적고 제출해야 추첨 대상이에요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "ktx-magazine-2026-12-reader-survey",
    title: "KTX매거진 독자 설문 조사",
    host: "KTX매거진(한국철도공사)",
    url: "https://form.naver.com/response/6eFCHQ72qRf",
    prize: "",
    deadline: "2026-12-25",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "purpose", label: "코레일 열차를 타는 목적", hint: "", maxLength: 20, options: ["여행", "친지 방문", "출장 등 업무", "출퇴근 또는 통학"] },
        { id: "age", label: "연령대", hint: "", maxLength: 10, options: ["10대", "20~30대", "40~50대", "60대 이상"], personal: true },
        { id: "region", label: "국내 여행 계획 지역", hint: "", maxLength: 10, options: ["수도권", "강원도", "충청도", "경상도", "전라도", "제주도"] },
        { id: "theme", label: "좋아하는 여행 테마", hint: "", maxLength: 10, options: ["휴식", "자연", "미식", "레저", "문화 예술"] },
        { id: "satisfaction", label: "KTX매거진 콘텐츠 만족도", hint: "", maxLength: 20, options: ["매우 만족한다", "만족한다", "보통이다", "만족하지 않는다", "매우 만족하지 않는다"] },
        { id: "best", label: "가장 마음에 드는 기사", hint: "", maxLength: 20, options: ["여행지 소개", "사진 화보", "문화 예술 칼럼", "미식 & 라이프스타일", "코레일 관련"] },
        { id: "wish", label: "KTX매거진에 바라는 점", hint: "폼에서 꼭 적어야 하는 칸이에요.", multiline: true, maxLength: 1000 },
        {
          id: "contact",
          label: "이름과 전화번호",
          hint: "폼은 이름과 전화번호를 한 칸에 받아요. 예: 홍길동 010-1234-5678 (당첨자 확인용)",
          maxLength: 60,
          prefill: "{profile.name} {phone.1}-{phone.2}-{phone.3}",
        },
      ],
      consents: [{ label: "KTX매거진의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 2주." }],
      recipe: {
        url: "https://form.naver.com/response/6eFCHQ72qRf",
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "KTX 등 코레일 열차를 이용하는 목적은 무엇입니까?" },
          { selector: "form.nsv_survey_reply", text: "작성자 본인의 이름과 전화번호를 적어 주세요." },
        ],
        fields: [
          { question: "코레일 열차를 이용하는 목적은", value: "answer.purpose" },
          { question: "연령대를 선택해 주십시오.", value: "answer.age" },
          { question: "어느 지역으로 떠날 예정입니까?", value: "answer.region" },
          { question: "선호하는 여행 테마는 무엇입니까?", value: "answer.theme" },
          { question: "콘텐츠에 얼마나 만족하십니까?", value: "answer.satisfaction" },
          { question: "가장 마음에 드는 기사는 무엇입니까?", value: "answer.best" },
          { question: "바라는 점이 있다면 무엇입니까?", value: "answer.wish" },
          { question: "작성자 본인의 이름과 전화번호를 적어 주세요.", value: "answer.contact" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-11-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    note: "25일 자정까지. 폼에 경품과 발표일 안내가 없어 비워 뒀어요. 이름과 전화번호는 한 칸에 함께 적어요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "korail-2026-best-service-vote",
    title: "2026 코레일 베스트 서비스 국민투표",
    host: "한국철도공사(코레일)",
    url: "https://info.korail.com/info/selectBbsNttView.do?key=911&bbsNo=199&nttNo=27715",
    applyUrl: "https://form.naver.com/response/1sMoU0ZbSt3",
    prize: "아메리카노 기프티콘, 500명",
    deadline: "2026-12-31",
    deadlineTime: "14:00",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: ["pick1", "pick2", "pick3"].map((id, index) => ({
        id,
        label: `뽑을 서비스 ${index + 1}`,
        hint: index === 0 ? "서로 다른 서비스 3개를 골라 주세요." : "",
        maxLength: 40,
        options: [
          "고속철도 통합 좌석은 더 넉넉하게",
          "코레일+ 통합앱 출시",
          "서울역 맞이방 AI 역무원 배치와 공간 개선",
          "입석+좌석 병합승차권 KTX 특실까지 확대",
          "오구입 승차권 10분 이내 위약금 없이 환불",
          "노후 무궁화호 객차 리모델링",
          "인구감소 지역 열차운임 100% 환급",
          "수도권 전철 15분 이내 재승차 기본 운임 면제",
          "역 주차장 다자녀가구 요금 할인",
          "철도와 문화가 만나는 기획전(첫 번째 전주역)",
        ],
      })),
      consents: [
        { label: "코레일의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처. 목적: 투표 응답 확인, 커피쿠폰 추첨과 지급. 보관: 당첨자 발표 후 1개월 이내 파기." },
      ],
      recipe: {
        url: "https://form.naver.com/response/1sMoU0ZbSt3",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "1/2" },
              { selector: "form.nsv_survey_reply", text: "베스트 서비스 3개를 선정해 주십시오." },
            ],
            fields: [
              { question: "베스트 서비스 3개를 선정해 주십시오.", value: "answer.pick1" },
              { question: "베스트 서비스 3개를 선정해 주십시오.", value: "answer.pick2" },
              { question: "베스트 서비스 3개를 선정해 주십시오.", value: "answer.pick3" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: ".nsv_survey_reply_progress_bar_text", text: "2/2" },
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "개인정보 수집 및 이용 동의" },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-3-0" }],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    note: "31일 오후 2시까지. 코레일+ 앱과 코레일 홈페이지에서도 같은 투표에 참여할 수 있어요. 서비스 3개를 골라야 해요. 이름과 연락처를 적어야 커피쿠폰 추첨 대상이에요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "visitbusan-2026-winter-prescription",
    title: "비짓부산 '올 겨울, 나에게 필요한 부산처방은?' 이벤트",
    host: "부산관광공사(비짓부산)",
    url: "https://form.naver.com/response/1I1QjQVzdER",
    prize: "부산 온기 꾸러미(부기 파우치, 때타월, 핸드타월, 핸드메이드 비누, 미니 문어 괄사), 150명",
    deadline: "2027-01-04",
    announceDate: "2027-01-07",
    method: "survey",
    fields: ["name", "phone", "address"],
    tasks: ["비짓부산 겨울관광 특화페이지 'Warm Up in Busan'에서 처방과 장소 고르기 (폼 안내에 링크)", "네이버 폼에서 주소검색으로 주소 넣고 제출"],
    auto: {
      questions: [
        { id: "pick", label: "나에게 필요한 부산 처방", hint: "", maxLength: 10, options: ["따뜻한 온천", "든든한 미식", "찬란한 야경"] },
        {
          id: "place",
          label: "가보고 싶은 곳과 그 이유 한 줄",
          hint: "고른 처방에 소개된 장소만 인정돼요. 예: OO온천 / 추운 날 가족과 온천에서 몸을 녹이고 싶어요.",
          maxLength: 200,
        },
      ],
      consents: [
        {
          label: "부산관광공사의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소. 목적: 이벤트 진행과 경품 발송. 보관: 경품 발송 후 30일. 처리 위탁: (주)이씨이십일.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/1I1QjQVzdER",
        stopBeforeSubmit: true,
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "1/2" },
              { selector: "form.nsv_survey_reply", text: "올 겨울 나에게 필요한 부산 처방을 하나 골라주세요." },
            ],
            fields: [
              { question: "나에게 필요한 부산 처방을 하나 골라주세요.", value: "answer.pick" },
              { question: "가보고 싶은 곳과 그 이유를 한 줄로", value: "answer.place" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: ".nsv_survey_reply_progress_bar_text", text: "2/2" },
          { selector: "form.nsv_survey_reply", text: "경품 받으실 주소를 입력해주세요." },
        ],
        fields: [
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-21-0" }],
      },
    },
    note: "1월 4일까지. 주소는 폼의 '주소검색'으로만 넣을 수 있어서, 자동 입력은 나머지 칸을 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요. 같은 배송지로 여러 명이 응모하면 먼저 낸 1명만 추첨해요. 당첨자는 1월 7일 비짓부산 포털과 SNS에 발표해요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "nia-2026-12-one-window-survey",
    title: "원-윈도우(국가데이터통합플랫폼) 홈페이지 만족도 조사",
    host: "한국지능정보사회진흥원",
    url: "https://docs.google.com/forms/d/e/1FAIpQLScRb7gTeoVK-5d10OwS96I7W-TPrBMXVC0_FqEi05XZP7iPaQ/viewform",
    prize: "모바일 상품권(편의점), 100명",
    deadline: "2026-12-27",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    note: "로그인 없이 참여할 수 있어요. 마지막 화면에서 개인정보 수집·이용에 '동의함'을 고르고 이름과 휴대폰 번호를 적어야 추첨 대상이에요.",
    verifiedAt: "2026-12-24",
    auto: {
      questions: [
        {
          id: "q1",
          label: "원-윈도우 홈페이지 방문 목적은 무엇입니까?",
          hint: "하나만 골라요.",
          maxLength: 20,
          options: [
            "데이터 검색 및 조회",
            "데이터 산업정책 정보 확인",
            "연계 플랫폼 이동 및 데이터 다운로드",
            "데이터 요청 기능 활용"
          ]
        },
        {
          id: "q2",
          label: "원-윈도우를 얼마나 자주 방문하시나요?",
          hint: "",
          maxLength: 20,
          options: [
            "거의 매일",
            "주 2~3회",
            "주 1회",
            "월 2~3회",
            "월 1회 이하",
            "처음 방문"
          ]
        },
        {
          id: "q3",
          label: "원-윈도우를 방문할 때 주로 이용하는 기기는 무엇인가요?",
          hint: "",
          maxLength: 20,
          options: [
            "PC",
            "모바일",
            "태블릿"
          ]
        },
        {
          id: "q4",
          label: "화면(디자인·구성) 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 그렇지 않다",
            "그렇지 않다",
            "보통",
            "그렇다",
            "매우 그렇다"
          ]
        },
        {
          id: "q5",
          label: "기능(검색, AI 검색, 상세 화면 등) 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 그렇지 않다",
            "그렇지 않다",
            "보통",
            "그렇다",
            "매우 그렇다"
          ]
        },
        {
          id: "q6",
          label: "데이터 품질 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "q7",
          label: "이용 편의성 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "q8",
          label: "서비스 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "q9",
          label: "활용 만족도",
          hint: "이 질문의 모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "q10",
          label: "원-윈도우에 대한 전반적인 만족도는 어떠셨나요?",
          hint: "",
          maxLength: 20,
          options: [
            "매우 아쉽다",
            "아쉬운 편이다",
            "보통이다",
            "만족하는 편이다",
            "매우 만족한다"
          ]
        },
        {
          id: "q11",
          label: "향후에도 원-윈도우를 다시 이용하거나 재방문할 의향이 있으십니까?",
          hint: "",
          maxLength: 20,
          options: [
            "보통이다",
            "있는 편이다",
            "매우 있다"
          ]
        },
        {
          id: "q13",
          label: "원-윈도우에서 만족스러운 점은 무엇입니까?",
          hint: "꼭 적어야 하는 칸이에요.",
          maxLength: 500,
          multiline: true
        },
        {
          id: "q14",
          label: "원-윈도우와 연계되었으면 하는 데이터 플랫폼이 있다면 플랫폼 이름과 그 이유를 자유롭게 작성해 주세요.",
          hint: "꼭 적어야 하는 칸이에요. 예) ○○○ 플랫폼 / 함께 검색·활용하고 싶은 데이터가 있어서",
          maxLength: 500,
          multiline: true
        },
        {
          id: "q15",
          label: "그 밖에 원-윈도우에 바라는 점이나 개선 의견이 있다면 자유롭게 작성해 주세요.",
          hint: "꼭 적어야 하는 칸이에요.",
          maxLength: 500,
          multiline: true
        },
        {
          id: "q19",
          label: "귀하의 성별은 무엇입니까?",
          hint: "",
          maxLength: 20,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "q20",
          label: "귀하의 연령대는 어떻게 되십니까?",
          hint: "",
          maxLength: 20,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "q21",
          label: "귀하의 직업군은 무엇입니까?",
          hint: "",
          maxLength: 20,
          options: [
            "공무원/공공기관 종사자",
            "직장인(민간기업)",
            "자영업자 / 프리랜서",
            "학생(대학원생 포함)",
            "기타"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "한국지능정보사회진흥원(원-윈도우)의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의함'으로 답해요. 목적: 설문 중복 참여 확인과 경품(편의점 상품권) 발송. 항목: 성명, 휴대폰 번호. 보관: 설문 기간이 끝난 날부터 1개월 뒤 파기. 동의하지 않으면 경품 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScRb7gTeoVK-5d10OwS96I7W-TPrBMXVC0_FqEi05XZP7iPaQ/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "설문 기간 : 2026년 12월 9일(수) ~ 12월 27일(일)"
              },
              {
                selector: "[role=listitem]",
                text: "Q1. 원-윈도우 홈페이지 방문 목적은 무엇입니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2089369789,\"]",
                value: "answer.q1"
              },
              {
                selector: "[data-params*=\"[1437684000,\"]",
                value: "answer.q2"
              },
              {
                selector: "[data-params*=\"[173227872,\"]",
                value: "answer.q3"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "원-윈도우 화면·기능·데이터 품질 만족도"
              },
              {
                selector: "[role=listitem]",
                text: "Q4. 다음은 화면(디자인 및 구성) 만족도에 대한 질문입니다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[181320845,\"]",
                value: "answer.q4",
                grid: true
              },
              {
                selector: "[data-params*=\"[590155924,\"]",
                value: "answer.q5",
                grid: true
              },
              {
                selector: "[data-params*=\"[1896305770,\"]",
                value: "answer.q6",
                grid: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "원-윈도우 이용 편의성"
              },
              {
                selector: "[role=listitem]",
                text: "Q7. 다음은 이용 편의성에 대한 질문입니다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[7042225,\"]",
                value: "answer.q7",
                grid: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "원-윈도우 서비스·활용 만족도"
              },
              {
                selector: "[role=listitem]",
                text: "Q8. 다음은 서비스 만족도에 대한 질문입니다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1000916320,\"]",
                value: "answer.q8",
                grid: true
              },
              {
                selector: "[data-params*=\"[558262322,\"]",
                value: "answer.q9",
                grid: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q10. 원-윈도우에 대한 전반적인 만족도는 어떠셨나요?"
              },
              {
                selector: "[role=listitem]",
                text: "Q11. 향후에도 원-윈도우를 다시 이용하거나 재방문할 의향이 있으십니까"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[853959049,\"]",
                value: "answer.q10"
              },
              {
                selector: "[data-params*=\"[2005519713,\"]",
                value: "answer.q11"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q13. 원-윈도우에서 만족스러운 점은 무엇입니까?"
              },
              {
                selector: "[role=listitem]",
                text: "Q14. 원-윈도우와 연계되었으면 하는 데이터 플랫폼이 있다면 플랫폼 이"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[69550286,\"]",
                value: "answer.q13"
              },
              {
                selector: "[data-params*=\"[1916887813,\"]",
                value: "answer.q14"
              },
              {
                selector: "[data-params*=\"[1738821436,\"]",
                value: "answer.q15"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "수집 항목 : 성명, 휴대폰 번호"
          },
          {
            selector: "[role=listitem]",
            text: "개인정보 수집 및 이용에 동의하십니까?"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1323443907,\"]",
            value: "text:동의함"
          },
          {
            selector: "[data-params*=\"[771945965,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[2128737836,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1043510044,\"]",
            value: "answer.q19"
          },
          {
            selector: "[data-params*=\"[1344653914,\"]",
            value: "answer.q20"
          },
          {
            selector: "[data-params*=\"[200675741,\"]",
            value: "answer.q21"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        }
      }
    }
  },
  {
    id: "iurc-2026-homepage-survey",
    title: "인천광역시 도시재생지원센터 홈페이지 이용자 만족도 조사",
    host: "인천광역시 도시재생지원센터",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdzwkwUrIJh2NfisZKHkHhlDrXH4zSYcRmJUzfjItnSk8-xfQ/viewform",
    prize: "기프티콘",
    deadline: "2026-12-26",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    note: "로그인 없이 참여할 수 있어요. 기프티콘을 받을 휴대폰 번호만 적어요. 번호를 비워도 설문은 낼 수 있지만 그러면 기프티콘을 못 받아요.",
    verifiedAt: "2026-12-24",
    auto: {
      questions: [
        {
          id: "q1",
          label: "최근 1년 동안 홈페이지를 얼마나 자주 이용하셨습니까?",
          hint: "",
          maxLength: 50,
          options: [
            "주 1회 이상",
            "월 1~3회",
            "2~3개월에 1회 정도",
            "최근 1년 동안 2~3회",
            "최근 1년 동안 1회",
            "이용한 적 없음"
          ]
        },
        {
          id: "q2",
          label: "홈페이지를 이용하는 주된 목적은 무엇입니까?",
          hint: "하나만 골라요.",
          maxLength: 50,
          options: [
            "도시재생 사업 정보 확인",
            "공지사항 및 자료 열람",
            "교육·행사 정보 확인",
            "사업 공모·지원사업 신청 관련 정보 확인",
            "센터 소개 및 역할 확인",
            "연락처 또는 오시는 길 확인"
          ]
        },
        {
          id: "q3",
          label: "홈페이지에 접속할 때 주로 사용하는 기기는 무엇입니까?",
          hint: "",
          maxLength: 50,
          options: [
            "PC 또는 노트북",
            "스마트폰",
            "태블릿"
          ]
        },
        {
          id: "q4",
          label: "가장 최근에 홈페이지를 방문했을 때, 원하던 정보나 서비스를 찾으셨습니까?",
          hint: "",
          maxLength: 50,
          options: [
            "모두 찾았다",
            "일부만 찾았다",
            "찾지 못했다",
            "특정 정보나 서비스를 찾으려는 목적이 없었다"
          ]
        },
        {
          id: "q5",
          label: "찾기 어려웠던 정보나 서비스가 무엇인지 적어주세요.",
          hint: "없으면 비워 둬도 돼요.",
          maxLength: 500,
          multiline: true,
          optional: true
        },
        {
          id: "q6",
          label: "홈페이지에 대해 전반적으로 얼마나 만족하십니까?",
          hint: "1은 매우 불만족, 5는 매우 만족이에요.",
          maxLength: 50,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q7",
          label: "항목별 만족도 (정보 이해, 최신성, 메뉴, 찾기 쉬움, 디자인, 모바일 편의성)",
          hint: "모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "q8",
          label: "홈페이지 이용 시 불편했던 점은 무엇입니까?",
          hint: "하나만 골라요.",
          maxLength: 50,
          options: [
            "원하는 정보를 찾기 어려움",
            "필요한 정보가 부족함",
            "정보가 최신이 아님",
            "메뉴 구조가 복잡함",
            "디자인 또는 글자의 가독성이 떨어짐",
            "모바일 이용이 불편함",
            "페이지가 느리거나 오류가 발생함",
            "첨부파일을 확인하거나 내려받기 어려움",
            "특별히 불편한 점 없음"
          ]
        },
        {
          id: "q9",
          label: "앞으로 홈페이지에서 강화되었으면 하는 콘텐츠는 무엇입니까?",
          hint: "하나만 골라요.",
          maxLength: 50,
          options: [
            "도시재생 사업 소개 및 추진 현황",
            "공모·지원사업 정보",
            "교육·행사 일정 및 참여 안내",
            "도시재생 정책·제도 관련 정보",
            "주민 활동 및 우수사례 소개",
            "사업 결과보고서 등 자료실 콘텐츠",
            "사진·영상 등 시각자료"
          ]
        },
        {
          id: "q10",
          label: "홈페이지에서 가장 우선적으로 개선해야 할 부분은 무엇이라고 생각하십니까?",
          hint: "",
          maxLength: 50,
          options: [
            "필요한 정보의 양과 내용",
            "정보의 최신성",
            "메뉴 구성과 정보 찾기",
            "디자인 및 가독성",
            "모바일 이용 편의성",
            "페이지 속도 및 오류"
          ]
        },
        {
          id: "q11",
          label: "홈페이지 개선을 위해 제안하고 싶은 내용이 있다면 자유롭게 작성해 주세요.",
          hint: "없으면 비워 둬도 돼요.",
          maxLength: 500,
          multiline: true,
          optional: true
        },
        {
          id: "q12",
          label: "귀하의 연령대는 어떻게 되십니까?",
          hint: "",
          maxLength: 50,
          options: [
            "20세 미만",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "q13",
          label: "귀하의 이용자 유형은 무엇입니까?",
          hint: "",
          maxLength: 50,
          options: [
            "일반 시민",
            "도시재생 관련 종사자",
            "주민협의체·주민조직 관계자",
            "공공기관·지자체 관계자",
            "학생·연구자"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "인천광역시 도시재생지원센터의 개인정보 수집·이용에 동의해요",
          detail: "목적: 설문 참여자 기프티콘 발송과 발송 확인. 항목: 휴대전화번호. 보관: 기프티콘을 보내고 확인한 뒤 바로 파기해요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdzwkwUrIJh2NfisZKHkHhlDrXH4zSYcRmJUzfjItnSk8-xfQ/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "조사 기간: 2026년 12월 12일(토) ~ 12월 26일(토)"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "Ⅰ. 홈페이지 이용 경험"
              },
              {
                selector: "[role=listitem]",
                text: "1. 최근 1년 동안 홈페이지를 얼마나 자주 이용하셨습니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[951085697,\"]",
                value: "answer.q1"
              },
              {
                selector: "[data-params*=\"[1083936367,\"]",
                value: "answer.q2"
              },
              {
                selector: "[data-params*=\"[1799529608,\"]",
                value: "answer.q3"
              },
              {
                selector: "[data-params*=\"[579403084,\"]",
                value: "answer.q4"
              },
              {
                selector: "[data-params*=\"[1973345423,\"]",
                value: "answer.q5",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "Ⅱ. 홈페이지 만족도"
              },
              {
                selector: "[role=listitem]",
                text: "5. 홈페이지에 대해 전반적으로 얼마나 만족하십니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[221940411,\"]",
                value: "answer.q6"
              },
              {
                selector: "[data-params*=\"[1976469436,\"]",
                value: "answer.q7",
                grid: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "Ⅲ. 불편 사항 및 개선 의견"
              },
              {
                selector: "[role=listitem]",
                text: "7. 홈페이지 이용 시 불편했던 점은 무엇입니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1416918730,\"]",
                value: "answer.q8"
              },
              {
                selector: "[data-params*=\"[470852213,\"]",
                value: "answer.q9"
              },
              {
                selector: "[data-params*=\"[1898357519,\"]",
                value: "answer.q10"
              },
              {
                selector: "[data-params*=\"[1269930669,\"]",
                value: "answer.q11",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "Ⅳ. 응답자 기본 정보"
              },
              {
                selector: "[role=listitem]",
                text: "11. 귀하의 연령대는 어떻게 되십니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1954651530,\"]",
                value: "answer.q12"
              },
              {
                selector: "[data-params*=\"[1662247548,\"]",
                value: "answer.q13"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "수집 항목 : 휴대전화번호"
              },
              {
                selector: "[role=listitem]",
                text: "기프티콘을 받으실 휴대전화번호를 입력해 주세요."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[377223550,\"]",
                value: "profile.phone"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "설문 완료 안내"
          }
        ],
        fields: [],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        }
      }
    }
  },
  {
    id: "gfac-2026-12-pr-survey",
    title: "강남문화재단 홍보 이벤트 만족도 조사",
    host: "강남문화재단",
    url: "https://form.naver.com/response/JWE3vkc5d1B",
    prize: "모바일 기프티콘(추첨)",
    deadline: "2026-12-27",
    deadlineTime: "23:30",
    announceDate: "2026-12-28",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q54_1",
          label: "강남문화재단 공연·전시·행사 소식을 주로 접하는 경로 (3개까지)",
          hint: "3개까지, 서로 다르게 골라요.",
          maxLength: 23,
          options: [
            "재단 공식 홈페이지",
            "재단 소식지 「문화올림#」",
            "강남문화재단 공식 인스타그램",
            "강남문화재단 공식 블로그",
            "강남문화재단 카카오톡 채널",
            "오프라인 홍보물(현수막, 포스터, 리플릿)",
            "지인 추천 및 입소문"
          ]
        },
        {
          id: "q54_2",
          label: "귀하께서는 강남문화재단의 공연·전시·행사 소식을 주로  2",
          hint: "",
          maxLength: 23,
          options: [
            "재단 공식 홈페이지",
            "재단 소식지 「문화올림#」",
            "강남문화재단 공식 인스타그램",
            "강남문화재단 공식 블로그",
            "강남문화재단 카카오톡 채널",
            "오프라인 홍보물(현수막, 포스터, 리플릿)",
            "지인 추천 및 입소문"
          ],
          optional: true
        },
        {
          id: "q54_3",
          label: "귀하께서는 강남문화재단의 공연·전시·행사 소식을 주로  3",
          hint: "",
          maxLength: 23,
          options: [
            "재단 공식 홈페이지",
            "재단 소식지 「문화올림#」",
            "강남문화재단 공식 인스타그램",
            "강남문화재단 공식 블로그",
            "강남문화재단 카카오톡 채널",
            "오프라인 홍보물(현수막, 포스터, 리플릿)",
            "지인 추천 및 입소문"
          ],
          optional: true
        },
        {
          id: "q74",
          label: "강남문화재단 홍보매체 중 가장 자주 이용하거나 신뢰하는 주력 채널 1가지는 무엇입니까?",
          hint: "",
          maxLength: 7,
          options: [
            "홈페이지",
            "「문화올림#」",
            "인스타그램",
            "네이버 블로그",
            "카카오톡 채널"
          ]
        },
        {
          id: "q75",
          label: "강남문화재단 홈페이지 이용 만족도를 평가해 주세요.",
          hint: "모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용경험없음"
          ]
        },
        {
          id: "q79",
          label: "소식지 「문화올림#」 구독 및 열람 만족도를 평가해 주세요.",
          hint: "모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용경험없음"
          ]
        },
        {
          id: "q80",
          label: "SNS 채널(인스타그램·블로그·카카오톡) 만족도를 평가해 주세요.",
          hint: "모든 항목에 같은 답을 골라요.",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용경험없음"
          ]
        },
        {
          id: "q81",
          label: "강남문화재단의 홍보 채널이 공연·전시·행사 등의 정보 제공에 도움이 된다고 생각하십니까?",
          hint: "별점이에요. 5점이 가장 높아요.",
          maxLength: 4,
          options: [
            "1점",
            "2점",
            "3점",
            "4점",
            "5점"
          ]
        },
        {
          id: "q82_1",
          label: "홍보 채널에서 더 보고 싶은 콘텐츠 (2개까지)",
          hint: "2개까지, 서로 다르게 골라요.",
          maxLength: 27,
          options: [
            "공연·전시·행사 일정 및 티켓 오픈 사전 안내",
            "아티스트 인터뷰, 작품 해설 등 심층 기획 콘텐츠",
            "연습 현장, 무대 뒤 비하인드 스토리",
            "시민 참여 이벤트 및 할인·초대권 프로모션"
          ]
        },
        {
          id: "q82_2",
          label: "향후 강남문화재단 홍보 채널에서 더 많이 보고 싶은 콘 2",
          hint: "",
          maxLength: 27,
          options: [
            "공연·전시·행사 일정 및 티켓 오픈 사전 안내",
            "아티스트 인터뷰, 작품 해설 등 심층 기획 콘텐츠",
            "연습 현장, 무대 뒤 비하인드 스토리",
            "시민 참여 이벤트 및 할인·초대권 프로모션"
          ],
          optional: true
        },
        {
          id: "q83",
          label: "재단의 홍보가 실제 공연 관람이나 행사 참여 결정에 얼마나 도움이 되었습니까?",
          hint: "별점이에요. 5점이 가장 높아요.",
          maxLength: 4,
          options: [
            "1점",
            "2점",
            "3점",
            "4점",
            "5점"
          ]
        },
        {
          id: "q84",
          label: "강남문화재단 홍보 채널의 발전을 위해 개선할 점이나 바라는 점이 있다면 자유롭게 적어주세요.",
          hint: "",
          maxLength: 200,
          optional: true
        },
        {
          id: "q85",
          label: "귀하의 연령대는 어떻게 되십니까?",
          hint: "",
          maxLength: 6,
          options: [
            "10대 이하",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "q86",
          label: "귀하의 거주지(생활권)는 어디입니까?",
          hint: "",
          maxLength: 20,
          options: [
            "강남구 거주자",
            "강남구 소재 직장인, 학생(생활권자)",
            "서울시 타 자치구 거주자",
            "서울 외 타 지역 거주자"
          ],
          personal: true
        },
        {
          id: "q88",
          label: "경품 받을 성함과 휴대전화번호",
          hint: "폼 예시처럼 '이름 / 010-0000-0000'으로 적어요.",
          maxLength: 100,
          prefill: "{profile.name} / {phone.1}-{phone.2}-{phone.3}"
        }
      ],
      consents: [
        {
          label: "강남문화재단의 경품 추첨용 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의함'으로 답해요. 항목: 성명, 휴대전화번호. 목적: 설문 참여 경품 발송과 본인 확인. 보관: 경품을 보낸 뒤 1개월 안에 파기. 동의하지 않으면 경품 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/JWE3vkc5d1B",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "귀하께서는 강남문화재단의 공연·전시·행사 소식을 주로 어떤 경로로 접하십니까? (중복 선택 가능)",
                value: "answer.q54_1"
              },
              {
                question: "귀하께서는 강남문화재단의 공연·전시·행사 소식을 주로 어떤 경로로 접하십니까? (중복 선택 가능)",
                value: "answer.q54_2",
                optional: true
              },
              {
                question: "귀하께서는 강남문화재단의 공연·전시·행사 소식을 주로 어떤 경로로 접하십니까? (중복 선택 가능)",
                value: "answer.q54_3",
                optional: true
              },
              {
                question: "강남문화재단 홍보매체 중 가장 자주 이용하거나 신뢰하는 주력 채널 1가지는 무엇입니까?",
                value: "answer.q74"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "강남문화재단 홈페이지 이용 만족도를 평가해 주세요.",
                value: "answer.q75",
                grid: true
              },
              {
                question: "소식지 「문화올림#」 구독 및 열람 만족도를 평가해 주세요.",
                value: "answer.q79",
                grid: true
              },
              {
                question: "SNS 채널(인스타그램·블로그·카카오톡) 만족도를 평가해 주세요.",
                value: "answer.q80",
                grid: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "강남문화재단의 홍보 채널이 공연·전시·행사 등의 정보 제공에 도움이 된다고 생각하십니까?",
                value: "answer.q81",
                star: true
              },
              {
                question: "향후 강남문화재단 홍보 채널에서 더 많이 보고 싶은 콘텐츠는 무엇입니까? (최대 2개 선택)",
                value: "answer.q82_1"
              },
              {
                question: "향후 강남문화재단 홍보 채널에서 더 많이 보고 싶은 콘텐츠는 무엇입니까? (최대 2개 선택)",
                value: "answer.q82_2",
                optional: true
              },
              {
                question: "재단의 홍보가 실제 공연 관람이나 행사 참여 결정에 얼마나 도움이 되었습니까?",
                value: "answer.q83",
                star: true
              },
              {
                question: "강남문화재단 홍보 채널의 발전을 위해 개선할 점이나 바라는 점이 있다면 자유롭게 적어주세요.",
                value: "answer.q84",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "4/4"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "귀하의 연령대는 어떻게 되십니까?",
            value: "answer.q85"
          },
          {
            question: "귀하의 거주지(생활권)는 어디입니까?",
            value: "answer.q86"
          },
          {
            question: "[선택] 설문 참여 경품(모바일 기프티콘) 추첨을 위한 개인정보 수집·이용에 동의하십니까?",
            value: "text:동의함"
          },
          {
            question: "[선택] 경품을 수령하실 성함과 휴대전화번호를 입력해 주세요.",
            value: "answer.q88"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "27일 오후 11시 30분까지. 경품 추첨 동의에 '동의함'을 고르고, 이름과 휴대폰 번호를 한 칸에 '이름 / 010-0000-0000'처럼 적어요. 당첨자에게는 28일 DM이나 문자로 연락해요.",
    verifiedAt: "2026-12-24"
  },
  {
    id: "ijto-2026-12-data-quiz",
    title: "제주 관광 데이터 한 판! 퀴즈",
    host: "제주관광공사(제주관광빅데이터플랫폼)",
    url: "https://form.naver.com/response/6HNYBNx9kx1",
    prize: "네이버페이 포인트 1만 원, 50명 (퀴즈 만점자 중 추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "usage",
          label: "제주관광빅데이터플랫폼을 얼마나 자주 쓰나요?",
          hint: "처음이면 '이번 이벤트를 통해 처음 이용'을 골라 주세요.",
          maxLength: 30,
          options: ["주 1회 이상", "월 2~3회", "월 1회", "2~3개월에 1회 이하", "이번 이벤트를 통해 처음 이용"],
          personal: true,
        },
        {
          id: "wish",
          label: "제주관광빅데이터플랫폼에서 더 보고 싶은 데이터",
          hint: "예: 월별 관광지 혼잡도, 지역별 맛집 소비 데이터",
          multiline: true,
          maxLength: 500,
        },
      ],
      consents: [
        {
          label: "퀴즈 5문제를 보고서의 정답으로 골라 응모해요",
          detail: "2025 방문관광객 실태조사 기준. 1번 ③ 자연경관 감상, 2번 ① 가족/친지, 3번 ④ 일반 렌터카, 4번 ② 3.75일, 5번 ③ 산/오름/올레길 트레킹.",
        },
        {
          label: "제주관광공사의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 2026년 12월 제주 관광 데이터 한 판! 경품 지급. 보관: 이용 목적 달성 즉시 폐기.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/6HNYBNx9kx1",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "1/3" },
              { selector: "form.nsv_survey_reply", text: "개인정보 수집 및 이용 동의" },
            ],
            fields: [],
            checks: [{ selector: "#nsv-survey-question-personal-info-agree-v2-2-0" }],
            next: "#nsv_page_control_next",
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              { selector: ".nsv_survey_reply_progress_bar_text", text: "2/3" },
              { selector: "form.nsv_survey_reply", text: "이름" },
              { selector: "form.nsv_survey_reply", text: "연락처" },
            ],
            fields: [
              { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
              { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
            ],
            checks: [],
            next: "#nsv_page_control_next",
          },
        ],
        form: "form.nsv_survey_reply",
        expect: [
          { selector: ".nsv_survey_reply_progress_bar_text", text: "3/3" },
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "제주여행 고려요인의 1순위로 가장 많이 꼽은 것은?" },
        ],
        fields: [
          { question: "제주여행 고려요인의 1순위로", value: "text:③ 자연경관 감상" },
          { question: "제주여행 동반 유형 중 가장 높은 비율", value: "text:① 가족/친지" },
          { question: "주로 이용한 교통수단으로 가장 많이", value: "text:④ 일반 렌터카" },
          { question: "평균 체류 기간은 며칠일까요?", value: "text:② 3.75일" },
          { question: "두 번째로 많이 선택한 활동은?", value: "text:③ 산/오름/올레길 트레킹" },
          { question: "활용 주기를 말씀해주세요.", value: "answer.usage" },
          { question: "더 보고 싶은 데이터를 말씀해주세요.", value: "answer.wish" },
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    answers: [
      { label: "Quiz 1 고려요인 1순위", text: "③ 자연경관 감상", choice: true },
      { label: "Quiz 2 동반 유형", text: "① 가족/친지", choice: true },
      { label: "Quiz 3 교통수단", text: "④ 일반 렌터카", choice: true },
      { label: "Quiz 4 평균 체류 기간", text: "② 3.75일", choice: true },
      { label: "Quiz 5 두 번째로 만족한 활동", text: "③ 산/오름/올레길 트레킹", choice: true },
    ],
    note: "27일 밤 12시까지. 다섯 문제를 모두 맞혀야 추첨 대상이에요. 네이버페이 포인트 1만 원(50명), 당첨자는 28일 제주관광빅데이터플랫폼 홈페이지에 발표해요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "visitgangwon-2026-sns-survey",
    title: "2026 비짓강원 SNS 만족도 설문조사",
    host: "강원특별자치도(비짓강원)",
    url: "https://form.naver.com/response/12Gs1ftPefJ",
    prize: "투썸플레이스 아메리카노 기프티콘, 20명",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q7",
          label: "귀하의 성별은 무엇인가요?",
          hint: "",
          maxLength: 2,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "q8",
          label: "연령대는 어떻게 되나요?",
          hint: "",
          maxLength: 6,
          options: [
            "20세 미만",
            "20~24세",
            "25~29세",
            "30~34세",
            "35~39세",
            "40세 이상"
          ],
          personal: true
        },
        {
          id: "q9",
          label: "현재 거주 지역은 어디인가요?",
          hint: "",
          maxLength: 9,
          options: [
            "서울특별시",
            "부산광역시",
            "대구광역시",
            "인천광역시",
            "전남광주통합특별시",
            "대전광역시",
            "울산광역시",
            "세종특별자치시",
            "경기도",
            "강원특별자치도",
            "충청북도",
            "충청남도",
            "전북특별자치도",
            "경상북도",
            "경상남도",
            "제주특별자치도",
            "해외 거주"
          ],
          personal: true
        },
        {
          id: "q10",
          label: "강원특별자치도 여행 및 관광 인프라 정보는 주로 어디에서 얻으시나요?",
          hint: "",
          maxLength: 45,
          options: [
            "검색 엔진(구글, 네이버 등)",
            "여행 및 관광 플랫폼(마이리얼트립, 트립어드바이저, 호텔스컴바인, 에어비앤비 등)",
            "정부 기관 제공 자료",
            "유튜브",
            "X (구 트위터)",
            "페이스북",
            "인스타그램",
            "틱톡",
            "잡지, 책",
            "주변 추천",
            "AI 검색"
          ]
        },
        {
          id: "q11",
          label: "국내 여행을 계획할 때 중요하게 생각하는 요소는 무엇인가요?",
          hint: "",
          maxLength: 9,
          options: [
            "접근성",
            "맛집",
            "이색 체험 콘텐츠",
            "액티비티",
            "자연 풍경",
            "숙소 및 편의시설"
          ]
        },
        {
          id: "q12",
          label: "강원특별자치도를 방문한 적이 있나요?",
          hint: "'있다'를 고르면 방문 경험 질문이 이어져요.",
          maxLength: 2,
          options: [
            "있다",
            "없다"
          ],
          personal: true
        },
        {
          id: "q13",
          label: "강원도를 방문한 목적",
          hint: "여기부터 '가장 만족스러웠던 시·군'까지는 강원도를 방문한 적이 있을 때만 답해요. 방문한 적이 없으면 비워 둬요.",
          maxLength: 12,
          options: [
            "여행",
            "학업 (학교 진학 등)",
            "지역 행사 참여",
            "업무 출장"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q14",
          label: "강원특별자치도에서 열린 축제나 행사에 몇 회 참여하셨나요?",
          hint: "",
          maxLength: 8,
          options: [
            "1회",
            "2회",
            "3회",
            "4회",
            "5회 이상",
            "참여한 적 없음"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q15",
          label: "강원특별자치도에서 여행하는 동안 평균적으로 사용하는 비용은 얼마인가요?",
          hint: "",
          maxLength: 19,
          options: [
            "5만 원 미만",
            "5만 원 이상 ~ 10만 원 미만",
            "10만 원 이상 ~ 20만 원 미만",
            "20만 원 이상 ~ 30만 원 미만",
            "30만 원 이상 ~ 50만 원 미만",
            "50만 원 이상"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q16",
          label: "강원특별자치도 여행 시 총 체류 기간은 어느 정도인가요?",
          hint: "",
          maxLength: 10,
          options: [
            "당일 (숙박 없음)",
            "1박 2일",
            "2박 3일",
            "3박 4일",
            "4박 5일 이상"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q17_1",
          label: "강원도 방문 때 가장 만족한 점",
          hint: "방문한 적이 있으면 꼭 2개를 서로 다르게 골라요.",
          maxLength: 21,
          options: [
            "자연경관",
            "음식",
            "접근성(거리, 교통편)",
            "도시 인프라(호텔, 문화 및 편의시설)",
            "문화유적"
          ],
          optional: true
        },
        {
          id: "q17_2",
          label: "가장 만족한 점 2",
          hint: "",
          maxLength: 21,
          options: [
            "자연경관",
            "음식",
            "접근성(거리, 교통편)",
            "도시 인프라(호텔, 문화 및 편의시설)",
            "문화유적"
          ],
          optional: true
        },
        {
          id: "q18_1",
          label: "강원도 방문 때 가장 아쉬웠던 점",
          hint: "방문한 적이 있으면 꼭 2개를 서로 다르게 골라요.",
          maxLength: 21,
          options: [
            "자연경관",
            "음식",
            "접근성(거리, 교통편)",
            "도시 인프라(호텔, 문화 및 편의시설)",
            "문화유적"
          ],
          optional: true
        },
        {
          id: "q18_2",
          label: "가장 아쉬웠던 점 2",
          hint: "",
          maxLength: 21,
          options: [
            "자연경관",
            "음식",
            "접근성(거리, 교통편)",
            "도시 인프라(호텔, 문화 및 편의시설)",
            "문화유적"
          ],
          optional: true
        },
        {
          id: "q19_1",
          label: "강원도 방문 때 한 활동",
          hint: "방문한 적이 있으면 꼭 2개를 서로 다르게 골라요.",
          maxLength: 41,
          options: [
            "음식 관광",
            "쇼핑",
            "자연경관 감상",
            "지역 축제 참여",
            "전통문화 체험 (한복 체험, 전통 음식 만들기, 고궁 및 유적지 방문 등)",
            "액티비티 및 스포츠 활동 (루지, 레저, 수상 스포츠, 겨울 스포츠 등)",
            "연극, 전시 등 문화공연 관람",
            "출장 및 업무 활동 (연수, 교육, 학회 참여 등)",
            "반려동물 동반 여행"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q19_2",
          label: "한 활동 2",
          hint: "",
          maxLength: 41,
          options: [
            "음식 관광",
            "쇼핑",
            "자연경관 감상",
            "지역 축제 참여",
            "전통문화 체험 (한복 체험, 전통 음식 만들기, 고궁 및 유적지 방문 등)",
            "액티비티 및 스포츠 활동 (루지, 레저, 수상 스포츠, 겨울 스포츠 등)",
            "연극, 전시 등 문화공연 관람",
            "출장 및 업무 활동 (연수, 교육, 학회 참여 등)",
            "반려동물 동반 여행"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q20",
          label: "강원 여행을 떠올리면 가장 먼저 생각나는 키워드는 무엇인가요?",
          hint: "",
          maxLength: 7,
          options: [
            "음식 관광",
            "쇼핑",
            "자연경관",
            "지역 축제",
            "전통문화",
            "액티비티",
            "문화 체험",
            "워케이션",
            "반려동물 여행",
            "힐링"
          ],
          optional: true
        },
        {
          id: "q21_1",
          label: "가장 만족스러웠던 강원도 시·군",
          hint: "방문한 적이 있으면 꼭 2개를 서로 다르게 골라요.",
          maxLength: 3,
          options: [
            "강릉시",
            "고성군",
            "동해시",
            "삼척시",
            "속초시",
            "양구군",
            "양양군",
            "영월군",
            "원주시",
            "인제군",
            "정선군",
            "철원군",
            "춘천시",
            "태백시",
            "평창군",
            "홍천군",
            "화천군",
            "횡성군"
          ],
          optional: true
        },
        {
          id: "q21_2",
          label: "만족스러웠던 시·군 2",
          hint: "",
          maxLength: 3,
          options: [
            "강릉시",
            "고성군",
            "동해시",
            "삼척시",
            "속초시",
            "양구군",
            "양양군",
            "영월군",
            "원주시",
            "인제군",
            "정선군",
            "철원군",
            "춘천시",
            "태백시",
            "평창군",
            "홍천군",
            "화천군",
            "횡성군"
          ],
          optional: true
        },
        {
          id: "q22",
          label: "SNS를 이용할 때 주로 사용하는 기기는 무엇인가요?",
          hint: "",
          maxLength: 14,
          options: [
            "PC (데스크톱, 노트북)",
            "모바일 (휴대폰, 태블릿)"
          ],
          personal: true
        },
        {
          id: "q23",
          label: "비짓강원 SNS 채널을 처음 알게 된 경로는 무엇인가요?",
          hint: "",
          maxLength: 12,
          options: [
            "인터넷 검색",
            "공식 홈페이지",
            "SNS 콘텐츠",
            "오프라인 행사",
            "채널 이벤트",
            "지인 또는 친구의 소개",
            "AI 검색"
          ],
          personal: true
        },
        {
          id: "q24_1",
          label: "평소 이용하는 SNS 채널",
          hint: "여러 개 고를 수 있어요. 2번째, 3번째는 비워도 되고, 고를 때는 서로 다르게 골라요.",
          maxLength: 9,
          options: [
            "네이버 블로그",
            "페이스북",
            "인스타그램",
            "X (구 트위터)",
            "유튜브",
            "틱톡",
            "카카오톡 채널"
          ],
          personal: true
        },
        {
          id: "q24_2",
          label: "이용하는 SNS 2",
          hint: "",
          maxLength: 9,
          options: [
            "네이버 블로그",
            "페이스북",
            "인스타그램",
            "X (구 트위터)",
            "유튜브",
            "틱톡",
            "카카오톡 채널"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q24_3",
          label: "이용하는 SNS 3",
          hint: "",
          maxLength: 9,
          options: [
            "네이버 블로그",
            "페이스북",
            "인스타그램",
            "X (구 트위터)",
            "유튜브",
            "틱톡",
            "카카오톡 채널"
          ],
          optional: true,
          personal: true
        },
        {
          id: "q25",
          label: "비짓강원 SNS 채널 중 주로 이용하는 채널은 무엇인가요?",
          hint: "",
          maxLength: 7,
          options: [
            "네이버 블로그",
            "페이스북",
            "인스타그램",
            "유튜브"
          ],
          personal: true
        },
        {
          id: "q26",
          label: "비짓강원 채널 중 선택하신 채널을 주로 이용하는 이유는 무엇인가요?",
          hint: "",
          maxLength: 21,
          options: [
            "정보를 찾기 편해서",
            "새로운 소식을 빠르게 확인할 수 있어서",
            "메신저 기능 때문에",
            "다른 SNS 채널을 이용하지 않아서"
          ]
        },
        {
          id: "q27",
          label: "비짓강원 SNS 채널을 얼마나 자주 이용하시나요?",
          hint: "",
          maxLength: 10,
          options: [
            "일 1회 이상",
            "주 2~3회 이상",
            "주 1회 이상",
            "격주 1회 이상",
            "월 1회",
            "거의 이용하지 않음"
          ],
          personal: true
        },
        {
          id: "q28",
          label: "비짓강원 SNS에서 가장 즐겨 보는 콘텐츠는 무엇인가요?",
          hint: "",
          maxLength: 10,
          options: [
            "이달의 추천여행지",
            "쇼츠 영상",
            "관광지 소개",
            "특산물, 맛집 소개",
            "밸런스게임",
            "이벤트"
          ]
        },
        {
          id: "q29_1",
          label: "여행 정보를 볼 때 선호하는 콘텐츠 형식",
          hint: "꼭 2개를 서로 다르게 골라요.",
          maxLength: 21,
          options: [
            "사진 및 이미지 콘텐츠",
            "카드뉴스 및 슬라이드형 콘텐츠",
            "숏폼 영상(릴스, 쇼츠)",
            "일반 영상(브이로그, 여행 가이드 등)",
            "블로그형 상세 정보 콘텐츠"
          ]
        },
        {
          id: "q29_2",
          label: "선호하는 형식 2",
          hint: "",
          maxLength: 21,
          options: [
            "사진 및 이미지 콘텐츠",
            "카드뉴스 및 슬라이드형 콘텐츠",
            "숏폼 영상(릴스, 쇼츠)",
            "일반 영상(브이로그, 여행 가이드 등)",
            "블로그형 상세 정보 콘텐츠"
          ]
        },
        {
          id: "q30",
          label: "앞으로 비짓강원 SNS에서 더 자주 보고 싶은 여행 정보는 무엇인가요?",
          hint: "",
          maxLength: 11,
          options: [
            "자연경관 명소",
            "전통문화 체험",
            "이색 체험 명소",
            "액티비티 체험",
            "지역 맛집 및 특산물",
            "숙소 및 인프라",
            "힐링 및 휴식"
          ]
        },
        {
          id: "q31",
          label: "비짓강원 SNS에서 새로 보고 싶거나 더 많아졌으면 하는 콘텐츠는 무엇인가요?",
          hint: "",
          maxLength: 22,
          options: [
            "여행 일정 콘텐츠(1박 2일 여행지 등)",
            "테마 여행 콘텐츠",
            "숙소 모음 콘텐츠",
            "지역별 여행 코스 소개",
            "여행 스케치 영상",
            "쇼츠 영상",
            "이벤트"
          ]
        },
        {
          id: "q32",
          label: "비짓강원 SNS 콘텐츠를 본 후 강원 여행에 대한 관심은 어떻게 달라졌나요?",
          hint: "",
          maxLength: 7,
          options: [
            "매우 높아졌다",
            "높아졌다",
            "변화가 없다",
            "낮아졌다",
            "매우 낮아졌다"
          ]
        },
        {
          id: "q33",
          label: "비짓강원 SNS 콘텐츠는 강원 여행을 계획하는 데 얼마나 도움이 되나요?",
          hint: "",
          maxLength: 17,
          options: [
            "매우 도움이 된다",
            "도움이 된다",
            "보통이다",
            "도움이 되지 않는다",
            "전혀 도움이 되지 않는다",
            "여행 계획에 활용한 경험이 없다"
          ]
        },
        {
          id: "q34",
          label: "비짓강원 SNS 채널 이용에 전반적으로 얼마나 만족하시나요?",
          hint: "만족·매우 만족이면 만족한 이유, 불만족·매우 불만족이면 불만족한 이유를 이어서 물어요.",
          maxLength: 6,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "q35_1",
          label: "비짓강원 SNS에 만족한 이유",
          hint: "앞에서 '매우 만족'이나 '만족'을 골랐을 때만, 꼭 2개를 서로 다르게 골라요. 아니면 비워 둬요.",
          maxLength: 21,
          options: [
            "강원 여행에 참고할 정보가 많다",
            "콘텐츠를 이해하기 쉽고 정보가 정확하다",
            "콘텐츠가 상세하고 전문성이 있다",
            "콘텐츠 형식이 다양하다",
            "이벤트와 참여형 콘텐츠가 많다"
          ],
          optional: true
        },
        {
          id: "q35_2",
          label: "만족한 이유 2",
          hint: "",
          maxLength: 21,
          options: [
            "강원 여행에 참고할 정보가 많다",
            "콘텐츠를 이해하기 쉽고 정보가 정확하다",
            "콘텐츠가 상세하고 전문성이 있다",
            "콘텐츠 형식이 다양하다",
            "이벤트와 참여형 콘텐츠가 많다"
          ],
          optional: true
        },
        {
          id: "q36_1",
          label: "비짓강원 SNS에 불만족한 이유",
          hint: "앞에서 '불만족'이나 '매우 불만족'을 골랐을 때만, 꼭 2개를 서로 다르게 골라요. 아니면 비워 둬요.",
          maxLength: 23,
          options: [
            "강원 여행에 참고할 정보가 부족하다",
            "콘텐츠를 이해하기 어렵고 정보가 부정확하다",
            "콘텐츠가 상세하지 않고 전문성이 부족하다",
            "콘텐츠 형식이 단조롭다",
            "이벤트와 참여형 콘텐츠가 부족하다"
          ],
          optional: true
        },
        {
          id: "q36_2",
          label: "불만족한 이유 2",
          hint: "",
          maxLength: 23,
          options: [
            "강원 여행에 참고할 정보가 부족하다",
            "콘텐츠를 이해하기 어렵고 정보가 부정확하다",
            "콘텐츠가 상세하지 않고 전문성이 부족하다",
            "콘텐츠 형식이 단조롭다",
            "이벤트와 참여형 콘텐츠가 부족하다"
          ],
          optional: true
        },
        {
          id: "q37",
          label: "비짓강원 SNS 채널을 지인에게 추천할 의향이 있나요?",
          hint: "",
          maxLength: 13,
          options: [
            "매우 추천하고 싶다",
            "추천하고 싶다",
            "보통이다",
            "추천하고 싶지 않다",
            "전혀 추천하고 싶지 않다"
          ]
        },
        {
          id: "q38_1",
          label: "앞으로 개선되면 좋겠는 점",
          hint: "꼭 2개를 서로 다르게 골라요.",
          maxLength: 24,
          options: [
            "더 다양하고 재미있는 콘텐츠를 보고 싶다",
            "여행 정보와 소식을 더 자주 보고 싶다",
            "이벤트와 참여형 콘텐츠가 더 많았으면 좋겠다",
            "영상 콘텐츠가 더 많았으면 좋겠다",
            "콘텐츠 디자인이 개선되면 좋겠다"
          ]
        },
        {
          id: "q38_2",
          label: "개선되면 좋겠는 점 2",
          hint: "",
          maxLength: 24,
          options: [
            "더 다양하고 재미있는 콘텐츠를 보고 싶다",
            "여행 정보와 소식을 더 자주 보고 싶다",
            "이벤트와 참여형 콘텐츠가 더 많았으면 좋겠다",
            "영상 콘텐츠가 더 많았으면 좋겠다",
            "콘텐츠 디자인이 개선되면 좋겠다"
          ]
        }
      ],
      consents: [
        {
          label: "개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 이메일. 목적: 비짓강원 SNS 만족도 설문 진행과 당첨자 경품 발송. 보관: 경품 발송 후 3개월 안에 파기. 처리 위탁: 디자인오브(설문 진행과 경품 발송)."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/12Gs1ftPefJ",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "귀하의 성함을 입력해 주세요.",
                value: "profile.name"
              },
              {
                question: "경품을 받으실 연락처를 입력해 주세요.",
                value: "profile.phone"
              },
              {
                question: "귀하의 이메일 주소를 입력해 주세요.",
                value: "profile.email"
              }
            ],
            checks: [
              {
                selector: "#nsv-survey-question-personal-info-agree-v2-5-0"
              }
            ],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "귀하의 성별은 무엇인가요?",
                value: "answer.q7"
              },
              {
                question: "연령대는 어떻게 되나요?",
                value: "answer.q8"
              },
              {
                question: "현재 거주 지역은 어디인가요?",
                value: "answer.q9"
              },
              {
                question: "강원특별자치도 여행 및 관광 인프라 정보는 주로 어디에서 얻으시나요?",
                value: "answer.q10"
              },
              {
                question: "국내 여행을 계획할 때 중요하게 생각하는 요소는 무엇인가요?",
                value: "answer.q11"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "강원특별자치도를 방문한 적이 있나요?",
                value: "answer.q12"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "강원특별자치도를 방문한 목적은 무엇인가요?",
                value: "answer.q13",
                optional: true
              },
              {
                question: "강원특별자치도에서 열린 축제나 행사에 몇 회 참여하셨나요?",
                value: "answer.q14",
                optional: true
              },
              {
                question: "강원특별자치도에서 여행하는 동안 평균적으로 사용하는 비용은 얼마인가요?",
                value: "answer.q15",
                optional: true
              },
              {
                question: "강원특별자치도 여행 시 총 체류 기간은 어느 정도인가요?",
                value: "answer.q16",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 가장 만족한 점은 무엇인가요?",
                value: "answer.q17_1",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 가장 만족한 점은 무엇인가요?",
                value: "answer.q17_2",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 가장 아쉬웠던 점은 무엇인가요?",
                value: "answer.q18_1",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 가장 아쉬웠던 점은 무엇인가요?",
                value: "answer.q18_2",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 어떤 활동을 하셨나요?",
                value: "answer.q19_1",
                optional: true
              },
              {
                question: "강원특별자치도를 방문했을 때 어떤 활동을 하셨나요?",
                value: "answer.q19_2",
                optional: true
              },
              {
                question: "강원 여행을 떠올리면 가장 먼저 생각나는 키워드는 무엇인가요?",
                value: "answer.q20",
                optional: true
              },
              {
                question: "강원특별자치도 방문 중 가장 만족스러웠던 시·군은 어디입니까?",
                value: "answer.q21_1",
                optional: true
              },
              {
                question: "강원특별자치도 방문 중 가장 만족스러웠던 시·군은 어디입니까?",
                value: "answer.q21_2",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "SNS를 이용할 때 주로 사용하는 기기는 무엇인가요?",
                value: "answer.q22"
              },
              {
                question: "비짓강원 SNS 채널을 처음 알게 된 경로는 무엇인가요?",
                value: "answer.q23"
              },
              {
                question: "평소 이용하는 SNS 채널은 무엇인가요?",
                value: "answer.q24_1"
              },
              {
                question: "평소 이용하는 SNS 채널은 무엇인가요?",
                value: "answer.q24_2",
                optional: true
              },
              {
                question: "평소 이용하는 SNS 채널은 무엇인가요?",
                value: "answer.q24_3",
                optional: true
              },
              {
                question: "비짓강원 SNS 채널 중 주로 이용하는 채널은 무엇인가요?",
                value: "answer.q25"
              },
              {
                question: "비짓강원 채널 중 선택하신 채널을 주로 이용하는 이유는 무엇인가요?",
                value: "answer.q26"
              },
              {
                question: "비짓강원 SNS 채널을 얼마나 자주 이용하시나요?",
                value: "answer.q27"
              },
              {
                question: "비짓강원 SNS에서 가장 즐겨 보는 콘텐츠는 무엇인가요?",
                value: "answer.q28"
              },
              {
                question: "비짓강원 SNS에서 여행 정보를 볼 때 가장 선호하는 콘텐츠 형식은 무엇인가요?",
                value: "answer.q29_1"
              },
              {
                question: "비짓강원 SNS에서 여행 정보를 볼 때 가장 선호하는 콘텐츠 형식은 무엇인가요?",
                value: "answer.q29_2"
              },
              {
                question: "앞으로 비짓강원 SNS에서 더 자주 보고 싶은 여행 정보는 무엇인가요?",
                value: "answer.q30"
              },
              {
                question: "비짓강원 SNS에서 새로 보고 싶거나 더 많아졌으면 하는 콘텐츠는 무엇인가요?",
                value: "answer.q31"
              },
              {
                question: "비짓강원 SNS 콘텐츠를 본 후 강원 여행에 대한 관심은 어떻게 달라졌나요?",
                value: "answer.q32"
              },
              {
                question: "비짓강원 SNS 콘텐츠는 강원 여행을 계획하는 데 얼마나 도움이 되나요?",
                value: "answer.q33"
              },
              {
                question: "비짓강원 SNS 채널 이용에 전반적으로 얼마나 만족하시나요?",
                value: "answer.q34"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "7/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "비짓강원 SNS 채널을 이용하며 만족한 이유는 무엇인가요?",
                value: "answer.q35_1",
                optional: true
              },
              {
                question: "비짓강원 SNS 채널을 이용하며 만족한 이유는 무엇인가요?",
                value: "answer.q35_2",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "8/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "비짓강원 SNS 채널을 이용하며 불만족한 이유는 무엇인가요?",
                value: "answer.q36_1",
                optional: true
              },
              {
                question: "비짓강원 SNS 채널을 이용하며 불만족한 이유는 무엇인가요?",
                value: "answer.q36_2",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "9/9"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "비짓강원 SNS 채널을 지인에게 추천할 의향이 있나요?",
            value: "answer.q37"
          },
          {
            question: "앞으로 비짓강원 SNS 채널에서 어떤 점이 개선되면 좋겠나요?",
            value: "answer.q38_1"
          },
          {
            question: "앞으로 비짓강원 SNS 채널에서 어떤 점이 개선되면 좋겠나요?",
            value: "answer.q38_2"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "27일(일)까지. 설문에 답하면 추첨으로 투썸플레이스 아메리카노 기프티콘을 줘요. 인원은 폼 첫 안내에 20명, 응모 정보 화면에 50명으로 적혀 있어요. 발표는 30일(수)이에요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "koem-2026-edu-platform-survey",
    title: "국가해양환경 온라인 교육센터 이용만족도 및 교육과정 설문",
    host: "해양환경공단",
    url: "https://form.naver.com/response/AfJ4VwFUBhq",
    prize: "",
    deadline: "2026-12-29",
    deadlineTime: "18:00",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "used", label: "국가해양환경 온라인 교육센터(플랫폼)를 써 본 적이 있나요?", hint: "", maxLength: 5, options: ["예", "아니요"], personal: true },
        {
          id: "job",
          label: "현재 소속",
          hint: "",
          maxLength: 30,
          options: [
            "국민소통참여단",
            "교직(교사, 강사 등)",
            "사무직(공무원, 공공기관 관련 종사자)",
            "경영관리직(사장, 고위공무원 등)",
            "전문직(교수, 의사 등)",
            "기술직(IT, 엔지니어 등)",
            "주부",
            "학생(취업준비생 포함)",
            "농업/임업/어업",
            "군인",
            "기타",
          ],
          personal: true,
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "폼에는 제주가 '제추특별자치도'로 적혀 있어요.",
          maxLength: 20,
          options: [
            "서울특별시",
            "전남광주통합특별시",
            "부산광역시",
            "대구광역시",
            "인천광역시",
            "대전광역시",
            "울산광역시",
            "세종특별자치시",
            "경기도",
            "강원특별자치도",
            "충청북도",
            "충청남도",
            "전북특별자치도",
            "경상북도",
            "경상남도",
            "제추특별자치도",
            "해외 거주",
          ],
          personal: true,
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: ["12세 이하", "13~15세", "16~18세", "19~29세", "30~39세", "40~49세", "50~59세", "60~69세", "70세 이상"],
          personal: true,
        },
        {
          id: "purpose",
          label: "플랫폼을 주로 쓴 목적(프로그램)",
          hint: "써 본 적이 없어도 폼에서 꼭 골라야 해요.",
          maxLength: 40,
          options: [
            "해양환경 지식나눔 라이브 특강",
            "해양환경 온라인 교육(이러닝, 마이크로러닝 등)",
            "해양환경 이동교실 신청",
            "갯벌생태환경 프로그램 신청",
            "찾아가는 해양환경교육",
            "게이미피케이션",
            "국민소통참여(이벤트, 교육후기 등)",
            "대회참가(토론 등)",
            "갯벌생태해설사 신청",
            "해양환경교육사 보수교육",
            "일반자료(영상, 카드뉴스, e북 등)",
          ],
        },
        ...[
          ["menu1", "메뉴가 명확하게 구분되어 있다"],
          ["menu2", "쓰는 용어가 이해하기 쉽다"],
          ["menu3", "따로 배우지 않아도 쉽게 쓸 수 있다"],
          ["design1", "아이콘·색상 등이 보기 편하게 배치되어 있다"],
          ["design2", "강조할 곳과 아닌 곳의 색 구분이 알맞다"],
          ["design3", "눈길을 끄는 디자인(아이콘, 글꼴 등)이 지나치지 않다"],
          ["speed1", "응답 속도가 알맞다"],
          ["speed2", "작업 진행 상황과 끝나는 예정 시간을 알려 준다"],
          ["speed3", "이전 메뉴로 돌아가 한 작업을 바꾸거나 취소할 수 있다"],
          ["error1", "지금 고를 수 있는 것과 없는 것이 잘 구분된다"],
          ["error2", "저장·삭제할 때 되돌릴 수 없는 점 등을 미리 알려 준다"],
          ["error3", "입력할 때 예시 화면을 보여 준다"],
          ["error4", "오류 메시지가 이해하기 쉽다"],
          ["error5", "오류 메시지가 해결 방법을 구체적으로 알려 준다"],
        ].map(([id, label], index) => ({
          id,
          label: `플랫폼 평가: ${label}`,
          hint: index === 0 ? "플랫폼 이용 만족도 질문 14개예요. 얼마나 그렇다고 생각하는지 골라 주세요." : "",
          maxLength: 10,
          options: ["매우 그렇다", "그렇다", "보통", "그렇지 않다", "매우 그렇지 않다"],
        })),
        {
          id: "format",
          label: "2027년에 바라는 교육콘텐츠 형태",
          hint: "",
          maxLength: 30,
          options: ["이러닝(6차시, 2시간 분량 정규교육)", "마이크로러닝(5~10분 핵심교육)", "게이미피케이션(게임 + 교육)", "가상/증강현실(AR/VR)", "카드뉴스", "학습지"],
        },
        {
          id: "topic",
          label: "2027년 지식나눔 특강에서 듣고 싶은 주제",
          hint: "폼에서는 여러 개 고를 수 있지만 여기서는 하나만 골라요.",
          maxLength: 10,
          options: [
            "해양생물",
            "해양환경정책",
            "해양경제",
            "해양환경실천",
            "심해생물",
            "북극항로",
            "해양공간관리",
            "해양보호구역",
            "갯벌",
            "블루카본",
            "해양산성화",
            "해양기후변화",
            "해양진로",
            "해양인문학",
            "해양과학",
            "해양바이오",
            "해양에너지",
          ],
        },
        { id: "idea", label: "해양환경교육 정책 제안이나 바라는 점", hint: "없으면 비워 둬도 돼요.", multiline: true, maxLength: 2000, optional: true },
        {
          id: "contact",
          label: "이름과 연락처",
          hint: "폼은 이름과 연락처를 한 칸에 받아요. 예: 홍길동 / 010-1234-5678 (당첨되면 기프티콘을 받을 번호)",
          maxLength: 60,
        },
      ],
      consents: [
        { label: "해양환경공단의 개인정보 수집·이용에 동의해요", detail: "항목: 이름, 연락처. 목적: 이벤트 참여자 확인과 당첨 안내. 보관: 당첨자 발표 후 1개월." },
        {
          label: "센드비에 개인정보를 제공하는 데 동의해요",
          detail: "받는 곳: 센드비. 목적: 당첨자 기프티콘 발송. 항목: 연락처. 보관: 당첨 발표 후 1개월.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/AfJ4VwFUBhq",
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "국가해양환경 온라인 교육센터(이하 플랫폼) 이용 경험이 있나요?" },
          { selector: "form.nsv_survey_reply", text: "개인정보를 제공 할 경우 이름과 연락처를 입력하세요." },
        ],
        fields: [
          { question: "온라인 교육센터(이하 플랫폼) 이용 경험이 있나요?", value: "answer.used" },
          { question: "현재 소속을 선택해주세요", value: "answer.job" },
          { question: "현재 살고 계신 지역을 선택해주세요", value: "answer.region" },
          { question: "본인의 연령대를 선택해주세요", value: "answer.age" },
          { question: "주로 어떤 목적(프로그램)으로 이용하셨나요?", value: "answer.purpose" },
          ...[
            ["menu1", "메뉴가 명확하게 구분되어 있는가?"],
            ["menu2", "사용하는 용어는 이해하기 쉬운가?"],
            ["menu3", "학습하지 않아도 쉽게 사용할 수 있는가?"],
            ["design1", "디자인 구성요소(아이콘, 색상 등)가 적절히 배치되어"],
            ["design2", "강조하지 않기 위한 색상이 적절하게 사용되고 있는가?"],
            ["design3", "주의를 끄는 디자인(아이콘, 글꼴 등)들이 너무 과도하지는 않은가?"],
            ["speed1", "플랫폼의 응답속도가 적정한가?"],
            ["speed2", "작업에 대한 진행, 완료 예정시간 등을 알려주는가?"],
            ["speed3", "이미 실행한 작업을 변경 및 취소할 수 있는가?"],
            ["error1", "현재 선택이 가능한 것과 불가능한 것을 명확하게 구분하고 있는가?"],
            ["error2", "수정 및 변경 불가 등 제약사항에 대해 경고하는가?"],
            ["error3", "입력/작성을 요하는 경우 예시 화면을 제공하는가?"],
            ["error4", "오류 메시지 내용이 이해하기 쉽게 표현되어 있는가?"],
            ["error5", "오류를 해결하는 방법에 대해서 구체적으로 설명하는가?"],
          ].map(([id, question]) => ({ question, value: `answer.${id}` as const })),
          { question: "어떤 \"교육콘텐츠 형태\"로 제작되면 좋겠습니까?", value: "answer.format" },
          { question: "지식나눔 특강 선호 주제를 골라주세요", value: "answer.topic" },
          { question: "관련 정책 및 제안, 바램이 있으면 간단히 작성해주세요.", value: "answer.idea", optional: true },
          { question: "개인정보 수집 및 이용 동의", value: "text:동의합니다" },
          { question: "개인정보 제 3자 제공 동의", value: "text:동의합니다" },
          { question: "개인정보를 제공 할 경우 이름과 연락처를 입력하세요.", value: "answer.contact" },
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    note: "29일 오후 6시까지. 당첨되면 기프티콘을 받아요(종류, 인원, 발표일은 폼에 안내가 없어요). 이름과 연락처를 한 칸에 '홍길동 / 010-1234-5678'처럼 적고, 개인정보 수집·이용과 제3자 제공(센드비, 기프티콘 발송)에 동의해야 받을 수 있어요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "gov-2026-normalization-campaign-survey",
    title: "〈국가정상화 프로젝트〉 캠페인 만족도 조사",
    host: "대한민국 정부",
    url: "https://form.naver.com/response/ELzF1DEjgGU",
    prize: "장보기 상품권 1만 원 5명, 문화상품권 5천 원 20명, 편의점 이용권 2천 원 175명",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q2",
          label: "이 설문에 참여하기 전에 〈국가정상화 프로젝트〉를 들어보거나 본 적이 있습니까?",
          hint: "폼 첫 화면에 캠페인 영상 3편(1분 58초, 40초, 2분 57초) 링크가 있어요. 영상을 보고 답하면 돼요.",
          maxLength: 3,
          options: [
            "예",
            "아니오"
          ]
        },
        {
          id: "q3",
          label: "캠페인 영상을 시청하기 전에 〈국가정상화 프로젝트〉 대해 알고 계셨습니까?",
          hint: "",
          maxLength: 3,
          options: [
            "예",
            "아니오"
          ]
        },
        {
          id: "q4",
          label: "캠페인 영상에서 다룬 내용은 본인의 일상생활과 관련이 있다고 생각하십니까?",
          hint: "",
          maxLength: 3,
          options: [
            "예",
            "아니오"
          ]
        },
        {
          id: "q5",
          label: "캠페인 영상에서 다룬 주제는 우리 사회에서 중요하게 논의할 문제라고 생각하십니까?",
          hint: "",
          maxLength: 3,
          options: [
            "예",
            "아니오"
          ]
        },
        {
          id: "q6",
          label: "정책이나 공공 이슈를 영상으로 소개하는 홍보 방식이 마음에 드십니까?",
          hint: "'매우 그렇다'부터 '전혀 그렇지 않다'까지 7단계예요.",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q7",
          label: "캠페인 영상의 내용과 구성이 흥미로웠습니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q8",
          label: "캠페인 영상에서 소개한 정보가 유용했습니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q9",
          label: "시청 전과 비교했을 때, 〈국가정상화 프로젝트〉에 대한 관심이 달라졌습니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q10",
          label: "영상을 시청한 후 관련 정보를 더 찾아보고 싶어졌습니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q11",
          label: "〈대한민국 정상화: 대한민국에 놀라운 '힘'이 깨어났다!〉 영상 에 대해 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q12",
          label: "<정상화를 그리다, 숏폼 시리즈>에 대해 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q13",
          label: "〈우리 아빠는: 못말리는 울 아빠 열정, 그 끝에는…〉에 대해 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q14",
          label: "캠페인에서 제공한 정보를 신뢰하십니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q15",
          label: "영상의 표현 방식이 핵심 메시지를 전달하는 데 효과적이었다고 생각하십니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q16",
          label: "이용하신 기기(PC·모바일 등)로 캠페인 영상을 시청하고 의견을 남기는데 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q17",
          label: "캠페인 영상이 영상에서 소개한 주제를 이해하는 데 도움이 되었습니까?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q18",
          label: "영상의 내용과 메시지 전달 방식을 종합해 볼 때, 이번 캠페인에 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q19",
          label: "영상 시청과 설문에 들인 시간과 노력을 고려할 때, 이번 이벤트 참여 방식에 얼마나 만족하십니까?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "약간 만족",
            "보통",
            "별로 만족하지 않음",
            "만족하지 않음",
            "전혀 만족하지 않음"
          ]
        },
        {
          id: "q20",
          label: "시청 전과 비교했을 때, 〈국가정상화 프로젝트〉 관심과 공감이 커졌나요?",
          hint: "",
          maxLength: 9,
          options: [
            "매우 그렇다",
            "그렇다",
            "약간 그렇다",
            "보통이다",
            "별로 그렇지 않다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "q21",
          label: "캠페인 영상에서 기억나는 정책이나 메시지",
          hint: "정확하지 않아도 돼요. 없으면 '없음'으로 적어요. 예: \"비정상을 정상으로 만드는 국가정상화 프로젝트 진행 중!\"",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "q22",
          label: "캠페인 영상에서 가장 인상 깊었던 장면이나 문구",
          hint: "대략 글로 적어요. 없으면 '없음'으로 적어요. 예: \"모나리자가 하천계곡 불법시설물 청소하는 장면\"",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "q23",
          label: "영상에서 다룬 주제와 관련해 앞으로 어떤 정보를 더 알고 싶으십니까?",
          hint: "하나만 골라요.",
          maxLength: 27,
          options: [
            "정책을 추진하는 배경과 목적",
            "현재까지의 추진 내용",
            "국민의 일상에 어떤 변화가 생기는지 보여주는 사례",
            "앞으로의 계획과 일정",
            "국민이 의견을 내거나 참여할 수 있는 방법",
            "추가로 알고 싶은 정보가 없음",
            "기타"
          ]
        },
        {
          id: "q24",
          label: "귀하의 성별은 무엇입니까?",
          hint: "",
          maxLength: 7,
          options: [
            "남성",
            "여성",
            "응답하지 않음"
          ],
          personal: true
        },
        {
          id: "q25",
          label: "귀하의 연령대는 어떻게 되십니까?",
          hint: "",
          maxLength: 7,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대",
            "70대 이상",
            "응답하지 않음"
          ],
          personal: true
        },
        {
          id: "q26",
          label: "현재 거주하시는 지역은 어디입니까?",
          hint: "",
          maxLength: 7,
          options: [
            "서울",
            "부산",
            "대구",
            "인천",
            "광주",
            "대전",
            "울산",
            "세종",
            "경기",
            "강원",
            "충북",
            "충남",
            "전북",
            "전남",
            "경북",
            "경남",
            "제주",
            "해외",
            "응답하지 않음"
          ],
          personal: true
        },
        {
          id: "q27",
          label: "캠페인에서 좋았던 점이나 개선할 점",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 참여자 확인과 당첨자 안내. 보관: 당첨자 발표 후 1개월."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/ELzF1DEjgGU",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "이 설문에 참여하기 전에 〈국가정상화 프로젝트〉를 들어보거나 본 적이 있습니까?",
                value: "answer.q2"
              },
              {
                question: "캠페인 영상을 시청하기 전에 〈국가정상화 프로젝트〉 대해 알고 계셨습니까?",
                value: "answer.q3"
              },
              {
                question: "캠페인 영상에서 다룬 내용은 본인의 일상생활과 관련이 있다고 생각하십니까?",
                value: "answer.q4"
              },
              {
                question: "캠페인 영상에서 다룬 주제는 우리 사회에서 중요하게 논의할 문제라고 생각하십니까?",
                value: "answer.q5"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "정책이나 공공 이슈를 영상으로 소개하는 홍보 방식이 마음에 드십니까?",
                value: "answer.q6"
              },
              {
                question: "캠페인 영상의 내용과 구성이 흥미로웠습니까?",
                value: "answer.q7"
              },
              {
                question: "캠페인 영상에서 소개한 정보가 유용했습니까?",
                value: "answer.q8"
              },
              {
                question: "시청 전과 비교했을 때, 〈국가정상화 프로젝트〉에 대한 관심이 달라졌습니까?",
                value: "answer.q9"
              },
              {
                question: "영상을 시청한 후 관련 정보를 더 찾아보고 싶어졌습니까?",
                value: "answer.q10"
              },
              {
                question: "〈대한민국 정상화: 대한민국에 놀라운 '힘'이 깨어났다!〉 영상 에 대해 얼마나 만족하십니까?",
                value: "answer.q11"
              },
              {
                question: "<정상화를 그리다, 숏폼 시리즈>에 대해 얼마나 만족하십니까?",
                value: "answer.q12"
              },
              {
                question: "〈우리 아빠는: 못말리는 울 아빠 열정, 그 끝에는…〉에 대해 얼마나 만족하십니까?",
                value: "answer.q13"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "캠페인에서 제공한 정보를 신뢰하십니까?",
                value: "answer.q14"
              },
              {
                question: "영상의 표현 방식이 핵심 메시지를 전달하는 데 효과적이었다고 생각하십니까?",
                value: "answer.q15"
              },
              {
                question: "이용하신 기기(PC·모바일 등)로 캠페인 영상을 시청하고 의견을 남기는데 얼마나 만족하십니까?",
                value: "answer.q16"
              },
              {
                question: "캠페인 영상이 영상에서 소개한 주제를 이해하는 데 도움이 되었습니까?",
                value: "answer.q17"
              },
              {
                question: "영상의 내용과 메시지 전달 방식을 종합해 볼 때, 이번 캠페인에 얼마나 만족하십니까?",
                value: "answer.q18"
              },
              {
                question: "영상 시청과 설문에 들인 시간과 노력을 고려할 때, 이번 이벤트 참여 방식에 얼마나 만족하십니까?",
                value: "answer.q19"
              },
              {
                question: "시청 전과 비교했을 때, 〈국가정상화 프로젝트〉 관심과 공감이 커졌나요?",
                value: "answer.q20"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "5/5"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "캠페인 영상에서 소개한 정책이나 메시지 중 기억나는 내용이 있다면 적어주세요.",
            value: "answer.q21"
          },
          {
            question: "캠페인 영상에서 가장 인상 깊었던 장면이나 문구는 무엇인가요?",
            value: "answer.q22"
          },
          {
            question: "영상에서 다룬 주제와 관련해 앞으로 어떤 정보를 더 알고 싶으십니까?",
            value: "answer.q23"
          },
          {
            question: "귀하의 성별은 무엇입니까?",
            value: "answer.q24"
          },
          {
            question: "귀하의 연령대는 어떻게 되십니까?",
            value: "answer.q25"
          },
          {
            question: "현재 거주하시는 지역은 어디입니까?",
            value: "answer.q26"
          },
          {
            question: "이번 캠페인에서 좋았던 점이나 앞으로 개선했으면 하는 점이 있다면 자유롭게 적어주세요.",
            value: "answer.q27",
            optional: true
          },
          {
            question: "참여자 이름을 입력해 주세요.",
            value: "profile.name"
          },
          {
            question: "당첨 안내와 경품을 받으실 휴대전화 번호를 입력해 주세요.",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-28-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "31일(목)까지. 캠페인 영상 3편(폼 첫 화면에 링크)을 보고 설문에 답하면, 성의 있게 답한 사람 중 추첨으로 장보기 상품권 1만 원 5명, 문화상품권 5천 원 20명, 편의점 이용권 2천 원 175명에게 줘요. 주관식은 기억나는 내용이 없으면 '없음'으로 적어도 돼요. 당첨자에게만 1월 8일(금) 따로 보내요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "suncheon-2026-newsletter-survey",
    title: "2026년 순천소식지 만족도 설문조사",
    host: "순천시",
    url: "https://form.naver.com/response/KR6kMKBvSHQ",
    prize: "",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "gender", label: "성별", hint: "", maxLength: 10, options: ["남성", "여성"], personal: true },
        {
          id: "age",
          label: "연령대",
          hint: "폼에는 마지막 선택지가 '70대 이'로 적혀 있어요(70대 이상).",
          maxLength: 10,
          options: ["10~20대", "30대", "40대", "50대", "60대", "70대 이"],
          personal: true,
        },
        { id: "region", label: "사는 지역", hint: "", maxLength: 20, options: ["순천", "순천 제외 전남지역", "광주", "서울,경기도", "기타"], personal: true },
        {
          id: "subscribe",
          label: "순천소식을 받아 보는 방법",
          hint: "",
          maxLength: 40,
          options: ["우편배송", "시청홈페이지 E-BOOK", "부녀회 배부", "공공기관 방문(시청,행정복지센터,도서관등)", "다중이용기관", "기타"],
          personal: true,
        },
        { id: "satisfaction", label: "순천소식 전반적인 만족도", hint: "", maxLength: 10, options: ["매우만족", "만족", "보통", "불만족", "매우 불만족"] },
        { id: "reason", label: "순천소식에 만족하는 이유", hint: "", maxLength: 20, options: ["기사내용", "정보 전달력", "시민과의 소통", "디자인/가독성", "독자이벤트", "기타"] },
        {
          id: "interest",
          label: "가장 관심이 가는 내용",
          hint: "",
          maxLength: 20,
          options: ["시청소식 및 주요 정책", "관광, 축제, 행사 등", "순천인물, 지역뉴스 등", "가볼만한 곳 추천", "독자마당 및 퀴즈 이벤트", "기타"],
        },
        {
          id: "more",
          label: "더 다뤄 줬으면 하는 내용",
          hint: "",
          maxLength: 30,
          options: ["주요사업, 시책 문화행사 등 시정정보", "시민들의 삶 이야기", "최신 트렌드, 일자리 등 생활정보", "여행코스 또는 맛집 추천", "기타"],
        },
        {
          id: "opinion",
          label: "순천소식 제작에 대한 의견",
          hint: "꼭 적어야 하는 칸이에요. 정성스럽게 적을수록 당첨 확률이 높아진다고 해요.",
          multiline: true,
          maxLength: 2000,
        },
      ],
      consents: [
        {
          label: "순천시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 설문에 참여할 수 없어요.",
        },
      ],
      recipe: {
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "순천소식 구독방법은?" },
          { selector: "form.nsv_survey_reply", text: "순천 소식 제작관련 의견을 작성해주세요" },
        ],
        fields: [
          // 이 폼의 동의 칸은 옛 모양(input이 inert, label이 role=checkbox)이라 질문 묶음으로 찾아 label을 누른다.
          { question: "개인정보 수집 및 이용 동의", value: "text:개인정보 수집 및 이용에 동의합니다." },
          { question: "귀하의 성별은?", value: "answer.gender" },
          { question: "귀하의 연령은", value: "answer.age" },
          { question: "귀하가 살고있는 지역은?", value: "answer.region" },
          { question: "순천소식 구독방법은?", value: "answer.subscribe" },
          { question: "전반적인 만족도는?", value: "answer.satisfaction" },
          { question: "순천소식에 만족하신 이유는", value: "answer.reason" },
          { question: "가장 관심이 가는 내용은?", value: "answer.interest" },
          { question: "더 다뤄줬으면 하는 내용은?", value: "answer.more" },
          { question: "제작관련 의견을 작성해주세요", value: "answer.opinion" },
          { question: "성함", value: "profile.name" },
          { question: "연락처(핸드폰 번호", value: "profile.phone" },
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    note: "12월 31일까지. 폼에 경품과 발표일 안내가 없어요. 제작 의견(서술형)은 직접 적어야 하고, 정성스럽게 적을수록 당첨 확률이 높다고 안내해요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "yicf-2026-top-program-vote",
    title: "2026 용인문화재단 5대사업을 뽑아주세요!",
    host: "용인문화재단",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSfP2EzC7thLffWeKJUJoIiLKqKFC65vWmEn-yoJP9_5awKNBg/viewform",
    prize: "이디야 밀크티, 50명",
    deadline: "2026-12-22",
    announceDate: "2026-12-28",
    method: "vote",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "pick",
          label: "올해 가장 우수했던 용인문화재단 사업",
          hint: "",
          maxLength: 80,
          options: [
            "대학민국 대학연극제",
            "2026 조아용 시민퍼레이드",
            "대형공연이 찾아오는 용인포은아트홀",
            "2026 제철 예술광장 <3월: 봄> <6월: 연극놀이터>",
            "가을 별빛광장",
            "찾아가는 문화야시장",
            "비하인드 더 스테이지",
            "용인시립예술단 (기획공연 가족뮤지컬_콩쥐와 마법친구들)",
            "꿈의 예술단/꿈의 무용단",
            "용인어린이상상의숲 공연놀이터",
            "용인어린이상상의숲 어린이날 특별행사<오,오! 상상이상>",
            "용인예술창작지원사업",
            "아트트럭",
            "아임버스커",
            "어텐션라이브",
            "키즈인비또",
            "장학사업",
          ],
        },
      ],
      consents: [
        {
          label: "용인문화재단의 경품 발송용 개인정보 제3자 제공에 동의해요",
          detail: "폼의 '경품발송을 위한 3자 개인정보 동의여부'에 '동의합니다.'로 답해요. 항목: 성함, 연락처. 경품 발송에 쓰여요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfP2EzC7thLffWeKJUJoIiLKqKFC65vWmEn-yoJP9_5awKNBg/viewform",
        form: "#mG61Hd",
        expect: [
          { selector: "#mG61Hd", text: "올해 가장 우수했던 용인문화재단 사업(제도)를 뽑아주세요!" },
          { selector: "#mG61Hd", text: "경품발송을 위한 3자 개인정보 동의여부" },
        ],
        fields: [
          { selector: '[data-params*="[410593906,"]', value: "answer.pick" },
          { selector: '[data-params*="[266610321,"]', value: "profile.name" },
          { selector: '[data-params*="[621624854,"]', value: "profile.phone" },
          { selector: '[data-params*="[2114403194,"]', value: "text:동의합니다." },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "참여해주셔서 감사합니다" },
      },
    },
    note: "22일(화)까지. 로그인 없이 구글 폼에서 사업 1개를 고르고 성함, 연락처를 적어요. 당첨자는 28일 발표해요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "bukgu-welfare-bukssaetong-16-quiz",
    title: "제16호 북새통 퀴즈 이벤트",
    host: "울산 북구종합사회복지관",
    url: "https://form.naver.com/response/GTa7JYqqsIo",
    prize: "베스킨라빈스 아이스크림 기프티콘 (추첨)",
    deadline: "2026-12-22",
    deadlineTime: "23:30",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    answers: [{ label: "느린학습지원사업 교실", text: "세보리" }],
    auto: {
      questions: [],
      consents: [
        {
          label: "퀴즈 정답을 '세보리'로 골라 응모해요",
          detail: "복지관이 2026년 복권기금사업으로 하는 기초학습·사회적응력 향상 지원사업 이름이 '세보리 교실'이에요(복지관 홈페이지 프로그램 사진 게시판).",
        },
        {
          label: "북구종합사회복지관의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 참여자 확인과 당첨자 안내. 보관: 당첨자 발표 후 5년.",
        },
      ],
      recipe: {
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "느린학습지원사업은" },
        ],
        fields: [
          { question: "느린학습지원사업은", value: 'text:2. "세보리"' },
          // 이 폼의 동의 칸은 옛 모양(input이 inert, label이 role=checkbox)이라 질문 묶음으로 찾아 label을 누른다.
          { question: "개인정보 수집 및 이용 동의", value: "text:개인정보 수집 및 이용에 동의합니다." },
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "참여해주셔서 감사합니다" },
      },
    },
    note: "22일 오후 11시 30분까지. 울산 북구종합사회복지관 소식지 북새통 퀴즈예요. 정답은 '세보리'예요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "econovill-1343-ott-survey",
    title: "[이코노믹리뷰 1343호] 당신의 OTT 취향은?",
    host: "이코노믹리뷰",
    url: "https://form.naver.com/response/H4ImpvWfLKU",
    prize: "MOA 1개월 프리미엄 이용권 30명, 아메리카노 모바일 쿠폰 30명",
    deadline: "2026-12-22",
    announceDate: "2026-12-28",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["네이버 폼 설문 응답 (20문항, 여러 개 고르기·5점 척도 문항 포함)"],
    note: "22일 자정(23일 0시)까지. OTT·중국드라마·숏드라마 이용 경험을 묻는 설문이에요. 마지막에 이름, 연락처를 적고 개인정보 수집·이용에 동의해야 해요. 당첨자는 28일 발표하고 경품은 31일 보내요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "kisdi-2026-itstat-user-survey",
    title: "2026년 ICT 통계포털(ITSTAT) 이용자 만족도 조사",
    host: "정보통신정책연구원(ICT 통계포털)",
    url: "https://itstat.go.kr/itstat/kor/svy/SurveyDetail.html",
    prize: "커피 기프티콘, 120명",
    deadline: "2026-12-22",
    announceDate: "",
    method: "survey",
    fields: ["name", "phone"],
    tasks: ["ITSTAT 이용자 만족도 설문 응답 (기본정보 5문항과 만족도 12문항, 약 3분)"],
    note: "로그인 없이 참여할 수 있어요. 성별·연령대 같은 기본정보를 직접 골라야 해요. 약관은 '정보 수집 및 이용 동의'(필수)만 동의하면 되고 'ITSTAT 뉴스레터 정보 수신 동의'는 선택이에요. 성명과 연락처는 꼭, 메일은 원하면 적어요. 중복 참여는 안 돼요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "grtc-2026-cs-best-station-vote",
    title: "2026년 CS 우수사례 및 BEST 친절역 시민 온라인 투표",
    host: "광주교통공사",
    url: "https://www.grtc.co.kr/subway/poll/poll142",
    prize: "3,000원 상당 모바일 쿠폰, 90명",
    deadline: "2026-12-22",
    deadlineTime: "23:59",
    announceDate: "",
    method: "vote",
    fields: ["phone"],
    tasks: ["광주교통공사 홈페이지 설문(8문항): 팀·역 CS 우수사례 각 2개, 친절역 1곳 고르기", "제출 전 자동입력 방지 인증 하고 저장 누르기"],
    note: "22일 오후 11시 59분까지. 경품을 받으려면 첫 화면에서 개인정보 수집·이용에 '동의'를 고르고 휴대폰 번호를 적어요(동의하지 않아도 설문은 낼 수 있지만 경품 대상에서 빠져요). 연령과 성별 문항이 있고, 제출 전에 자동입력 방지 인증을 해야 해서 직접 응모해야 해요. 1인 1회이고 공사 임직원은 참여를 삼가 달라고 해요.",
    verifiedAt: "2026-12-22",
  },
  {
    id: "donghak-2026-12-christmas-quiz",
    title: "동학농민혁명기념재단 크리스마스 퀴즈 이벤트",
    host: "동학농민혁명기념재단",
    url: "https://www.1894.or.kr/main/?menu=346&mode=write&no=23",
    prize: "네이버페이 상품권 1만원권 30명",
    deadline: "2026-12-25",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "퀴즈 정답을 ③ '산타 비밀 기지이다'로 골라 응모해요",
          detail: "동학농민혁명기념공원에 대한 설명으로 틀린 것을 고르는 문제예요. 기념공원은 전북특별자치도 정읍시에 있는 역사·추모 공간이라 ③이 틀린 설명이에요.",
        },
        {
          label: "동학농민혁명기념재단의 개인정보 수집·이용에 동의해요",
          detail: "이용 목적: 이벤트 참여와 경품 발송, 부정 이용 방지. 수집 항목: 이름, 휴대폰 번호. 개인정보는 경품 발송 목적으로만 쓰고 재단 개인정보처리방침에 따라 폐기해요.",
        },
      ],
      recipe: {
        form: "form.editor_form",
        expect: [
          { selector: "form.editor_form", text: "동학농민혁명기념공원에 대한 설명으로 틀린 것은?" },
          { selector: "label[for=answer3]", text: "3. 산타 비밀 기지이다." },
          { selector: "label[for=id-save]", text: "동의(필수)" },
        ],
        fields: [
          { selector: "#uname", value: "profile.name" },
          { selector: "#f2", value: "profile.phone" },
        ],
        checks: [{ selector: "#answer3" }, { selector: "#id-save" }],
        submit: "input[type=submit][value='응모하기']",
      },
    },
    answers: [{ label: "퀴즈 정답", text: "3. 산타 비밀 기지이다.", choice: true }],
    note: "12월 25일까지. 네이버페이 상품권 1만원권을 30명에게 드리고, 당첨자에게는 개별로 연락해요(발표일 안내는 없어요). 1인 1회만 응모할 수 있고, 경품은 입력한 정보로 보내니 이름과 번호를 정확히 확인해 주세요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "hangeul-webzine-160-match-game",
    title: "국립한글박물관 소식지 '한박웃음' 12월호 뒤집어라, 이달의 장면",
    host: "국립한글박물관",
    url: "https://www.hangeul.go.kr/webzine/202612/sub3_2.html",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScb0_bBp7flm82jPd8pM9F_dYQtRTWvVmS4zZui9pSPiEz8BQ/viewform",
    prize: "메가MGC커피 모바일 금액권 3천 원권 20명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [{ text: "웹진 12월호 '뒤집어라, 이달의 장면'에서 60초 안에 사진 짝 맞추기", url: "https://www.hangeul.go.kr/webzine/202612/sub3_2.html" }],
    auto: {
      questions: [],
      consents: [
        {
          label: "국립한글박물관 웹진 제작 대행사 (주)인포아트의 개인정보 이용 및 제공에 동의해요",
          detail: "폼의 동의 질문에 '개인정보 제공에 동의함'으로 답해요. 항목: 이름, 휴대폰 번호. 당첨자를 뽑고 경품을 보내는 데만 쓰고, 이벤트와 경품 지급 기간(2027년 1월 5일~8일)이 지나면 파기해요. 동의하지 않으면 경품을 받을 수 없어요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScb0_bBp7flm82jPd8pM9F_dYQtRTWvVmS4zZui9pSPiEz8BQ/viewform",
        form: "#mG61Hd",
        expect: [
          { selector: "#mG61Hd", text: "이름(성함)을 적어주세요" },
          { selector: "#mG61Hd", text: "연락처(휴대폰 번호)를 적어주세요" },
          { selector: "#mG61Hd", text: "개인정보 제공에 동의해주세요." },
        ],
        fields: [
          { selector: '[data-params*="[255592847,"]', value: "profile.name" },
          { selector: '[data-params*="[2090096896,"]', value: "profile.phone" },
          { selector: '[data-params*="[864875940,"]', value: "text:개인정보 제공에 동의함" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    note: "12월 31일까지. 메가MGC커피 모바일 금액권 3천 원권을 20명에게 드리고, 당첨자에게는 개별로 연락해요. 웹진의 사진 짝 맞추기를 끝내면 나오는 응모 폼이에요. 교환권은 분실해도 30일 안에만 다시 받을 수 있어요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "gjkimkoo-2026-12-quiz",
    title: "광주백범기념관 12월 이달의 나라사랑 퀴즈",
    host: "광주백범기념관",
    url: "https://gjkimkoo.or.kr/bbs/board.php?bo_table=4sub1&wr_id=363",
    applyUrl: "https://gjkimkoo.or.kr/theme/actstyle/html/sub5/01.php",
    prize: "모바일 문화상품권 5,000원 10명",
    deadline: "2026-12-31",
    deadlineTime: "12:00",
    announceDate: "2026-12-31",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: ["퀴즈 3문제 정답을 적고, 자동등록방지(로봇이 아닙니다) 확인 뒤 '정답 보내기' 누르기"],
    answers: [
      { label: "1번 정답", text: "전상엽" },
      { label: "2번 정답", text: "김옥균" },
      { label: "3번 정답", text: "평화의 소녀상" },
    ],
    note: "12월 31일 낮 12시까지. 모바일 문화상품권 5,000원을 10명에게 드리고, 31일 낮 12시 이후 기념관 공지사항에 당첨자를 발표해요. 상품권은 적은 번호로 보내니 번호를 정확히 적어 주세요. 제출 전에 자동등록방지 확인이 있어서 직접 응모해야 해요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "happyedu-2026-12-quiz",
    title: "행복한교육 2026년 겨울호 빈칸 퀴즈",
    host: "교육부 <행복한교육>",
    url: "https://happyedu.moe.go.kr/happy/happyEventPopup.do?nttId=44319",
    prize: "모바일 상품권 (추첨, 인원 미공개)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 '사회정서'로 적어 응모해요",
          detail: "겨울호 특집 1 '이 시대 학생들에게 꼭 필요한 사회정서교육'에 '사회정서교육은 삶을 온전히 살아감에 있어 흔들림 속에서도 내면의 무게중심을 바로잡고, 서로를 보듬으며 함께 걷는 힘을 기르는 교육이다'라고 나와요.",
        },
        {
          label: "교육부 <행복한교육>의 개인정보 수집·이용에 동의해요",
          detail: "목적: 이벤트 참여와 상품 발송. 항목: 이름, 연락처, 주소. 보유: 이벤트 행사 기간과 상품 발송 기간. 동의하지 않으면 참여할 수 없어요.",
        },
      ],
      recipe: {
        form: "#popupFrm",
        expect: [
          { selector: "#popupFrm th", text: "정답" },
          { selector: "#popupFrm th", text: "이름" },
          { selector: "#popupFrm th", text: "연락처" },
          { selector: "#popupFrm .agree h4", text: "개인정보의 수집·이용에 관한 동의" },
          { selector: "#popupFrm .legal", text: "수집목적 : 이벤트 참여 및 이벤트 상품 발송" },
        ],
        fields: [
          { selector: "#eventSj", value: "text:사회정서" },
          { selector: "#userNm", value: "profile.name" },
          { selector: "#hp", value: "profile.phone" },
        ],
        checks: [{ selector: "#agreeY" }],
        submit: 'a[href="javascript:eventJoin();"]',
        confirm: "이벤트에 참여하시겠습니까?",
      },
    },
    answers: [{ label: "빈칸 정답", text: "사회정서" }],
    note: "12월 31일까지. 정답자 중 추첨으로 모바일 상품권을 줘요. 당첨자는 행복한교육 홈페이지 공지사항에 올라와요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "ekr-2026-12-quiz",
    title: "한국농어촌공사 <흙사랑 물사랑> 11+12월호 퀴즈",
    host: "한국농어촌공사",
    url: "https://www.ekr.or.kr/Kkrpub/webzine/2026/11+12/event2.html",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdUftMmmyKYg91gt0LIFfMqTEkKqSernbE6g6I6WUxpnVBu0Q/viewform",
    prize: "배달의민족 5만 원권 2명, 투썸플레이스 5천 원권 20명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 ② 옥구서부수리조합으로 골라 응모해요",
          detail: "11+12월호 '흙길따라 농(農)길따라'에 '1908년 12월 8일 전북 옥구에서 설립된 옥구서부수리조합은… 오늘날 공사의 뿌리가 된 출발점이다'라고 나와요.",
        },
        {
          label: "한국농어촌공사의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 이용 동의'에 '예'로 답해요. 목적: <흙사랑 물사랑> 이벤트 진행. 항목: 이름, 휴대폰 번호. 보유: 제출일로부터 1개월. 동의하지 않으면 참여할 수 없어요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdUftMmmyKYg91gt0LIFfMqTEkKqSernbE6g6I6WUxpnVBu0Q/viewform",
        form: "#mG61Hd",
        expect: [
          { selector: "#mG61Hd", text: "1908년 12월 8일 전북 옥구에서 설립돼 공사의 뿌리가 된 조직은 무엇일까요?" },
          { selector: "#mG61Hd", text: "② 옥구서부수리조합" },
          { selector: "#mG61Hd", text: "개인정보 이용 동의" },
          { selector: "#mG61Hd", text: "2. 수집 항목: 이름, 휴대폰 번호" },
        ],
        fields: [
          { selector: '[data-params*="[1727214539,"]', value: "profile.name" },
          { selector: '[data-params*="[1645324436,"]', value: "profile.phone" },
          { selector: '[data-params*="[1488655583,"]', value: "text:② 옥구서부수리조합" },
          { selector: '[data-params*="[1114849224,"]', value: "text:예" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "응답이 기록되었습니다" },
      },
    },
    answers: [{ label: "퀴즈 정답", text: "② 옥구서부수리조합", choice: true }],
    note: "12월 31일(목)까지. 추첨으로 배달의민족 5만 원권 2명, 투썸플레이스 5천 원권 20명에게 줘요. 발표일은 따로 안내되지 않았어요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "nhpay-action-2026-12-quiz",
    title: "NH pay X 박지훈 광고 온에어 이벤트 (영상 퀴즈)",
    host: "NH농협카드",
    url: "https://nhpay-action.kr/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfD_CT6qC_Bewk5l645Jtpifw--p1A8DgnCJ0_UgxbDkViq6g/viewform",
    prize: "iPhone DUO 1명, LG 스탠바이미2 MAX 1명, 닌텐도 스위치2 1명, 마샬 윌렌2 블루투스 스피커 20명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone", "address", "addressDetail"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "address",
          label: "경품 받을 주소",
          hint: "폼에 주소 칸이 하나뿐이라 상세주소까지 한 줄로 적어 주세요.",
          maxLength: 200,
          prefill: "{profile.address} {profile.addressDetail}",
        },
      ],
      consents: [
        {
          label: "영상 퀴즈 정답을 46초로 골라 응모해요",
          detail: "박지훈이 카메라를 향해 손바닥을 펼친 장면('NH pay로 액션 장인 등극')은 광고 영상 45~46초쯤에 나와요.",
        },
        {
          label: "NH농협카드의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 휴대전화 번호, 주소. 목적: 이벤트 응모 확인, 중복 참여 확인, 당첨자 선정과 안내. 보관: 당첨자 발표 후 1개월.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfD_CT6qC_Bewk5l645Jtpifw--p1A8DgnCJ0_UgxbDkViq6g/viewform",
        stopBeforeSubmit: true,
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "박지훈이 카메라를 향해 손바닥을 쫙 펼친 순간" }],
            fields: [],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "영상 속 아래 장면이 나온 순간은?" }],
            fields: [{ selector: '[data-params*="[920822257,"]', value: "text:46초" }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "[role=listitem]", text: "개인정보 수집·이용에 동의하십니까?" }],
        fields: [
          { selector: '[data-params*="[1066893462,"]', value: "profile.name" },
          { selector: '[data-params*="[492956925,"]', value: "profile.phone" },
          { selector: '[data-params*="[2042980020,"]', value: "answer.address" },
          { selector: '[data-params*="[283866638,"]', value: "text:개인정보 수집·이용에 동의합니다." },
        ],
        checks: [],
      },
    },
    answers: [{ label: "영상 속 장면이 나온 순간", text: "46초", choice: true }],
    note: "31일까지. 응모 폼은 구글 로그인이 필요해서, 자동으로 채운 뒤 제출은 직접 눌러요. 1인 1회, 같은 휴대전화 번호는 한 번만 인정돼요. iPhone DUO, LG 스탠바이미2 MAX, 닌텐도 스위치2(각 1명), 마샬 윌렌2 스피커(20명)를 추첨해요. 따로 발표 없이 당첨자에게 개별 연락해요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "nabo-2026-12-quiz",
    title: "국회예산정책처 2026년 12월 재정 퀴즈",
    host: "국회예산정책처",
    url: "https://www.nabo.go.kr/ko/fiscalQuiz/quiz.do?key=2507040020",
    prize: "모바일 커피쿠폰 (정답자 중 추첨, 지난 회차 30명)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        {
          id: "mobile",
          label: "휴대전화번호 뒷자리 (010 제외)",
          hint: "폼은 앞자리를 010으로 고정하고 뒷자리 8자리를 1234-5678처럼 받아요. 010이 아닌 번호면 직접 응모해 주세요.",
          maxLength: 9,
          prefill: "{phone.2}-{phone.3}",
        },
      ],
      consents: [
        {
          label: "퀴즈 정답을 '3. 2030년'으로 골라 응모해요",
          detail: "교육부가 2026년 8월 하반기 업무계획에서 유보통합 완성 목표를 2026년에서 2030년으로 바꿨어요.",
        },
        {
          label: "커피쿠폰 발송을 위해 이름과 휴대전화번호를 국회예산정책처에 보내요",
          detail: "정답자 중 추첨해 휴대전화로 모바일 커피쿠폰을 보내요. 당첨자는 공지사항에 이름과 번호 일부를 가려 발표해요.",
        },
      ],
      recipe: {
        form: "#frm",
        expect: [
          { selector: ".quiz_con", text: "새로 제시된 유보통합 완성 목표 시점은 언제일까요?" },
          { selector: ".quiz_con", text: "응모하기" },
          { selector: ".popup3", text: "경품 수령 정보 등록" },
        ],
        fields: [
          { selector: ".quiz_con .quiz_box", value: "text:3. 2030년" },
          { selector: "#fqUserName", value: "profile.name" },
          { selector: "#fqUserMobileNum2", value: "answer.mobile" },
        ],
        checks: [],
        submit: "#submitApply",
      },
    },
    answers: [{ label: "유보통합 완성 목표 시점", text: "3. 2030년", choice: true }],
    note: "12월 말까지(퀴즈는 매달 바뀌어요). 정답자 중 추첨해 모바일 커피쿠폰을 보내요(지난달 30명). 당첨자는 다음 달 초 국회예산정책처 공지사항에 발표해요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "kwater-2026-12-mywater-review",
    title: "MyWater 물정보포털 개편 이용후기 이벤트",
    host: "한국수자원공사(MyWater 물정보포털)",
    url: "https://www.water.or.kr/kor/board/index.do?mode=view&bid=BD_00017&menuId=17_189&wid=118445",
    applyUrl: "https://form.naver.com/response/G5iaDgJJ64V",
    prize: "치킨·콜라 세트 30명, 투썸 커피 40명 (총 70명 추첨)",
    deadline: "2026-12-23",
    deadlineTime: "18:00",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "새 MyWater 둘러보기",
        url: "https://www.water.or.kr"
      }
    ],
    auto: {
      questions: [
        {
          id: "satisfaction",
          label: "새 MyWater 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "interest1",
          label: "가장 관심 있는 서비스 1",
          hint: "서로 다른 서비스 2개를 골라 주세요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 20,
          options: [
            "내주변 물정보",
            "물데이터 조회&다운로드",
            "물 관련 교육자료",
            "물 관련 여행 및 가이드",
            "물 관련 뉴스"
          ]
        },
        {
          id: "interest2",
          label: "가장 관심 있는 서비스 2",
          hint: "",
          maxLength: 20,
          options: [
            "내주변 물정보",
            "물데이터 조회&다운로드",
            "물 관련 교육자료",
            "물 관련 여행 및 가이드",
            "물 관련 뉴스"
          ]
        },
        {
          id: "good",
          label: "MyWater를 쓰면서 좋았던 점",
          hint: "새 사이트를 둘러보고 느낀 점을 적어 주세요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "wish",
          label: "MyWater에 더해졌으면 하는 기능이나 개선할 점",
          hint: "",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: 주식회사 엠투넷, (주)케이티알파. 목적: 이벤트 진행과 당첨자 안내. 항목: 휴대전화 번호. 보관: 당첨자 발표 후 2주 이내. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/G5iaDgJJ64V",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "새롭게 개편된 MyWater에 얼마나 만족하시나요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "이벤트 당첨 안내를 위한 휴대전화 번호"
          }
        ],
        fields: [
          {
            question: "새롭게 개편된 MyWater에 얼마나 만족하시나요?",
            value: "answer.satisfaction"
          },
          {
            question: "가장 관심 있는 서비스는 무엇인가요?",
            value: "answer.interest1"
          },
          {
            question: "가장 관심 있는 서비스는 무엇인가요?",
            value: "answer.interest2"
          },
          {
            question: "MyWater를 이용하면서 좋았던 점은 무엇인가요?",
            value: "answer.good"
          },
          {
            question: "추가되었으면 하는 기능이나 개선사항이 있나요?",
            value: "answer.wish"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-8-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "23일 오후 6시까지. 추첨으로 치킨·콜라 세트 30명, 투썸 커피 40명에게 줘요. 발표일은 안내가 없고, 당첨되면 적은 휴대전화 번호로 알려 줘요. 좋았던 점과 개선 의견은 직접 적어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kca-2026-12-innovation-survey",
    title: "2026년 한국소비자원 혁신과제 국민 체감도 조사",
    host: "한국소비자원",
    url: "https://form.naver.com/response/78Jo0sCkMwQ",
    prize: "디지털 온누리상품권 2만 원, 60명",
    deadline: "2026-12-23",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대 이하",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "used",
          label: "한국소비자원 서비스(상담·피해구제·분쟁조정, 가격·품질 비교정보, 소비자 교육 등)를 써 본 적이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "있다",
            "없다"
          ],
          personal: true
        },
        {
          id: "reliefHelp",
          label: "이 변화가 국민에게 도움이 된다: 피해구제 서비스(AI 증빙 검토, 같은 피해 일괄 구제)",
          hint: "올해 바뀐 서비스 11가지마다 '도움이 되는지'와 '나아졌는지'를 물어요. 써 본 적이 없어도 설명만 보고 느끼는 대로 답하면 돼요. 1(전혀 그렇지 않다)부터 5(매우 그렇다)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "reliefBetter",
          label: "이 변화로 서비스가 나아졌다: 피해구제 서비스(AI 증빙 검토, 같은 피해 일괄 구제)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "mediation1Help",
          label: "이 변화가 국민에게 도움이 된다: 분쟁조정 서비스(간단한 사건은 조정위원 1명이 처리, 품목별 가이드라인)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "mediation1Better",
          label: "이 변화로 서비스가 나아졌다: 분쟁조정 서비스(간단한 사건은 조정위원 1명이 처리, 품목별 가이드라인)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "mediation2Help",
          label: "이 변화가 국민에게 도움이 된다: 분쟁조정 서비스(비슷한 사건은 기존 사례 참고해 간소 심의)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "mediation2Better",
          label: "이 변화로 서비스가 나아졌다: 분쟁조정 서비스(비슷한 사건은 기존 사례 참고해 간소 심의)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "infoHelp",
          label: "이 변화가 국민에게 도움이 된다: 선택정보 제공(보안·AI 기능 비교, 결혼서비스 가격 공개 등)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "infoBetter",
          label: "이 변화로 서비스가 나아졌다: 선택정보 제공(보안·AI 기능 비교, 결혼서비스 가격 공개 등)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "vulnerableHelp",
          label: "이 변화가 국민에게 도움이 된다: 취약계층 맞춤형 피해예방 지원(군 장병, 농촌 어르신, 재외국민)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "vulnerableBetter",
          label: "이 변화로 서비스가 나아졌다: 취약계층 맞춤형 피해예방 지원(군 장병, 농촌 어르신, 재외국민)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "exportHelp",
          label: "이 변화가 국민에게 도움이 된다: 중소기업 해외 진출 지원(컨설팅, 해외 설명회)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "exportBetter",
          label: "이 변화로 서비스가 나아졌다: 중소기업 해외 진출 지원(컨설팅, 해외 설명회)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "recallHelp",
          label: "이 변화가 국민에게 도움이 된다: 위해물품 재유통 차단(온라인쇼핑몰 점검 확대)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "recallBetter",
          label: "이 변화로 서비스가 나아졌다: 위해물품 재유통 차단(온라인쇼핑몰 점검 확대)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "aimonitorHelp",
          label: "이 변화가 국민에게 도움이 된다: AI 위해제품 모니터링(중고거래 사이트까지, 사고 정보 자동 분류)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "aimonitorBetter",
          label: "이 변화로 서비스가 나아졌다: AI 위해제품 모니터링(중고거래 사이트까지, 사고 정보 자동 분류)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "scienceHelp",
          label: "이 변화가 국민에게 도움이 된다: 과학적 검증으로 시장 안전 개선 확산",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "scienceBetter",
          label: "이 변화로 서비스가 나아졌다: 과학적 검증으로 시장 안전 개선 확산",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "collabHelp",
          label: "이 변화가 국민에게 도움이 된다: 유관기관 협업으로 시장환경 개선",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "collabBetter",
          label: "이 변화로 서비스가 나아졌다: 유관기관 협업으로 시장환경 개선",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "aiadHelp",
          label: "이 변화가 국민에게 도움이 된다: AI 부당 표시·광고 감시(광고감시단 확대, 딥페이크 광고 일괄 차단)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "aiadBetter",
          label: "이 변화로 서비스가 나아졌다: AI 부당 표시·광고 감시(광고감시단 확대, 딥페이크 광고 일괄 차단)",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "easy",
          label: "한국소비자원은: 서비스 이용 절차가 이전보다 쉬워졌다",
          hint: "서비스 전반과 기관에 대한 생각 10문항이에요. 1(전혀 그렇지 않다)부터 5(매우 그렇다)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "timely",
          label: "한국소비자원은: 필요한 정보와 도움을 제때 준다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "accurate",
          label: "한국소비자원은: 제공하는 정보가 정확하다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "inclusive",
          label: "한국소비자원은: 고령자·외국인 등 누구나 차별 없이 이용할 수 있다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "innovative",
          label: "한국소비자원은: 국민을 위해 변화하고 혁신하는 기관이다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "expert",
          label: "한국소비자원은: 소비자 문제에 전문성을 갖춘 기관이다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "trust",
          label: "한국소비자원은: 발표하는 조사 결과와 정보를 신뢰한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "fair",
          label: "한국소비자원은: 공정한 시장 환경을 만드는 데 기여한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "ahead",
          label: "한국소비자원은: AI 등 새로운 소비자 문제에 앞서 대응한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "first",
          label: "한국소비자원은: 소비자 피해가 생기면 가장 먼저 떠오른다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "fix1",
          label: "가장 먼저 개선해야 할 서비스 1",
          hint: "서로 다른 것 2개를 골라 주세요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 20,
          options: [
            "대국민 민원",
            "가격품질 비교정보 제공",
            "제품안전조사·시장감시",
            "취약계층 지원",
            "소비자정책 연구",
            "소비자교육"
          ]
        },
        {
          id: "fix2",
          label: "가장 먼저 개선해야 할 서비스 2",
          hint: "",
          maxLength: 20,
          options: [
            "대국민 민원",
            "가격품질 비교정보 제공",
            "제품안전조사·시장감시",
            "취약계층 지원",
            "소비자정책 연구",
            "소비자교육"
          ]
        },
        {
          id: "dir1",
          label: "가장 중점을 둬야 할 혁신 방향 1",
          hint: "서로 다른 것 3개를 골라 주세요. 폼은 정확히 3개를 골라야 받아요.",
          maxLength: 60,
          options: [
            "고유 사업 혁신: 고유 사업의 수행 방식을 바꾸어 시장과 제도를 개선",
            "국민 참여ㆍ소통 혁신: 국민 의견을 듣고 서비스와 정책에 반영하는 참여 통로 확대",
            "조직(경영) 혁신: 책임경영·투명경영 등 혁신을 지속시키는 조직 기반 마련",
            "규제 혁신: 불필요한 규제를 개선하고 기업의 자율적인 소비자 보호를 유도",
            "대국민서비스 혁신: 국민이 직접 이용하는 소비자원 서비스의 편의성과 품질 개선",
            "ESG경영 혁신: 환경 보호, 사회적 약자 포용, 지역 상생 등 사회적 가치 실현"
          ]
        },
        {
          id: "dir2",
          label: "가장 중점을 둬야 할 혁신 방향 2",
          hint: "",
          maxLength: 60,
          options: [
            "고유 사업 혁신: 고유 사업의 수행 방식을 바꾸어 시장과 제도를 개선",
            "국민 참여ㆍ소통 혁신: 국민 의견을 듣고 서비스와 정책에 반영하는 참여 통로 확대",
            "조직(경영) 혁신: 책임경영·투명경영 등 혁신을 지속시키는 조직 기반 마련",
            "규제 혁신: 불필요한 규제를 개선하고 기업의 자율적인 소비자 보호를 유도",
            "대국민서비스 혁신: 국민이 직접 이용하는 소비자원 서비스의 편의성과 품질 개선",
            "ESG경영 혁신: 환경 보호, 사회적 약자 포용, 지역 상생 등 사회적 가치 실현"
          ]
        },
        {
          id: "dir3",
          label: "가장 중점을 둬야 할 혁신 방향 3",
          hint: "",
          maxLength: 60,
          options: [
            "고유 사업 혁신: 고유 사업의 수행 방식을 바꾸어 시장과 제도를 개선",
            "국민 참여ㆍ소통 혁신: 국민 의견을 듣고 서비스와 정책에 반영하는 참여 통로 확대",
            "조직(경영) 혁신: 책임경영·투명경영 등 혁신을 지속시키는 조직 기반 마련",
            "규제 혁신: 불필요한 규제를 개선하고 기업의 자율적인 소비자 보호를 유도",
            "대국민서비스 혁신: 국민이 직접 이용하는 소비자원 서비스의 편의성과 품질 개선",
            "ESG경영 혁신: 환경 보호, 사회적 약자 포용, 지역 상생 등 사회적 가치 실현"
          ]
        },
        {
          id: "ai",
          label: "AI로 제공했으면 하는 서비스",
          hint: "비워도 돼요. 예: 계약서나 약관을 올리면 불리한 조항을 찾아 주는 서비스",
          multiline: true,
          maxLength: 1000,
          optional: true
        },
        {
          id: "idea",
          label: "새롭게 바꾸거나 시도했으면 하는 점",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 1000,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국소비자원의 개인정보 수집·이용과 제3자 제공에 동의해요",
          detail: "항목: 이름, 휴대전화 번호. 목적: 경품 당첨자 추첨과 발송. 보관: 경품 발송 후 바로 파기. 받는 곳: 한국조폐공사(경품 발송, 당첨자 발표 후 발송 때까지). 동의하지 않으면 이벤트에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/78Jo0sCkMwQ",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026년 KCA 혁신과제 국민 체감도 조사표"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하의 연령대는 어떻게 되십니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "서비스*를 이용해 본 경험이 있으십니까?",
                value: "answer.used"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "서비스 변화 및 사업추진에 대한 체감"
              }
            ],
            fields: [
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [피해구제 서비스]",
                value: "answer.reliefHelp"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [피해구제 서비스]",
                value: "answer.reliefBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [분쟁조정 서비스]ㆍ조정위원",
                value: "answer.mediation1Help"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [분쟁조정 서비스]ㆍ조정위원",
                value: "answer.mediation1Better"
              },
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [분쟁조정 서비스]ㆍ모든 사건을",
                value: "answer.mediation2Help"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [분쟁조정 서비스]ㆍ모든 사건을",
                value: "answer.mediation2Better"
              },
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [소비자 체감형 선택정보 제공]",
                value: "answer.infoHelp"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [소비자 체감형 선택정보 제공]",
                value: "answer.infoBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [취약계층 맞춤형 피해예방 지원]",
                value: "answer.vulnerableHelp"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [취약계층 맞춤형 피해예방 지원]",
                value: "answer.vulnerableBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?서비스 혁신_ [민간기업 동반 해외 진출]",
                value: "answer.exportHelp"
              },
              {
                question: "나아졌다고 느끼십니까?서비스 혁신_ [민간기업 동반 해외 진출]",
                value: "answer.exportBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?고유사업 혁신_ [위해물품 재유통 차단]",
                value: "answer.recallHelp"
              },
              {
                question: "나아졌다고 느끼십니까?고유사업 혁신_ [위해물품 재유통 차단]",
                value: "answer.recallBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?고유사업 혁신_ [AI 기반 위해제품 모니터링 강화]",
                value: "answer.aimonitorHelp"
              },
              {
                question: "나아졌다고 느끼십니까?고유사업 혁신_ [AI 기반 위해제품 모니터링 강화]",
                value: "answer.aimonitorBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?고유사업 혁신_ [과학적 검증 기반 시장 안전 개선 확산]",
                value: "answer.scienceHelp"
              },
              {
                question: "나아졌다고 느끼십니까?고유사업 혁신_ [과학적 검증 기반 시장 안전 개선 확산]",
                value: "answer.scienceBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?고유사업 혁신_ [협업 기반 시장환경 개선]",
                value: "answer.collabHelp"
              },
              {
                question: "나아졌다고 느끼십니까?고유사업 혁신_ [협업 기반 시장환경 개선]",
                value: "answer.collabBetter"
              },
              {
                question: "도움이 된다고 생각하십니까?고유사업 혁신_ [AI 부당 표시ㆍ광고 감시 강화]",
                value: "answer.aiadHelp"
              },
              {
                question: "나아졌다고 느끼십니까?고유사업 혁신_ [AI 부당 표시ㆍ광고 감시 강화]",
                value: "answer.aiadBetter"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "(편리성) 한국소비자원 서비스를 이용하는 절차가"
              }
            ],
            fields: [
              {
                question: "(편리성) 한국소비자원 서비스를 이용하는 절차가",
                value: "answer.easy"
              },
              {
                question: "(적시성) 한국소비자원은 소비자에게 필요한 정보와",
                value: "answer.timely"
              },
              {
                question: "(정확성) 한국소비자원이 제공하는 정보는 정확하다.",
                value: "answer.accurate"
              },
              {
                question: "(포용성) 고령자ㆍ외국인 등 누구나 차별 없이",
                value: "answer.inclusive"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "국민을 위해 변화하고 혁신하는 기관이다."
              }
            ],
            fields: [
              {
                question: "국민을 위해 변화하고 혁신하는 기관이다.",
                value: "answer.innovative"
              },
              {
                question: "소비자 문제에 대한 전문성을 갖춘 기관이다.",
                value: "answer.expert"
              },
              {
                question: "발표하는 조사 결과와 정보를 신뢰한다.",
                value: "answer.trust"
              },
              {
                question: "공정한 시장 환경을 만드는 데 기여한다.",
                value: "answer.fair"
              },
              {
                question: "AI 등 새로운 소비자 문제에 앞서 대응한다.",
                value: "answer.ahead"
              },
              {
                question: "소비자 피해가 생기면 가장 먼저 한국소비자원이 떠오른다.",
                value: "answer.first"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/7"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "가장 먼저 개선해야할 서비스는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "가장 먼저 개선해야할 서비스는 무엇입니까?",
                value: "answer.fix1"
              },
              {
                question: "가장 먼저 개선해야할 서비스는 무엇입니까?",
                value: "answer.fix2"
              },
              {
                question: "가장 중점을 두어야 할 혁신 방향은 무엇입니까?",
                value: "answer.dir1"
              },
              {
                question: "가장 중점을 두어야 할 혁신 방향은 무엇입니까?",
                value: "answer.dir2"
              },
              {
                question: "가장 중점을 두어야 할 혁신 방향은 무엇입니까?",
                value: "answer.dir3"
              },
              {
                question: "AI를 활용해 제공했으면 하는 서비스를",
                value: "answer.ai",
                optional: true
              },
              {
                question: "새롭게 바꾸거나 시도했으면 하는 점이",
                value: "answer.idea",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "7/7"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집·이용 동의"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "개인정보 수집·이용 동의",
            value: "text:동의합니다."
          },
          {
            question: "이름(실명을 기재하지 않으시면",
            value: "profile.name"
          },
          {
            question: "휴대폰 번호(010-0000-0000)",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "23일 밤 12시까지. 성실히 답한 사람 중 60명을 추첨해 디지털 온누리상품권 2만 원권을 줘요. 추첨은 설문이 끝난 뒤 하고, 당첨자에게 따로 연락해요. 1~5점 질문이 32개라 10분쯤 걸려요. 이름은 실명, 휴대폰 번호는 정확히 적어야 받을 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kca-2026-12-policy-survey",
    title: "2026년 한국소비자원 국정과제 국민체감도 설문조사",
    host: "한국소비자원",
    url: "https://form.naver.com/response/IT7o18tHJUg",
    prize: "디지털 온누리상품권 2만 원, 50명",
    deadline: "2026-12-23",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "aware",
          label: "한국소비자원이 국정과제를 수행한다는 걸 알고 있었나요?",
          hint: "",
          maxLength: 20,
          options: [
            "전혀 몰랐음",
            "들어본 적 있음",
            "대략 알고 있음",
            "잘 알고 있음",
            "매우 잘 알고 있음"
          ]
        },
        {
          id: "known1",
          label: "한국소비자원 국정과제로 알고 있는 것 1",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 3개까지, 서로 다른 것으로 골라 주세요. 2번째부터는 비워도 돼요.",
          maxLength: 40,
          options: [
            "AI 악용 딥페이크 광고 감시·개선",
            "해외 리콜제품의 국내 플랫폼 유통 차단",
            "다크패턴 규제 및 피해예방 정보 확산",
            "지역화폐를 통한 소비 활성화 지원",
            "다중이용시설 인명피해 위험성 조사·개선",
            "가성비 제품 구매·선택 가이드 제공",
            "지자체의 맞춤형 소비자정책 개발 지원",
            "미세먼지 발생 제품의 규제·계도",
            "그린워싱 광고의 감시 및 시정조치",
            "분쟁조정 불성립 소비자 소송지원",
            "정부 AI워싱 규제 가이드라인 마련 지원",
            "유사·동일 소비자피해 일괄구제 활성화",
            "식품·의약품의 인체 위해성 과학적 검증",
            "스·드·메 등 결혼서비스 가격조사·공개",
            "배달앱 수수료 상한제 도입",
            "신종 교통수단 안전성 검증·시정조치",
            "청년들에게 일 경험 기회 제공",
            "중고거래 이용자 간 분쟁해결 및 사기예방",
            "24시간 응대 AI챗봇 상담 활성화",
            "어르신 전용 종합 민원센터 구축"
          ]
        },
        {
          id: "known2",
          label: "한국소비자원 국정과제로 알고 있는 것 2",
          hint: "",
          maxLength: 40,
          options: [
            "AI 악용 딥페이크 광고 감시·개선",
            "해외 리콜제품의 국내 플랫폼 유통 차단",
            "다크패턴 규제 및 피해예방 정보 확산",
            "지역화폐를 통한 소비 활성화 지원",
            "다중이용시설 인명피해 위험성 조사·개선",
            "가성비 제품 구매·선택 가이드 제공",
            "지자체의 맞춤형 소비자정책 개발 지원",
            "미세먼지 발생 제품의 규제·계도",
            "그린워싱 광고의 감시 및 시정조치",
            "분쟁조정 불성립 소비자 소송지원",
            "정부 AI워싱 규제 가이드라인 마련 지원",
            "유사·동일 소비자피해 일괄구제 활성화",
            "식품·의약품의 인체 위해성 과학적 검증",
            "스·드·메 등 결혼서비스 가격조사·공개",
            "배달앱 수수료 상한제 도입",
            "신종 교통수단 안전성 검증·시정조치",
            "청년들에게 일 경험 기회 제공",
            "중고거래 이용자 간 분쟁해결 및 사기예방",
            "24시간 응대 AI챗봇 상담 활성화",
            "어르신 전용 종합 민원센터 구축"
          ],
          optional: true
        },
        {
          id: "known3",
          label: "한국소비자원 국정과제로 알고 있는 것 3",
          hint: "",
          maxLength: 40,
          options: [
            "AI 악용 딥페이크 광고 감시·개선",
            "해외 리콜제품의 국내 플랫폼 유통 차단",
            "다크패턴 규제 및 피해예방 정보 확산",
            "지역화폐를 통한 소비 활성화 지원",
            "다중이용시설 인명피해 위험성 조사·개선",
            "가성비 제품 구매·선택 가이드 제공",
            "지자체의 맞춤형 소비자정책 개발 지원",
            "미세먼지 발생 제품의 규제·계도",
            "그린워싱 광고의 감시 및 시정조치",
            "분쟁조정 불성립 소비자 소송지원",
            "정부 AI워싱 규제 가이드라인 마련 지원",
            "유사·동일 소비자피해 일괄구제 활성화",
            "식품·의약품의 인체 위해성 과학적 검증",
            "스·드·메 등 결혼서비스 가격조사·공개",
            "배달앱 수수료 상한제 도입",
            "신종 교통수단 안전성 검증·시정조치",
            "청년들에게 일 경험 기회 제공",
            "중고거래 이용자 간 분쟁해결 및 사기예방",
            "24시간 응대 AI챗봇 상담 활성화",
            "어르신 전용 종합 민원센터 구축"
          ],
          optional: true
        },
        {
          id: "source",
          label: "국정과제 정보를 주로 접한 곳",
          hint: "",
          maxLength: 10,
          options: [
            "TV",
            "유튜브",
            "기관 홈페이지",
            "신문",
            "기관 SNS",
            "가족·지인"
          ]
        },
        {
          id: "informed",
          label: "얼마나 그렇다고 느끼나요: 국정과제 정보가 국민에게 충분히 전달되고 있다",
          hint: "1(전혀 그렇지 않다)부터 5(매우 그렇다)까지 골라 주세요. 이런 질문이 12개예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "deepfake",
          label: "얼마나 그렇다고 느끼나요: SNS의 AI 딥페이크 부당광고(유명인 사칭)가 줄었다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "darkpattern",
          label: "얼마나 그렇다고 느끼나요: 온라인 쇼핑몰의 다크패턴(취소·해지 방해 등)이 줄었다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "usedtrade",
          label: "얼마나 그렇다고 느끼나요: 중고거래 분쟁 해결이 이전보다 쉬워졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "relief",
          label: "얼마나 그렇다고 느끼나요: AI 도입으로 피해구제 서비스 이용이 쉬워졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "wedding",
          label: "얼마나 그렇다고 느끼나요: 결혼시장(예식장, 스·드·메) 가격이 투명해졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "safety",
          label: "얼마나 그렇다고 느끼나요: 교통수단·다중이용시설 안전사고가 줄었다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "food",
          label: "얼마나 그렇다고 느끼나요: 안전한 먹거리·의약품을 고르기가 쉬워졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "value",
          label: "얼마나 그렇다고 느끼나요: 가성비 제품 비교정보를 얻기가 쉬워졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "greenwash",
          label: "얼마나 그렇다고 느끼나요: 그린워싱 표시·광고가 줄었다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "lawsuit",
          label: "얼마나 그렇다고 느끼나요: 소송지원(티몬·위메프, SKT 개인정보 유출 등)으로 권익이 잘 보장된다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "helpful",
          label: "얼마나 그렇다고 느끼나요: 국정과제 이행정책이 국민에게 실제로 도움이 된다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "useful",
          label: "가장 유용하다고 생각하는 한국소비자원 정책",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "improve",
          label: "가장 시급하게 개선해야 할 점",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국소비자원의 개인정보 수집·이용과 제3자 제공에 동의해요",
          detail: "항목: 이름, 휴대전화 번호. 목적: 경품 당첨자 추첨과 발송. 보관: 경품 발송 후 바로 파기. 받는 곳: 한국조폐공사(경품 발송, 당첨자 발표 후 발송 때까지). 동의하지 않으면 이벤트에 참여할 수 없어요."
        }
      ],
      recipe: {
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "한국소비자원이 정부 국정과제를 수행하고 있다는 사실을 알고 계셨습니까?"
              }
            ],
            fields: [
              {
                question: "국정과제를 수행하고 있다는 사실을 알고 계셨습니까?",
                value: "answer.aware"
              },
              {
                question: "국정과제로 알고 있는 것을 모두 선택해 주세요.",
                value: "answer.known1"
              },
              {
                question: "국정과제로 알고 있는 것을 모두 선택해 주세요.",
                value: "answer.known2",
                optional: true
              },
              {
                question: "국정과제로 알고 있는 것을 모두 선택해 주세요.",
                value: "answer.known3",
                optional: true
              },
              {
                question: "주로 어디에서 접하셨습니까?",
                value: "answer.source"
              },
              {
                question: "정부 국정과제에 대한 정보가 국민에게 충분히 전달되고",
                value: "answer.informed"
              },
              {
                question: "딥페이크 부당광고(예, 손흥민 등 유명인 사칭)가 줄어들었다고",
                value: "answer.deepfake"
              },
              {
                question: "다크패턴(취소·해지 방해 또는 특정옵션 사전선택 등)이 줄어들었다고",
                value: "answer.darkpattern"
              },
              {
                question: "중고거래 플랫폼에서 이용자 간 분쟁을 해결하는 과정이",
                value: "answer.usedtrade"
              },
              {
                question: "피해구제 서비스를 이용하는 것이 이전보다 쉬워졌다고",
                value: "answer.relief"
              },
              {
                question: "결혼시장의 가격이 이전보다 투명해졌다고",
                value: "answer.wedding"
              },
              {
                question: "생활 속 소비자 안전사고가 줄어들었다고",
                value: "answer.safety"
              },
              {
                question: "안전한 먹거리 및 의약품을 선택·소비하는 것이",
                value: "answer.food"
              },
              {
                question: "가성비 있는 제품에 대한 객관적 비교정보를",
                value: "answer.value"
              },
              {
                question: "친환경 표방(그린워싱) 표시·광고가 이전보다",
                value: "answer.greenwash"
              },
              {
                question: "소송지원(티몬·위메프 및 SKT개인정보 유출 등) 노력으로",
                value: "answer.lawsuit"
              },
              {
                question: "국정과제 이행정책들이 실질적으로 국민들에게 도움이",
                value: "answer.helpful"
              },
              {
                question: "가장 유용하다고 생각하는 정책이 있다면",
                value: "answer.useful",
                optional: true
              },
              {
                question: "가장 시급하게 개선되어야 할 사항은",
                value: "answer.improve",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        url: "https://form.naver.com/response/IT7o18tHJUg",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집·이용 동의"
          }
        ],
        fields: [
          {
            question: "개인정보 수집·이용 동의",
            value: "text:동의합니다."
          },
          {
            question: "이름(실명을 기재하지 않으시면",
            value: "profile.name"
          },
          {
            question: "휴대폰 번호(010-0000-0000)",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "23일 밤 12시까지. 성실히 답한 사람 중 50명을 추첨해 디지털 온누리상품권 2만 원권을 줘요. 추첨은 설문이 끝난 뒤 하고, 당첨자에게 따로 연락해요. 이름은 실명, 휴대폰 번호는 정확히 적어야 받을 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kywa-2026-12-global-youth-survey",
    title: "청소년 글로벌 역량강화 사업 인지도 및 수요조사",
    host: "한국청소년활동진흥원",
    url: "https://form.naver.com/response/FolmPOA1eyh",
    prize: "편의점 모바일 기프티콘 5,000원권, 100명",
    deadline: "2026-12-23",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      "네이버 폼 설문 응답 (3~5분, 거주 지역은 목록에서 골라요)",
      "마지막 화면에서 이벤트 개인정보 수집·이용에 '동의합니다'를 고르고 휴대전화 번호 적기"
    ],
    note: "23일 밤 12시까지. 설문 참여자 중 100명을 추첨해 편의점 기프티콘 5,000원권을 줘요. 경품을 받으려면 마지막 화면에서 이벤트 참여에 동의하고 휴대전화 번호를 꼭 적어야 해요. 발표일은 안내가 없어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "foodlife-edu-2026-renewal-flti",
    title: "식생활교실 홈페이지 리뉴얼 기념 나만의 식생활 유형(FLTI) 찾기 이벤트",
    host: "식생활교실 (aT 농수산식품유통교육원)",
    url: "https://foodlife-edu.or.kr/notice/events/view/39dedf72e017447194196eb3d07acd43",
    applyUrl: "https://formlow.com/bridge/?key=fw_233f36b67ecb1ef75d1ec769879ad114&gp=134",
    prize: "신세계상품권 1만 원권 300명",
    deadline: "2026-12-23",
    announceDate: "2026-12-24",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "식생활교실 홈페이지에서 FLTI 진단 테스트를 하고 결과 화면 캡처하기",
        url: "https://foodlife-edu.or.kr/flti/diagnosis"
      },
      "응모 폼에 결과 캡처 이미지를 첨부하고 '접수하기' 누르기"
    ],
    auto: {
      questions: [
        {
          id: "route",
          label: "이벤트를 알게 된 경로",
          hint: "적지 않아도 돼요.",
          maxLength: 255,
          optional: true
        }
      ],
      consents: [
        {
          label: "식생활교실의 개인정보(성함, 연락처) 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집 및 동의'에 체크해요. 항목: 성함, 연락처(휴대폰 번호). 경품 발송에 써요. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        url: "https://formlow.com/bridge/?key=fw_233f36b67ecb1ef75d1ec769879ad114&gp=134",
        stopBeforeSubmit: true,
        form: ".wf-embed-panel",
        expect: [
          {
            selector: ".wf-embed-head",
            text: "2026_식생활교실 홈페이지 리뉴얼 이벤트"
          },
          {
            selector: ".fr-th",
            text: "성함을 입력해주세요."
          },
          {
            selector: ".fr-th",
            text: "연락처(휴대폰 번호)를 입력해주세요."
          },
          {
            selector: ".fr-th",
            text: "FLTI 진단 테스트 결과를 캡처해 첨부해주세요."
          },
          {
            selector: ".fr-th",
            text: "아래 약관에 동의합니다."
          }
        ],
        fields: [
          {
            selector: "input[name=\"element[6968]\"]",
            value: "profile.name"
          },
          {
            selector: "input[name=\"element[6969]\"]",
            value: "profile.phone"
          },
          {
            selector: "input[name=\"element[6971]\"]",
            value: "answer.route",
            optional: true
          }
        ],
        checks: [
          {
            selector: "#wf_6973_0"
          }
        ]
      }
    },
    note: "12월 23일(수)까지. FLTI 진단 테스트 결과 캡처를 첨부해야 해서, 이름·번호·동의만 자동으로 채우고 첨부와 제출은 직접 해요. 추첨으로 300명에게 신세계상품권 1만 원권을 주고, 12월 24일(목) 식생활교실 홈페이지에 당첨자를 발표해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "djet-2026-ai-chatbot-survey",
    title: "대전교통공사 홈페이지 AI 챗봇 시범운영 만족도 조사 커피쿠폰 이벤트",
    host: "대전교통공사",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSfNX7PXxuGxV4tr2vVTzf_AlrYqmJAJNK7mKwC79K4lPcsvJQ/viewform",
    prize: "커피 기프티콘 50명",
    deadline: "2026-12-23",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "overall",
          label: "AI 챗봇 전반적 만족도",
          hint: "1은 매우 불만족, 5는 매우 만족이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "accuracy",
          label: "답변의 정확성",
          hint: "",
          maxLength: 10,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "clarity",
          label: "답변의 이해도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "speed",
          label: "응답 속도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "ease",
          label: "사용 편리성",
          hint: "",
          maxLength: 10,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "improve",
          label: "AI 챗봇에서 개선이 필요한 점",
          hint: "꼭 적어야 하는 칸이에요. 예) 답변이 부정확했던 질문, 추가되었으면 하는 기능, 불편했던 점",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "good",
          label: "좋았던 점",
          hint: "없으면 비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "대전교통공사의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의함'으로 답해요. 항목: 이름, 휴대전화번호. 목적: 당첨자 선정, 당첨 안내와 경품 발송. 보유: 경품 발송 후 바로 파기(최대 이벤트 종료 후 3개월). 동의하지 않으면 의견만 제출되고 경품 응모는 안 돼요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfNX7PXxuGxV4tr2vVTzf_AlrYqmJAJNK7mKwC79K4lPcsvJQ/viewform",
        stopBeforeSubmit: true,
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "AI 챗봇에 대해 전반적으로 얼마나 만족하셨나요?"
              },
              {
                selector: "[role=listitem]",
                text: "항목별 만족도를 선택해 주세요."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1950577692,\"]",
                value: "answer.overall"
              },
              {
                selector: "[data-params*=\"[2023782902,\"]",
                value: "answer.accuracy"
              },
              {
                selector: "[role=radiogroup][aria-label=\"답변의 이해도\"]",
                value: "answer.clarity"
              },
              {
                selector: "[role=radiogroup][aria-label=\"응답 속도\"]",
                value: "answer.speed"
              },
              {
                selector: "[role=radiogroup][aria-label=\"사용 편리성\"]",
                value: "answer.ease"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "AI 챗봇의 개선이 필요한 점을 자유롭게 적어 주세요."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[897928236,\"]",
                value: "answer.improve"
              },
              {
                selector: "[data-params*=\"[1826561682,\"]",
                value: "answer.good",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "위 개인정보 수집·이용에 동의하십니까?"
              },
              {
                selector: "[role=listitem]",
                text: "수집 항목: 이름, 휴대전화번호"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[411878264,\"]",
                value: "text:동의함"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "4. 경품 수령 정보"
          },
          {
            selector: "[role=listitem]",
            text: "휴대전화번호"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[902670462,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1863696368,\"]",
            value: "profile.phone"
          }
        ],
        checks: []
      }
    },
    note: "12월 23일(수)까지. 자동으로 채운 뒤 마지막 화면의 제출은 직접 눌러요. 홈페이지 AI 챗봇 이용 소감을 남기면 추첨으로 50명에게 커피 기프티콘을 줘요. 당첨자에게는 2027년 1월 중 문자로 알려 줘요. 중복 참여는 1회만 인정돼요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "yongsan-women-2026-edu-demand-survey",
    title: "2026년 용산여성인력개발센터 지역사회 교육 수요조사",
    host: "용산여성인력개발센터",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeJTOia6oceLPZPr3jVlXaUkF2B8cM4qSLql-dbpuSthZw30g/viewform",
    prize: "아메리카노 기프티콘 50명",
    deadline: "2026-12-23",
    announceDate: "2026-12-28",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "taken",
          label: "올해(2026년) 정부기관·학원·문화센터 등에서 교육 프로그램을 들었나요?",
          hint: "답에 따라 다음 질문이 달라져요.",
          maxLength: 5,
          options: [
            "네",
            "아니오"
          ],
          personal: true
        },
        {
          id: "count",
          label: "올해 들은 교육 프로그램 수",
          hint: "숫자만. 위에서 '네'를 골랐을 때만 적어요.",
          maxLength: 3,
          optional: true,
          personal: true
        },
        {
          id: "purpose",
          label: "최근 듣는 교육 프로그램의 주요 목적",
          hint: "위에서 '네'를 골랐을 때만 골라요. 폼은 여러 개 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "취업 또는 창업을 위해",
            "하고 있는 업무에 도움(직무향상)",
            "실생활 도움",
            "자녀양육 도움",
            "자아실현 또는 건강"
          ],
          optional: true
        },
        {
          id: "source1",
          label: "교육 정보를 주로 얻는 곳",
          hint: "위에서 '네'를 골랐을 때만 골라요.",
          maxLength: 30,
          options: [
            "인터넷 검색",
            "블로그, SNS, 유튜브",
            "전단 및 리플렛, 현수막",
            "구청이나 주민자치센터 등 기관",
            "주변사람"
          ],
          optional: true
        },
        {
          id: "reason",
          label: "교육 프로그램을 이용하지 않는 가장 큰 이유",
          hint: "위에서 '아니오'를 골랐을 때만 골라요.",
          maxLength: 30,
          options: [
            "시간이 없어서",
            "교육비가 부담돼서",
            "교육장소가 너무 멀어서",
            "교육받고 싶은 프로그램이 없어서",
            "교육에 대한 정보가 없어서"
          ],
          optional: true
        },
        {
          id: "source2",
          label: "교육 정보를 주로 얻는 곳",
          hint: "위에서 '아니오'를 골랐을 때만 골라요.",
          maxLength: 30,
          options: [
            "인터넷 검색",
            "블로그, SNS, 유튜브",
            "전단 및 리플렛, 현수막",
            "주변 사람",
            "자아실현 또는 건강",
            "구청 등 공공기관 발행물"
          ],
          optional: true
        },
        {
          id: "plan",
          label: "내년(2027년)에 교육을 들을 계획이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "네",
            "아니오"
          ],
          personal: true
        },
        {
          id: "why",
          label: "교육을 듣는다면 그 이유",
          hint: "",
          maxLength: 30,
          options: [
            "취업 또는 창업을 위해",
            "하고 있는 업무에 도움(직무향상)",
            "실생활 도움",
            "자녀양육 도움",
            "취미 및 여가 활용"
          ]
        },
        {
          id: "interest",
          label: "관심 있는 교육 분야",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "컴퓨터(한글, 엑셀, 파워포인트)",
            "교육 / 강사양성",
            "사회복지 및 상담",
            "요리 / 제과제빵",
            "공예 / 예술",
            "회계 / 세무",
            "정보통신(AI, 유튜브 등)",
            "경제 및 재테크"
          ]
        },
        {
          id: "factor",
          label: "교육을 고를 때 가장 중요하게 보는 것",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "교육 비용",
            "교육기간",
            "교육시간",
            "교육 내용",
            "참여 후 취업 연계",
            "자격증 취득 여부",
            "심화과정 연결 여부",
            "대중교통 / 주차 등 편의시설"
          ]
        },
        {
          id: "institution",
          label: "교육기관을 고를 때 보는 것",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "교육 기관까지의 거리",
            "수강료 및 재료비",
            "참여가능시간",
            "운영기관의 신뢰성",
            "강사의 전문성",
            "교육 이후 지원 프로그램",
            "교육 내용"
          ]
        },
        {
          id: "period",
          label: "알맞은 교육 기간",
          hint: "",
          maxLength: 20,
          options: [
            "1개월~3개월",
            "3개월 ~ 6개월",
            "6개월 ~9개월",
            "9개월~1년 이내",
            "1년이상"
          ]
        },
        {
          id: "jobedu",
          label: "취업 준비에 가장 필요한 교육",
          hint: "",
          maxLength: 30,
          options: [
            "직무 관련 자격증 취득 과정",
            "면접 및 이력서 작성교육",
            "컴퓨터 및 디지털 스킬 교육",
            "채용 트렌드 분석"
          ]
        },
        {
          id: "jobinfo",
          label: "취업 정보를 주로 얻은 곳",
          hint: "",
          maxLength: 30,
          options: [
            "해당 교육기관",
            "취업알선업체",
            "고용안정센터 등 공공기관",
            "인터넷 취업사이트"
          ]
        },
        {
          id: "jobfield",
          label: "취업 희망 분야",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "경영 / 회계 / 사무",
            "교육강사직",
            "사회복지 상담직",
            "간병 등 돌봄직",
            "판매 서비스직",
            "기능 / 기술직",
            "조리/ 제빵 등 식품 제조",
            "청소 및 가사도우미"
          ]
        },
        {
          id: "salary",
          label: "희망 월 급여(만 원)",
          hint: "만 원 단위 숫자만 적어요. 예) 250",
          maxLength: 10
        },
        {
          id: "jobvalue",
          label: "취업할 때 중요하게 생각하는 것",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 30,
          options: [
            "업무내용",
            "근무 시간",
            "출퇴근시간",
            "급여",
            "경력관리",
            "회사의 규모",
            "향후 전망"
          ]
        },
        {
          id: "difficulty",
          label: "취업 준비에서 가장 큰 어려움",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 40,
          options: [
            "적절한 일자리를 찾기 어려움",
            "경력이나 자격증 부족",
            "새로운 기술이나 직무능력 부족",
            "자기소개서나 면접 준비의 어려움",
            "일과 가정의 양립(육아, 가족돌봄 등)",
            "연령에 따른 고용 차별",
            "건강 문제 또는 신체적 제약"
          ]
        },
        {
          id: "know1",
          label: "센터가 직업교육을 하는 곳임을 알았나요?",
          hint: "",
          maxLength: 10,
          options: [
            "알고 있었음",
            "모르고 있었음"
          ]
        },
        {
          id: "know2",
          label: "센터가 여성 구직자 취업을 알선하는 곳임을 알았나요?",
          hint: "",
          maxLength: 10,
          options: [
            "알고 있었음",
            "모르고 있었음"
          ]
        },
        {
          id: "know3",
          label: "센터가 여성 채용 기업 지원사업을 하는 곳임을 알았나요?",
          hint: "",
          maxLength: 10,
          options: [
            "알고 있었음",
            "모르고 있었음"
          ]
        },
        {
          id: "trained",
          label: "용산여성인력개발센터에서 교육훈련을 받은 적이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "예",
            "아니오"
          ],
          personal: true
        },
        {
          id: "channel",
          label: "가장 많이 쓰는 채널",
          hint: "폼은 2개까지 고를 수 있지만 하나만 골라요.",
          maxLength: 10,
          options: [
            "블로그",
            "인스타그램",
            "페이스북",
            "카카오톡채널",
            "유튜브"
          ]
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "job",
          label: "현재 직업 상태",
          hint: "",
          maxLength: 10,
          options: [
            "구직자",
            "근로자",
            "자영업",
            "전업주부",
            "학생"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "목록에 없으면 비워 둬요.",
          maxLength: 10,
          options: [
            "용산구",
            "마포구",
            "종로구",
            "중구",
            "서대문구",
            "동작구"
          ],
          optional: true,
          personal: true
        },
        {
          id: "mobile",
          label: "기프티콘 받을 휴대폰 번호",
          hint: "폼이 010-1234-5678처럼 하이픈을 넣은 형식만 받아요.",
          maxLength: 13,
          prefill: "{phone.1}-{phone.2}-{phone.3}"
        }
      ],
      consents: [
        {
          label: "기프티콘 발송을 위해 휴대폰 번호를 용산여성인력개발센터에 보내요",
          detail: "폼 안내: 전화번호를 적으면 기프티콘 지급을 위한 정보 활용에 동의한 것으로 봐요. 응답 내용은 통계법 제33조에 따라 비밀이 보장되고, 내년 교육 과정 개발 자료로만 써요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeJTOia6oceLPZPr3jVlXaUkF2B8cM4qSLql-dbpuSthZw30g/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "당첨자 발표 : 2026년 12월 28일(월) 17:00"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "1. 귀하는 올해(2026년) 정부기관, 사설 학원, 문화센터 등에서 교육 프로그램을 수강하였습니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[189668787,\"]",
                value: "answer.taken"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "2-1. 올해(2026년) 몇 개의 프로그램을 수강하였습니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1947139361,\"]",
                value: "answer.count",
                optional: true
              },
              {
                selector: "[data-params*=\"[434316461,\"]",
                value: "answer.purpose",
                optional: true
              },
              {
                selector: "[data-params*=\"[529656305,\"]",
                value: "answer.source1",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "3-1. 교육 프로그램을 이용하지 않고 있다면 가장 큰 이유는 무엇입니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1352107399,\"]",
                value: "answer.reason",
                optional: true
              },
              {
                selector: "[data-params*=\"[1343621996,\"]",
                value: "answer.source2",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "1. 내년(2027년)에 교육을 수강할 계획이 있습니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1650523024,\"]",
                value: "answer.plan"
              },
              {
                selector: "[data-params*=\"[1893390588,\"]",
                value: "answer.why"
              },
              {
                selector: "[data-params*=\"[1239850020,\"]",
                value: "answer.interest"
              },
              {
                selector: "[data-params*=\"[953683905,\"]",
                value: "answer.factor"
              },
              {
                selector: "[data-params*=\"[944123050,\"]",
                value: "answer.institution"
              },
              {
                selector: "[data-params*=\"[1402851584,\"]",
                value: "answer.period"
              },
              {
                selector: "[data-params*=\"[1657127631,\"]",
                value: "answer.jobedu"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "1. 취업과 관련하여 취업정보를 얻은 곳은 주로 어디입니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[452289505,\"]",
                value: "answer.jobinfo"
              },
              {
                selector: "[data-params*=\"[680481250,\"]",
                value: "answer.jobfield"
              },
              {
                selector: "[data-params*=\"[1603141411,\"]",
                value: "answer.salary"
              },
              {
                selector: "[data-params*=\"[1538914209,\"]",
                value: "answer.jobvalue"
              },
              {
                selector: "[data-params*=\"[867714544,\"]",
                value: "answer.difficulty"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "1. 용산여성인력개발센터가 직업교육을 하는 곳임을 알고 계십니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1369693023,\"]",
                value: "answer.know1"
              },
              {
                selector: "[data-params*=\"[717366145,\"]",
                value: "answer.know2"
              },
              {
                selector: "[data-params*=\"[1363269167,\"]",
                value: "answer.know3"
              },
              {
                selector: "[data-params*=\"[712803841,\"]",
                value: "answer.trained"
              },
              {
                selector: "[data-params*=\"[2030520872,\"]",
                value: "answer.channel"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "2. 연령대는 어떻게 되십니까?"
              },
              {
                selector: "#mG61Hd",
                text: "기프티콘 받으실 휴대폰번호를 아래와 같이 적어주세요."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1077561608,\"]",
                value: "answer.gender"
              },
              {
                selector: "[data-params*=\"[1267633067,\"]",
                value: "answer.age"
              },
              {
                selector: "[data-params*=\"[808153546,\"]",
                value: "answer.job"
              },
              {
                selector: "[data-params*=\"[943825672,\"]",
                value: "answer.region",
                optional: true
              },
              {
                selector: "[data-params*=\"[1263944720,\"]",
                value: "answer.mobile"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "끝까지 응답해주셔서 감사합니다"
          }
        ],
        fields: [],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 23일(수)까지. 응답자 중 50명을 추첨해 아메리카노 기프티콘을 보내요. 당첨자는 12월 28일(월) 오후 5시 센터 홈페이지에 발표하고 문자로도 알려 줘요. 질문이 많은 설문(약 30문항)이에요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "hangeul-webzine-160-word-quiz",
    title: "국립한글박물관 소식지 '한박웃음' 12월호 소식지 읽고 정답 맞히기",
    host: "국립한글박물관",
    url: "https://www.hangeul.go.kr/webzine/202612/sub3_1.html",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeofwjAnOHAH0snZfxhuxIJ7PSq3GvrReXtZ0bR1y-GbjZw8g/viewform",
    prize: "네이버페이 포인트 5천 원권 20명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "웹진 12월호 '소식지 읽고, 정답 맞히기'에서 30초 안에 글자판으로 세 문제 풀기",
        url: "https://www.hangeul.go.kr/webzine/202612/sub3_1.html"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "국립한글박물관 웹진 제작 대행사 (주)인포아트의 개인정보 이용 및 제공에 동의해요",
          detail: "폼의 동의 질문에 '개인정보 제공에 동의함'으로 답해요. 항목: 이름, 휴대폰 번호. 당첨자를 뽑고 경품을 보내는 데만 쓰고, 이벤트와 경품 지급 기간(2027년 1월 5일~8일)이 지나면 파기해요. 동의하지 않으면 경품을 받을 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeofwjAnOHAH0snZfxhuxIJ7PSq3GvrReXtZ0bR1y-GbjZw8g/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "소식지 읽고, 정답 맞히기"
          },
          {
            selector: "#mG61Hd",
            text: "이름(성함)을 적어주세요"
          },
          {
            selector: "#mG61Hd",
            text: "연락처(휴대폰 번호)를 적어주세요"
          },
          {
            selector: "#mG61Hd",
            text: "개인정보 제공에 동의해주세요."
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[255592847,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[2090096896,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[864875940,\"]",
            value: "text:개인정보 제공에 동의함"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    answers: [
      {
        label: "문제 1 (첫·가운데·끝소리를 나눠 입력하는 타자기)",
        text: "세벌식"
      },
      {
        label: "문제 2 (우리나라 최초의 안과 개인병원)",
        text: "공안과"
      },
      {
        label: "문제 3 (세벌식 워드프로세서로 한글을 쓰게 한 곳)",
        text: "컴퓨터"
      }
    ],
    note: "12월 31일(목)까지. 추첨으로 20명에게 네이버페이 포인트 5천 원권을 드리고, 당첨자에게는 개별로 연락해요. 웹진에서 공병우 박사 문제 세 개를 30초 안에 풀면 나오는 응모 폼이에요. 실패해도 다시 도전할 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "tongsang-2026-12-quiz",
    title: "산업통상부 웹진 <월간 통상> 12월 퀴즈",
    host: "산업통상부",
    url: "https://tongsangnews.kr/common/post/event.html",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScOnW3xys3HdnMbbLmEPsfjemUeR-AeHGpK2WkqHhEvIYTkGw/viewform",
    prize: "커피 기프티콘 10명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "낱말 퍼즐을 '가로: 탄소국경조정제도 세로: 탄소누출'로 적어 응모해요",
          detail: "12월호 CBAM 인터뷰 기사의 용어설명에 '탄소국경조정제도(CBAM): 탄소 배출이 많은 일부 수입품의 탄소 비용을 유럽 생산자가 내는 수준에 가깝게 맞추는 EU 제도', '탄소 누출: 기후 규제 강화로 생산과 배출이 다른 지역으로 옮겨가는…'이라고 나와요."
        },
        {
          label: "4지선다는 ➍ 캐나다의 미국산 철강·알루미늄 수입 확대 정책으로 골라 응모해요",
          detail: "12월호 '스무트·홀리법 제338조' 기사에 '캐나다의 미국산 주류 판매 제한, 유제품 관세 할당(TRQ) 운영, 미국산 자동차 추가 관세를 문제 삼아 제338조 관세를 발표했다'고 나와요. 철강·알루미늄은 배경이 아니에요."
        },
        {
          label: "산업통상부의 개인정보 수집·이용에 동의해요",
          detail: "목적: 월간통상 이벤트 당첨 시 상품 발송. 항목: 성명, 핸드폰 번호. 보유: 목적 달성 후 지체 없이 파기. 동의하지 않으면 응모할 수 없어요."
        },
        {
          label: "개인정보 처리 위탁에 동의해요",
          detail: "받는 곳: (주)조선비즈. 목적: 이벤트 당첨자 선정과 당첨 물품 발송. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScOnW3xys3HdnMbbLmEPsfjemUeR-AeHGpK2WkqHhEvIYTkGw/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "통(通)하는 낱말 퍼즐"
          },
          {
            selector: "#mG61Hd",
            text: "제338조 관세의 배경이 아닌 것은?"
          },
          {
            selector: "#mG61Hd",
            text: "➍ 캐나다의 미국산 철강·알루미늄 수입 확대 정책"
          },
          {
            selector: "#mG61Hd",
            text: "개인정보 처리 위탁 동의 여부를 체크해주세요"
          },
          {
            selector: "#mG61Hd",
            text: "(주)조선비즈"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[121280261,\"]",
            value: "text:가로: 탄소국경조정제도 세로: 탄소누출"
          },
          {
            selector: "[data-params*=\"[402108997,\"]",
            value: "text:➍ 캐나다의 미국산 철강·알루미늄 수입 확대 정책"
          },
          {
            selector: "[data-params*=\"[1136062073,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1888572040,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[955257234,\"]",
            value: "text:동의합니다."
          },
          {
            selector: "[data-params*=\"[32182112,\"]",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    answers: [
      {
        label: "낱말 퍼즐",
        text: "가로: 탄소국경조정제도 세로: 탄소누출"
      },
      {
        label: "4지선다",
        text: "➍ 캐나다의 미국산 철강·알루미늄 수입 확대 정책",
        choice: true
      }
    ],
    note: "12월 31일(목)까지. 응모자 중 추첨으로 10명에게 커피 기프티콘을 휴대폰으로 보내요. 발표일은 따로 안내되지 않았어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "seoulspc-2026-12-senior-video-quiz",
    title: "서울시자살예방센터 노년 자살예방 영상 「내 일상의 따뜻한 연결」 시청 퀴즈",
    host: "서울시자살예방센터",
    url: "https://seoulspc.or.kr/%ec%b0%b8%ec%97%ac-%ec%9d%b4%eb%b2%a4%ed%8a%b8-%eb%85%b8%eb%85%84-%ec%9e%90%ec%82%b4%ec%98%88%eb%b0%a9-%ec%98%81%ec%83%81-%e3%80%8c%eb%82%b4-%ec%9d%bc%ec%83%81%ec%9d%98-%eb%94%b0%eb%9c%bb%ed%95%9c/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdxDsIQkrq0hI_2BnB-rZpNF4I8_rn1asyg1hw38zdCYm6gxA/viewform",
    prize: "다이소 5천 원 기프티콘 300명",
    deadline: "2026-12-28",
    announceDate: "2026-12-29",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    target: {
      regions: [
        "서울"
      ]
    },
    tasks: [
      {
        text: "유튜브 채널 「생명사랑 마음이음TV」 구독",
        url: "https://www.youtube.com/channel/UCT9dqu2qt8Ew2fOVpz3s5ow"
      },
      {
        text: "영상 「내 일상의 따뜻한 연결」 시청하고 좋아요",
        url: "https://youtu.be/kOOMtUgpb5A"
      }
    ],
    auto: {
      questions: [
        {
          id: "subscribe",
          label: "「생명사랑 마음이음TV」 구독 시기",
          hint: "원래 구독하고 있었는지, 이번에 새로 구독했는지 골라 주세요.",
          maxLength: 30,
          options: [
            "① 기존에 구독하고 있었습니다.",
            "② 이번 캠페인을 통해 새롭게 구독했습니다."
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "영상을 끝까지 본 뒤 '① 네, 영상을 시청했습니다.'로 응모해요",
          detail: "폼의 첫 질문이 영상을 봤는지 묻고, 영상을 보고 좋아요를 누르는 것이 참여 방법이에요."
        },
        {
          label: "퀴즈 정답을 ①(일상의 변화를 살피고, 서로 안부를 묻고, 필요한 도움을 주고받는다)로 골라 응모해요",
          detail: "영상 설명에 '주변인의 관심과 따뜻한 대화, 생활지원사 및 지역사회 지원기관과의 연계를 통해 필요한 도움을 받고… 작은 변화에도 관심을 기울여 주세요'라고 나와요. 나머지 보기는 혼자 해결하거나 알리지 말라는 내용이에요."
        },
        {
          label: "서울시자살예방센터의 개인정보 수집·이용에 동의해요",
          detail: "항목: 성명, 휴대폰 번호. 목적: 이벤트 참여 확인과 모바일 기프티콘 발송. 보유: 이벤트 종료와 경품 발송이 끝나면 파기."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdxDsIQkrq0hI_2BnB-rZpNF4I8_rn1asyg1hw38zdCYm6gxA/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "내 일상의 따뜻한 연결"
          },
          {
            selector: "#mG61Hd",
            text: "영상을 시청하셨나요?"
          },
          {
            selector: "#mG61Hd",
            text: "영상에서 강조하는 노년 자살예방을 위한 실천 방법은 무엇일까요?"
          },
          {
            selector: "#mG61Hd",
            text: "개인정보 수집·이용 동의"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[2005986452,\"]",
            value: "text:① 네, 영상을 시청했습니다."
          },
          {
            selector: "[data-params*=\"[906997551,\"]",
            value: "text:① 일상의 변화를 살피고, 서로 안부를 묻고, 필요한 도움을 주고받는다."
          },
          {
            selector: "[data-params*=\"[592735476,\"]",
            value: "answer.subscribe"
          },
          {
            selector: "[data-params*=\"[904526236,\"]",
            value: "text:개인정보 수집·이용에 동의합니다."
          },
          {
            selector: "[data-params*=\"[1751074405,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1265972202,\"]",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "Thank you for your feedback"
        }
      }
    },
    answers: [
      {
        label: "퀴즈 정답",
        text: "① 일상의 변화를 살피고, 서로 안부를 묻고, 필요한 도움을 주고받는다.",
        choice: true
      }
    ],
    note: "12월 28일(월)까지. 서울시민과 노년 유관기관 종사자 대상이에요. 정답자 중 300명을 추첨해 다이소 5천 원 기프티콘을 주고, 12월 29일(화) 당첨자에게 문자로 알려요. 채널 구독과 영상 시청·좋아요를 먼저 해 주세요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "mpm-2026-national-recommendation-slogan",
    title: "인사혁신처 '우리가 쓰는 국민추천제 첫 문장' 홍보 문구 공모",
    host: "인사혁신처",
    url: "https://www.mpm.go.kr/mpm/comm/noti/newsNoitice/?boardId=bbs_0000000000000020&mode=view&cntId=1931",
    applyUrl: "https://form.naver.com/response/8KdmBcTRjYg",
    prize: "추첨 165명 커피 쿠폰(1만 원 상당), 최우수 2명 10만 원, 우수 3명 5만 원 상당 선물",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "slogan",
          label: "국민추천제 대표 홍보 문구 (20자 내외)",
          hint: "제도의 핵심 의미를 담은 한 문장. 예: 당신 곁의 전문가, 대한민국의 인재로 / 좋은 인재와 공직이 만나는 광장, 국민추천제",
          maxLength: 60
        },
        {
          id: "sub",
          label: "부가 문구 (50자 내외)",
          hint: "대표 문구를 보완하는 문장. 예: 국민의 참여로 다양한 분야의 우수 인재를 발굴하고, 더 나은 대한민국을 함께 만들어 갑니다.",
          maxLength: 120
        },
        {
          id: "reason",
          label: "문구를 쓴 이유",
          hint: "문구에 담은 뜻이나 쓴 이유를 자유롭게 적어 주세요. 내부 심사에 참고해요. (최대 300자)",
          multiline: true,
          maxLength: 300
        }
      ],
      consents: [
        {
          label: "직접 지은 문구로 응모해요",
          detail: "응모 문구는 직접 쓴 창작물이어야 하고 다른 사람의 권리를 침해하면 안 돼요. 같거나 비슷한 문구가 여럿이면 제안 사유를 보고 골라요."
        },
        {
          label: "인사혁신처의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보유: 최우수작 선정 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/8KdmBcTRjYg",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "국민추천제를 가장 잘 알릴 수 있는 한 문장을 제안해주세요"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "국민추천제를 표현할 '대표 홍보문구'"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "홍보 문구 작성 사유"
              }
            ],
            fields: [
              {
                question: "'대표 홍보문구'",
                value: "answer.slogan"
              },
              {
                question: "'부가 문구'",
                value: "answer.sub"
              },
              {
                question: "홍보 문구 작성 사유",
                value: "answer.reason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "최우수작 선정 발표 후 1개월 간 보관"
          }
        ],
        fields: [
          {
            question: "이름을 입력해주세요",
            value: "profile.name"
          },
          {
            question: "연락처를 입력해주세요",
            value: "profile.phone"
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "2027년 1월 중 국민추천제 홈페이지를 통해 안내될 예정입니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 참여자 중 추첨으로 165명에게 1만 원 상당 커피 쿠폰을 주고, 심사로 최우수작 2점(10만 원)·우수작 3점(5만 원 상당 선물)을 뽑아요. 결과는 2027년 1월 중 국민추천제 누리집에 공지해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "biowebzine-18-emoji-quiz",
    title: "국립생물자원관 통합 웹진 <생물지기> 2026 겨울호 이모지 퀴즈",
    host: "국립생물자원관",
    url: "https://ehistory.cafe24.com/wp/bio202612/",
    prize: "컬쳐랜드 전국편의점 금액권 2만 원권 15명",
    deadline: "2027-02-26",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 '전나무'로 적어 응모해요",
          detail: "문제는 '오대산 월정사 숲길에서 만날 수 있는 사계절 푸른 나무'이고 이모지는 🔌(전기)+🌳(나무)예요. 겨울호 '겨울에도 푸른 숲, 오대산 전나무숲'에 '겨울이면 많은 나무가 잎을 떨어뜨리지만 전나무는 푸른 잎을 유지한다'고 나와요."
        },
        {
          label: "개인정보 수집·이용과 처리 위탁에 동의해요",
          detail: "이벤트 진행과 경품 배송을 위해 이름, 휴대폰 번호를 받아요. 이벤트 운영 외에는 쓰지 않고 이벤트가 끝나면 바로 파기해요. 처리 위탁: 국립생물자원관 → 큐라인."
        }
      ],
      recipe: {
        form: "#forminator-module-271",
        expect: [
          {
            selector: "body",
            text: "이모지 퀴즈 응모란"
          },
          {
            selector: "#forminator-module-271 #name-1",
            text: "작성자(필수)"
          },
          {
            selector: "#forminator-module-271 #name-2",
            text: "연락처(필수)"
          },
          {
            selector: "#forminator-module-271 #name-3",
            text: "이모지 퀴즈 정답(필수)"
          },
          {
            selector: "#forminator-module-271 #checkbox-2",
            text: "위탁자 국립생물자원관, 수탁자(큐라인)"
          }
        ],
        fields: [
          {
            selector: "input[name=name-1]",
            value: "profile.name"
          },
          {
            selector: "input[name=name-2]",
            value: "profile.phone"
          },
          {
            selector: "input[name=name-3]",
            value: "text:전나무"
          }
        ],
        checks: [
          {
            selector: "input[name='checkbox-2[]'][value=one]"
          }
        ],
        submit: "button.forminator-button-submit"
      }
    },
    answers: [
      {
        label: "이모지 퀴즈 정답",
        text: "전나무"
      }
    ],
    note: "2027년 2월 26일(금)까지. 정답자 중 15명에게 컬쳐랜드 전국편의점 금액권 2만 원권을 주고, 경품은 3월 15일(월)에 보내요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "mof-coast-2026-12-quiz",
    title: "해양수산부 연안포털 연안상식 퀴즈",
    host: "해양수산부 (연안포털)",
    url: "https://coast.mof.go.kr/coastScene/event/quiz.do",
    prize: "기프티콘(5천 원 상당) 100명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "채운 내용을 확인하고 '참여' 버튼 누르기 (확인 창에서 '확인')"
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 4번(해수욕장 시설 이용료)으로 적어 응모해요",
          detail: "힌트 페이지인 연안포털 '해수욕장 안전·이용정보'에는 기온·수온·파고 등 해양기상, 해파리·방사능 정보, 주변 관광지가 나오지만 시설 이용료는 없어요."
        },
        {
          label: "해양수산부 해양공간정책과의 개인정보 수집·이용에 동의해요",
          detail: "목적: 이벤트 진행, 당첨자 공지와 상품 배송. 항목: 이름, 전화번호. 보유: 이벤트 기간과 상품 배송 완료 후 폐기."
        }
      ],
      recipe: {
        form: "#tab-3",
        expect: [
          {
            selector: "body",
            text: "연안상식 퀴즈 이벤트"
          },
          {
            selector: "#contact-form",
            text: "정답"
          },
          {
            selector: "#contact-form textarea",
            text: "해양수산부 해양공간정책과는 이벤트의 당첨자 공지 및 상품배송을 위하여"
          },
          {
            selector: "#tab-3 .boxleft",
            text: "동의"
          }
        ],
        fields: [
          {
            selector: "#answer",
            value: "text:4"
          },
          {
            selector: "input[name=user_name]",
            value: "profile.name"
          },
          {
            selector: "#user_tel2",
            value: "phone.2"
          },
          {
            selector: "#user_tel3",
            value: "phone.3"
          }
        ],
        checks: [
          {
            selector: "input[name=agree][value=Y]"
          }
        ],
        stopBeforeSubmit: true
      }
    },
    answers: [
      {
        label: "퀴즈 정답",
        text: "4"
      }
    ],
    note: "12월 28일(월)까지. 정답자 중 추첨으로 100명에게 5천 원 상당 기프티콘을 보내요. 발표일은 따로 안내되지 않았어요. 휴대폰 번호당 한 번만 참여할 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kepco-2026-12-power-quiz",
    title: "한국전력 '전력을 다해 맞혀라! 전력퀴즈' 2차",
    host: "한국전력공사",
    url: "https://kepcoquiz.kr/",
    prize: "투썸플레이스 아메리카노 기프티콘 100명",
    deadline: "2026-12-31",
    announceDate: "2027-01-07",
    method: "quiz",
    fields: [
      "phone"
    ],
    tasks: [
      "퀴즈를 다 풀면 뜨는 '전력퀴즈 이벤트 응모' 창에서 개인정보 수집·이용에 동의하고, 휴대폰 번호를 적어 제출"
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "퀴즈 정답을 ② 11년, ① 약 9분, ③ 혁신상 5관왕으로 골라요",
          detail: "페이지 본문에 '우리나라는 평균 11년에 한 번 정도만 정전을 겪을 만큼', '우리나라의 연간 정전시간은 약 9분', 'CES 2026 혁신상 5관왕'이라고 나와요."
        }
      ],
      recipe: {
        pages: [
          {
            form: "#question-view",
            expect: [
              {
                selector: "body:not(:has(#walla-entry-dialog[open])) #quiz-progress",
                text: "Quiz 1/3"
              },
              {
                selector: "#quiz-question",
                text: "우리나라 가정은 평균 몇 년에 한 번 정전을 경험할까요?"
              }
            ],
            fields: [
              {
                selector: "#quiz-options",
                value: "text:② 11년"
              }
            ],
            checks: [],
            next: "#enter-button"
          },
          {
            form: "#question-view",
            expect: [
              {
                selector: "body:not(:has(#walla-entry-dialog[open])) #quiz-progress",
                text: "Quiz 2/3"
              },
              {
                selector: "#quiz-question",
                text: "한국의 연간 정전시간은 몇 분일까요?"
              }
            ],
            fields: [
              {
                selector: "#quiz-options",
                value: "text:① 약 9분"
              }
            ],
            checks: [],
            next: "#enter-button"
          },
          {
            form: "#question-view",
            expect: [
              {
                selector: "body:not(:has(#walla-entry-dialog[open])) #quiz-progress",
                text: "Quiz 3/3"
              },
              {
                selector: "#quiz-question",
                text: "한전이 CES 2026에서 받은 상은 무엇일까요?"
              }
            ],
            fields: [
              {
                selector: "#quiz-options",
                value: "text:③ 혁신상 5관왕"
              }
            ],
            checks: [],
            next: "#enter-button"
          }
        ],
        form: "#walla-entry-dialog",
        expect: [
          {
            selector: "#walla-entry-dialog[open] #walla-entry-title",
            text: "전력퀴즈 이벤트 응모"
          }
        ],
        fields: [],
        checks: [],
        stopBeforeSubmit: true
      }
    },
    answers: [
      {
        label: "Quiz 1 (가정의 평균 정전 주기)",
        text: "11년",
        choice: true
      },
      {
        label: "Quiz 2 (한국의 연간 정전시간)",
        text: "약 9분",
        choice: true
      },
      {
        label: "Quiz 3 (한전이 CES 2026에서 받은 상)",
        text: "혁신상 5관왕",
        choice: true
      }
    ],
    note: "12월 31일(목)까지. 세 문제를 모두 맞힌 사람 중 100명에게 투썸플레이스 아메리카노 기프티콘을 줘요. 당첨자는 2027년 1월 7일(목) 문자로 알리고 기프티콘을 보내요. 휴대폰 번호당 한 번만 참여할 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "airkorea-2026-satisfaction-survey",
    title: "2026 에어코리아 고객만족도 조사",
    host: "한국환경공단 (에어코리아)",
    url: "https://www.airkorea.or.kr/web/eventPopup",
    prize: "GS 모바일 상품권 5천 원 200명",
    deadline: "2027-01-08",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "에어코리아 설문 페이지에서 만족도·이용 경험·기본 정보 문항에 직접 답하기",
        url: "https://www.airkorea.or.kr/web/eventPopup"
      },
      "마지막 화면에서 개인정보 수집·이용에 '동의함'을 고르고 이름·휴대폰 번호를 적어 제출"
    ],
    note: "2027년 1월 8일(금)까지. 개인정보 수집에 동의한 참여자 중 200명을 추첨해 GS 모바일 상품권 5천 원을 줘요. 발표일은 따로 안내되지 않았어요. 에어코리아를 처음 알게 된 사람도 참여할 수 있고, 중복 참여는 안 돼요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "donghak-2026-nokdukkot-survey",
    title: "동학농민혁명기념재단 2026년 소식지 『녹두꽃』 만족도 조사",
    host: "동학농민혁명기념재단",
    url: "https://www.cdpr.go.kr/main/?menu=118&mode=view&no=1537",
    applyUrl: "https://form.naver.com/response/E0yiMdrUazm",
    prize: "맘스터치 싸이버거 세트 15명",
    deadline: "2026-12-25",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "네이버 로그인",
      {
        text: "네이버 폼에서 소식지 『녹두꽃』 만족도 조사에 답하고, 경품 추첨용 이름과 전화번호 입력",
        url: "https://form.naver.com/response/E0yiMdrUazm"
      }
    ],
    note: "12월 25일(금)까지. 추첨으로 15명에게 맘스터치 싸이버거 세트를 주고, 당첨자에게 개별로 연락해요. 1인 1회만 참여할 수 있어요. 응모 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "seoul-2026-12-creative-action-vote",
    title: "서울시 2026 창의실행 온라인 사전투표",
    host: "서울특별시",
    url: "https://mvoting.seoul.go.kr/100318",
    prize: "모바일 상품권, 100명",
    deadline: "2026-12-24",
    deadlineTime: "12:00",
    announceDate: "",
    method: "vote",
    fields: [
      "phone"
    ],
    tasks: [
      "채워진 화면에서 '인증번호 받기'를 누르고, 문자로 받은 인증번호를 넣은 뒤 '확인'을 눌러 투표 마치기"
    ],
    auto: {
      questions: [
        {
          id: "policy1",
          label: "가장 우수하다고 생각하는 창의행정 정책",
          hint: "1개에서 3개까지 고를 수 있어요. 2번째, 3번째는 비워도 되고, 고를 때는 서로 다르게 골라요.",
          maxLength: 60,
          options: [
            "1. 디지털 소외계층을 위한 “120 동행 콜택시”운영",
            "2. 나만의 육아 도우미 ‘탄생육아 몽땅정보통’운영",
            "3. 한강·석양 품은 전망대형 졸음쉼터 조성",
            "4. 전세사기 위험분석 보고서 제공",
            "5. 북한이탈주민 1인 가구 이웃동행 사업",
            "6. 시민 건강을 지키는 모바일 앱 ‘찰석’ 개발",
            "7. AI 기반 개인 맞춤형 집회정보 알림서비스 구축",
            "8. 전국 최초, 「하수도 원인자부담금 관리시스템」구축",
            "9. 쓰레기 수거량 측정 스마트 친환경 청소차 개발",
            "10. 소상공인 금융비용 경감 위한 4종 대책 추진",
            "11. 시민중심 에너지복지 간소화",
            "12. 영업운행 중 AI 점검으로 지하철 안전 UP!「AI 전차선 검측시스템」"
          ]
        },
        {
          id: "policy2",
          label: "정책 2",
          hint: "",
          maxLength: 60,
          options: [
            "1. 디지털 소외계층을 위한 “120 동행 콜택시”운영",
            "2. 나만의 육아 도우미 ‘탄생육아 몽땅정보통’운영",
            "3. 한강·석양 품은 전망대형 졸음쉼터 조성",
            "4. 전세사기 위험분석 보고서 제공",
            "5. 북한이탈주민 1인 가구 이웃동행 사업",
            "6. 시민 건강을 지키는 모바일 앱 ‘찰석’ 개발",
            "7. AI 기반 개인 맞춤형 집회정보 알림서비스 구축",
            "8. 전국 최초, 「하수도 원인자부담금 관리시스템」구축",
            "9. 쓰레기 수거량 측정 스마트 친환경 청소차 개발",
            "10. 소상공인 금융비용 경감 위한 4종 대책 추진",
            "11. 시민중심 에너지복지 간소화",
            "12. 영업운행 중 AI 점검으로 지하철 안전 UP!「AI 전차선 검측시스템」"
          ],
          optional: true
        },
        {
          id: "policy3",
          label: "정책 3",
          hint: "",
          maxLength: 60,
          options: [
            "1. 디지털 소외계층을 위한 “120 동행 콜택시”운영",
            "2. 나만의 육아 도우미 ‘탄생육아 몽땅정보통’운영",
            "3. 한강·석양 품은 전망대형 졸음쉼터 조성",
            "4. 전세사기 위험분석 보고서 제공",
            "5. 북한이탈주민 1인 가구 이웃동행 사업",
            "6. 시민 건강을 지키는 모바일 앱 ‘찰석’ 개발",
            "7. AI 기반 개인 맞춤형 집회정보 알림서비스 구축",
            "8. 전국 최초, 「하수도 원인자부담금 관리시스템」구축",
            "9. 쓰레기 수거량 측정 스마트 친환경 청소차 개발",
            "10. 소상공인 금융비용 경감 위한 4종 대책 추진",
            "11. 시민중심 에너지복지 간소화",
            "12. 영업운행 중 AI 점검으로 지하철 안전 UP!「AI 전차선 검측시스템」"
          ],
          optional: true
        },
        {
          id: "giftPhone",
          label: "경품(모바일 상품권)을 받을 휴대폰 번호",
          hint: "폼이 010-0000-0000 모양으로 적어 달라고 해요.",
          maxLength: 13,
          prefill: "{phone.1}-{phone.2}-{phone.3}"
        }
      ],
      consents: [
        {
          label: "경품 발송을 위한 개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)윈큐브마케팅. 항목: 휴대폰 번호. 이벤트가 끝나면 바로 파기해요. 동의하지 않으면 추첨에서 빠져요."
        },
        {
          label: "엠보팅 약관에 모두 동의해요",
          detail: "투표하기를 누르면 나오는 약관 전체 동의: 14세 이상, 엠보팅 이용약관, 개인정보 제3자 제공, 개인정보 수집·이용 및 제공(모두 필수)."
        }
      ],
      recipe: {
        pages: [
          {
            form: "#gvc_layer",
            expect: [
              {
                selector: "#gvc_layer[style*=block] .layer_pop",
                text: "로그인 없이도 투표에 참여할 수 있지만"
              }
            ],
            fields: [],
            checks: [],
            next: "#gvc_no"
          },
          {
            form: "#main-vote-box",
            expect: [
              {
                selector: "body:not(:has(#gvc_layer[style*=block])) #main-vote-box:not([style*=none]) #vote-btn",
                text: "투표하기"
              },
              {
                selector: "#voteForm",
                text: "가장 우수하다고 생각하는 창의행정 정책에 투표해주세요!"
              },
              {
                selector: "#voteForm",
                text: "개인정보 제3자((주)윈큐브마케팅-휴대폰번호) 제공에 동의"
              }
            ],
            fields: [
              {
                selector: "#voteForm ul.vote_select_list:has(input[name=answer_1])",
                value: "answer.policy1"
              },
              {
                selector: "#voteForm ul.vote_select_list:has(input[name=answer_1])",
                value: "answer.policy2",
                optional: true
              },
              {
                selector: "#voteForm ul.vote_select_list:has(input[name=answer_1])",
                value: "answer.policy3",
                optional: true
              },
              {
                selector: "textarea[name=sbjct_answer_2]",
                value: "answer.giftPhone"
              }
            ],
            checks: [
              {
                selector: "#answer_3_1"
              }
            ],
            next: "#vote-btn"
          }
        ],
        form: "#noauth-box",
        expect: [
          {
            selector: "#noauth-box:not([style*=none])",
            text: "모두 동의하셔야만 투표가 가능합니다"
          }
        ],
        fields: [
          {
            selector: "#phone_num",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#cer_agree"
          }
        ],
        stopBeforeSubmit: true
      }
    },
    note: "24일(목) 낮 12시까지. 로그인하지 않아도 투표할 수 있어요. 투표한 사람 중 100명을 추첨해 모바일 상품권을 줘요. 투표하려면 휴대폰 문자 인증을 한 번 거쳐요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "mpb-2026-12-policy-mvp-vote",
    title: "기획예산처 2026 국민의 선택: 정책 MVP 투표",
    host: "기획예산처",
    url: "https://mpb.opentest.kr/",
    prize: "2만 원 상당 기프티콘, 100명",
    deadline: "2026-12-24",
    announceDate: "",
    method: "vote",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "policy1",
          label: "뽑을 정책 1",
          hint: "올해 기획예산처 정책 중 성과가 크다고 생각하는 것을 꼭 3개, 서로 다르게 골라요.",
          maxLength: 60,
          options: [
            "국민과 함께 이룬 역대 최대 107조원 지출구조조정",
            "청년예산 언박싱 : 청년성장단계별 지원예산 조정·편성",
            "손님·사장님이 함께 체감하는 민생지원 3종 세트",
            "혼인·출산·양육 3종 패키지 신설",
            "지방에 더 두텁게, 재정이 지방주도성장을 이끈다",
            "한국형 자발적 탄소시장 조성",
            "일자리 양극화 극복 프로젝트 : 좋은 일자리는 늘리고 격차는 낮춥니다",
            "55년 만에 교육재정의 패러다임 대전환 실현(교부금 산정방식을 시대에 맞게 개편)",
            "흩어진 재정정보를 한곳에서 한눈에, 「모두의 재정」 구축",
            "미래대응기금 신설",
            "통합 재정사업 성과평가",
            "재정 투자제도 전면 개편 및 적극적 운용",
            "국고보조금 부정수급 근절",
            "로또복권 미수령 당첨금 자동 지급",
            "나라미·살리미와 AI로 소통하는 나라살림 이야기",
            "국민의 소중한 세금, 법을 만드는 단계부터 지킵니다."
          ]
        },
        {
          id: "policy2",
          label: "뽑을 정책 2",
          hint: "",
          maxLength: 60,
          options: [
            "국민과 함께 이룬 역대 최대 107조원 지출구조조정",
            "청년예산 언박싱 : 청년성장단계별 지원예산 조정·편성",
            "손님·사장님이 함께 체감하는 민생지원 3종 세트",
            "혼인·출산·양육 3종 패키지 신설",
            "지방에 더 두텁게, 재정이 지방주도성장을 이끈다",
            "한국형 자발적 탄소시장 조성",
            "일자리 양극화 극복 프로젝트 : 좋은 일자리는 늘리고 격차는 낮춥니다",
            "55년 만에 교육재정의 패러다임 대전환 실현(교부금 산정방식을 시대에 맞게 개편)",
            "흩어진 재정정보를 한곳에서 한눈에, 「모두의 재정」 구축",
            "미래대응기금 신설",
            "통합 재정사업 성과평가",
            "재정 투자제도 전면 개편 및 적극적 운용",
            "국고보조금 부정수급 근절",
            "로또복권 미수령 당첨금 자동 지급",
            "나라미·살리미와 AI로 소통하는 나라살림 이야기",
            "국민의 소중한 세금, 법을 만드는 단계부터 지킵니다."
          ]
        },
        {
          id: "policy3",
          label: "뽑을 정책 3",
          hint: "",
          maxLength: 60,
          options: [
            "국민과 함께 이룬 역대 최대 107조원 지출구조조정",
            "청년예산 언박싱 : 청년성장단계별 지원예산 조정·편성",
            "손님·사장님이 함께 체감하는 민생지원 3종 세트",
            "혼인·출산·양육 3종 패키지 신설",
            "지방에 더 두텁게, 재정이 지방주도성장을 이끈다",
            "한국형 자발적 탄소시장 조성",
            "일자리 양극화 극복 프로젝트 : 좋은 일자리는 늘리고 격차는 낮춥니다",
            "55년 만에 교육재정의 패러다임 대전환 실현(교부금 산정방식을 시대에 맞게 개편)",
            "흩어진 재정정보를 한곳에서 한눈에, 「모두의 재정」 구축",
            "미래대응기금 신설",
            "통합 재정사업 성과평가",
            "재정 투자제도 전면 개편 및 적극적 운용",
            "국고보조금 부정수급 근절",
            "로또복권 미수령 당첨금 자동 지급",
            "나라미·살리미와 AI로 소통하는 나라살림 이야기",
            "국민의 소중한 세금, 법을 만드는 단계부터 지킵니다."
          ]
        }
      ],
      consents: [
        {
          label: "기획예산처의 개인정보 수집·이용에 동의해요",
          detail: "받는 곳: 기획예산처 혁신정책담당관. 목적: 이벤트 진행과 경품 추첨, 이벤트 문의. 항목: 이름, 휴대폰 번호, 서비스 이용기록. 보관: 2026년 12월 15일부터 2027년 1월 31일까지."
        }
      ],
      recipe: {
        pages: [
          {
            form: ".popup_bottom",
            expect: [
              {
                selector: ".popup1:not(.off) a.stepBtn",
                text: "투표 하기"
              }
            ],
            fields: [],
            checks: [],
            next: ".popup1:not(.off) a.stepBtn"
          },
          {
            form: ".survey",
            expect: [
              {
                selector: "body:has(.main_pop2.off) .survey:not(.off) .surveyBtn",
                text: "투표 완료"
              },
              {
                selector: ".survey .tit_wrap",
                text: "정책 3개 선택"
              }
            ],
            fields: [
              {
                selector: ".itemList_target",
                value: "answer.policy1"
              },
              {
                selector: ".itemList_target",
                value: "answer.policy2"
              },
              {
                selector: ".itemList_target",
                value: "answer.policy3"
              }
            ],
            checks: [],
            next: ".surveyBtn a.complete"
          }
        ],
        form: ".main_pop2",
        expect: [
          {
            selector: ".main_pop2:not(.off) .form_box p",
            text: "경품 받으실 분의 성함과 연락처를 기입해주세요."
          },
          {
            selector: ".main_pop2 .agree_check",
            text: "경품 추첨을 위한 개인정보 취급방침에 동의합니다."
          },
          {
            selector: ".main_pop2 textarea",
            text: "수집 받는 곳: 기획예산처 혁신정책담당관"
          },
          {
            selector: ".main_pop2 a.formBtn",
            text: "참여 완료"
          }
        ],
        fields: [
          {
            selector: "#user_name",
            value: "profile.name"
          },
          {
            selector: "#phoneNo1",
            value: "phone.1"
          },
          {
            selector: "#phoneNo2",
            value: "phone.2"
          },
          {
            selector: "#phoneNo3",
            value: "phone.3"
          },
          {
            selector: ".main_pop2 textarea",
            value: "text:개인정보 취급 정책 개인정보 수집, 이용시 동의 안내\n수집 받는 곳: 기획예산처 혁신정책담당관 수집,\n이용 목적: 이벤트 진행 및 경품 추첨, 이벤트 관련 문의 수집,\n이용 항목: 이름, 휴대폰 번호,\n서비스 이용기록 수집 이용 기간: 2026년 12월 15일~2027년 1월 31일 기획예산처 정책 MVP 이벤트 관련하여 사용될 예정이며, 수집 이용 기간이 끝나면 파기 될 예정입니다\n\t\t\t\t\t\t\t"
          }
        ],
        checks: [
          {
            selector: "#chkUseYn"
          }
        ],
        submit: ".main_pop2 a.formBtn",
        done: {
          selector: ".main_pop3:not(.off) .txt1",
          text: "참여해주셔서 감사합니다"
        }
      }
    },
    note: "24일(목)까지. 올해 기획예산처 정책 중 3개를 골라 투표하면, 투표한 사람 중 100명을 추첨해 2만 원 상당 기프티콘을 줘요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kspo-2026-12-cycle-boat-brand-survey",
    title: "2026 경륜·경정 브랜드 공감도 조사",
    host: "국민체육진흥공단 경륜경정총괄본부",
    url: "https://form.naver.com/response/JrXZLp8092S",
    prize: "네이버페이 포인트 5,000원, 200명",
    deadline: "2026-12-24",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q5",
          label: "경륜(자전거 경주) 사업에 대해 들어보시거나 어느 정도로 알고 계신가요?",
          hint: "Q1~Q20은 ① 전혀 모른다·아니다부터 ⑤ 매우 잘 안다·매우 그렇다까지 골라요.",
          maxLength: 9,
          options: [
            "① 전혀 모른다",
            "② 모른다",
            "③ 보통이다",
            "④ 잘 안다",
            "⑤ 매우 잘 안다"
          ]
        },
        {
          id: "q6",
          label: "경정(모터보트 경주) 사업에 대해 들어보시거나 어느 정도로 알고 계신가요?",
          hint: "",
          maxLength: 9,
          options: [
            "① 전혀 모른다",
            "② 모른다",
            "③ 보통이다",
            "④ 잘 안다",
            "⑤ 매우 잘 안다"
          ]
        },
        {
          id: "q7",
          label: "경륜 및 경정 사업이 국민체육진흥공단에서 운영하는 공공사업이라는 사실을 들어보시거나 어느 정도로 알고 계신가요?",
          hint: "",
          maxLength: 9,
          options: [
            "① 전혀 모른다",
            "② 모른다",
            "③ 보통이다",
            "④ 잘 안다",
            "⑤ 매우 잘 안다"
          ]
        },
        {
          id: "q8",
          label: "경륜 및 경정사업을 국민이 함께 즐기고 사회에 기여하는 공공 브랜드로 느끼십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q9",
          label: "경륜 및 경정사업이 사회적으로 긍정적인 이미지를 갖고 있다고 생각하십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q10",
          label: "경륜 및 경정사업이 공정하고 투명하게 운영된다고 느끼십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q11",
          label: "경륜 및 경정사업의 공익적 목적(체육진흥, 스포츠복지향상)에 공감하십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q12",
          label: "경륜경정이 사회공헌 활동(기부, 지역지원, 체육활성화, 소외계층 돌봄 등)을 수행하고 있다는 사실을 어느 정도로 알고 계신가요?",
          hint: "",
          maxLength: 9,
          options: [
            "① 전혀 모른다",
            "② 모른다",
            "③ 보통이다",
            "④ 잘 안다",
            "⑤ 매우 잘 안다"
          ]
        },
        {
          id: "q13",
          label: "경륜경정의 사회공헌 브랜드 ‘온리 바이사이클(On-Re BY CYCLE)’을 들어보시거나 어느 정도로 알고 계십니까?",
          hint: "",
          maxLength: 9,
          options: [
            "① 전혀 모른다",
            "② 모른다",
            "③ 보통이다",
            "④ 잘 안다",
            "⑤ 매우 잘 안다"
          ]
        },
        {
          id: "q14_1",
          label: "경륜경정의 사회공헌 활동을 어디에서 접했나요?",
          hint: "여러 개 고를 수 있어요. 2번째, 3번째는 비워도 되고, 고를 때는 서로 다르게 골라요.",
          maxLength: 12,
          options: [
            "전혀 접한 적 없음",
            "온라인 SNS 홍보",
            "현장행사·체험 프로그램",
            "주변 사람을 통해",
            "TV·뉴스 등 언론매체"
          ]
        },
        {
          id: "q14_2",
          label: "접한 곳 2",
          hint: "",
          maxLength: 12,
          options: [
            "전혀 접한 적 없음",
            "온라인 SNS 홍보",
            "현장행사·체험 프로그램",
            "주변 사람을 통해",
            "TV·뉴스 등 언론매체"
          ],
          optional: true
        },
        {
          id: "q14_3",
          label: "접한 곳 3",
          hint: "",
          maxLength: 12,
          options: [
            "전혀 접한 적 없음",
            "온라인 SNS 홍보",
            "현장행사·체험 프로그램",
            "주변 사람을 통해",
            "TV·뉴스 등 언론매체"
          ],
          optional: true
        },
        {
          id: "q15",
          label: "경륜경정이 수익의 일부를 사용하여 다양한 사회공헌 활동을 수행하는 점에 대해 공감하십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q16",
          label: "경륜경정의 사회공헌 활동이 진정성 있고 사회에 도움이 된다고 생각하십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q17",
          label: "경륜경정의 사회공헌 활동이 경륜경정 사업에 대한 긍정적 이미지 형성에 기여하고 있다고 생각하십니까?",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q18",
          label: "공단의 경륜·경정 마케팅은 온라인 실명 건전 구매 활성화에 기여한다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q19",
          label: "공단의 경륜·경정 마케팅은 고객 만족도 제고에 기여한다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q20",
          label: "공단의 경륜·경정 마케팅은 고객 관계 유지 및 지속 이용에 기여한다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q21",
          label: "공단의 경륜·경정 마케팅은 고객 추가 구매 유도에 기여한다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q22",
          label: "공단의 경륜·경정 마케팅은 건전한 합법 사업을 독려하고 불법 베팅 사업을 억제하는데 기여한다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q23",
          label: "경륜 경주는 신뢰할 수 있다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        },
        {
          id: "q24",
          label: "경정 경주는 신뢰할 수 있다.",
          hint: "",
          maxLength: 8,
          options: [
            "① 전혀 아니다",
            "② 아니다",
            "③ 보통이다",
            "④ 그렇다",
            "⑤ 매우 그렇다"
          ]
        }
      ],
      consents: [
        {
          label: "경품 발송을 위한 개인정보 수집·이용에 동의해요",
          detail: "받는 곳: 국민체육진흥공단 경륜경정총괄본부. 항목: 이름, 휴대전화 번호. 목적: 참여자 확인, 당첨자 추첨과 경품 발송. 보관: 당첨자 발표와 경품 발송 후 파기. 동의하지 않으면 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/JrXZLp8092S",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "경품 응모를 위한 성함을 입력해 주세요.",
                value: "profile.name"
              },
              {
                question: "경품을 수령할 휴대전화 번호를 입력해 주세요.",
                value: "profile.phone"
              },
              {
                question: "이벤트 경품 발송을 위한 개인정보 수집 및 이용 동의",
                value: "text:동의합니다."
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "Q1. 경륜(자전거 경주) 사업에 대해 들어보시거나 어느 정도로 알고 계신가요?",
                value: "answer.q5"
              },
              {
                question: "Q2. 경정(모터보트 경주) 사업에 대해 들어보시거나 어느 정도로 알고 계신가요?",
                value: "answer.q6"
              },
              {
                question: "Q3. 경륜 및 경정 사업이 국민체육진흥공단에서 운영하는 공공사업이라는 사실을 들어보시거나 어느 정도로 알고",
                value: "answer.q7"
              },
              {
                question: "Q4. 경륜 및 경정사업을 국민이 함께 즐기고 사회에 기여하는 공공 브랜드로 느끼십니까?",
                value: "answer.q8"
              },
              {
                question: "Q5. 경륜 및 경정사업이 사회적으로 긍정적인 이미지를 갖고 있다고 생각하십니까?",
                value: "answer.q9"
              },
              {
                question: "Q6. 경륜 및 경정사업이 공정하고 투명하게 운영된다고 느끼십니까?",
                value: "answer.q10"
              },
              {
                question: "Q7. 경륜 및 경정사업의 공익적 목적(체육진흥, 스포츠복지향상)에 공감하십니까?",
                value: "answer.q11"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "Q8. 경륜경정이 사회공헌 활동(기부, 지역지원, 체육활성화, 소외계층 돌봄 등)을 수행하고 있다는 사실을 ",
                value: "answer.q12"
              },
              {
                question: "Q9. 경륜경정의 사회공헌 브랜드 ‘온리 바이사이클(On-Re BY CYCLE)’을 들어보시거나 어느 정도로",
                value: "answer.q13"
              },
              {
                question: "Q10. 경륜경정의 사회공헌 활동에 대해 어디에서 접하셨습니까? (복수 선택 가능)[ ]",
                value: "answer.q14_1"
              },
              {
                question: "Q10. 경륜경정의 사회공헌 활동에 대해 어디에서 접하셨습니까? (복수 선택 가능)[ ]",
                value: "answer.q14_2",
                optional: true
              },
              {
                question: "Q10. 경륜경정의 사회공헌 활동에 대해 어디에서 접하셨습니까? (복수 선택 가능)[ ]",
                value: "answer.q14_3",
                optional: true
              },
              {
                question: "Q11. 경륜경정이 수익의 일부를 사용하여 다양한 사회공헌 활동을 수행하는 점에 대해 공감하십니까?",
                value: "answer.q15"
              },
              {
                question: "Q12. 경륜경정의 사회공헌 활동이 진정성 있고 사회에 도움이 된다고 생각하십니까?",
                value: "answer.q16"
              },
              {
                question: "Q13. 경륜경정의 사회공헌 활동이 경륜경정 사업에 대한 긍정적 이미지 형성에 기여하고 있다고 생각하십니까?",
                value: "answer.q17"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "Q14. 공단의 경륜·경정 마케팅은 온라인 실명 건전 구매 활성화에 기여한다.",
                value: "answer.q18"
              },
              {
                question: "Q15. 공단의 경륜·경정 마케팅은 고객 만족도 제고에 기여한다.",
                value: "answer.q19"
              },
              {
                question: "Q16. 공단의 경륜·경정 마케팅은 고객 관계 유지 및 지속 이용에 기여한다.",
                value: "answer.q20"
              },
              {
                question: "Q17. 공단의 경륜·경정 마케팅은 고객 추가 구매 유도에 기여한다.",
                value: "answer.q21"
              },
              {
                question: "Q18. 공단의 경륜·경정 마케팅은 건전한 합법 사업을 독려하고 불법 베팅 사업을 억제하는데 기여한다.",
                value: "answer.q22"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "5/5"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "Q19. 경륜 경주는 신뢰할 수 있다.",
            value: "answer.q23"
          },
          {
            question: "Q20. 경정 경주는 신뢰할 수 있다.",
            value: "answer.q24"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "24일(목)까지. 20문항 설문에 답하면 추첨으로 200명에게 네이버페이 포인트 5,000원을 줘요. 발표는 30일(수) 예정이에요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kh-2026-12-intangible-heritage-survey",
    title: "국가무형유산 공개행사 설문조사 이벤트",
    host: "국가유산진흥원",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdcfxuKmJ8itJIks83kDi3vq2dhWIYpN0KLhF9QLabuEo3EAg/viewform",
    prize: "네이버페이 포인트 2만 원, 400명",
    deadline: "2026-12-24",
    announceDate: "2026-12-29",
    method: "survey",
    fields: [],
    tasks: [
      { text: "구글 폼 설문 끝까지 답하기 (4쪽)", url: "https://docs.google.com/forms/d/e/1FAIpQLSdcfxuKmJ8itJIks83kDi3vq2dhWIYpN0KLhF9QLabuEo3EAg/viewform" },
      { text: "인스타그램 K.CRAFT(@k.heritage.craft) 팔로우", url: "https://www.instagram.com/k.heritage.craft/" },
      { text: "이벤트 게시글에 '참여 완료' 댓글 달기", url: "https://www.instagram.com/p/DhFbs8vkVkB/" },
    ],
    note: "24일(목)까지. 설문, 팔로우, 댓글 세 가지를 다 해야 추첨 대상이에요. 비공개 인스타그램 계정은 빠져요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "bepa-2026-12-best-program-vote",
    title: "2026 부산경제진흥원 BEST 지원사업 투표 이벤트",
    host: "부산경제진흥원",
    url: "https://form.naver.com/response/ACscBoq8Alf",
    prize: "케이크와 커피, 20명",
    deadline: "2026-12-27",
    announceDate: "",
    method: "vote",
    fields: [
      "name",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q2",
          label: "올해 가장 인상 깊었던 부산경제진흥원 지원사업",
          hint: "부산경제진흥원 12월 뉴스레터에서 사업별 성과를 볼 수 있어요.",
          maxLength: 33,
          options: [
            "01. 산단 근로자 문화향유 확대 – 부네치아 낙낙데이",
            "02. 반려동물 친화 파트너스 데이",
            "03. 살려야 한다 민생, 소상공인 매출 300억 원의 반격",
            "04. 청년이 있는 곳으로! 찾아가는 청년사업",
            "05. 청년이 함께 만드는 부산청년주간",
            "06. 지역산업과 일자리를 잇는 맞춤형 고용지원",
            "07. 부산청년 메가(MEGA) 채용박람회",
            "08. 부산기업, 세계로! 해외바이어 수출 상담",
            "09. 중앙부처 공모사업 3관왕 달성"
          ]
        },
        {
          id: "q3_1",
          label: "그 사업을 고른 이유",
          hint: "꼭 2개를 서로 다르게 골라요.",
          maxLength: 32,
          options: [
            "부산 시민의 일상과 삶의 질 향상에 도움이 되는 사업이라서",
            "지역경제 활성화 및 기업·소상공인 성장에 기여해서",
            "청년 지원 및 일자리 창출에 기여해서",
            "사업의 구체적인 성과와 실적이 인상 깊어서",
            "사업의 추진 취지와 사회적 가치에 공감해서",
            "사업의 참신함과 향후 발전 가능성이 기대되어서",
            "사업성과가 이해하기 쉽고 인상 깊게 전달되어서"
          ]
        },
        {
          id: "q3_2",
          label: "고른 이유 2",
          hint: "",
          maxLength: 32,
          options: [
            "부산 시민의 일상과 삶의 질 향상에 도움이 되는 사업이라서",
            "지역경제 활성화 및 기업·소상공인 성장에 기여해서",
            "청년 지원 및 일자리 창출에 기여해서",
            "사업의 구체적인 성과와 실적이 인상 깊어서",
            "사업의 추진 취지와 사회적 가치에 공감해서",
            "사업의 참신함과 향후 발전 가능성이 기대되어서",
            "사업성과가 이해하기 쉽고 인상 깊게 전달되어서"
          ]
        },
        {
          id: "q4",
          label: "부산경제진흥원에 남길 응원 메시지",
          hint: "올해 성과에 대한 응원이나 2027년에 바라는 점을 자유롭게 적어요. 이름, 연락처 같은 개인정보는 적지 않아요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "경품 이벤트 추첨에 참여해요",
          detail: "'네, 경품 이벤트에 참여하겠습니다'로 답해요. '아니요'를 고르면 개인정보 없이 투표만 하고 끝나요."
        },
        {
          label: "부산경제진흥원의 개인정보 수집·이용과 처리 위탁에 동의해요",
          detail: "항목: 이름, 이메일 주소. 목적: 중복 참여 확인, 당첨자 선정과 안내, 경품 발송. 보관: 이벤트 참여 후 1달. 처리 위탁: (주)옹골찬사람들(이벤트 집계, 당첨자 선정, 경품 발송)."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/ACscBoq8Alf",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "2026년 부산경제진흥원의 주요 성과 중 가장 인상 깊었던 지원사업은 무엇인가요?",
                value: "answer.q2"
              },
              {
                question: "해당 지원사업을 BEST 지원사업으로 선택한 이유는 무엇인가요?",
                value: "answer.q3_1"
              },
              {
                question: "해당 지원사업을 BEST 지원사업으로 선택한 이유는 무엇인가요?",
                value: "answer.q3_2"
              },
              {
                question: "부산경제진흥원에 따뜻한 응원의 메시지를 남겨주세요! 💌",
                value: "answer.q4"
              },
              {
                question: "경품 이벤트 추첨에 참여하시겠습니까?",
                value: "text:네, 경품 이벤트에 참여하겠습니다."
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "개인정보 수집 및 위탁 이용 안내에 동의하시나요?",
                value: "text:네, 동의합니다. (이벤트 응모)"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "4/4"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "성함을 입력해 주세요",
            value: "profile.name"
          },
          {
            question: "이메일 주소를 입력해 주세요",
            value: "profile.email"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "27일(일)까지. 올해 가장 좋았던 지원사업에 투표하면 20명을 추첨해 투썸플레이스 케이크와 커피를 줘요. 따로 발표하지 않고 29일(화)에 당첨자에게 이메일로 경품을 보내요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "ebs-2026-12-customer-satisfaction-survey",
    title: "2026 EBS 고객만족도 설문조사",
    host: "한국교육방송공사(EBS)",
    url: "https://www.ebs.co.kr/customer/service/event/progressionofevent/1354589277556",
    prize: "네이버페이 포인트 5,000원, 400명",
    deadline: "2026-12-28",
    announceDate: "2027-01-13",
    method: "survey",
    fields: [],
    tasks: ["EBS 홈페이지 로그인", "이벤트 페이지에서 고객만족도 설문 답하기", "당첨되면 1월 13일~19일에 EBS 홈페이지에서 받을 정보 입력"],
    note: "28일(월)까지. EBS 로그인이 필요해요. 당첨자는 EBS 홈페이지에 공지하고, 1월 19일까지 정보를 넣어야 경품을 보내 줘요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "mof-2026-12-busan-coast-cleanup-vote",
    title: "2027년 부산연안활동 대상지 선정 투표",
    host: "해양수산부",
    url: "https://www.epeople.go.kr/nep/thk/vote/selectVoteDetailPage.npaid?ideaRegNo=1AE-2612-0000438",
    prize: "기프티콘, 10명",
    deadline: "2026-12-29",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    tasks: ["국민생각함에서 2027년 부산 연안 정화활동 대상지 투표", "경품 추첨용 이름과 연락처 적기"],
    note: "29일(화) 밤 12시까지. 투표한 사람 중 10명을 추첨해 기프티콘을 줘요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "aviation-2026-12-homepage-open-comment",
    title: "국립항공박물관 홈페이지 오픈 기념 응원 댓글 이벤트",
    host: "국립항공박물관",
    url: "https://www.aviation.or.kr/kor/51/event",
    prize: "투썸플레이스 아메리카노 모바일 쿠폰, 100명",
    deadline: "2026-12-31",
    deadlineTime: "18:00",
    announceDate: "2027-01-06",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "message",
          label: "새 홈페이지 오픈 축하의 한마디",
          hint: "100자까지 적을 수 있어요. 이름 일부를 가린 채 댓글과 함께 홈페이지에 보여요.",
          multiline: true,
          maxLength: 100
        }
      ],
      consents: [
        {
          label: "국립항공박물관의 개인정보 수집·이용에 동의해요",
          detail: "목적: 이벤트 운영, 당첨자 선정과 경품 발송. 항목: 이름, 휴대전화 번호. 보관: 2026년 12월 21일부터 2027년 1월 31일까지. 이름은 일부 가려져 댓글과 함께 홈페이지에 공개되고, 휴대전화 번호는 공개되지 않아요."
        }
      ],
      recipe: {
        form: "#evForm",
        expect: [
          {
            selector: "#evForm",
            text: "축하의 한마디"
          },
          {
            selector: "#evForm",
            text: "수집 및 이용 목적 : 이벤트 운영, 당첨자 선정 및 경품 발송"
          },
          {
            selector: "#evForm label",
            text: "개인정보 수집 및 이용에 동의합니다. (필수)"
          },
          {
            selector: "#evForm a.btn",
            text: "등록"
          }
        ],
        fields: [
          {
            selector: "#evName",
            value: "profile.name"
          },
          {
            selector: "#evTel",
            value: "profile.phone"
          },
          {
            selector: "#evMsg",
            value: "answer.message"
          }
        ],
        checks: [
          {
            selector: "#evAgree"
          }
        ],
        submit: {
          selector: "a.btn",
          text: "등록"
        }
      }
    },
    note: "31일(목) 오후 6시까지. 새 홈페이지 오픈 축하 댓글을 남기면 추첨으로 100명에게 투썸플레이스 아메리카노 모바일 쿠폰을 줘요. 발표는 1월 6일(수)이에요. 1인 1회만 참여할 수 있고, 이름은 일부 가려져 댓글과 함께 홈페이지에 보여요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "mofa-2026-12-public-data-demand-survey",
    title: "외교부 2026년 공공데이터 대국민 수요조사",
    host: "외교부",
    url: "https://www.epeople.go.kr/nep/thk/qstnr/selectQstnrThinkBoxDetailPage.npaid?ideaRegNo=1AE-2611-0001273",
    prize: "모바일 기프티콘 1만 원, 50명",
    deadline: "2026-12-31",
    announceDate: "2027-01-15",
    method: "survey",
    fields: ["phone"],
    tasks: ["국민생각함에서 외교부가 열었으면 하는 공공데이터 설문 답하기", "마지막 문항에 휴대전화 번호 적기"],
    note: "31일까지. 경품을 받으려면 국민신문고 계정으로 로그인하거나 마지막 문항에 휴대전화 번호를 꼭 적어요. 네이버·다음 등 다른 계정으로 로그인하면 경품을 못 받을 수 있어요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "seoul-2026-12-tonight-seoul-campaign",
    title: "서울시 「오늘밤 서울은?」 온라인 캠페인 이벤트 3종",
    host: "서울특별시",
    url: "https://campaign.daum-kg.net/seoul24open/",
    prize: "치킨·피자 세트, 커피 쿠폰, 편의점 상품권 등, 480명",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "quiz",
    fields: [],
    tasks: ["서울윈터페스티벌 스탬프 투어: 온라인 스탬프 9개 모으기", "오늘밤 서울 사용법", "보드게임으로 즐기는 서울의 밤: 게임으로 야간 명소 알아보기"],
    note: "31일까지. 세 이벤트 참여자 중 480명을 추첨해요. 발표는 1월 8일(금) 오전 11시에 캠페인 페이지에서 해요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "gov-2026-12-polarization-policy-proposal",
    title: "양극화 완화 정책제안 공모",
    host: "정부 양극화 대응 TF",
    url: "https://naver.me/GFsPs0p6",
    applyUrl: "https://form.naver.com/response/Gd9NxO7tNxg",
    prize: "문화상품권 2만 원, 200명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "comment",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q8",
          label: "양극화 완화에서 가장 관심 있는 분야",
          hint: "고른 분야의 정책과제를 이어서 물어요.",
          maxLength: 55,
          options: [
            "대기업·정규직과 중소기업·비정규직 사이의 임금·복지·안전 격차 줄이기",
            "산업의 성장 성과가 협력사·지역 등으로 이어지고, 중소기업도 경쟁력을 키우도록 돕기",
            "청년이 정주하고 소상공인이 안심하고 장사하며 모두가 살고 싶은 지역 만들기",
            "청년·중장년·어르신이 일자리와 생활에서 겪는 어려움을 줄이고 서로의 경험과 능력을 나누도록 돕기",
            "갑작스러운 위기와 돌봄 부족으로 생활이 어려운 사람을 돕고 일을 통해 스스로 생활할 기회를 넓혀주기"
          ]
        },
        {
          id: "q9_1",
          label: "관심 있는 정책과제: 임금·복지·안전 격차",
          hint: "앞에서 이 분야를 골랐을 때만 1개 이상 골라요(여러 개 가능, 서로 다르게). 다른 분야를 골랐으면 비워 둬요.",
          maxLength: 31,
          options: [
            "원하청 상생 모델 발전을 통한 임금·복지·안전 격차 완화",
            "일의 가치·숙련을 반영한 임금체계 개선",
            "플랫폼 노동자·프리랜서 등의 권리 보호"
          ],
          optional: true
        },
        {
          id: "q9_2",
          label: "임금·복지·안전 격차 정책과제 2",
          hint: "",
          maxLength: 31,
          options: [
            "원하청 상생 모델 발전을 통한 임금·복지·안전 격차 완화",
            "일의 가치·숙련을 반영한 임금체계 개선",
            "플랫폼 노동자·프리랜서 등의 권리 보호"
          ],
          optional: true
        },
        {
          id: "q9_3",
          label: "임금·복지·안전 격차 정책과제 3",
          hint: "",
          maxLength: 31,
          options: [
            "원하청 상생 모델 발전을 통한 임금·복지·안전 격차 완화",
            "일의 가치·숙련을 반영한 임금체계 개선",
            "플랫폼 노동자·프리랜서 등의 권리 보호"
          ],
          optional: true
        },
        {
          id: "q10_1",
          label: "관심 있는 정책과제: 산업·기업 격차",
          hint: "앞에서 이 분야를 골랐을 때만 1개 이상 골라요(여러 개 가능, 서로 다르게). 다른 분야를 골랐으면 비워 둬요.",
          maxLength: 36,
          options: [
            "반도체 성장 성과의 온기를 협력사·지역 등으로 확산",
            "전통 제조업 공정 개선·숙련 인력 확보와 중소기업 AI 전환 지원",
            "납품대금 제때·제값 지급 등 대·중소 상생 거래 환경 조성"
          ],
          optional: true
        },
        {
          id: "q10_2",
          label: "산업·기업 격차 정책과제 2",
          hint: "",
          maxLength: 36,
          options: [
            "반도체 성장 성과의 온기를 협력사·지역 등으로 확산",
            "전통 제조업 공정 개선·숙련 인력 확보와 중소기업 AI 전환 지원",
            "납품대금 제때·제값 지급 등 대·중소 상생 거래 환경 조성"
          ],
          optional: true
        },
        {
          id: "q10_3",
          label: "산업·기업 격차 정책과제 3",
          hint: "",
          maxLength: 36,
          options: [
            "반도체 성장 성과의 온기를 협력사·지역 등으로 확산",
            "전통 제조업 공정 개선·숙련 인력 확보와 중소기업 AI 전환 지원",
            "납품대금 제때·제값 지급 등 대·중소 상생 거래 환경 조성"
          ],
          optional: true
        },
        {
          id: "q11_1",
          label: "관심 있는 정책과제: 지역 격차",
          hint: "앞에서 이 분야를 골랐을 때만 1개 이상 골라요(여러 개 가능, 서로 다르게). 다른 분야를 골랐으면 비워 둬요.",
          maxLength: 65,
          options: [
            "청년이 정주하는 지방 기회 도시 만들기(5극 3특 지역 전략산업 연계 일자리 창출 및 주거·교육·의료·돌봄 등 확충)",
            "지방정부 주도의 지역 맞춤형 소득·자립 기반 및 기본 생활 서비스 보장",
            "소상공인 경쟁력 제고, 사회안전망 강화, 지역 소비·상권 활성화"
          ],
          optional: true
        },
        {
          id: "q11_2",
          label: "지역 격차 정책과제 2",
          hint: "",
          maxLength: 65,
          options: [
            "청년이 정주하는 지방 기회 도시 만들기(5극 3특 지역 전략산업 연계 일자리 창출 및 주거·교육·의료·돌봄 등 확충)",
            "지방정부 주도의 지역 맞춤형 소득·자립 기반 및 기본 생활 서비스 보장",
            "소상공인 경쟁력 제고, 사회안전망 강화, 지역 소비·상권 활성화"
          ],
          optional: true
        },
        {
          id: "q11_3",
          label: "지역 격차 정책과제 3",
          hint: "",
          maxLength: 65,
          options: [
            "청년이 정주하는 지방 기회 도시 만들기(5극 3특 지역 전략산업 연계 일자리 창출 및 주거·교육·의료·돌봄 등 확충)",
            "지방정부 주도의 지역 맞춤형 소득·자립 기반 및 기본 생활 서비스 보장",
            "소상공인 경쟁력 제고, 사회안전망 강화, 지역 소비·상권 활성화"
          ],
          optional: true
        },
        {
          id: "q12_1",
          label: "관심 있는 정책과제: 세대 격차",
          hint: "앞에서 이 분야를 골랐을 때만 1개 이상 골라요(여러 개 가능, 서로 다르게). 다른 분야를 골랐으면 비워 둬요.",
          maxLength: 36,
          options: [
            "청년의 취업·주거비 부담 완화·자산형성 지원으로 자립기반 강화",
            "중장년의 경험과 청년의 디지털 역량 등을 결합한 세대 동행 일자리",
            "어르신의 지역 내 돌봄·진료·금융·디지털 등 이용 편의·안전 제고",
            "국민의 AI 활용 역량과 생활정보·공공서비스 이용 편의 제고"
          ],
          optional: true
        },
        {
          id: "q12_2",
          label: "세대 격차 정책과제 2",
          hint: "",
          maxLength: 36,
          options: [
            "청년의 취업·주거비 부담 완화·자산형성 지원으로 자립기반 강화",
            "중장년의 경험과 청년의 디지털 역량 등을 결합한 세대 동행 일자리",
            "어르신의 지역 내 돌봄·진료·금융·디지털 등 이용 편의·안전 제고",
            "국민의 AI 활용 역량과 생활정보·공공서비스 이용 편의 제고"
          ],
          optional: true
        },
        {
          id: "q12_3",
          label: "세대 격차 정책과제 3",
          hint: "",
          maxLength: 36,
          options: [
            "청년의 취업·주거비 부담 완화·자산형성 지원으로 자립기반 강화",
            "중장년의 경험과 청년의 디지털 역량 등을 결합한 세대 동행 일자리",
            "어르신의 지역 내 돌봄·진료·금융·디지털 등 이용 편의·안전 제고",
            "국민의 AI 활용 역량과 생활정보·공공서비스 이용 편의 제고"
          ],
          optional: true
        },
        {
          id: "q13_1",
          label: "관심 있는 정책과제: 위기·돌봄 격차",
          hint: "앞에서 이 분야를 골랐을 때만 1개 이상 골라요(여러 개 가능, 서로 다르게). 다른 분야를 골랐으면 비워 둬요.",
          maxLength: 39,
          options: [
            "위기가구 빈곤 예방 및 취약계층 생계·노후보장",
            "근로 유인 제고와 소득·자산 형성을 통한 취약계층 자립 촉진",
            "돌봄 공백 해소, 돌봄 취약지 인프라 확충 및 질 좋은 돌봄일자리 확대"
          ],
          optional: true
        },
        {
          id: "q13_2",
          label: "위기·돌봄 격차 정책과제 2",
          hint: "",
          maxLength: 39,
          options: [
            "위기가구 빈곤 예방 및 취약계층 생계·노후보장",
            "근로 유인 제고와 소득·자산 형성을 통한 취약계층 자립 촉진",
            "돌봄 공백 해소, 돌봄 취약지 인프라 확충 및 질 좋은 돌봄일자리 확대"
          ],
          optional: true
        },
        {
          id: "q13_3",
          label: "위기·돌봄 격차 정책과제 3",
          hint: "",
          maxLength: 39,
          options: [
            "위기가구 빈곤 예방 및 취약계층 생계·노후보장",
            "근로 유인 제고와 소득·자산 형성을 통한 취약계층 자립 촉진",
            "돌봄 공백 해소, 돌봄 취약지 인프라 확충 및 질 좋은 돌봄일자리 확대"
          ],
          optional: true
        },
        {
          id: "q14",
          label: "앞에서 고른 정책과제에 대한 아이디어나 보완할 점",
          hint: "자유롭게 적어요. 적을 내용이 없으면 '없음'으로 적어요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "q44",
          label: "직접 겪은 격차·불평등·양극화 사례",
          hint: "없으면 '없음'으로 적어요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "q45",
          label: "정책으로 추진하면 좋을 아이디어",
          hint: "없으면 '없음'으로 적어요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "q66",
          label: "만 나이",
          hint: "",
          maxLength: 6,
          options: [
            "15~18세",
            "19~24세",
            "25~29세",
            "30~34세",
            "35~39세",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "q30",
          label: "성별",
          hint: "",
          maxLength: 2,
          options: [
            "남성",
            "여성",
            "기타"
          ],
          personal: true
        },
        {
          id: "q3",
          label: "사는 지역",
          hint: "",
          maxLength: 19,
          options: [
            "수도권(서울, 인천, 경기)",
            "중부권(대전, 세종, 충북, 충남)",
            "동남권(부산, 울산, 경남)",
            "호남권(광주, 전남)",
            "대경권(대구, 경북)",
            "강원특별자치도",
            "전북특별자치도",
            "제주특별자치도"
          ],
          personal: true
        },
        {
          id: "q6",
          label: "현재 경제활동 상태",
          hint: "일하고 있으면 사업체 종사자 수를 이어서 물어요.",
          maxLength: 67,
          options: [
            "상용근로자(고용계약기간이 1년 이상이거나 기간의 정함이 없는 근로자)",
            "임시·일용근로자(고용계약기간이 1년 미만이거나 일 단위로 고용되는 근로자)",
            "자영업자·사업주·프리랜서 등(사업체를 운영하거나 독립적으로 일하는 사람, 특수고용·플랫폼 종사자 및 무급가족종사자 포함)",
            "구직자(현재 일자리를 찾고 있는 사람)",
            "현재 일자리가 없으며 구직활동도 하지 않는 사람(학생, 전업주부, 은퇴자 등)"
          ],
          personal: true
        },
        {
          id: "q23",
          label: "일하는(운영하는) 사업체의 전체 종사자 수",
          hint: "상용·임시·일용 근로자나 자영업자·프리랜서일 때만 답해요. 아니면 비워 둬요.",
          maxLength: 15,
          options: [
            "5인 미만",
            "5인 이상 30인 미만",
            "30인 이상 100인 미만",
            "100인 이상 300인 미만",
            "300인 이상",
            "잘 모름"
          ],
          personal: true,
          optional: true
        }
      ],
      consents: [
        {
          label: "경품 응모를 위한 개인정보 수집·이용에 동의해요",
          detail: "항목: 경품 발송에 필요한 정보(휴대전화 번호 등). 목적: 경품 추첨과 발송. 보관: 경품 발송이 끝나면 바로 파기. 만 14세 미만은 응모할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/Gd9NxO7tNxg",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "우리 사회의 양극화 완화와 관련하여 가장 관심 있으신 분야는 어떻게 되십니까?",
                value: "answer.q8"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "대기업·정규직과 중소기업·비정규직 사이의 임금·복지·안전 격차를 줄이기 위해 관심 있는 정책과제는 어떤 것입",
                value: "answer.q9_1",
                optional: true
              },
              {
                question: "대기업·정규직과 중소기업·비정규직 사이의 임금·복지·안전 격차를 줄이기 위해 관심 있는 정책과제는 어떤 것입",
                value: "answer.q9_2",
                optional: true
              },
              {
                question: "대기업·정규직과 중소기업·비정규직 사이의 임금·복지·안전 격차를 줄이기 위해 관심 있는 정책과제는 어떤 것입",
                value: "answer.q9_3",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "산업의 성장 성과가 협력사·지역 등으로 이어지고, 중소기업도 경쟁력을 키우도록 돕기 위해 관심 있는 정책과제",
                value: "answer.q10_1",
                optional: true
              },
              {
                question: "산업의 성장 성과가 협력사·지역 등으로 이어지고, 중소기업도 경쟁력을 키우도록 돕기 위해 관심 있는 정책과제",
                value: "answer.q10_2",
                optional: true
              },
              {
                question: "산업의 성장 성과가 협력사·지역 등으로 이어지고, 중소기업도 경쟁력을 키우도록 돕기 위해 관심 있는 정책과제",
                value: "answer.q10_3",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "청년이 정주하고 소상공인이 안심하고 장사하며 모두가 살고 싶은 지역을 만들기 위해 관심 있는 정책과제는 어떤",
                value: "answer.q11_1",
                optional: true
              },
              {
                question: "청년이 정주하고 소상공인이 안심하고 장사하며 모두가 살고 싶은 지역을 만들기 위해 관심 있는 정책과제는 어떤",
                value: "answer.q11_2",
                optional: true
              },
              {
                question: "청년이 정주하고 소상공인이 안심하고 장사하며 모두가 살고 싶은 지역을 만들기 위해 관심 있는 정책과제는 어떤",
                value: "answer.q11_3",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "청년·중장년·어르신이 일자리와 생활에서 겪는 어려움을 줄이고 서로의 경험과 능력을 나누도록 돕기 위해 관심 ",
                value: "answer.q12_1",
                optional: true
              },
              {
                question: "청년·중장년·어르신이 일자리와 생활에서 겪는 어려움을 줄이고 서로의 경험과 능력을 나누도록 돕기 위해 관심 ",
                value: "answer.q12_2",
                optional: true
              },
              {
                question: "청년·중장년·어르신이 일자리와 생활에서 겪는 어려움을 줄이고 서로의 경험과 능력을 나누도록 돕기 위해 관심 ",
                value: "answer.q12_3",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "7/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "갑작스러운 위기와 돌봄 부족으로 생활이 어려운 사람을 돕고 일을 통해 스스로 생활할 기회를 넓혀주기 위해 관",
                value: "answer.q13_1",
                optional: true
              },
              {
                question: "갑작스러운 위기와 돌봄 부족으로 생활이 어려운 사람을 돕고 일을 통해 스스로 생활할 기회를 넓혀주기 위해 관",
                value: "answer.q13_2",
                optional: true
              },
              {
                question: "갑작스러운 위기와 돌봄 부족으로 생활이 어려운 사람을 돕고 일을 통해 스스로 생활할 기회를 넓혀주기 위해 관",
                value: "answer.q13_3",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "8/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "앞에서 선택한 정책과제에 대한 아이디어나 보완할 점이 있으시면 작성해주십시오.",
                value: "answer.q14"
              },
              {
                question: "직접 겪은 격차·불평등·양극화 사례가 있으시면 작성해주십시오.",
                value: "answer.q44"
              },
              {
                question: "정책으로 추진하면 좋을만한 아이디어가 있으시면 작성해주십시오.",
                value: "answer.q45"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "9/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "귀하의 만 나이는 어떻게 되십니까?",
                value: "answer.q66"
              },
              {
                question: "귀하의 성별은 어떻게 되십니까?",
                value: "answer.q30"
              },
              {
                question: "귀하의 거주 지역은 어떻게 되십니까?",
                value: "answer.q3"
              },
              {
                question: "현재 귀하의 경제활동 상태는 무엇입니까?",
                value: "answer.q6"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "10/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "귀하가 현재 일하는(운영하는) 사업체의 전체 종사자 수는 어떻게 되십니까?",
                value: "answer.q23",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "11/11"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          }
        ],
        fields: [
          {
            question: "경품 수령을 원하시는 경우 아래 개인정보 수집·이용에 동의해 주십시오",
            value: "text:동의함"
          },
          {
            question: "경품 응모를 원하시는 경우 개인 휴대전화 번호를 남겨주시기 바랍니다.",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "31일(목) 밤 12시까지. 양극화를 줄일 방법에 대한 의견을 내면 추첨으로 200명에게 문화상품권 2만 원을 줘요. 1인 1회만 참여할 수 있고, 여러 번 내면 추첨에서 빠져요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "khs-2026-12-natural-heritage-of-year-vote",
    title: "2027 국민과 함께하는 '올해의 자연유산' 선정 투표",
    host: "국가유산청",
    url: "https://www.epeople.go.kr/nep/thk/qstnr/selectQstnrThinkBoxDetailPage.npaid?ideaRegNo=1AE-2612-0000802",
    prize: "1만 원 상당 모바일 상품권, 30명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "vote",
    fields: [],
    tasks: ["국민생각함에서 부산·경남 지역 자연유산(천연기념물, 명승) 중 올해의 자연유산 투표"],
    note: "12월 31일(목) 자정까지. 국민생각함에서 2027년 '올해의 자연유산' 후보 중 가보고 싶은 곳을 5개 이상 고르고 이름·연락처를 남기면 추첨으로 30명에게 1만 원 모바일 상품권을 줘요. 대한민국 국민 누구나 참여할 수 있고, 실명과 본인 명의 연락처를 적어야 경품을 받을 수 있어요.",
    verifiedAt: "2026-12-23",
  },
  {
    id: "nmf-2026-homepage-survey",
    title: "2026년도 국립박물관문화재단 누리집 만족도 조사",
    host: "국립박물관문화재단",
    url: "https://form.naver.com/response/A2bCh8gFUVm",
    prize: "커피 기프티콘 (인원 미공개)",
    deadline: "2026-12-27",
    deadlineTime: "23:00",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "route",
          label: "누리집 방문 경로",
          hint: "",
          maxLength: 20,
          options: [
            "포털사이트 검색",
            "직접 주소 입력",
            "SNS를 통해",
            "지인의 추천"
          ]
        },
        {
          id: "freq",
          label: "누리집 이용 빈도",
          hint: "처음이면 '첫 방문'을 골라 주세요.",
          maxLength: 20,
          options: [
            "첫 방문",
            "주 2~3회 이상",
            "월 1~2회 이상",
            "거의 이용하지 않는다",
            "거의 매일 이용한다"
          ]
        },
        {
          id: "purpose",
          label: "누리집에서 가장 관심 있게 보는 콘텐츠",
          hint: "",
          maxLength: 30,
          options: [
            "공지사항(채용, 공고 등)",
            "보도자료",
            "소식지(뉴스레터)",
            "경영공시",
            "고객센터(1:1문의하기)",
            "박물관상품(뮷즈)",
            "공연(극장 용)",
            "전시",
            "레스토랑/카페"
          ]
        },
        {
          id: "useful",
          label: "누리집 콘텐츠가 유익하고 도움이 된다",
          hint: "누리집(www.nmf.or.kr)을 둘러본 느낌대로 골라 주세요. 이런 질문이 11개예요.",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "fun",
          label: "누리집 콘텐츠가 흥미롭다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "fresh",
          label: "최신 정보를 잘 반영한다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "trust",
          label: "정보가 정확하고 믿을 만하다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "unique",
          label: "다른 기관 누리집과 차별화된 특색이 있다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "design",
          label: "디자인과 구성 만족도",
          hint: "",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "easy",
          label: "누리집을 이용하기 편리하다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "overall",
          label: "누리집 전반 만족도",
          hint: "",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "role",
          label: "재단의 역할과 주요 사업을 잘 보여 준다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "revisit",
          label: "다시 방문해 이용할 생각이 있다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "recommend",
          label: "주변에 추천할 생각이 있다",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "improve",
          label: "누리집에서 가장 개선이 필요한 부분",
          hint: "짧게 적어 주세요.",
          maxLength: 200
        },
        {
          id: "etc",
          label: "그 밖에 제안하고 싶은 의견",
          hint: "없으면 '없음'이라고 적어도 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 20,
          options: [
            "남성",
            "여성",
            "응답하고 싶지 않음"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "",
          maxLength: 20,
          options: [
            "서울/인천/경기",
            "대전/세종/충청",
            "대구/경북",
            "부산/울산/경남",
            "광주/전라",
            "강원/제주",
            "해외"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "국립박물관문화재단의 개인정보 수집·이용에 동의해요",
          detail: "목적: 만족도 조사 이벤트 선물 발송과 구독자 확인. 항목: 성명, 휴대전화번호 등. 보관: 상품 발송 후 1개월. 동의하지 않으면 선물을 받을 수 없어요."
        }
      ],
      recipe: {
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "누리집 방문 경로는 무엇입니까?"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "가장 개선이 필요하다고 생각하는 부분은 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "누리집 방문 경로는 무엇입니까?",
                value: "answer.route"
              },
              {
                question: "누리집을 얼마나 자주 이용하십니까?",
                value: "answer.freq"
              },
              {
                question: "가장 관심 있게 보는 콘텐츠는 무엇입니까?",
                value: "answer.purpose"
              },
              {
                question: "콘텐츠가 유익하고 도움이 된다고",
                value: "answer.useful"
              },
              {
                question: "콘텐츠가 흥미롭고 관심을 끈다고",
                value: "answer.fun"
              },
              {
                question: "최신 정보를 적절하게 반영하고",
                value: "answer.fresh"
              },
              {
                question: "정보가 정확하고 신뢰할 수 있다고",
                value: "answer.trust"
              },
              {
                question: "차별화되는 특색과 독창성을",
                value: "answer.unique"
              },
              {
                question: "디자인 및 구성에 얼마나 만족",
                value: "answer.design"
              },
              {
                question: "누리집을 이용하기 편리하다고",
                value: "answer.easy"
              },
              {
                question: "기관 누리집에 전반적으로 얼마나 만족",
                value: "answer.overall"
              },
              {
                question: "역할과 주요 사업을 적절하게 반영",
                value: "answer.role"
              },
              {
                question: "다시 방문하여 이용할 의향",
                value: "answer.revisit"
              },
              {
                question: "주변 사람에게 추천할 의향",
                value: "answer.recommend"
              },
              {
                question: "가장 개선이 필요하다고 생각하는 부분은 무엇입니까?",
                value: "answer.improve"
              },
              {
                question: "기타 필요한 사항이나 추가로 제안하고 싶은 의견",
                value: "answer.etc"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        url: "https://form.naver.com/response/A2bCh8gFUVm",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "귀하의 성별은 무엇입니까?",
            value: "answer.gender"
          },
          {
            question: "귀하의 연령은 어떻게 되십니까?",
            value: "answer.age"
          },
          {
            question: "귀하의 거주 지역은 어디입니까?",
            value: "answer.region"
          },
          {
            question: "당첨 시 연락받으실 성함",
            value: "profile.name"
          },
          {
            question: "당첨 시 연락받으실 연락처",
            value: "profile.phone"
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "설문에 응답해주셔서 감사합니다"
        }
      }
    },
    note: "27일(일) 밤 11시까지. 참여한 사람 중 추첨으로 커피 기프티콘을 줘요(인원은 안내가 없어요). 당첨자에게만 따로 연락해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "komacon-2027-sns-wish-survey",
    title: "2027년 한국만화영상진흥원 SNS에 바라는 점은?",
    host: "한국만화영상진흥원",
    url: "https://form.naver.com/response/OpDyFxnDr2",
    prize: "아메리카노 커피 쿠폰, 20명",
    deadline: "2026-12-27",
    announceDate: "2026-12-29",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "aware",
          label: "한국만화영상진흥원 SNS를 알고 있었나요?",
          hint: "",
          maxLength: 30,
          options: [
            "네. 알고 있었어요.",
            "이번 이벤트를 통해 처음 알게 되었어요."
          ],
          personal: true
        },
        {
          id: "channel",
          label: "이용하거나 팔로우하는 진흥원 SNS 채널",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요. 없으면 '팔로우 하고있지 않음'.",
          maxLength: 20,
          options: [
            "인스타그램",
            "페이스북",
            "X(트위터)",
            "네이버 블로그",
            "유튜브",
            "팔로우 하고있지 않음"
          ],
          personal: true
        },
        {
          id: "content1",
          label: "가장 보고 싶은 콘텐츠",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 2개까지, 서로 다른 것으로 골라요.",
          maxLength: 40,
          options: [
            "웹툰·만화 신작 및 추천 작품 소개",
            "만화가·웹툰 작가 인터뷰 및 작업 이야기",
            "공모전·지원사업·창작자 지원 정보",
            "한국만화박물관 및 만화문화 관련 소식",
            "만화·웹툰 산업 트렌드 및 유용한 정보"
          ]
        },
        {
          id: "content2",
          label: "가장 보고 싶은 콘텐츠 2",
          hint: "비워도 돼요.",
          maxLength: 40,
          options: [
            "웹툰·만화 신작 및 추천 작품 소개",
            "만화가·웹툰 작가 인터뷰 및 작업 이야기",
            "공모전·지원사업·창작자 지원 정보",
            "한국만화박물관 및 만화문화 관련 소식",
            "만화·웹툰 산업 트렌드 및 유용한 정보"
          ],
          optional: true
        },
        {
          id: "format",
          label: "선호하는 콘텐츠 형식",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "한눈에 보기 좋은 카드뉴스·인포그래픽",
            "짧고 재미있는 릴스·숏폼 영상",
            "자세하고 유익한 블로그형 글",
            "인터뷰·브이로그 등 생생한 영상",
            "사진 중심의 현장 스케치"
          ]
        },
        {
          id: "improve",
          label: "진흥원 SNS에서 개선되었으면 하는 점",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "idea",
          label: "2027년에 꼭 보고 싶은 콘텐츠나 아이디어",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "cheer",
          label: "진흥원 SNS에 전하고 싶은 응원이나 의견",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "한국만화영상진흥원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 바로 파기. 동의하지 않으면 참여가 제한될 수 있어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: 한국만화영상진흥원, 인바이드(이벤트 진행과 경품 발송 위탁). 목적: 이벤트 진행과 당첨 안내. 항목: 연락처. 보관: 당첨자 발표 후 바로 파기."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/OpDyFxnDr2",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "한국만화영상진흥원 SNS를 알고 계시나요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "이벤트 당첨 안내를 위한 전화번호를 입력해 주세요."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "한국만화영상진흥원 SNS를 알고 계시나요?",
            value: "answer.aware"
          },
          {
            question: "팔로우하고 있는 한국만화영상진흥원 SNS 채널은",
            value: "answer.channel"
          },
          {
            question: "가장 보고 싶은 콘텐츠는 무엇인가요?",
            value: "answer.content1"
          },
          {
            question: "가장 보고 싶은 콘텐츠는 무엇인가요?",
            value: "answer.content2",
            optional: true
          },
          {
            question: "어떤 형식의 콘텐츠를 선호하시나요?",
            value: "answer.format"
          },
          {
            question: "개선되었으면 하는 점은 무엇인가요?",
            value: "answer.improve"
          },
          {
            question: "새롭게 시도했으면 하는 아이디어가 있다면",
            value: "answer.idea"
          },
          {
            question: "전하고 싶은 응원이나 의견이 있다면",
            value: "answer.cheer"
          },
          {
            question: "이벤트 당첨 안내를 위한 전화번호를 입력해 주세요.",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-10-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-11-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "27일(일) 밤 12시까지. 참여한 사람 중 20명을 추첨해 아메리카노 쿠폰을 줘요. 당첨자는 29일 따로 안내해요. 진흥원 공식 SNS에 들러 보라고 하지만 팔로우 인증은 없어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "gie-mudolssi-webzine-2026-survey",
    title: "웹진 「무돌씨의 마르지 않는 샘」 만족도조사 이벤트",
    host: "광주인재평생교육진흥원",
    url: "https://form.naver.com/response/KPHI7f3KADj",
    prize: "배달의민족 5만 원 10명, 올리브영 1만 원 10명, 커피 쿠폰 200명",
    deadline: "2027-01-05",
    deadlineTime: "23:30",
    announceDate: "2027-01-11",
    method: "survey",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 20,
          options: [
            "남성",
            "여성",
            "응답을 원하지 않음"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "",
          maxLength: 10,
          options: [
            "광주 지역",
            "전남 지역",
            "그 외 지역"
          ],
          personal: true
        },
        {
          id: "joined",
          label: "광주인재평생교육진흥원 사업·프로그램 참여 경험",
          hint: "",
          maxLength: 10,
          options: [
            "참여 경험 있음",
            "참여 경험 없음"
          ],
          personal: true
        },
        {
          id: "route",
          label: "웹진을 알게 된 경로",
          hint: "",
          maxLength: 40,
          options: [
            "광주인재평생교육진흥원 홈페이지",
            "광주인재평생교육진흥원 SNS(인스타그램, 페이스북 등)",
            "포털사이트 검색",
            "온라인 이벤트",
            "오프라인 이벤트",
            "지인의 추천"
          ]
        },
        {
          id: "freq",
          label: "웹진을 얼마나 자주 보나요?",
          hint: "처음 봤다면 '이번 설문조사를 통해 처음 열람'.",
          maxLength: 30,
          options: [
            "매호 열람(5회)",
            "자주 열람(3~4회)",
            "가끔 열람(1~2회)",
            "이번 설문조사를 통해 처음 열람"
          ],
          personal: true
        },
        {
          id: "why",
          label: "웹진을 구독하는 이유",
          hint: "구독하지 않았다면 '웹진을 구독한 경험 없음'.",
          maxLength: 40,
          options: [
            "평생교육에 관심이 있어서",
            "업무와 관련된 분야의 정보를 얻기 위해",
            "지역의 다양한 소식과 정보를 얻기 위해",
            "참여 코너(이벤트 등)가 좋아서",
            "웹진을 구독한 경험 없음"
          ],
          personal: true
        },
        {
          id: "count",
          label: "한 호에 실리는 콘텐츠 수가 적절하다",
          hint: "1(전혀 그렇지 않다)부터 5(매우 그렇다)까지 골라 주세요. 이런 질문이 10개예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "quality",
          label: "콘텐츠 품질에 만족한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "useful",
          label: "제공하는 정보가 유용하다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "read",
          label: "글자 크기, 문단 구성이 읽기 편하다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "design",
          label: "디자인과 레이아웃에 만족한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "find",
          label: "원하는 정보를 쉽게 찾을 수 있다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "cycle",
          label: "지금 발행 주기(연 5회)가 적절하다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "letter",
          label: "뉴스레터로 발행 소식을 알리는 방식에 만족한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "interest",
          label: "웹진 덕분에 평생교육에 관심이 높아졌다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "overall",
          label: "웹진에 전반적으로 만족한다",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "format",
          label: "선호하는 웹진 발행 형식",
          hint: "",
          maxLength: 40,
          options: [
            "eBook형 : 책자처럼 페이지를 넘기며 열람 (*현행)",
            "웹페이지형 : 홈페이지에서 기사별로 열람"
          ]
        },
        {
          id: "cycle2",
          label: "적절한 발행 주기",
          hint: "",
          maxLength: 30,
          options: [
            "매월 1회(연 12회)",
            "격월 1회(연 5회) (*현행)",
            "분기별 1회(연 4회)",
            "반기별 1회(연 2회)"
          ]
        },
        {
          id: "notice",
          label: "발행 소식을 받고 싶은 방법",
          hint: "",
          maxLength: 40,
          options: [
            "이메일 뉴스레터 (*현행)",
            "카카오톡 채널 메시지",
            "문자메시지",
            "SNS 게시글",
            "별도 알림 없이 홈페이지에서 직접 열람"
          ]
        },
        {
          id: "topic1",
          label: "앞으로 중점적으로 다뤘으면 하는 콘텐츠",
          hint: "폼은 3개까지 고를 수 있어요. 여기서도 3개까지, 서로 다른 것으로 골라요. 2번째부터는 비워도 돼요.",
          maxLength: 40,
          options: [
            "전남광주 평생교육 정책",
            "전남광주인재평생교육진흥원 주요 사업 및 기관 소식",
            "지역별 평생교육 기관 및 학습공간 소개",
            "평생교육 프로그램 및 수강생 모집 정보",
            "평생교육이용권 등 교육복지 및 지원사업 안내",
            "평생학습 우수사례 및 학습자 인터뷰",
            "평생교육 전문가 칼럼 및 최신 교육 동향",
            "지역인재 육성 및 장학사업 관련 정보",
            "구독자 참여형 콘텐츠(퀴즈, 이벤트, 사연 등)"
          ]
        },
        {
          id: "topic2",
          label: "중점 콘텐츠 2",
          hint: "",
          maxLength: 40,
          options: [
            "전남광주 평생교육 정책",
            "전남광주인재평생교육진흥원 주요 사업 및 기관 소식",
            "지역별 평생교육 기관 및 학습공간 소개",
            "평생교육 프로그램 및 수강생 모집 정보",
            "평생교육이용권 등 교육복지 및 지원사업 안내",
            "평생학습 우수사례 및 학습자 인터뷰",
            "평생교육 전문가 칼럼 및 최신 교육 동향",
            "지역인재 육성 및 장학사업 관련 정보",
            "구독자 참여형 콘텐츠(퀴즈, 이벤트, 사연 등)"
          ],
          optional: true
        },
        {
          id: "topic3",
          label: "중점 콘텐츠 3",
          hint: "",
          maxLength: 40,
          options: [
            "전남광주 평생교육 정책",
            "전남광주인재평생교육진흥원 주요 사업 및 기관 소식",
            "지역별 평생교육 기관 및 학습공간 소개",
            "평생교육 프로그램 및 수강생 모집 정보",
            "평생교육이용권 등 교육복지 및 지원사업 안내",
            "평생학습 우수사례 및 학습자 인터뷰",
            "평생교육 전문가 칼럼 및 최신 교육 동향",
            "지역인재 육성 및 장학사업 관련 정보",
            "구독자 참여형 콘텐츠(퀴즈, 이벤트, 사연 등)"
          ],
          optional: true
        },
        {
          id: "fix",
          label: "가장 먼저 개선되었으면 하는 점",
          hint: "",
          maxLength: 40,
          options: [
            "콘텐츠의 다양성 확대",
            "콘텐츠의 품질 및 정보의 전문성 향상",
            "신속한 정보 제공",
            "디자인 및 레이아웃 개선",
            "모바을 환경에서의 가독성 개선",
            "콘텐츠 검색 및 열람 편의성 향상",
            "독자 참여 및 소통 기회 확대",
            "웹진 홍보 및 접근성 강화",
            "특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "mix",
          label: "통합 이후 콘텐츠 구성 방식",
          hint: "",
          maxLength: 40,
          options: [
            "한 호에 전남과 광주의 콘텐츠를 균형 있게 구성",
            "특정 지역의 소식을 호별로 집중 조명하여 구성"
          ]
        },
        {
          id: "local",
          label: "통합 이후 지역별 정보를 받고 싶은 방식",
          hint: "",
          maxLength: 50,
          options: [
            "통합형 : 지역 구분 없이 전남광주 전체 소식을 한눈에 열람",
            "지역 구분형: 전남과 광주의 소식을 구분하여 열람",
            "지역 선택형: 관심 지역의 소식을 선택하여 열람"
          ]
        },
        {
          id: "etc",
          label: "그 밖의 제안이나 건의",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "만족도조사 이벤트 참여에 '예'로 답해요",
          detail: "'아니요'를 고르면 경품 추첨 없이 설문이 끝나요."
        },
        {
          label: "광주인재평생교육진흥원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 이벤트 종료 30일 후까지. 이메일은 웹진 뉴스레터 발송용으로 함께 받아요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)상상오. 목적: 이벤트 진행과 당첨자 안내. 항목: 이름, 연락처. 보관: 이벤트 종료 30일 후까지."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/KPHI7f3KADj",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "웹진 「무돌씨의 마르지 않는 샘」을 알게 된 경로를 선택해 주세요."
              }
            ],
            fields: [
              {
                question: "귀하의 성별을 선택해 주세요.",
                value: "answer.gender"
              },
              {
                question: "귀하의 연령을 선택해 주세요.",
                value: "answer.age"
              },
              {
                question: "귀하의 거주 지역은 어디입니까?",
                value: "answer.region"
              },
              {
                question: "사업 및 프로그램에 참여한 경험이 있습니까?",
                value: "answer.joined"
              },
              {
                question: "알게 된 경로를 선택해 주세요.",
                value: "answer.route"
              },
              {
                question: "얼마나 자주 열람하십니까?",
                value: "answer.freq"
              },
              {
                question: "구독하는 이유를 선택해 주세요.",
                value: "answer.why"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "웹진에 대해 전반적으로 만족한다"
              }
            ],
            fields: [
              {
                question: "웹진 한 호에 수록되는 콘텐츠 수는 적절하다",
                value: "answer.count"
              },
              {
                question: "웹진에 수록된 콘텐츠의 품질에 만족한다",
                value: "answer.quality"
              },
              {
                question: "웹진에서 제공하는 정보는 유용하다",
                value: "answer.useful"
              },
              {
                question: "글자 크기, 문단 구성 등이 적절하여 읽기 편하다",
                value: "answer.read"
              },
              {
                question: "웹진의 전반적인 디자인 및 레이아웃에 만족한다",
                value: "answer.design"
              },
              {
                question: "원하는 정보나 콘텐츠를 쉽게 찾을 수 있다",
                value: "answer.find"
              },
              {
                question: "현행 웹진 발행 주기(연 5회)는 적절하다",
                value: "answer.cycle"
              },
              {
                question: "뉴스레터를 통한 발행 소식 전달 방식에 만족한다",
                value: "answer.letter"
              },
              {
                question: "웹진을 통해 평생교육에 대한 관심이 높아졌다",
                value: "answer.interest"
              },
              {
                question: "웹진에 대해 전반적으로 만족한다",
                value: "answer.overall"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "웹진 발행 형식 중 선호하는 방식을 선택해 주세요."
              }
            ],
            fields: [
              {
                question: "웹진 발행 형식 중 선호하는 방식을",
                value: "answer.format"
              },
              {
                question: "적절한 발행 주기는 어느 정도라고",
                value: "answer.cycle2"
              },
              {
                question: "발행 소식을 어떤 방법으로 받아보고",
                value: "answer.notice"
              },
              {
                question: "중점적으로 다루었으면 하는 콘텐츠는",
                value: "answer.topic1"
              },
              {
                question: "중점적으로 다루었으면 하는 콘텐츠는",
                value: "answer.topic2",
                optional: true
              },
              {
                question: "중점적으로 다루었으면 하는 콘텐츠는",
                value: "answer.topic3",
                optional: true
              },
              {
                question: "우선적으로 개선되었으면 하는 사항은",
                value: "answer.fix"
              },
              {
                question: "통합 이후 웹진의 콘텐츠 구성은",
                value: "answer.mix"
              },
              {
                question: "지역별 정보를 어떠한 방식으로",
                value: "answer.local"
              },
              {
                question: "기타 제안이나 건의사항이 있으시면",
                value: "answer.etc",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/5"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "만족도조사 이벤트에 참여하시겠습니까?"
              }
            ],
            fields: [
              {
                question: "만족도조사 이벤트에 참여하시겠습니까?",
                value: "text:예"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "5/5"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "웹진 뉴스레터 발송을 위한 이메일을 입력해 주세요."
          }
        ],
        fields: [
          {
            question: "성함을 입력해 주세요.",
            value: "profile.name"
          },
          {
            question: "연락처를 입력해 주세요.",
            value: "profile.phone"
          },
          {
            question: "이메일을 입력해 주세요.",
            value: "profile.email"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-55-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-56-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 5일(화) 밤 11시 30분까지. 추첨으로 220명(배달의민족 5만 원 10명, 올리브영 1만 원 10명, 커피 쿠폰 200명)에게 줘요. 당첨자는 1월 11일 문자로 알려 줘요. 웹진을 처음 봤어도 참여할 수 있어요. 이메일은 웹진 뉴스레터를 보내는 데 써요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kotsa-ts-magazine-2026-winter-quiz",
    title: "<TS매거진> 겨울호 '오늘도 무사고' 안전수칙 퀴즈",
    host: "한국교통안전공단",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdgQQPmujJ7KgR00-Dz9VDljWS_rsOFtfe1noVprMLVuCxoXg/viewform",
    prize: "TS 여행용 파우치 (인원 미공개)",
    deadline: "2026-12-31",
    announceDate: "2027-01-05",
    method: "quiz",
    fields: [
      "name",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "visit",
          label: "'오늘도 무사고' 홈페이지 방문 칸",
          hint: "폼에 있는 선택 칸이에요. 비워 둬도 돼요.",
          maxLength: 200,
          optional: true
        }
      ],
      consents: [
        {
          label: "빈칸을 '과속, 횡단, 몸비, 휴식, 벨트, 점검'으로 채워 응모해요",
          detail: "'오늘도 무사고' 6대 핵심 수칙은 '과속운전 무조건 금지, 무단횡단 무조건 금지, 스몸비(스마트폰+좀비) 무조건 금지, 장거리 운전시 무조건 휴식, 안전벨트 무조건 착용, 운행 전 무조건 점검'이에요(한국교통안전공단 캠페인 안내)."
        },
        {
          label: "한국교통안전공단의 개인정보 수집·이용에 동의해요",
          detail: "수집·이용하는 곳: 한국교통안전공단, 경성미디어그룹. 목적: <TS매거진> 이벤트. 항목: 이름, 이메일 주소. 보관: 동의한 날부터 3개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdgQQPmujJ7KgR00-Dz9VDljWS_rsOFtfe1noVprMLVuCxoXg/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "'오늘도 무사고' 안전수칙 퀴즈 이벤트"
          },
          {
            selector: "#mG61Hd",
            text: "Q.1 ㅁㅁ운전 무조건 금지"
          },
          {
            selector: "#mG61Hd",
            text: "Q.6 운행 전 무조건 ㅁㅁ"
          },
          {
            selector: "#mG61Hd",
            text: "경성미디어그룹"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1736659185,\"]",
            value: "text:예"
          },
          {
            selector: "[data-params*=\"[35440621,\"]",
            value: "answer.visit",
            optional: true
          },
          {
            selector: "[data-params*=\"[1536650862,\"]",
            value: "text:과속"
          },
          {
            selector: "[data-params*=\"[47946007,\"]",
            value: "text:횡단"
          },
          {
            selector: "[data-params*=\"[921072499,\"]",
            value: "text:몸비"
          },
          {
            selector: "[data-params*=\"[590719015,\"]",
            value: "text:휴식"
          },
          {
            selector: "[data-params*=\"[174566811,\"]",
            value: "text:벨트"
          },
          {
            selector: "[data-params*=\"[1243335925,\"]",
            value: "text:점검"
          },
          {
            selector: "[data-params*=\"[1876451646,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[906101765,\"]",
            value: "profile.email"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    answers: [
      {
        label: "Q.1 ㅁㅁ운전 무조건 금지",
        text: "과속"
      },
      {
        label: "Q.2 무단ㅁㅁ 무조건 금지",
        text: "횡단"
      },
      {
        label: "Q.3 스ㅁㅁ 무조건 금지",
        text: "몸비"
      },
      {
        label: "Q.4 장거리 무조건 ㅁㅁ",
        text: "휴식"
      },
      {
        label: "Q.5 안전ㅁㅁ 무조건 착용",
        text: "벨트"
      },
      {
        label: "Q.6 운행 전 무조건 ㅁㅁ",
        text: "점검"
      }
    ],
    note: "12월 31일(목)까지. 정답자 중 추첨으로 TS 여행용 파우치를 줘요(인원은 안내가 없어요). 1월 5일(화) 당첨자에게만 이메일로 알리고 주소·휴대폰 번호를 받아요. 이메일을 정확히 적어 주세요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "klid-webzine-152-chosung-quiz",
    title: "지역정보화 웹진 152호(겨울호) 독자마당 초성퀴즈",
    host: "한국지역정보개발원",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSexYEPikhLbbbAys4K_UfFzZ0Aefb_NIMwJ9pQpbVC2iDSvAQ/viewform",
    prize: "도미노피자 기프티콘, 6명",
    deadline: "2027-01-03",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "blank",
          label: "폼 맨 위의 제목 없는 선택 칸",
          hint: "주최 측이 실수로 남긴 빈 칸(필수 아님)이에요. 비워 두세요.",
          maxLength: 10,
          options: [
            "옵션 1"
          ],
          optional: true
        },
        {
          id: "review",
          label: "지역정보화 152호를 읽은 소감",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "초성퀴즈 정답 '에이전틱 워크플로'로 응모해요",
          detail: "152호 'e로운 행정' 기사 「AI가 일하는 흐름을 설계하다 행정 자동화의 진화 '에이전틱 워크플로'」에 '에이전틱 워크플로(Agentic Workflow)는 분리된 업무를 하나의 흐름으로 연결해 AI가 단계적으로 수행하도록 설계하는 방식'이라고 나와요."
        },
        {
          label: "한국지역정보개발원의 개인정보 수집·이용에 동의해요",
          detail: "수집·이용하는 곳: 한국지역정보개발원, 문화공감. 목적: 독자마당 이벤트 당첨자 경품 제공. 항목: 이름, 연락처. 보관: 동의한 날부터 경품 제공일까지."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSexYEPikhLbbbAys4K_UfFzZ0Aefb_NIMwJ9pQpbVC2iDSvAQ/viewform",
        // 12/29부터 구글 계정 이메일을 꼭 기록하게 바뀌어 구글 로그인 없이는 낼 수 없다. 채우고 멈춘다.
        stopBeforeSubmit: true,
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "초성퀴즈 풀고 경품 받자"
          },
          {
            selector: "#mG61Hd",
            text: "AI가 스스로 업무의 흐름을 계획하고 실행하는 방식을 이르는 말은 무엇일까?"
          },
          {
            selector: "#mG61Hd",
            text: "지역정보화 152호를 읽고 난 소감을 적어주세요"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[535846223,\"]",
            value: "answer.blank",
            optional: true
          },
          {
            selector: "[data-params*=\"[508086570,\"]",
            value: "text:에이전틱 워크플로"
          },
          {
            selector: "[data-params*=\"[883853428,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[673528345,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[594079747,\"]",
            value: "answer.review"
          },
          {
            selector: "[data-params*=\"[2099222425,\"]",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    answers: [
      {
        label: "초성퀴즈 (ㅇㅇㅈㅌ ㅇㅋㅍㄹ)",
        text: "에이전틱 워크플로"
      }
    ],
    note: "2027년 1월 3일(일)까지. 정답자 중 6명을 추첨해 도미노피자 기프티콘을 줘요. 당첨자에게 따로 연락해요. 구글 계정으로 로그인해야 낼 수 있어요: 앱이 정답과 내 정보를 채우면 '응답과 함께 이메일 주소 기록'을 체크하고 직접 제출해 주세요.",
    verifiedAt: "2026-12-29"
  },
  {
    id: "gunsan-2026-pr-channel-survey",
    title: "2026년 군산시 공식 홍보채널 이용 만족도 조사",
    host: "군산시",
    url: "https://form.naver.com/response/K2yehtXILkv",
    prize: "CJ상품권 1만 원, 100명",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "2027-01-08",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 10,
          options: [
            "① 남성",
            "② 여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대 이하",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "home",
          label: "사는 곳",
          hint: "",
          maxLength: 30,
          options: [
            "군산시",
            "전북특별자치도 내 군산시 외 지역",
            "서울 및 수도권",
            "기타 지역"
          ],
          personal: true
        },
        {
          id: "used",
          label: "최근 1년간 이용한 군산시 공식 채널",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "① 블로그",
            "② 인스타그램",
            "③ 페이스북",
            "④ 카카오톡 채널",
            "⑤ 유튜브",
            "⑥ 시정소식지"
          ],
          personal: true
        },
        {
          id: "found",
          label: "군산시 홍보채널을 처음 알게 된 경로",
          hint: "",
          maxLength: 40,
          options: [
            "① 네이버 등 포털사이트 검색",
            "② SNS 추천 콘텐츠 및 공유 게시물",
            "③ 군산시 홈페이지 및 공식 홍보물",
            "④ 가족 및 지인의 추천",
            "⑤ 기타"
          ]
        },
        {
          id: "purpose1",
          label: "홍보채널을 이용하는 주된 목적",
          hint: "폼에서 꼭 2개를 골라야 해요. 서로 다른 것으로 2개 골라 주세요.",
          maxLength: 60,
          options: [
            "① 군산시의 주요 시정 및 정책 소식 확인",
            "② 시민 지원사업 및 생활 혜택 확인",
            "③ 군산의 관광명소 및 여행 정보 검색",
            "④ 지역 축제 및 문화행사 정보 확인",
            "⑤ 군산의 다양한 지역 소식 및 이야기 확인"
          ]
        },
        {
          id: "purpose2",
          label: "홍보채널을 이용하는 주된 목적 (두 번째)",
          hint: "",
          maxLength: 60,
          options: [
            "① 군산시의 주요 시정 및 정책 소식 확인",
            "② 시민 지원사업 및 생활 혜택 확인",
            "③ 군산의 관광명소 및 여행 정보 검색",
            "④ 지역 축제 및 문화행사 정보 확인",
            "⑤ 군산의 다양한 지역 소식 및 이야기 확인"
          ]
        },
        {
          id: "blogWhy1",
          label: "[블로그] 이용하는 주된 이유",
          hint: "채널마다 이유·만족도·개선점을 물어요. 써 보지 않은 채널도 폼에서 모두 답해야 해요. 이 질문은 꼭 2개를 골라요.",
          maxLength: 60,
          options: [
            "① 심층적이고 자세한 정보를 얻을 수 있어서",
            "② 필요한 정보를 검색하거나 다시 찾아보기 편해서",
            "③ 시민기자단의 현장 취재 콘텐츠를 볼 수 있어서",
            "④ 군산시의 공식 정보를 신뢰할 수 있어서"
          ]
        },
        {
          id: "blogWhy2",
          label: "[블로그] 이용하는 주된 이유 (두 번째)",
          hint: "",
          maxLength: 60,
          options: [
            "① 심층적이고 자세한 정보를 얻을 수 있어서",
            "② 필요한 정보를 검색하거나 다시 찾아보기 편해서",
            "③ 시민기자단의 현장 취재 콘텐츠를 볼 수 있어서",
            "④ 군산시의 공식 정보를 신뢰할 수 있어서"
          ]
        },
        {
          id: "blogSat",
          label: "[블로그] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "blogFix",
          label: "[블로그] 가장 개선이 필요한 부분",
          hint: "",
          maxLength: 60,
          options: [
            "① 시민 생활정보의 구체성 및 실용성",
            "② 현장 취재 및 체험 콘텐츠의 다양성",
            "③ 게시물의 가독성 및 사진·디자인 구성",
            "④ 정보 검색 및 카테고리 이용 편의성",
            "⑤ 특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "instaWhy",
          label: "[인스타그램] 이용하는 주된 이유",
          hint: "",
          maxLength: 60,
          options: [
            "① 사진과 카드뉴스로 정보를 간편하게 확인할 수 있어서",
            "② 릴스 등 짧은 영상 콘텐츠를 즐길 수 있어서",
            "③ 지역 축제 및 관광명소의 분위기를 생생하게 볼 수 있어서",
            "④ 피드를 통해 새로운 군산 소식을 쉽게 접할 수 있어서"
          ]
        },
        {
          id: "instaSat",
          label: "[인스타그램] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "instaFix",
          label: "[인스타그램] 가장 개선이 필요한 부분",
          hint: "",
          maxLength: 60,
          options: [
            "① 사진 및 카드뉴스 디자인의 완성도",
            "② 릴스 등 짧은 영상 콘텐츠의 확대",
            "③ 최신 소식 전달의 신속성",
            "④ 댓글 등 시민과의 소통 활성화",
            "⑤ 특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "fbWhy",
          label: "[페이스북] 이용하는 주된 이유",
          hint: "",
          maxLength: 60,
          options: [
            "① 다양한 시정 소식을 확인할 수 있어서",
            "② 지역 행사 및 주요 공지사항을 쉽게 접할 수 있어서",
            "③ 게시물을 가족 및 지인과 공유하기 편해서",
            "④ 댓글 등을 통해 지역주민과 소통할 수 있어서"
          ]
        },
        {
          id: "fbSat",
          label: "[페이스북] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "fbFix",
          label: "[페이스북] 가장 개선이 필요한 부분",
          hint: "",
          maxLength: 60,
          options: [
            "① 주요 시정 소식 전달의 신속성",
            "② 시민 생활과 관련된 정보의 확대",
            "③ 게시물 내용의 이해 용이성",
            "④ 댓글을 통한 시민 소통 활성화",
            "⑤ 특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "kakaoWhy",
          label: "[카카오톡] 이용하는 주된 이유",
          hint: "",
          maxLength: 60,
          options: [
            "① 별도의 검색 없이 주요 소식을 받아볼 수 있어서",
            "② 평소 사용하는 카카오톡에서 정보를 확인할 수 있어서",
            "③ 시민 지원사업 및 생활정보를 빠르게 확인할 수 있어서",
            "④ 필요한 정보를 주변 사람들과 쉽게 공유할 수 있어서"
          ]
        },
        {
          id: "kakaoSat",
          label: "[카카오톡] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "kakaoFreq",
          label: "[카카오톡] 메시지 발송 빈도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 자주 발송되는 편이다.",
            "② 다소 자주 발송되는 편이다.",
            "③ 적절하다.",
            "④ 다소 적게 발송되는 편이다.",
            "⑤ 매우 적게 발송되는 편이다."
          ]
        },
        {
          id: "ytWhy",
          label: "[유튜브] 이용하는 주된 이유",
          hint: "",
          maxLength: 60,
          options: [
            "① 시정 및 정책 정보를 영상으로 쉽게 이해할 수 있어서",
            "② 군산의 관광명소와 지역 축제를 생생하게 볼 수 있어서",
            "③ 재미있고 흥미로운 영상 콘텐츠를 즐길 수 있어서",
            "④ 군산시 관계자 및 시민들이 직접 전하는 이야기를 볼 수 있어서"
          ]
        },
        {
          id: "ytSat",
          label: "[유튜브] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "ytFix",
          label: "[유튜브] 가장 개선이 필요한 부분",
          hint: "",
          maxLength: 60,
          options: [
            "① 영상 콘텐츠 주제의 다양성",
            "② 영상의 재미와 흥미 요소",
            "③ 영상 길이 및 편집 구성",
            "④ 신규 영상 업로드의 정기성",
            "⑤ 특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "paperWhy",
          label: "[시정소식지] 이용하는 주된 이유",
          hint: "",
          maxLength: 60,
          options: [
            "① 군산시의 주요 정책과 시정 소식을 종합적으로 확인할 수 있어서",
            "② 시민 지원사업 및 생활정보를 얻을 수 있어서",
            "③ 지역의 다양한 이야기와 소식을 접할 수 있어서",
            "④ SNS를 이용하지 않아도 정보를 확인할 수 있어서"
          ]
        },
        {
          id: "paperSat",
          label: "[시정소식지] 콘텐츠 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "paperFix",
          label: "[시정소식지] 가장 개선이 필요한 부분",
          hint: "",
          maxLength: 60,
          options: [
            "① 시민 생활에 필요한 정보의 확대",
            "② 기사 주제 및 내용의 다양성",
            "③ 글자 크기 및 지면의 가독성",
            "④ 소식지 수령 및 열람 편의성",
            "⑤ 특별히 개선이 필요한 사항 없음"
          ]
        },
        {
          id: "overall",
          label: "2026년 홍보채널 운영 전반 만족도",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "helpful",
          label: "홍보채널 정보가 군산 정책·소식 이해에 도움이 됐는지",
          hint: "",
          maxLength: 60,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "more1",
          label: "2027년에 더 늘었으면 하는 콘텐츠",
          hint: "폼에서 꼭 2개를 골라야 해요. 서로 다른 것으로 2개 골라 주세요.",
          maxLength: 60,
          options: [
            "① 시정 소식, 시민 지원사업 및 생활 밀착형 정보",
            "② 관광명소, 추천 여행 코스 및 가족 체험 정보",
            "③ 지역 축제 및 문화·체육행사 정보",
            "④ 지역 맛집, 상권 및 역사·문화 소개",
            "⑤ 시민 현장 취재 및 시민 참여형 콘텐츠"
          ]
        },
        {
          id: "more2",
          label: "2027년에 더 늘었으면 하는 콘텐츠 (두 번째)",
          hint: "",
          maxLength: 60,
          options: [
            "① 시정 소식, 시민 지원사업 및 생활 밀착형 정보",
            "② 관광명소, 추천 여행 코스 및 가족 체험 정보",
            "③ 지역 축제 및 문화·체육행사 정보",
            "④ 지역 맛집, 상권 및 역사·문화 소개",
            "⑤ 시민 현장 취재 및 시민 참여형 콘텐츠"
          ]
        },
        {
          id: "opinion",
          label: "홍보채널을 이용하며 느낀 점, 바라는 콘텐츠나 개선사항",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "군산시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 6개월 이내. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/K2yehtXILkv",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "최근 1년간 이용한 군산시 공식 SNS 채널은 무엇입니까?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "앞으로 바라는 콘텐츠 및 개선사항을 자유롭게 작성해 주세요."
          }
        ],
        fields: [
          {
            question: "성함을 입력해 주세요.",
            value: "profile.name"
          },
          {
            question: "휴대전화 번호를 입력해 주세요.",
            value: "profile.phone"
          },
          {
            question: "귀하의 성별은 무엇입니까?",
            value: "answer.gender"
          },
          {
            question: "귀하의 연령대는 어떻게 되십니까?",
            value: "answer.age"
          },
          {
            question: "귀하의 거주지는 어디입니까?",
            value: "answer.home"
          },
          {
            question: "최근 1년간 이용한 군산시 공식 SNS 채널은",
            value: "answer.used"
          },
          {
            question: "군산시 공식 홍보채널을 처음 알게 된 경로는",
            value: "answer.found"
          },
          {
            question: "군산시 공식 홍보채널을 이용하는 주된 목적은",
            value: "answer.purpose1"
          },
          {
            question: "군산시 공식 홍보채널을 이용하는 주된 목적은",
            value: "answer.purpose2"
          },
          {
            question: "[블로그] 군산시 블로그를 이용하는 주된 이유는",
            value: "answer.blogWhy1"
          },
          {
            question: "[블로그] 군산시 블로그를 이용하는 주된 이유는",
            value: "answer.blogWhy2"
          },
          {
            question: "[블로그] 군산시 블로그에서 제공하는 콘텐츠에 대한",
            value: "answer.blogSat"
          },
          {
            question: "[블로그] 군산시 블로그 이용 시 가장 개선이",
            value: "answer.blogFix"
          },
          {
            question: "[인스타그램] 군산시 인스타그램을 이용하는 주된 이유는",
            value: "answer.instaWhy"
          },
          {
            question: "군산시 인스타그램에서 제공하는 콘텐츠에 대한",
            value: "answer.instaSat"
          },
          {
            question: "[인스타그램] 군산시 인스타그램 이용 시 가장 개선이",
            value: "answer.instaFix"
          },
          {
            question: "[페이스북] 군산시 페이스북을 이용하는 주된 이유는",
            value: "answer.fbWhy"
          },
          {
            question: "[페이스북] 군산시 페이스북에서 제공하는 콘텐츠에 대한",
            value: "answer.fbSat"
          },
          {
            question: "[페이스북] 군산시 페이스북 이용 시 가장 개선이",
            value: "answer.fbFix"
          },
          {
            question: "[카카오톡] 군산시 카카오톡 채널을 이용하는 주된 이유는",
            value: "answer.kakaoWhy"
          },
          {
            question: "[카카오톡] 군산시 카카오톡에서 제공하는 콘텐츠에 대한",
            value: "answer.kakaoSat"
          },
          {
            question: "메시지 발송 빈도가 적절하다고",
            value: "answer.kakaoFreq"
          },
          {
            question: "군산시 유튜브를 이용하는 주된 이유는",
            value: "answer.ytWhy"
          },
          {
            question: "[유튜브] 군산시 유튜브에서 제공하는 콘텐츠에 대한",
            value: "answer.ytSat"
          },
          {
            question: "[유튜브] 군산시 유튜브 이용 시 가장 개선이",
            value: "answer.ytFix"
          },
          {
            question: "[시정소식지] 군산시 시정소식지를 이용하는 주된 이유는",
            value: "answer.paperWhy"
          },
          {
            question: "[시정소식지] 군산시 시정지에서 제공하는 콘텐츠에 대한",
            value: "answer.paperSat"
          },
          {
            question: "[시정소식지] 군산시 시정소식지 이용 시 가장 개선이",
            value: "answer.paperFix"
          },
          {
            question: "2026년 군산시 공식 홍보채널 운영에 대한 전반적인 만족도는",
            value: "answer.overall"
          },
          {
            question: "정책과 지역 소식을 이해하는 데 도움이 되었습니까?",
            value: "answer.helpful"
          },
          {
            question: "더욱 확대되었으면 하는 콘텐츠는",
            value: "answer.more1"
          },
          {
            question: "더욱 확대되었으면 하는 콘텐츠는",
            value: "answer.more2"
          },
          {
            question: "느꼈던 점이나 앞으로 바라는 콘텐츠 및 개선사항을",
            value: "answer.opinion"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-19-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 참여한 사람 중 100명을 추첨해 CJ상품권 1만 원권을 줘요. 당첨자는 2027년 1월 8일(금) 군산시 홈페이지에 올려요. 군산시민이 아니어도 '기타 지역'으로 참여할 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "hnibr-2026-sns-survey",
    title: "2026년 국립호남권생물자원관 SNS 이용 만족도 조사",
    host: "국립호남권생물자원관",
    url: "https://form.naver.com/response/FfwrcEo28VW",
    prize: "메가커피 HOT 아메리카노, 50명",
    deadline: "2026-12-28",
    deadlineTime: "23:30",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "국립호남권생물자원관 인스타그램(@h_nibr) 팔로우하기",
        url: "https://www.instagram.com/h_nibr/"
      }
    ],
    auto: {
      questions: [
        {
          id: "seen",
          label: "자원관 SNS 콘텐츠를 본 적이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "예",
            "아니오"
          ],
          personal: true
        },
        {
          id: "channel",
          label: "주로 이용하는 자원관 SNS 채널",
          hint: "",
          maxLength: 20,
          options: [
            "인스타그램",
            "네이버 블로그",
            "유튜브",
            "페이스북"
          ],
          personal: true
        },
        {
          id: "found",
          label: "자원관 SNS를 처음 알게 된 경로",
          hint: "",
          maxLength: 40,
          options: [
            "포털사이트 및 SNS 검색",
            "지인 추천 및 소개",
            "SNS 광고 및 추천 게시물",
            "자원관 방문 및 현장 홍보물(QR코드 등)",
            "SNS 이벤트 및 캠페인"
          ]
        },
        {
          id: "freq",
          label: "SNS 콘텐츠를 확인하는 빈도",
          hint: "",
          maxLength: 20,
          options: [
            "거의 매일",
            "주 2~3회",
            "주 1회 정도",
            "월 1~3회",
            "거의 확인하지 않음"
          ],
          personal: true
        },
        {
          id: "purpose1",
          label: "SNS를 이용하는 주된 목적",
          hint: "폼에서 꼭 3개를 골라야 해요. 서로 다른 것으로 3개 골라 주세요.",
          maxLength: 60,
          options: [
            "생물 및 생물다양성 관련 지식·정보 습득",
            "국립호남권생물자원관의 주요 소식 및 연구성과 확인",
            "전시·교육·체험 프로그램 정보 확인",
            "관람 및 시설 이용 관련 정보 확인",
            "캐릭터, 영상 등 콘텐츠 감상",
            "SNS 이벤트 및 캠페인 참여"
          ]
        },
        {
          id: "purpose2",
          label: "SNS를 이용하는 주된 목적 (2번째)",
          hint: "",
          maxLength: 60,
          options: [
            "생물 및 생물다양성 관련 지식·정보 습득",
            "국립호남권생물자원관의 주요 소식 및 연구성과 확인",
            "전시·교육·체험 프로그램 정보 확인",
            "관람 및 시설 이용 관련 정보 확인",
            "캐릭터, 영상 등 콘텐츠 감상",
            "SNS 이벤트 및 캠페인 참여"
          ]
        },
        {
          id: "purpose3",
          label: "SNS를 이용하는 주된 목적 (3번째)",
          hint: "",
          maxLength: 60,
          options: [
            "생물 및 생물다양성 관련 지식·정보 습득",
            "국립호남권생물자원관의 주요 소식 및 연구성과 확인",
            "전시·교육·체험 프로그램 정보 확인",
            "관람 및 시설 이용 관련 정보 확인",
            "캐릭터, 영상 등 콘텐츠 감상",
            "SNS 이벤트 및 캠페인 참여"
          ]
        },
        {
          id: "sat",
          label: "SNS 콘텐츠 전반 만족도",
          hint: "1(가장 낮음)부터 5(가장 높음)까지 골라 주세요. 이런 질문이 7개예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "design",
          label: "이미지·릴스 디자인 품질 만족도",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "read",
          label: "가독성과 정보 전달력 만족도",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "talk",
          label: "댓글·스토리·이벤트 등 소통 방식 만족도",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "bio",
          label: "생물다양성 보전 관심을 높이는 데 도움이 됐는지",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "visit",
          label: "콘텐츠를 보고 방문·체험하고 싶어졌는지",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "recommend",
          label: "주변에 추천할 의향",
          hint: "",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "better",
          label: "작년보다 콘텐츠 품질이 나아졌다고 느끼나요?",
          hint: "",
          maxLength: 40,
          options: [
            "매우 향상되었다",
            "다소 향상되었다",
            "전년도와 비슷하다",
            "다소 저하되었다",
            "매우 저하되었다",
            "전년도 SNS 이용 경험이 없어 비교하기 어렵다"
          ]
        },
        {
          id: "interest1",
          label: "가장 관심 있게 보는 콘텐츠",
          hint: "폼에서 꼭 3개를 골라야 해요. 서로 다른 것으로 3개 골라 주세요.",
          maxLength: 60,
          options: [
            "생물종 소개 및 생물다양성 관련 콘텐츠",
            "연구성과 및 생물자원 관련 전문 지식 콘텐츠",
            "기관 주요 소식 및 활동 소개 콘텐츠",
            "전시·교육·체험 프로그램 안내 콘텐츠",
            "연구자 인터뷰 및 과학 예능 콘텐츠",
            "호로리와 같은 캐릭터 활용 콘텐츠",
            "생물 관련 퀴즈 및 참여형 이벤트 콘텐츠"
          ]
        },
        {
          id: "interest2",
          label: "가장 관심 있게 보는 콘텐츠 (2번째)",
          hint: "",
          maxLength: 60,
          options: [
            "생물종 소개 및 생물다양성 관련 콘텐츠",
            "연구성과 및 생물자원 관련 전문 지식 콘텐츠",
            "기관 주요 소식 및 활동 소개 콘텐츠",
            "전시·교육·체험 프로그램 안내 콘텐츠",
            "연구자 인터뷰 및 과학 예능 콘텐츠",
            "호로리와 같은 캐릭터 활용 콘텐츠",
            "생물 관련 퀴즈 및 참여형 이벤트 콘텐츠"
          ]
        },
        {
          id: "interest3",
          label: "가장 관심 있게 보는 콘텐츠 (3번째)",
          hint: "",
          maxLength: 60,
          options: [
            "생물종 소개 및 생물다양성 관련 콘텐츠",
            "연구성과 및 생물자원 관련 전문 지식 콘텐츠",
            "기관 주요 소식 및 활동 소개 콘텐츠",
            "전시·교육·체험 프로그램 안내 콘텐츠",
            "연구자 인터뷰 및 과학 예능 콘텐츠",
            "호로리와 같은 캐릭터 활용 콘텐츠",
            "생물 관련 퀴즈 및 참여형 이벤트 콘텐츠"
          ]
        },
        {
          id: "format",
          label: "가장 좋아하는 콘텐츠 형식",
          hint: "",
          maxLength: 20,
          options: [
            "카드뉴스",
            "사진 게시물",
            "숏폼 영상 (릴스·쇼츠)",
            "롱폼 영상",
            "블로그 포스팅"
          ]
        },
        {
          id: "memory",
          label: "가장 기억에 남는 콘텐츠",
          hint: "",
          maxLength: 60,
          options: [
            "섬공백서 – 연구자와 함께하는 생물 과학 예능",
            "매생이(매일 생물에 빠지는 남자) – 생물의 다양한 이야기를 전하는 과학 콘텐츠",
            "호로록 브리핑 – 호로리 앵커가 전하는 자원관 주요 소식",
            "이달의 섬생물 – 매월 소개하는 섬·연안의 다양한 생물",
            "생물 정보 카드뉴스 – 동물·식물·미생물 등 다양한 생물 이야기",
            "전시·교육 프로그램 안내 콘텐츠",
            "SNS 참여형 이벤트 콘텐츠"
          ]
        },
        {
          id: "action1",
          label: "콘텐츠를 본 뒤 해 본 행동",
          hint: "폼에서 꼭 3개를 골라야 해요. 서로 다른 것으로 3개 골라 주세요.",
          maxLength: 60,
          options: [
            "좋아요·댓글·저장·공유 등 SNS 소통 활동",
            "생물 및 생물다양성 관련 추가 정보 검색",
            "자원관 방문 및 전시·교육·체험 프로그램 참여",
            "SNS 이벤트 및 캠페인 참여",
            "생물다양성 보전 및 환경보호 실천",
            "별도의 행동을 한 경험 없음"
          ]
        },
        {
          id: "action2",
          label: "콘텐츠를 본 뒤 해 본 행동 (2번째)",
          hint: "",
          maxLength: 60,
          options: [
            "좋아요·댓글·저장·공유 등 SNS 소통 활동",
            "생물 및 생물다양성 관련 추가 정보 검색",
            "자원관 방문 및 전시·교육·체험 프로그램 참여",
            "SNS 이벤트 및 캠페인 참여",
            "생물다양성 보전 및 환경보호 실천",
            "별도의 행동을 한 경험 없음"
          ]
        },
        {
          id: "action3",
          label: "콘텐츠를 본 뒤 해 본 행동 (3번째)",
          hint: "",
          maxLength: 60,
          options: [
            "좋아요·댓글·저장·공유 등 SNS 소통 활동",
            "생물 및 생물다양성 관련 추가 정보 검색",
            "자원관 방문 및 전시·교육·체험 프로그램 참여",
            "SNS 이벤트 및 캠페인 참여",
            "생물다양성 보전 및 환경보호 실천",
            "별도의 행동을 한 경험 없음"
          ]
        },
        {
          id: "more1",
          label: "앞으로 더 보고 싶은 콘텐츠",
          hint: "폼에서 꼭 2개를 골라야 해요. 서로 다른 것으로 2개 골라 주세요.",
          maxLength: 60,
          options: [
            "다양한 생물종 및 생물다양성 소개",
            "생물자원 연구성과 및 과학 상식",
            "전시·교육·체험 프로그램 안내",
            "연구자 인터뷰 및 연구 현장 소개",
            "캐릭터 애니메이션 및 과학 예능 콘텐츠",
            "퀴즈·이벤트 등 참여형 콘텐츠"
          ]
        },
        {
          id: "more2",
          label: "앞으로 더 보고 싶은 콘텐츠 (2번째)",
          hint: "",
          maxLength: 60,
          options: [
            "다양한 생물종 및 생물다양성 소개",
            "생물자원 연구성과 및 과학 상식",
            "전시·교육·체험 프로그램 안내",
            "연구자 인터뷰 및 연구 현장 소개",
            "캐릭터 애니메이션 및 과학 예능 콘텐츠",
            "퀴즈·이벤트 등 참여형 콘텐츠"
          ]
        },
        {
          id: "fix",
          label: "SNS 운영에서 개선됐으면 하는 부분",
          hint: "",
          maxLength: 40,
          options: [
            "콘텐츠 주제 및 소재의 다양성",
            "콘텐츠의 전문성 및 정보 전달력",
            "콘텐츠 디자인 및 영상의 완성도",
            "콘텐츠 발행 빈도 및 정기적인 업데이트",
            "이용자와의 소통 및 참여 기회 확대",
            "개선이 필요한 부분 없음"
          ]
        },
        {
          id: "wish",
          label: "자원관 SNS에 바라는 점이나 건의사항",
          hint: "비워도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "",
          maxLength: 40,
          options: [
            "전남광주통합특별시(구 전라남도 지역)",
            "전남광주통합특별시(구 광주광역시 지역)",
            "전북특별자치도",
            "수도권(서울·경기·인천)",
            "충청권(대전·세종·충북·충남)",
            "경상권(부산·대구·울산·경북·경남)",
            "강원특별자치도",
            "제주특별자치도",
            "해외 및 기타"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "account",
          label: "팔로우한 SNS 계정 정보",
          hint: "'채널 / 아이디' 형태로 적어 주세요. 예: 인스타그램 / h_nibr",
          maxLength: 100,
          prefill: "인스타그램 / {profile.instagram}"
        }
      ],
      consents: [
        {
          label: "국립호남권생물자원관의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 성별, 연령, 거주지. 목적: 이벤트 진행과 당첨자 안내, 경품 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/FfwrcEo28VW",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "국립호남권생물자원관 SNS 콘텐츠를 접해보신 경험이 있으신가요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "채널 SNS 팔로우 한 계정 정보를 입력해주세요."
          }
        ],
        fields: [
          {
            question: "SNS 콘텐츠를 접해보신 경험이 있으신가요?",
            value: "answer.seen"
          },
          {
            question: "주로 이용하시는 국립호남권생물자원관 SNS 채널은",
            value: "answer.channel"
          },
          {
            question: "SNS를 처음 알게 된 경로는",
            value: "answer.found"
          },
          {
            question: "SNS 콘텐츠를 얼마나 자주 확인하시나요?",
            value: "answer.freq"
          },
          {
            question: "SNS를 주로 어떤 목적으로 이용하시나요?",
            value: "answer.purpose1"
          },
          {
            question: "SNS를 주로 어떤 목적으로 이용하시나요?",
            value: "answer.purpose2"
          },
          {
            question: "SNS를 주로 어떤 목적으로 이용하시나요?",
            value: "answer.purpose3"
          },
          {
            question: "SNS 콘텐츠에 전반적으로 얼마나 만족하시나요?",
            value: "answer.sat"
          },
          {
            question: "디자인 품질에 만족하시나요?",
            value: "answer.design"
          },
          {
            question: "가독성과 정보 전달력에 대한 만족도는",
            value: "answer.read"
          },
          {
            question: "이용자 소통 방식에 만족하시나요?",
            value: "answer.talk"
          },
          {
            question: "생물다양성 보전에 대한 관심을 높이는 데 도움이",
            value: "answer.bio"
          },
          {
            question: "참여하고 싶은 생각이 드셨나요?",
            value: "answer.visit"
          },
          {
            question: "주변 사람들에게 추천할 의향이",
            value: "answer.recommend"
          },
          {
            question: "전반적인 품질이 향상되었다고 느끼시나요?",
            value: "answer.better"
          },
          {
            question: "가장 관심 있게 보시는 콘텐츠는",
            value: "answer.interest1"
          },
          {
            question: "가장 관심 있게 보시는 콘텐츠는",
            value: "answer.interest2"
          },
          {
            question: "가장 관심 있게 보시는 콘텐츠는",
            value: "answer.interest3"
          },
          {
            question: "가장 선호하는 SNS 콘텐츠 형식은",
            value: "answer.format"
          },
          {
            question: "가장 기억에 남는 콘텐츠가 있다면",
            value: "answer.memory"
          },
          {
            question: "어떤 행동을 하신 경험이 있으신가요?",
            value: "answer.action1"
          },
          {
            question: "어떤 행동을 하신 경험이 있으신가요?",
            value: "answer.action2"
          },
          {
            question: "어떤 행동을 하신 경험이 있으신가요?",
            value: "answer.action3"
          },
          {
            question: "더 많이 보고 싶은 콘텐츠는",
            value: "answer.more1"
          },
          {
            question: "더 많이 보고 싶은 콘텐츠는",
            value: "answer.more2"
          },
          {
            question: "SNS 운영에서 개선되었으면 하는 부분은",
            value: "answer.fix"
          },
          {
            question: "바라는 점이나 건의사항을 자유롭게",
            value: "answer.wish",
            optional: true
          },
          {
            question: "현재 거주하고 계신 지역은",
            value: "answer.region"
          },
          {
            question: "귀하의 연령대는 어떻게 되시나요?",
            value: "answer.age"
          },
          {
            question: "귀하의 성별은 어떻게 되시나요?",
            value: "answer.gender"
          },
          {
            question: "귀하의 성함을 입력해주세요.",
            value: "profile.name"
          },
          {
            question: "연락처를 입력해주세요.",
            value: "profile.phone"
          },
          {
            question: "팔로우 한 계정 정보를 입력해주세요.",
            value: "answer.account"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-23-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "여러분의 소중한 의견을 바탕으로"
        }
      }
    },
    note: "28일(월) 밤 11시 30분까지. 국립호남권생물자원관 SNS를 팔로우하고 설문에 답하면 50명을 추첨해 메가커피 아메리카노를 줘요. 당첨자는 30일(수) 발표해요. 팔로우한 계정 아이디를 적어야 해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "daegu-weekly-quiz-384",
    title: "대구광역시 금주의 퀴즈 제384회",
    host: "대구광역시",
    url: "https://www.daegu.go.kr/front/quiz/responseQuiz.do?round=384",
    prize: "모바일 상품권, 10명 (지난 회 당첨자 수 기준)",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 2,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "area",
          label: "사는 지역",
          hint: "대구가 아니면 '기타'를 골라 주세요.",
          maxLength: 10,
          options: [
            "중구",
            "동구",
            "서구",
            "남구",
            "북구",
            "수성구",
            "달서구",
            "달성군",
            "군위군",
            "기타"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "정답 '신천'으로 응모해요",
          detail: "힌트로 걸린 대구시 뉴스룸 기사 「올겨울은 신천 스케이트장에서… 24일·31일 야간 개장」에 '대구광역시는 오는 12월 19일부터 내년 1월 24일까지 신천 야외스케이트장을 운영하며'라고 나와요."
        },
        {
          label: "대구광역시의 개인정보 수집·이용에 동의해요",
          detail: "목적: 서비스 제고, 당첨자 상품권 발송. 항목: 성명, 성별, 연령, 휴대폰번호, 거주지역. 보관: 글 등록일로부터 2년. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        form: "#daeguQuizRespVO",
        expect: [
          {
            selector: ".quiz_area .title",
            text: "제384회"
          },
          {
            selector: ".quiz_area .title",
            text: "○○ 야외스케이트장을 운영하며"
          },
          {
            selector: "#daeguQuizRespVO",
            text: "개인정보 수집·이용 동의서"
          }
        ],
        fields: [
          {
            selector: "#answer",
            value: "text:신천"
          },
          {
            selector: "#respName",
            value: "profile.name"
          },
          {
            selector: ".form_group:has(#respGender1)",
            value: "answer.gender"
          },
          {
            selector: ".form_group:has(#respAges1)",
            value: "answer.age"
          },
          {
            selector: "#respMobile1",
            value: "phone.1"
          },
          {
            selector: "#respMobile2",
            value: "phone.2"
          },
          {
            selector: "#respMobile3",
            value: "phone.3"
          },
          {
            selector: ".form_group:has(#respAddress1)",
            value: "answer.area"
          }
        ],
        checks: [
          {
            selector: "#agree_y"
          }
        ],
        submit: "button.btn_quiz"
      }
    },
    answers: [
      {
        label: "○○ 야외스케이트장",
        text: "신천"
      }
    ],
    note: "27일(일)까지. 정답자 중 추첨으로 모바일 상품권을 줘요(지난 회는 10명). 당첨자는 28일(월) 이 페이지에 올리고 문자로 알려 줘요. 한 해에 3번까지만 당첨될 수 있어요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kr-webzine-131-ox-quiz",
    title: "국가철도공단 웹진 <철길로 미래로> 11+12월호 OX 퀴즈",
    host: "국가철도공단",
    url: "https://kr.enewsstory.com/131/sub3_7.html",
    prize: "네이버페이 2만 원, 10명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "웹진 퀴즈 페이지에서 시작을 누르고 5문제를 O/X로 풀기 (틀리면 처음부터 다시)",
      "모두 맞히면 나오는 칸에 이름·연락처를 적고 동의 2개, 자동입력 방지 숫자를 넣어 응모"
    ],
    answers: [
      {
        label: "Q1 아산고가는 국내 최단·최소 규모의 철도교량이다",
        text: "X",
        choice: true
      },
      {
        label: "Q2 11월 10일 본사에 새로 문을 연 공간은 KR 컬처라운지다",
        text: "O",
        choice: true
      },
      {
        label: "Q3 신분당선 광교~호매실 사업은 전 구간이 지상이다",
        text: "X",
        choice: true
      },
      {
        label: "Q4 수원발 KTX 직결사업은 약 9.45km 연결선을 새로 짓는다",
        text: "O",
        choice: true
      },
      {
        label: "Q5 공단은 페루에서 신규사업 개발만을 위해 노력한다",
        text: "X",
        choice: true
      }
    ],
    note: "12월 31일(목)까지. 5문제를 모두 맞힌 사람 중 10명을 추첨해 네이버페이 2만 원권을 줘요. 당첨자는 2027년 1+2월호 웹진에 싣고 따로 알려 줘요. 응모 화면에 자동입력 방지 숫자가 있어서 직접 응모해야 해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "keis-cyberedu-2026-12-blank-quiz",
    title: "사이버진로교육센터 강의명 빈칸 퀴즈 이벤트",
    host: "한국고용정보원",
    url: "https://www.work.go.kr/cyberedu/cyb/customer/board/notice/retrieveBoardNoticeDetail.do?brdItmNo=61326&pageIndex=1&pageUnit=10",
    applyUrl: "https://form.naver.com/response/IjuqfLKGrvv",
    prize: "컴포즈커피 핫 아메리카노, 1,600명",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      "네이버 폼에 인스타그램 아이디, 이름, 연락처, 정답을 적고 동의해 제출",
      "사이버진로교육센터 인스타그램 이벤트 게시물에 좋아요 누르기"
    ],
    answers: [
      {
        label: "○○의 기술 - 재취업 계획수립을 위한 정보 탐색과 활용",
        text: "탐색"
      }
    ],
    note: "27일(일) 밤 12시까지. 1,600명을 추첨해 컴포즈커피 아메리카노를 줘요. 당첨자는 30일(수) 발표해요. 인스타그램 이벤트 게시물에 좋아요까지 눌러야 참여 완료예요. 자동화 프로그램으로 응모하면 당첨에서 빠진다는 안내가 있어 직접 응모해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "soudal-korea-2026-homepage-quiz",
    title: "수달코리아 홈페이지 리뉴얼 기념 퀴즈",
    host: "㈜수달코리아",
    url: "https://soudalkorea.com/",
    applyUrl: "https://form.naver.com/response/2KeBsoUikE5",
    prize: "스타벅스 1만 원 모바일 상품권, 30명",
    deadline: "2026-12-24",
    deadlineTime: "23:30",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "cheer",
          label: "홈페이지 리뉴얼 축하·응원 메시지",
          hint: "한두 문장이면 돼요. 정성껏 쓰면 당첨 확률이 올라간대요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "정답을 '픽스올'로 적어 응모해요",
          detail: "수달코리아 홈페이지 첫 화면에 대표 브랜드로 'Fix ALL — 씰링, 접착, 모든 모재와 모든 표면에 접착'이 소개되고, 영상 제목에 '픽스올 크리스탈'로 나와요. 힌트(ㅍㅅㅇ, 3글자)와도 맞아요."
        },
        {
          label: "㈜수달코리아의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 이메일. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1년 보관 뒤 폐기. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/2KeBsoUikE5",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "다목적 실란트·접착제 브랜드의 이름은 무엇일까요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "홈페이지 리뉴얼 축하 및 응원 메시지를 남겨주세요!"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "다목적 실란트·접착제 브랜드의 이름은",
            value: "text:픽스올"
          },
          {
            question: "홈페이지 리뉴얼 축하 및 응원 메시지를",
            value: "answer.cheer"
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            selector: "input[type=email].nsv_survey_question_respondent_input",
            value: "profile.email"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-7-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    answers: [
      {
        label: "퀴즈 정답",
        text: "픽스올"
      }
    ],
    note: "12월 24일(목) 밤 11시 30분까지(응모 폼 기준). 정답자 중 30명을 추첨해 스타벅스 1만 원 상품권을 줘요. 당첨자는 12월 30일(수) 수달코리아 홈페이지에 올리고, 상품권은 12월 말에 문자로 보내요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "seawolf-marine-2026-winter-survey",
    title: "씨울프에게 바란다! 구명조끼 의견 설문",
    host: "시울프마린",
    url: "https://form.naver.com/response/4uyajkjGD3r",
    prize: "편의점 상품권 3,000원 30명(추첨), 팽창식 구명조끼(HS-CP03) 2명(베스트 의견)",
    deadline: "2026-12-29",
    deadlineTime: "23:30",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "important",
          label: "구명조끼 고를 때 가장 중요한 점",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "부력·안전 성능 (KC·KOMSA 인증 포함)",
            "착용감·핏",
            "무게·통기성",
            "활동성·수납 포켓",
            "디자인·가격",
            "야간 시인성",
            "관리·소모품 교체 편의"
          ]
        },
        {
          id: "pain",
          label: "구명조끼를 쓰면서 불편했던 점",
          hint: "착용감, 조작, 내구성 등 한 줄이면 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "wish",
          label: "다음 신제품에 바라는 점",
          hint: "기능이든 디자인이든 한 줄이면 돼요. 베스트 의견 2명은 구명조끼를 받아요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "시울프마린의 개인정보 수집·이용에 동의해요",
          detail: "항목: 연락처, 주소. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 3개월. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "구명조끼 고를 때 뭐가 제일 중요해요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "불편했던 거, 참지 말고 나한테 말해!"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "다음 신제품은 어떻게 만들면 좋을까요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "구명조끼 고를 때 뭐가 제일 중요해요?",
            value: "answer.important"
          },
          {
            question: "불편했던 거, 참지 말고 나한테 말해!",
            value: "answer.pain"
          },
          {
            question: "다음 신제품은 어떻게 만들면 좋을까요?",
            value: "answer.wish"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-20-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 29일(화) 밤 11시 30분까지. 참여자 중 30명을 추첨해 편의점 상품권 3,000원권을 주고, 베스트 의견 2명에게는 팽창식 구명조끼를 줘요. 당첨자는 12월 30일(수)에 개별 연락과 공지로 알려요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "railplus-10th-subscriber-event",
    title: "레일플러스 유튜브 채널 10주년 구독자 이벤트",
    host: "레일플러스 l Rail Plus (유튜브 채널)",
    url: "https://www.youtube.com/watch?v=W6SwouaiJ5A",
    applyUrl: "https://form.naver.com/response/EQwjuYP0xwV",
    prize: "신세계상품권 10만 원 1명, BBQ 황금올리브 치킨+콜라 2명, 배달의민족 1만 원권 4명, 메가커피 아이스 아메리카노 20명",
    deadline: "2027-01-02",
    deadlineTime: "23:30",
    announceDate: "2027-01-03",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "유튜브에서 '레일플러스 l Rail Plus' 채널 구독하기 (구독하지 않으면 추첨에서 빠져요)",
        url: "https://www.youtube.com/@railpluskr"
      }
    ],
    auto: {
      questions: [
        {
          id: "subscribed",
          label: "레일플러스 채널 구독 여부",
          hint: "구독 중이 아니면 추첨에서 빠져요. 먼저 채널을 구독해 주세요.",
          maxLength: 20,
          options: [
            "구독 중 입니다.",
            "구독 중이 아닙니다."
          ],
          personal: true
        },
        {
          id: "account",
          label: "구독 확인용 구글 이메일 또는 유튜브 닉네임(채널명)",
          hint: "구독한 계정의 구글 이메일이나 유튜브 채널명(@...)을 적어 주세요. 구독 확인에만 써요.",
          maxLength: 100,
          prefill: "{profile.youtube}"
        },
        {
          id: "favorite",
          label: "레일플러스 채널에서 가장 즐겨 보는 콘텐츠",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 60,
          options: [
            "역 구내 출사 (Train Station Videos)",
            "포인트 출사 (Train Shooting Spot Videos)",
            "특수열차 & 열차 추격 (Special Train & Chasing Train)",
            "1인칭 리얼체험 (Train V-log Videos)",
            "전면 / 후부 영상 (Train Front & Rear View)",
            "여객 열차 안내방송 (Train Announcement Videos)",
            "4K로 보는 자연경관 (Natural Scenery of Korea)",
            "국립한국교통대학교 의왕캠퍼스 철도대학"
          ]
        },
        {
          id: "bestVideo",
          label: "가장 인상 깊었던 영상의 제목이나 링크",
          hint: "비워 둬도 돼요. 적으면 당첨 확률이 높아진대요. 알아볼 수 있을 만큼 짧게 적어도 돼요.",
          maxLength: 200,
          optional: true
        },
        {
          id: "opinion",
          label: "채널의 좋았던 점이나 바라는 점",
          hint: "비워 둬도 돼요. 적으면 당첨 확률이 높아진대요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "레일플러스의 개인정보 수집·이용에 동의해요",
          detail: "항목: 휴대전화 번호, 유튜브 닉네임, 이메일 주소. 목적: 이벤트 참여자 확인과 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 경품 당첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/EQwjuYP0xwV",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "레일플러스 구독자 확인 여부"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "구글 이메일 주소나 유튜브 닉네임(채널명)중 하나를 기입해주세요."
              },
              {
                selector: "form.nsv_survey_reply",
                text: "레일플러스 채널에서 가장 즐겨보는 콘텐츠를 알려주세요."
              }
            ],
            fields: [
              {
                question: "레일플러스 구독자 확인 여부",
                value: "answer.subscribed"
              },
              {
                question: "구글 이메일 주소나 유튜브 닉네임(채널명)중 하나를",
                value: "answer.account"
              },
              {
                question: "레일플러스 채널에서 가장 즐겨보는 콘텐츠를",
                value: "answer.favorite"
              },
              {
                question: "가장 인상깊었던 영상의 제목 또는 링크를",
                value: "answer.bestVideo",
                optional: true
              },
              {
                question: "좋았던점이나 개선이 됐으면 하는 점을",
                value: "answer.opinion",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "이벤트 참여를 위한 정보 입력"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "경품을 수령할 전화번호를 기입해주세요."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "경품을 수령할 전화번호를 동일하게 다시한번 기입해주세요."
          }
        ],
        fields: [
          {
            selector: "#nsv-survey-question-17-short-text-input",
            value: "profile.phone"
          },
          {
            selector: "#nsv-survey-question-18-short-text-input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-16-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 2일(토) 밤 11시 30분까지. 레일플러스 유튜브 채널을 구독한 사람만 추첨해요. 신세계상품권 10만 원(1명), BBQ 치킨+콜라(2명), 배달의민족 1만 원권(4명), 메가커피 아이스 아메리카노(20명)를 줘요. 당첨자는 1월 3일(일) 오후 8시 채널 커뮤니티 게시물로 알려요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "kvca-2026-webzine-newsletter-survey",
    title: "한국벤처캐피탈협회 웹진·뉴스레터 만족도 조사",
    host: "한국벤처캐피탈협회(KVCA)",
    url: "https://www.instagram.com/p/Dg6MIZsMB9n/",
    applyUrl: "https://www.menteimo.com/survey.html?e_idx=959",
    prize: "네이버페이 포인트 2만 원권, 30명",
    deadline: "2026-12-27",
    deadlineTime: "23:59",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대 이하",
            "30대",
            "40대",
            "50대 이상"
          ],
          personal: true
        },
        {
          id: "job",
          label: "직업",
          hint: "맞는 게 없으면 가장 가까운 것을 골라 주세요.",
          maxLength: 60,
          options: [
            "벤처캐피탈(VC) 등 투자기관 종사자",
            "스타트업 / 벤처기업 / 예비 창업자",
            "대기업 / 중견기업 종사자 (전략투자, M&A, 신사업 담당 등)",
            "정부 / 공공기관 / 유관기관 종사자 (정책, 지원, 보육기관 등)",
            "금융기관 종사자 (은행, 증권, 보험, 연기금 등)",
            "학계 / 연구기관 / 언론사 종사자"
          ],
          personal: true
        },
        {
          id: "found",
          label: "VC Discovery 웹진을 알게 된 경로",
          hint: "",
          maxLength: 60,
          options: [
            "인터넷 포털 검색",
            "한국벤처캐피탈협회(KVCA) 홈페이지",
            "한국벤처캐피탈협회(KVCA) SNS 채널 (인스타그램, 유튜브 등)",
            "한국벤처캐피탈협회(KVCA) 뉴스레터",
            "지인 추천 및 소개"
          ]
        },
        {
          id: "why",
          label: "웹진을 구독하는 이유",
          hint: "",
          maxLength: 80,
          options: [
            "VC/스타트업/투자 업계의 최신 동향과 주요 이슈를 파악하기 위해",
            "투자 유치 성공 사례 등 구체적인 투자 정보를 얻기 위해",
            "한국벤처캐피탈협회 및 유관기관의 정책, 사업, 행사(IR, 로드쇼, 세미나 등) 정보를 확인하기 위해",
            "벤처투자 관련 교육, 네트워킹 등 역량 강화 프로그램 정보를 얻기 위해"
          ]
        },
        {
          id: "visit",
          label: "웹진 방문 빈도",
          hint: "",
          maxLength: 20,
          options: [
            "주 1~2회",
            "주 3회 이상",
            "월 1~4회",
            "월 5회 이상",
            "방문하지 않음"
          ],
          personal: true
        },
        {
          id: "category",
          label: "웹진에서 가장 흥미 있는 카테고리",
          hint: "",
          maxLength: 40,
          options: [
            "인터뷰(NEW People, VC People)",
            "회원사 소식",
            "팁스 소식, 스케일업 팁스 소식",
            "투자지원",
            "KVCA NEWS",
            "한국벤처캐피탈연수원 소식"
          ]
        },
        {
          id: "webzineSat",
          label: "웹진 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "improve",
          label: "웹진에서 개선했으면 하는 부분",
          hint: "",
          maxLength: 60,
          options: [
            "VC, 스타트업, 정책 동향 등 투자 관련 정보 확대",
            "콘텐츠의 흥미도 및 몰입도 강화",
            "가독성 및 디자인 개선",
            "모바일 환경 개선",
            "웹진 발행주기"
          ]
        },
        {
          id: "moreTopics",
          label: "웹진에서 더 다뤘으면 하는 내용",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 5000
        },
        {
          id: "newsletter",
          label: "VC Discovery 뉴스레터 구독 여부",
          hint: "",
          maxLength: 5,
          options: [
            "네",
            "아니오"
          ],
          personal: true
        },
        {
          id: "newsletterFreq",
          label: "뉴스레터를 확인하는 빈도",
          hint: "",
          maxLength: 40,
          options: [
            "발행되는 모든 호수를 확인한다",
            "관심가는 내용이 있을 때만 확인한다",
            "가끔 확인한다",
            "거의 확인하지 않는다"
          ],
          personal: true
        },
        {
          id: "newsletterSat",
          label: "뉴스레터 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "opinion",
          label: "웹진·뉴스레터에 대한 의견",
          hint: "한두 문장이면 돼요.",
          multiline: true,
          maxLength: 5000
        }
      ],
      consents: [
        {
          label: "한국벤처캐피탈협회 설문의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 전화번호. 목적: 설문·이벤트 운영(참여 확인, 결과·당첨 안내). 보관: 목적을 이룬 뒤 바로 파기(이벤트는 경품 발송 뒤 파기). 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://www.menteimo.com/survey.html?e_idx=959",
        form: "#playForm",
        expect: [
          {
            selector: "#submitBtn",
            text: "제출하기"
          },
          {
            selector: "body",
            text: "2026 한국벤처캐피탈협회"
          },
          {
            selector: "#playForm",
            text: "VC Discovery 웹진에 대해 전반적으로 만족하시나요?"
          },
          {
            selector: "#playForm",
            text: "한국벤처캐피탈협회의 웹진&뉴스레터에 대한 의견을 자유롭게 남겨주세요."
          },
          {
            selector: "#privacyBox",
            text: "개인정보 수집·이용에 동의합니다"
          }
        ],
        fields: [
          {
            selector: "#pf_user_name",
            value: "profile.name"
          },
          {
            selector: "#pf_user_phone",
            value: "profile.phone"
          },
          {
            selector: "section[data-qid=qtmqqwt]",
            value: "answer.gender"
          },
          {
            selector: "section[data-qid=qd72obp]",
            value: "answer.age"
          },
          {
            selector: "section[data-qid=qt585wl]",
            value: "answer.job"
          },
          {
            selector: "section[data-qid=qms4kdl]",
            value: "answer.found"
          },
          {
            selector: "section[data-qid=qip807n]",
            value: "answer.why"
          },
          {
            selector: "section[data-qid=qq80g0y]",
            value: "answer.visit"
          },
          {
            selector: "section[data-qid=q1mqy40]",
            value: "answer.category"
          },
          {
            selector: "section[data-qid=qkehanm]",
            value: "answer.webzineSat"
          },
          {
            selector: "section[data-qid=quew551]",
            value: "answer.improve"
          },
          {
            selector: "section[data-qid=q25cdhb]",
            value: "answer.moreTopics"
          },
          {
            selector: "section[data-qid=qvutvcd]",
            value: "answer.newsletter"
          },
          {
            selector: "section[data-qid=q5mzxe0]",
            value: "answer.newsletterFreq"
          },
          {
            selector: "section[data-qid=q8pikfm]",
            value: "answer.newsletterSat"
          },
          {
            selector: "section[data-qid=qvbkw0u]",
            value: "answer.opinion"
          }
        ],
        checks: [
          {
            selector: "#privacyAgree"
          }
        ],
        submit: "#submitBtn",
        done: {
          selector: "body",
          text: "응답이 저장되었습니다"
        }
      }
    },
    note: "12월 27일(일) 밤 11시 59분까지. 참여자 중 30명을 추첨해 네이버페이 포인트 2만 원권을 줘요. 따로 발표하지 않고 12월 31일쯤 경품을 보내요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "ace-etf-us-ai-top6-chosung-quiz",
    title: "ACE 미국AI TOP6 Plus 초성 퀴즈",
    host: "한국투자신탁운용 ACE ETF",
    url: "https://www.aceetf.co.kr/cs/notice/7544",
    prize: "투썸플레이스 망고생 케이크 50명, 투썸플레이스 애플망고주스R+아메리카노R 50명",
    deadline: "2026-12-31",
    announceDate: "2027-01-07",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    target: {
      minAge: 14
    },
    tasks: [
      "공지 아래쪽 'A로 시작하는 기업' 칸에 정답을 적고 '제출하기' 누르기",
      "이어 뜨는 창에 이름·휴대폰 번호를 적고 개인정보 수집·이용(만 14세 이상)에 동의해 응모"
    ],
    answers: [
      {
        label: "초성 퀴즈 정답 (A로 시작하는 기업, ㅇㅌㄹㅍ)",
        text: "앤트로픽"
      }
    ],
    note: "12월 31일(목)까지. 정답자 중 추첨으로 투썸플레이스 망고생 케이크 50명, 애플망고주스+아메리카노 50명에게 줘요. 당첨자는 2027년 1월 7일(목) ACE ETF 홈페이지에 올라와요. 정답은 공지 속 'MANGOS' 설명의 Anthropic(앤트로픽)이에요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "homelearn-2026-winter-lyrics-quiz",
    title: "아이스크림 홈런 '내일도 홈런' 가사 맞히기",
    host: "아이스크림 홈런(아이스크림에듀)",
    url: "https://www.home-learn.co.kr/event/evt26H2CfExpEdu.do",
    prize: "신세계상품권 5만 원 5명, 배달의민족 2만 원권 15명, 치킨 10명, 다이소 모바일 금액권 5천 원 100명, 홈런볼 200명",
    deadline: "2027-01-31",
    announceDate: "2027-02-11",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "comment",
          label: "가사 빈칸 정답과 응원 한마디",
          hint: "빈칸 정답은 '홈런'이에요. 정답과 응원 한마디를 함께 적어요. 이름 일부를 가린 채 이벤트 페이지 댓글로 보여요.",
          multiline: true,
          maxLength: 300
        }
      ],
      consents: [
        {
          label: "만 14세 이상이에요",
          detail: "만 14세 미만은 보호자가 참여해야 해요."
        },
        {
          label: "아이스크림에듀의 개인정보 수집·이용에 동의해요",
          detail: "목적: 이벤트 참여자 확인, 당첨자 선정과 당첨 안내. 항목: 이름, 연락처. 보관: 이벤트가 끝난 날부터 30일까지. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        form: "#memoForm",
        expect: [
          {
            selector: "#memoForm label",
            text: "만 14세 이상입니다"
          },
          {
            selector: "#memoForm label",
            text: "개인정보 수집 및 이용동의"
          },
          {
            selector: "#memoForm",
            text: "이벤트 참여자 확인, 당첨자 선정 및 당첨 안내"
          },
          {
            selector: "#memoForm button",
            text: "글쓰기"
          }
        ],
        fields: [
          {
            selector: "#outer_nm",
            value: "profile.name"
          },
          {
            selector: "#outer_cell",
            value: "profile.phone"
          },
          {
            selector: "#memoTitle",
            value: "answer.comment"
          }
        ],
        checks: [
          {
            selector: "#board_child_prv"
          },
          {
            selector: "#board_chk_val_prv"
          }
        ],
        submit: {
          selector: "button",
          text: "글쓰기"
        },
        // 글쓰기는 안내 창 없이 댓글 목록만 새로 불러온다. 내가 쓴 댓글이 목록에 보이면 접수된 것이다.
        done: {
          selector: ".reply_list",
          text: "answer.comment",
          fromValue: true
        }
      }
    },
    note: "2027년 1월 31일(일)까지. 가사 빈칸 정답과 응원 댓글을 남기면 추첨으로 신세계상품권 5만 원(5명), 배달의민족 2만 원권(15명), 치킨(10명), 다이소 5천 원권(100명), 홈런볼(200명)을 줘요. 당첨자는 2월 11일(목)에 이벤트 페이지에 올라오고, 모바일 경품은 적은 번호로 보내요. 한 사람당 댓글 하나만 인정돼요. 같은 페이지의 무료체험 신청 경품은 체험 신청이 조건이라 따로예요.",
    verifiedAt: "2026-12-24"
  },
  {
    id: "samchully-together-2026-12-event",
    title: "삼천리 온라인 사보 <Together> 12월호 댓글·퀴즈·설문 이벤트",
    host: "삼천리",
    url: "https://sabo.samchully.co.kr/202612/event.php",
    applyUrl: "https://moaform.com/q/0X8bTc",
    prize: "메가MGC커피 기프티콘, 20명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "quiz",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "사보 12월호 기사를 읽고 퀴즈·설문(모아폼)에 답하기",
        url: "https://moaform.com/q/0X8bTc"
      },
      {
        text: "기사를 읽고 느낀 점을 칼럼 댓글란에 남기면 당첨 확률이 올라가요",
        url: "https://sabo.samchully.co.kr/202612/"
      }
    ],
    note: "12월 28일(월)까지. 칼럼 댓글을 남기거나 퀴즈·설문에 참여한 사람 중 20명을 추첨해 메가MGC커피 기프티콘을 줘요. 당첨자는 2027년 1월호 사보에 올리고 따로 알려 주며, 기프티콘은 참여한 휴대폰 번호로 보내요. 퀴즈·설문 폼에 자동 응답 방지 확인이 있어서 직접 응모해야 해요.",
    verifiedAt: "2026-12-23"
  },
  {
    id: "gugak-2026-12-persons",
    title: "국립국악원 국악사전 인물편 공개 기념 이벤트",
    host: "국립국악원",
    url: "https://www.gugak.go.kr/site/program/board/basicboard/view?menuid=001005006001&pagesize=10&boardtypeid=58&boardid=49340&lang=ko",
    prize: "커피 기프티콘, 50명",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "survey",
    fields: [],
    tasks: [
      "내 이름(또는 별명)의 초성 확인하기",
      "국악사전 인물편에서 같은 초성을 가진 인물 표제어 찾기",
      "찾은 표제어명과 링크를 이벤트 응모폼에 제출(별명으로 참여하면 이름도 함께 입력)",
    ],
    note: "12월 27일(일)까지. 국악사전 인물편 공개를 기념해, 내 이름이나 별명의 초성과 같은 초성을 가진 인물 표제어를 국악사전에서 찾아 응모폼에 내면 추첨으로 50명에게 커피 기프티콘을 줘요. 당첨자는 12월 28일(월)에 발표해요. 응모폼 주소는 공고 글에서 확인해 주세요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "geumcheon-2026-12-harmony-survey",
    title: "2027 금천하모니축제 발전방안 설문조사",
    host: "금천구",
    url: "https://www.geumcheon.go.kr/portal/selectBbsNttView.do?key=293&bbsNo=4&nttNo=272283",
    prize: "커피쿠폰 5천 원 상당, 100명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "survey",
    fields: [],
    tasks: [],
    note: "온라인 설문(구글 폼)이 조기 마감돼 지금은 응답을 받지 않아요(응모 불가). 원래는 12월 28일(월)까지 2027 금천하모니축제 발전방안 설문에 참여하면 추첨으로 100명에게 5천 원 커피쿠폰을 주는 이벤트였어요. 다시 열리는지는 금천구 공고에서 확인해 주세요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "ansan-2026-12-wish",
    title: "안산시 시정소식지 독자참여: 2027년 새해 바람 보내기",
    host: "안산시",
    url: "https://www.ansan.go.kr/ansantalktalk/content/participation/event.html?pg=vv&page=1&fidx=26637&opt=&sword=",
    prize: "모바일 상품권 1만 원 상당, 100명",
    deadline: "2026-12-30",
    announceDate: "",
    method: "comment",
    fields: [],
    tasks: ["이벤트 페이지(QR코드)에서 2027년 안산시에 바라는 점을 적어 참여하기"],
    note: "12월 30일(수)까지. 2027년 새해를 맞아 안산시에 바라는 점을 남기면 추첨으로 100명에게 1만 원 모바일 상품권을 줘요. 채택되면 2027년 시정소식지 '안산톡톡' 특집호 등에 실릴 수 있어요. 당첨자 발표일은 공고에 안내돼 있지 않아요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "namuk-2026-culture-goods-survey",
    title: "국립농업박물관 2026 문화상품 공모전 선정작 선호도 조사",
    host: "국립농업박물관",
    url: "https://www.namuk.or.kr/artclSearch/kr/2033/artclView.do",
    applyUrl: "https://form.naver.com/response/HGXHQpO0R8Z",
    prize: "펜슬 파우치, 50명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [],
    tasks: [
      {
        text: "네이버 폼에서 선정작 5점의 선호도·구매의향 설문에 참여하기",
        url: "https://form.naver.com/response/HGXHQpO0R8Z",
      },
    ],
    note: "12월 31일(목)까지. 국립농업박물관 문화상품 공모전에서 뽑힌 상품 5점을 보고 선호도·구매의향 설문에 답하면 추첨으로 50명에게 펜슬 파우치를 줘요(경품은 2027년 1월 중 배송). 당첨자 발표일은 공고에 안내돼 있지 않아요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "asan-2026-12-suggestion-event",
    title: "아산시 제안창구 참여 이벤트 '함께 만드는 더 나은 내일'",
    host: "아산시",
    url: "https://www.asan.go.kr/sotong/develop/opinion_poll/?tb_nm=setting_opinionPoll&m_mode=view&pds_no=2026113018072039113&PageNo=1&tab=all",
    prize: "모바일 상품권, 20명",
    deadline: "2026-12-31",
    announceDate: "2027-01-05",
    method: "survey",
    fields: ["name", "gender", "phone"],
    tasks: [
      "아산시 통합회원으로 로그인하기",
      "12월 중 '제안하기'에서 제안을 1개 이상 작성하기",
      "설문(성명·성별·연락처, 제안 작성 여부, 개인정보 동의)에 응답하고 제출하기",
    ],
    note: "12월 31일(목)까지. 아산시 시민참여 플랫폼에 로그인해 12월 중 제안을 1개 이상 쓰고 이 설문에 참여하면 추첨으로 20명에게 모바일 상품권을 줘요. 제안을 쓰지 않으면 참여로 인정되지 않고, 로그인해야 제출돼요. 당첨자는 2027년 1월 5일(화)부터 개별로 알려 줘요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "mohw-2026-nosmoking-plus",
    title: "보건복지부 금연구독 플러스(PLUS) 캠페인",
    host: "보건복지부",
    url: "https://www.mohw.go.kr/gallery.es?act=view&bid=0015&list_no=380703&mid=a10314000000",
    applyUrl: "https://nodam.kr/plus/",
    prize: "이동형 스마트 TV, 영화 관람권 등 추첨",
    deadline: "2027-01-08",
    announceDate: "2027-01-29",
    method: "survey",
    fields: ["name", "phone"],
    tasks: [
      {
        text: "금연캠페인 누리집에서 '나만의 금연구독 플러스 찾기'로 질문에 답하고 추천받기",
        url: "https://nodam.kr/plus/",
      },
      "이름·연락처를 등록해 응모 완료하기",
      "(선택) 추천 결과를 공식 인스타그램(@nosmokingkorea)을 태그해 올리면 당첨 확률 올리기",
    ],
    note: "2027년 1월 8일(금)까지. 금연캠페인 누리집에서 간단한 질문에 답해 나에게 맞는 금연 서비스를 추천받고 이름·연락처를 등록하면, 추첨으로 이동형 스마트 TV·영화 관람권 등을 줘요. 추천 결과를 공식 인스타그램(@nosmokingkorea)을 태그해 올리면 당첨 확률이 올라가요(선택). 당첨자는 2027년 1월 29일(금) 금연캠페인 누리집과 공식 인스타그램에 발표해요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "mmca-2026-exhibition-awards",
    title: "국립현대미술관 2026 나만의 전시 어워즈",
    host: "국립현대미술관",
    url: "https://www.mmca.go.kr/artResearch/newsLetterInfo.do?nlId=202612110001503",
    applyUrl: "https://form.naver.com/response/HV3TcuT41Cz",
    prize: "다이소 모바일 금액권 3천 원, 100명",
    deadline: "2027-01-10",
    announceDate: "2027-01-13",
    method: "vote",
    fields: [],
    tasks: [
      {
        text: "네이버 폼에서 시상 부문별로 올해 본 전시를 골라 답변 제출하기(네이버 로그인 필요)",
        url: "https://form.naver.com/response/HV3TcuT41Cz",
      },
    ],
    note: "2027년 1월 10일(일)까지. 올 한 해 국립현대미술관 전시 중 시상 부문별로 마음에 든 전시를 골라 응모하면 추첨으로 100명에게 다이소 3천 원 모바일 금액권을 줘요. 이 네이버 폼은 네이버 로그인을 해야 응답할 수 있어서 자동 응모 대신 직접 참여해요. 당첨자는 2027년 1월 13일(수) 개별로 연락해요. 중복 참여는 지양해 주세요.",
    verifiedAt: "2026-12-24",
  },
  {
    id: "busanpa-2026-homepage-survey",
    title: "2026년 부산항만공사 홈페이지 만족도 조사",
    host: "부산항만공사(BPA)",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeQHo_4l-rV6SpZt-csTup9-B1n0EzGGYa05wWwxgY1FrVbdw/viewform",
    prize: "모바일 커피쿠폰, 20명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "구글 폼에서 설문에 답하고 응모 정보를 적어 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeQHo_4l-rV6SpZt-csTup9-B1n0EzGGYa05wWwxgY1FrVbdw/viewform"
      }
    ],
    note: "12월 31일(목)까지. 홈페이지 만족도 설문에 답하고 경품 응모(이름·휴대전화번호)까지 하면 20명을 뽑아 모바일 커피쿠폰을 줘요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "bworld-2026-renewal-entry",
    title: "새로워진 B world 리뉴얼 기념 경품 이벤트",
    host: "SK브로드밴드",
    url: "https://www.bworld.co.kr/benefit/event/bworld-renewal-entry",
    prize: "맥북 에어 M5(512G), 다이슨 에어랩 멀티 스타일러 앤 드라이어, 네이버페이 5만 원, 배달의민족 3만 원(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "signup",
    fields: [
      "name",
      "phone"
    ],
    target: {
      minAge: 14
    },
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "만 14세 이상이에요",
          detail: "폼의 필수 확인 항목이에요."
        },
        {
          label: "SK브로드밴드의 개인정보 수집·이용에 동의해요",
          detail: "목적: SK브로드밴드 경품 이벤트 참여. 항목: 이름, 연락처. 보관: 당첨자 선정과 경품 발송 후 파기. 동의하지 않으면 참여가 제한될 수 있어요."
        },
        {
          label: "응모하면 상담 안내 문자가 올 수 있어요",
          detail: "응모 화면에 '상담 안내 문자가 자동 발송될 수 있으나 실제 전화는 진행되지 않습니다'라고 나와요."
        }
      ],
      recipe: {
        form: ".renewal-entry__form",
        expect: [
          {
            selector: ".renewal-entry__form-title",
            text: "경품 이벤트 응모 정보 입력"
          },
          {
            selector: ".renewal-entry__agree",
            text: "만 14세 이상입니다."
          },
          {
            selector: ".renewal-entry__agree",
            text: "개인정보 수집 및 이용 동의"
          },
          {
            selector: "#renewal-entry-terms-privacy",
            text: "SK브로드밴드 경품 이벤트 참여"
          },
          {
            selector: ".renewal-entry__notes",
            text: "1인 1회 참여"
          }
        ],
        fields: [
          {
            selector: "input[name=\"renewal-entry-name\"]",
            value: "profile.name"
          },
          {
            selector: "input[name=\"renewal-entry-phone\"]",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "input[name=\"renewal-entry-agree\"][value=\"age\"]"
          },
          {
            selector: "input[name=\"renewal-entry-agree\"][value=\"privacy\"]"
          }
        ],
        submit: ".renewal-entry__submit",
        done: {
          selector: "#renewal-entry-done",
          text: "응모가 완료 되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 이름과 연락처만 내면 추첨으로 맥북 에어 M5, 다이슨 에어랩, 네이버페이 5만 원, 배민 3만 원 중 하나를 줘요. 당첨자는 2027년 1월 초 B world 홈페이지 공지와 개별 연락으로 알려요. 1인 1회(중복이면 처음 응모만 인정), 만 14세 이상. 가입·구매 조건은 없지만, 응모하면 인터넷·TV 상담 안내 문자가 올 수 있어요(전화는 안 한대요).",
    verifiedAt: "2026-12-25"
  },
  {
    id: "channelj-japan-diary-2026-xmas-test",
    title: "채널J <일본 여행 다이어리> 새 에피소드 기념 여행 취향 테스트 이벤트",
    host: "채널J",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSf3nDf6ACqm6jqu53Ks9aaWD7UXipdH8ZV5La5iOVnMpj0t8Q/viewform",
    prize: "<일본 여행 다이어리> 스페셜 기프트(출연자 친필 사인 포함), 5명(추첨)",
    deadline: "2027-01-03",
    announceDate: "2027-01-07",
    method: "survey",
    fields: [
      "name",
      "phone",
      "zip",
      "address",
      "addressDetail"
    ],
    tasks: [
      {
        text: "구글 폼에서 설문에 답하고 응모 정보를 적어 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSf3nDf6ACqm6jqu53Ks9aaWD7UXipdH8ZV5La5iOVnMpj0t8Q/viewform"
      }
    ],
    note: "2027년 1월 3일(일)까지. 간단한 일본 여행 취향 테스트를 하고 응모하면 5명을 추첨해 <일본 여행 다이어리> 스페셜 기프트(출연자 친필 사인 포함)를 줘요. 당첨자는 1월 7일(목)에 경품을 개별로 받아요. 경품 배송용으로 주소를 적어요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "cufs-joongang-2026-12-book",
    title: "사이버한국외대 X 중앙일보 '책 읽는 우리' 12월 추천 도서 증정 이벤트",
    host: "사이버한국외국어대학교·중앙일보",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdRShuYeGVkUa1QWH2MRagG5c1s_YVa4fkQR7cx2YQeHakkhA/viewform",
    prize: "12월 추천 도서 중 고른 책 1권(추첨)",
    deadline: "2027-01-10",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "address",
      "addressDetail"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "book",
          label: "받고 싶은 책",
          hint: "당첨되면 고른 책을 보내 줘요. 잘못 골라도 바꿔 주지 않아요.",
          maxLength: 60,
          options: [
            "1. 일일업무 보고서 (황시운)",
            "2. 잠수교에 누가 있다 (김성중)",
            "3. 오늘의 기세 (이현)",
            "4. 뉴 잭 스윙 (박서련)",
            "5. 여고X담 (이두온 외)",
            "6. 나중엔 다들 반대했었다고 말할 것이다 (오마르 엘 아카드)",
            "7. 불가능한 공화국 - 상업의 시대와 프랑스 혁명 (김민철)",
            "8. 일곱개의 이름 - 정수일 평전 (차병직)",
            "9. 역사 앞에서 상 (김성칠)",
            "10. 사건은 왜 항상 금요일 밤에 일어나는가 (남은주)",
            "11. 마음 해결사 깜냥 (홍민정)",
            "12. 윤지의 초대 (황지영)",
            "13. 심장, 유영 (최현진)",
            "14. 국어 교과서 작품 읽기: 중3 수필·비문학 (조인혜, 주예지 엮음)",
            "15. 경성 활자 미스터리 (이미정)"
          ]
        },
        {
          id: "mobile",
          label: "휴대폰 번호",
          hint: "폼이 010-1234-5678 모양으로 적어 달라고 해요.",
          maxLength: 13,
          prefill: "{phone.1}-{phone.2}-{phone.3}"
        },
        {
          id: "address",
          label: "책 받을 주소(상세주소까지)",
          hint: "정확한 배송을 위해 상세주소까지 적어 달래요.",
          maxLength: 300,
          prefill: "{profile.address} {profile.addressDetail}"
        },
        {
          id: "group",
          label: "참여 구분",
          hint: "",
          maxLength: 40,
          personal: true,
          options: [
            "일반인",
            "중앙일보 구독자",
            "사이버한국외대 관심자",
            "사이버한국외대 재학생, 휴학생",
            "사이버한국외대 졸업생",
            "사이버한국외대 대학원 재학생, 휴학생",
            "사이버한국외대 대학원 졸업생"
          ]
        },
        {
          id: "source",
          label: "이벤트를 알게 된 곳",
          hint: "",
          maxLength: 40,
          personal: true,
          options: [
            "중앙일보 신문지면",
            "사이버한국외대 홈페이지 공지사항",
            "사이버한국외대 블로그",
            "사이버한국외대 인스타그램",
            "사이버한국외대 웹진 미네르바",
            "사이버한국외대 학부 커뮤니티 (밴드, 단체 채팅방 등)"
          ]
        },
        {
          id: "sns",
          label: "(선택) 학교 블로그·인스타그램에 댓글·좋아요·공유를 했다면 채널과 아이디",
          hint: "예: 블로그, 댓글&좋아요, 닉네임. 하지 않았으면 비워 둬요.",
          multiline: true,
          maxLength: 500,
          optional: true
        }
      ],
      consents: [
        {
          label: "사이버한국외국어대학교의 개인정보 수집·이용에 동의해요",
          detail: "목적: '책 읽는 우리' 캠페인 12월 이벤트 당첨자 경품(도서) 발송. 항목: 성함, 휴대폰번호, 주소, SNS 아이디(해당자). 보관: 2027년 1월 20일까지(경품 발송 직후 파기 예정). 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "다음 중 읽고 싶은 도서를 한 권 선택해주세요."
          },
          {
            selector: "[role=listitem]",
            text: "이벤트 참여와 당첨 시 도서 발송을 위한 개인정보 수집 및 이용에 동의하십니까?"
          },
          {
            selector: "[role=listitem]",
            text: "귀하는 본 이벤트를 어디서 접하셨습니까?"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[2092760763,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[933375777,\"]",
            value: "answer.book"
          },
          {
            selector: "[data-params*=\"[1293856845,\"]",
            value: "text:네, 개인정보 수집·이용 목적, 수집하려는 개인정보의 항목, 개인정보의 보유 및 이용 기간을 확인하였으며 이에 동의합니다."
          },
          {
            selector: "[data-params*=\"[1211882196,\"]",
            value: "answer.mobile"
          },
          {
            selector: "[data-params*=\"[997786910,\"]",
            value: "answer.address"
          },
          {
            selector: "[data-params*=\"[820087800,\"]",
            value: "answer.group"
          },
          {
            selector: "[data-params*=\"[1914873080,\"]",
            value: "answer.source"
          },
          {
            selector: "[data-params*=\"[731869891,\"]",
            value: "answer.sns",
            optional: true
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "제출이 완료되었습니다"
        }
      }
    },
    note: "2027년 1월 10일(일)까지. 15권의 추천 도서 중 읽고 싶은 책을 하나 골라 응모하면, 추첨으로 그 책을 보내 줘요. 책 배송용으로 주소를 적어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "cwma-2026-winter-crossword-quiz",
    title: "건설근로자공제회와 함께하는 겨울철 낱말 퀴즈 이벤트",
    host: "건설근로자공제회",
    url: "https://blog.naver.com/cwmaphoto/224528163096",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdtogpS8OlCVRXD0tSkSKhraArBs2tgusnXUhfwzDNZXR9e_Q/viewform",
    prize: "메가커피 상품권(추첨)",
    deadline: "2026-12-29",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "낱말 퀴즈 8문제를 아래 정답으로 적어 응모해요",
          detail: "가로 1 방진망, 2 난방기, 3 제동장치, 4 안전대 / 세로 1 방한복, 2 손난로, 3 제설제, 4 작업대. 공고 퍼즐 그림에 칸마다 초성(가로1 ㅂㅈㅁ, 가로2 ㄴㅂㄱ, 가로3 ㅈㄷㅈㅊ, 가로4 ㅇㅈㄷ, 세로1 ㅂㅎㅂ, 세로2 ㅅㄴㄹ, 세로3 ㅈㅅㅈ, 세로4 ㅈㅇㄷ)이 나와 있고, 문제 설명과 글자 수, 가로·세로가 만나는 글자(방·난·제·대)가 모두 맞아요."
        },
        {
          label: "건설근로자공제회의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의합니다.'로 답해요. 항목: 성함, 연락처, SNS ID. 보관: 경품 발송 후 2주까지. 동의하지 않으면 이벤트 참여 대상에서 빠져요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdtogpS8OlCVRXD0tSkSKhraArBs2tgusnXUhfwzDNZXR9e_Q/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "건설근로자공제회와 함께하는 겨울철 낱말 퀴즈이벤트"
          },
          {
            selector: "[role=listitem]",
            text: "건설현장에서 먼지나 분진이 주변으로 날리는 것을 막기 위해 설치하는 망은? (3글자)"
          },
          {
            selector: "[role=listitem]",
            text: "높은 곳에서 작업할 때 작업자가 올라서서 작업할 수 있도록 설치하는 구조물은? (3글자)"
          },
          {
            selector: "[role=listitem]",
            text: "개인정보 수집·이용에 동의 하십니까?"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[97795094,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1388309071,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1411356670,\"]",
            value: "text:방진망"
          },
          {
            selector: "[data-params*=\"[1888444758,\"]",
            value: "text:난방기"
          },
          {
            selector: "[data-params*=\"[899482423,\"]",
            value: "text:제동장치"
          },
          {
            selector: "[data-params*=\"[364221157,\"]",
            value: "text:안전대"
          },
          {
            selector: "[data-params*=\"[406927466,\"]",
            value: "text:방한복"
          },
          {
            selector: "[data-params*=\"[719684597,\"]",
            value: "text:손난로"
          },
          {
            selector: "[data-params*=\"[994683472,\"]",
            value: "text:제설제"
          },
          {
            selector: "[data-params*=\"[374430434,\"]",
            value: "text:작업대"
          },
          {
            selector: "[data-params*=\"[1920506613,\"]",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "낱말 퀴즈에 참여해주셔서 감사합니다"
        }
      }
    },
    answers: [
      {
        label: "가로 1",
        text: "방진망"
      },
      {
        label: "가로 2",
        text: "난방기"
      },
      {
        label: "가로 3",
        text: "제동장치"
      },
      {
        label: "가로 4",
        text: "안전대"
      },
      {
        label: "세로 1",
        text: "방한복"
      },
      {
        label: "세로 2",
        text: "손난로"
      },
      {
        label: "세로 3",
        text: "제설제"
      },
      {
        label: "세로 4",
        text: "작업대"
      }
    ],
    note: "12월 29일(화)까지. 겨울철 건설현장 안전 낱말 퍼즐 8문제를 모두 맞힌 사람 중 추첨해 메가커피 상품권을 줘요. 당첨자는 12월 30일(수)에 발표해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "ggtour-2026-instagram-survey",
    title: "2026 경기관광공사 인스타그램 만족도 조사 이벤트",
    host: "경기관광공사",
    url: "https://www.instagram.com/p/DhUoo0QOdpI/",
    applyUrl: "https://form.naver.com/response/2orROdjSR26",
    prize: "다이소 모바일 금액권 5천 원, 300명",
    deadline: "2026-12-31",
    announceDate: "2027-01-04",
    method: "survey",
    fields: [
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "경기관광공사 인스타그램(@gyeonggi_tour) 팔로우하기",
        url: "https://www.instagram.com/gyeonggi_tour/"
      },
      {
        text: "이벤트 게시물에 '참여 완료' 댓글 남기기",
        url: "https://www.instagram.com/p/DhUoo0QOdpI/"
      }
    ],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 10,
          options: [
            "남성",
            "여성",
            "응답하지 않음"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "보기 말고 다른 지역이면 폼에서 '기타'에 지역 이름을 적어야 해서 직접 응모해 주세요.",
          maxLength: 10,
          options: [
            "서울·인천",
            "경기도",
            "해외"
          ],
          personal: true
        },
        {
          id: "followPeriod",
          label: "경기관광공사 인스타그램을 팔로우한 기간",
          hint: "",
          maxLength: 20,
          options: [
            "6개월 미만",
            "6개월 - 1년",
            "1년 이상",
            "팔로우하지 않음"
          ],
          personal: true
        },
        {
          id: "freq",
          label: "게시물을 보는 빈도",
          hint: "",
          maxLength: 20,
          options: [
            "주 4회 이상",
            "주 2~3회",
            "주 1회",
            "월 1~2회",
            "거의 보지 않음"
          ],
          personal: true
        },
        {
          id: "route",
          label: "계정을 알게 된 경로",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "피드·릴스 추천",
            "지인 공유·태그",
            "인플루언서·협업 게시물",
            "끼투어 기자단 블로그",
            "이벤트"
          ]
        },
        {
          id: "sat",
          label: "인스타그램 전반적 만족도",
          hint: "1(매우 불만족)부터 5(매우 만족)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "why",
          label: "만족하는 이유",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "가볼 만한 경기도 여행지를 알게 됨",
            "여행 계획에 바로 쓸 수 있는 정보",
            "감성적인 사진·영상",
            "재미있는 기획 콘텐츠",
            "축제·행사 소식을 빨리 알 수 있음"
          ]
        },
        {
          id: "recommend",
          label: "지인에게 추천할 의향",
          hint: "1(전혀 없음)부터 5(매우 있음)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "visited",
          label: "올해 게시물을 보고 경기도 여행지를 방문한 적",
          hint: "",
          maxLength: 20,
          options: [
            "3회 이상",
            "1-2회",
            "없지만 방문 계획 있음",
            "없음"
          ],
          personal: true
        },
        {
          id: "action",
          label: "게시물을 보고 한 행동",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "게시물 저장",
            "DM으로 지인에게 공유",
            "댓글로 친구 태그",
            "장소를 검색·지도에 저장"
          ]
        },
        {
          id: "memory",
          label: "올해 가장 기억에 남는 콘텐츠",
          hint: "",
          maxLength: 30,
          options: [
            "행사 및 축제 안내 캘린더",
            "테마 지도",
            "취향 큐레이션",
            "미식로드",
            "이달의 타로"
          ]
        },
        {
          id: "format",
          label: "선호하는 콘텐츠 형식",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "릴스(짧은 영상)",
            "카드뉴스형 정보 콘텐츠",
            "감성 사진 한 장",
            "코스·지도형 저장 콘텐츠",
            "스토리(축제 현장·실시간)",
            "라이브"
          ]
        },
        {
          id: "topic",
          label: "2027년에 더 보고 싶은 경기도 관광 콘텐츠 주제",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "계절별 축제·행사",
            "당일치기·대중교통 코스",
            "맛집·카페",
            "숨은 로컬 명소",
            "캠핑·아웃도어",
            "반려동물 동반 관광지",
            "아이와 가기 좋은 곳",
            "야경·포토스팟",
            "무료·할인 혜택 정보"
          ]
        },
        {
          id: "fix",
          label: "가장 개선이 필요한 점",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "정보가 부족함(주소·운영시간·요금)",
            "게시 빈도",
            "댓글·DM 소통",
            "특정 지역에 치우침",
            "기타"
          ]
        },
        {
          id: "wish",
          label: "경기관광공사 인스타그램에 바라는 점이나 응원의 한마디",
          hint: "한두 줄이면 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "place",
          label: "2027년에 소개해 줬으면 하는 경기도 여행지나 테마",
          hint: "예: 겨울 야경 명소, 아이와 가기 좋은 박물관",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "경기관광공사의 개인정보 수집·이용에 동의해요",
          detail: "항목: 인스타그램 아이디, 휴대전화번호. 목적: 당첨자 확인과 경품 발송. 보관: 경품 발송 후 즉시 파기. 동의하지 않으면 설문 참여가 제한될 수 있어요. 당첨자 확인과 경품 발송은 (주)이씨이십일이 맡아요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/2orROdjSR26",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "다이소 모바일 금액권 5천원 (300명)"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "경기관광공사 인스타그램을 팔로우 한 기간"
              }
            ],
            fields: [
              {
                question: "성별",
                value: "answer.gender"
              },
              {
                question: "연령대",
                value: "answer.age"
              },
              {
                question: "거주 지역",
                value: "answer.region"
              },
              {
                question: "인스타그램을 팔로우 한 기간",
                value: "answer.followPeriod"
              },
              {
                question: "인스타그램 게시물을 보는 빈도",
                value: "answer.freq"
              },
              {
                question: "인스타그램 계정을 알게 된 경로",
                value: "answer.route"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "인스타그램에 전반적으로 얼마나 만족하십니까?"
              }
            ],
            fields: [
              {
                question: "인스타그램에 전반적으로 얼마나 만족하십니까?",
                value: "answer.sat"
              },
              {
                question: "만족하신다면 그 이유는 무엇인가요?",
                value: "answer.why"
              },
              {
                question: "지인에게 추천할 의향은?",
                value: "answer.recommend"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "올해 가장 기억에 남는 경기관광공사의 콘텐츠는?"
              }
            ],
            fields: [
              {
                question: "실제로 경기도 여행지를 방문한 적이 있습니까?",
                value: "answer.visited"
              },
              {
                question: "게시물을 보고 한 행동을 모두 골라 주세요.",
                value: "answer.action"
              },
              {
                question: "올해 가장 기억에 남는 경기관광공사의 콘텐츠는?",
                value: "answer.memory"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "선호하는 콘텐츠 형식을 골라 주세요"
              }
            ],
            fields: [
              {
                question: "선호하는 콘텐츠 형식을 골라 주세요",
                value: "answer.format"
              },
              {
                question: "2027년에 더 보고 싶은 경기도 관광 콘텐츠 주제는?",
                value: "answer.topic"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "가장 개선이 필요한 점은?"
              }
            ],
            fields: [
              {
                question: "가장 개선이 필요한 점은?",
                value: "answer.fix"
              },
              {
                question: "바라는 점이나 응원의 한마디를 남겨 주세요.",
                value: "answer.wish"
              },
              {
                question: "소개해 주었으면 하는 경기도 여행지나 테마가 있다면",
                value: "answer.place"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "7/7"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "인스타그램 아이디 (팔로우 확인용)"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "인스타그램 아이디 (팔로우 확인용)",
            value: "profile.instagram"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-21-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 경기관광공사 인스타그램을 팔로우하고 만족도 조사에 답한 뒤 이벤트 게시물에 '참여 완료' 댓글을 남기면, 300명을 추첨해 다이소 모바일 금액권 5천 원을 줘요. 당첨자는 2027년 1월 4일(월)에 발표해요. 팔로우 확인용으로 인스타그램 아이디를 적어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "gongju-2026-newsletter-survey",
    title: "공주시 소식지 '흥미진진 공주' 2026년도 만족도 및 의견 설문조사",
    host: "공주시",
    url: "https://form.naver.com/response/BXdSE2kPY8T",
    prize: "CU 모바일상품권 5천 원권, 30명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20~30대",
            "40~50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "source",
          label: "공주시 시정소식을 주로 접하는 곳",
          hint: "",
          maxLength: 30,
          options: [
            "공주 소식지 '흥미진진 공주'",
            "시 홈페이지",
            "이·통장 또는 지인",
            "지역신문",
            "기타"
          ],
          personal: true
        },
        {
          id: "helpful",
          label: "'흥미진진 공주'가 공주시 소식을 아는 데 도움이 되나요?",
          hint: "1은 '전혀 아니다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "sat",
          label: "'흥미진진 공주' 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "section1",
          label: "가장 관심 있게 본 분야(첫 번째)",
          hint: "폼이 두 가지를 고르라고 해요.",
          maxLength: 40,
          options: [
            "표지",
            "독자참여 코너(독자솜씨자랑, 공주말학력고사)",
            "시정 소식(공주 핫이슈, 공주소식)",
            "의회 소식(의회소식)",
            "공주여행지 축제정보(공주핫스팟)",
            "무령왕 일대기 만화(공주코믹스)",
            "공주의 여성인물(공주논픽션)",
            "노포 인터뷰(골목지킴이)",
            "예술가 인터뷰(문화지킴이)",
            "공주특산물 요리정보(제철레시피)",
            "알림(공주알림)",
            "시민기자(공주시 시민기자)",
            "공주시민작품소개(공주갤러리)",
            "문화캘린더(문화·예술·전시·공연)",
            "문화정보(조선그림을읽다)"
          ]
        },
        {
          id: "section2",
          label: "가장 관심 있게 본 분야(두 번째)",
          hint: "첫 번째와 다른 것을 골라 주세요.",
          maxLength: 40,
          options: [
            "표지",
            "독자참여 코너(독자솜씨자랑, 공주말학력고사)",
            "시정 소식(공주 핫이슈, 공주소식)",
            "의회 소식(의회소식)",
            "공주여행지 축제정보(공주핫스팟)",
            "무령왕 일대기 만화(공주코믹스)",
            "공주의 여성인물(공주논픽션)",
            "노포 인터뷰(골목지킴이)",
            "예술가 인터뷰(문화지킴이)",
            "공주특산물 요리정보(제철레시피)",
            "알림(공주알림)",
            "시민기자(공주시 시민기자)",
            "공주시민작품소개(공주갤러리)",
            "문화캘린더(문화·예술·전시·공연)",
            "문화정보(조선그림을읽다)"
          ]
        },
        {
          id: "design",
          label: "'흥미진진 공주' 디자인 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "improve",
          label: "개선할 점",
          hint: "비워 둬도 돼요.",
          maxLength: 300,
          optional: true
        },
        {
          id: "newTopic",
          label: "2027년에 새로 다뤘으면 하는 코너나 주제",
          hint: "비워 둬도 돼요.",
          maxLength: 300,
          optional: true
        }
      ],
      consents: [
        {
          label: "공주시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 진행, 당첨자 안내, 쿠폰 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 설문 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/BXdSE2kPY8T",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "가장 관심 있게 보셨던 분야는 무엇입니까?(2가지 선택)"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "상품 발송을 위해 연락처를 기입해주세요."
          }
        ],
        fields: [
          {
            question: "귀하의 성별은?",
            value: "answer.gender"
          },
          {
            question: "귀하의 연령은?",
            value: "answer.age"
          },
          {
            question: "평소 공주시 시정소식을 주로 무엇을 통해",
            value: "answer.source"
          },
          {
            question: "공주시 소식을 아는데 도움이 된다고",
            value: "answer.helpful"
          },
          {
            question: "소식지에 대한 귀하의 만족도는",
            value: "answer.sat"
          },
          {
            question: "가장 관심 있게 보셨던 분야는",
            value: "answer.section1"
          },
          {
            question: "가장 관심 있게 보셨던 분야는",
            value: "answer.section2"
          },
          {
            question: "디자인은 어떻게 생각하십니까?",
            value: "answer.design"
          },
          {
            question: "개선할 점이 있으시면 적어주시기",
            value: "answer.improve",
            optional: true
          },
          {
            question: "새롭게 다루었으면 하는 코너나 주제에",
            value: "answer.newTopic",
            optional: true
          },
          {
            question: "상품 발송을 위해 성함을 기입해주세요.",
            value: "profile.name"
          },
          {
            question: "상품 발송을 위해 연락처를 기입해주세요.",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-16-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "설문에 협조해주셔서 진심으로 감사드립니다"
        }
      }
    },
    note: "12월 28일(월)까지. 공주시 소식지 '흥미진진 공주' 만족도 설문에 답하면 30명을 뽑아 CU 모바일상품권 5천 원권을 줘요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "gwangmyeong-2027-citizen-talk-survey",
    title: "2027년 광명시 시민과의 대화 사전 설문조사",
    host: "광명시",
    url: "https://form.naver.com/response/j36IRASjSb",
    prize: "커피 쿠폰, 50명",
    deadline: "2027-01-08",
    deadlineTime: "18:00",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "topic",
          label: "시장과 나누고 싶은 주제",
          hint: "",
          maxLength: 200,
          options: [
            "지역경제 분야 : 광명시흥 테크노밸리 조성 및 첨단산업 육성, AI·미래산업 기업 유치, 소상공인 지원 및 지역상권 활성화, 청년·중장년 일자리 확대, 광명산업진흥원 등",
            "교통·철도 분야 : 신안산선·월곶판교선 등 철도사업 추진, 신천~하안~신림선 및 광명시흥선 추진, GTX-D, GTX-G 추진, 광역·시내·마을버스 노선 개선, 공공시설 순환버스 도입, 도로 정체 해소, 주차장 확충 등",
            "도시개발 분야 : 광명시흥 3기 신도시 조성, 하안2 공공주택지구 개발, 재개발·재건축 추진, 도시재생 등",
            "복지·돌봄·기본사회 분야 : 어르신·장애인 통합돌봄, 아동·청소년 돌봄 및 양육 지원, 청년 자립 및 경제적 지원, 1인 가구 지원, 광명형 기본소득 및 기본서비스 확대 등",
            "교육·평생학습 분야 : 교육환경 개선, 학교시설 및 교육 인프라 확충, 청소년 진로·교육 지원, 평생학습 프로그램 확대, 시민 역량 강화 및 미래교육 지원 등",
            "문화·관광·체육 분야 : 광명동굴 관광 활성화, 문화·공연 인프라 확충, 생활체육시설 및 체육 프로그램 확대, 지역축제 활성화 등",
            "공원·녹지·기후환경 분야 : 안양천·목감천 명소화 및 지방정원·국가정원 지정 추진, 생활권 공원·녹지 확충, 정원도시 조성, 탄소중립 및 기후위기 대응, 자원순환 및 재활용 활성화 등",
            "기타 : 위 항목에 포함되지 않은 광명시 발전 및 지역 현안 등"
          ]
        },
        {
          id: "priority",
          label: "2027년 광명시가 가장 먼저 해결해야 할 과제",
          hint: "",
          maxLength: 40,
          options: [
            "지역경제 활성화 및 양질의 일자리 창출",
            "철도·대중교통 개선 및 교통체계 확충",
            "재개발·재건축 및 도시 균형발전",
            "주차난 해소 및 도로·보행환경 개선",
            "저출생 대응 및 복지·돌봄 서비스 확대",
            "교육환경 개선 및 청년 지원",
            "문화·관광·체육 인프라 확충",
            "공원·녹지 확충 및 기후위기 대응",
            "시민 안전 강화 및 생활환경 개선"
          ]
        },
        {
          id: "focus",
          label: "시장과의 대화에서 가장 중점을 둬야 할 부분",
          hint: "",
          maxLength: 50,
          options: [
            "시장과 시민 간 자유로운 소통 및 의견 교환",
            "지역 현안에 대한 구체적인 해결방안 제시",
            "시민이 제기한 문제나 건의사항에 대한 실질적인 답변",
            "광명시의 미래 비전과 중장기 발전계획 설명",
            "주요 정책의 추진상황 및 향후 단계별 추진계획 설명",
            "시민 의견의 시정 반영 및 후속 조치"
          ]
        },
        {
          id: "attend",
          label: "행사(2027년 1월 21일~2월 2일)에 참석할 생각이 있나요?",
          hint: "",
          maxLength: 30,
          options: [
            "네, 참석할 예정입니다.",
            "아니오, 참석하지 않을 예정입니다.",
            "아직 결정하지 않았습니다."
          ],
          personal: true
        },
        {
          id: "attendWhy",
          label: "참석하려는 이유",
          hint: "참석할 예정일 때만 골라요. 비워 둬도 돼요.",
          maxLength: 50,
          options: [
            "시장과 직접 소통할 기회를 얻기 위해",
            "지역의 문제와 불편사항에 대한 해결방안을 듣기 위해",
            "광명시 주요 정책과 추진사업에 관심이 있어서",
            "광명시의 장기적인 발전 방향과 미래 비전을 듣고 싶어서",
            "다른 시민들의 다양한 의견을 듣고 싶어서"
          ],
          optional: true
        },
        {
          id: "skipWhy",
          label: "참석하지 않으려는 이유",
          hint: "참석하지 않을 예정일 때만 골라요. 비워 둬도 돼요.",
          maxLength: 40,
          options: [
            "관심 있는 주제가 아니라서",
            "행사의 형식·진행 방식이 마음에 들지 않아서",
            "개인적 사정으로 참석이 어려워서"
          ],
          optional: true
        },
        {
          id: "proposal",
          label: "시장에게 건의하고 싶은 사항",
          hint: "사는 지역과 구체적인 위치, 겪고 있는 불편과 개선 방안을 함께 적으면 좋아요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "dong",
          label: "사는 곳",
          hint: "광명시에 살지 않으면 '그 외'를 골라요.",
          maxLength: 10,
          options: [
            "광명1동",
            "광명2동",
            "광명3동",
            "광명4동",
            "광명5동",
            "광명6동",
            "광명7동",
            "철산1동",
            "철산2동",
            "철산3동",
            "철산4동",
            "하안1동",
            "하안2동",
            "하안3동",
            "하안4동",
            "소하1동",
            "소하2동",
            "일직동",
            "학온동",
            "그 외"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대 미만",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "job",
          label: "직업",
          hint: "",
          maxLength: 10,
          options: [
            "학생",
            "회사원",
            "자영업자",
            "전문직",
            "전업주부",
            "은퇴자",
            "기타"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "광명시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 휴대폰 번호. 목적: 커피 쿠폰 추첨과 당첨자 안내."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/j36IRASjSb",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "시장과의 대화에서 건의하고 싶은 사항을 구체적으로 작성해주세요."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "쿠폰 지급(추첨)을 위한 휴대폰 번호를 입력해 주세요."
          }
        ],
        fields: [
          {
            question: "시장과 나누고 싶은 주제가 있다면",
            value: "answer.topic"
          },
          {
            question: "가장 우선적으로 해결해야 할 과제는",
            value: "answer.priority"
          },
          {
            question: "가장 중점을 두어야 한다고 생각하는 부분은",
            value: "answer.focus"
          },
          {
            question: "이번 행사에 참여하실 의향이 있습니까?",
            value: "answer.attend"
          },
          {
            question: "(참석 예정시)참석 이유는 무엇입니까?",
            value: "answer.attendWhy",
            optional: true
          },
          {
            question: "(참석하지 않을 예정 시)이유는 무엇입니까?",
            value: "answer.skipWhy",
            optional: true
          },
          {
            question: "건의하고 싶은 사항을 구체적으로 작성해주세요.",
            value: "answer.proposal"
          },
          {
            question: "귀하가 거주하고 계신 지역은 어디입니까?",
            value: "answer.dong"
          },
          {
            question: "귀하의 연령대는 어떻게 되십니까?",
            value: "answer.age"
          },
          {
            question: "귀하의 성별은 무엇입니까?",
            value: "answer.gender"
          },
          {
            question: "귀하의 직업은 무엇입니까?",
            value: "answer.job"
          },
          {
            question: "쿠폰 지급(추첨)을 위한 휴대폰 번호를",
            value: "profile.phone"
          },
          {
            question: "개인정보 수집·이용에 동의하십니까?",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 8일(금) 오후 6시까지. 1월 21일부터 열리는 광명시 '시민과의 대화'에 앞서 시정 의견을 묻는 설문이에요. 참여자 중 50명을 뽑아 커피 쿠폰을 줘요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "icouncil-166-hidden-space-quiz",
    title: "「인천의정소식」 166호(11·12월호) 독자 이벤트: 의회 속 숨은 공간 찾기",
    host: "인천광역시의회",
    url: "https://www.icouncil.go.kr/quiz/quizMastDetail.do?quiz_seq=80",
    applyUrl: "https://www.icouncil.go.kr/quiz/quizEntryRegForm.do?quiz_seq=80",
    prize: "소정의 상품(정답자 중 추첨), 6명",
    deadline: "2027-01-30",
    deadlineTime: "23:59",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "「인천의정소식」 166호 58~59쪽 '독자 이벤트' 사진 속 공간(본관 지하 1층, 의회 소식을 영상으로 담는 곳)의 이름과 역할 확인하기",
        url: "https://www.icouncil.go.kr/journal/ebook.do?seq=166"
      },
      {
        text: "응모 페이지를 '브라우저로 열기'로 열어 이름·휴대폰 번호와 공간 이름·역할을 적고 개인정보 동의 뒤 응모하기",
        url: "https://www.icouncil.go.kr/quiz/quizEntryRegForm.do?quiz_seq=80"
      }
    ],
    note: "2027년 1월 30일(토) 밤 11시 59분까지. 인천시의회 소식지 166호에 나온 '숨은 공간'의 이름과 역할을 맞히면 정답자 중 6명을 뽑아 소정의 상품을 줘요. 당첨자는 167호(1·2월호)가 나올 때 개별로 알려 줘요. 인천시의회 사이트는 앱 화면에서 열리지 않을 수 있어요. '브라우저로 열기'로 열어 직접 응모해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "ipa-2026-sns-survey",
    title: "2026 인천항만공사 SNS 만족도 조사",
    host: "인천항만공사",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdM3jhYLTScfKSD-nUk3mQjBz--N1UVDeGAMQ_0ESgA8B_c3A/viewform",
    prize: "투썸 커피 & 디저트 세트, 100명",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    target: {
      minAge: 14
    },
    tasks: [
      {
        text: "인천항만공사 SNS 채널 하나 이상 팔로우(구독)하기 (예: 인스타그램 @incheon_port_authority)",
        url: "https://www.instagram.com/incheon_port_authority/"
      }
    ],
    auto: {
      questions: [
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 20,
          options: [
            "10대(만 14세 이상)",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 곳",
          hint: "",
          maxLength: 10,
          options: [
            "인천",
            "서울",
            "경기",
            "그 외 지역"
          ],
          personal: true
        },
        {
          id: "source",
          label: "이번 이벤트를 어디서 보고 왔는지",
          hint: "",
          maxLength: 20,
          options: [
            "인스타그램",
            "페이스북",
            "유튜브",
            "네이버 블로그",
            "티스토리",
            "카카오톡 채널",
            "지인 추천"
          ],
          personal: true
        },
        {
          id: "following",
          label: "구독(팔로우) 중인 인천항만공사 SNS 채널",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요. 아래 'SNS 아이디'에 적는 채널과 같게 골라 주세요.",
          maxLength: 20,
          options: [
            "인스타그램",
            "페이스북",
            "유튜브",
            "네이버 블로그",
            "티스토리",
            "카카오톡 채널"
          ],
          personal: true
        },
        {
          id: "why",
          label: "SNS를 주로 찾는 이유",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "인천항만공사의 소식을 받기 위해",
            "인천 섬·여행 정보를 얻기 위해",
            "크루즈·여객터미널 이용 정보를 얻기 위해",
            "항만물류·산업 정보를 얻기 위해",
            "모집·공고 정보를 확인하기 위해",
            "이벤트에 참여하기 위해"
          ]
        },
        {
          id: "useful",
          label: "유용하다고 생각하는 콘텐츠",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "IPA Tips [인천항 이용 꿀팁·정보]",
            "IPA Is [공사 소식]",
            "IPA Notice [공지·모집 안내]",
            "월간 인천항 [월간 소식 영상]",
            "IPA 썰풀이 [토크 영상]",
            "인천항 온더스팟 [현장 스케치 영상]",
            "크리에이터 영상 [인천항·섬 여행기]",
            "디지털 굿즈 [공식 캐릭터 배경 화면]",
            "이벤트"
          ]
        },
        {
          id: "best",
          label: "올해 가장 재미있게 본 콘텐츠 1개와 그 이유",
          hint: "콘텐츠 이름과 재미있었던 이유를 함께 적어 주세요. 무성의한 답은 추첨에서 빠져요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "sat",
          label: "SNS 콘텐츠 만족도",
          hint: "1(낮음)부터 5(높음)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "wantSee",
          label: "2027년에 보고 싶은 콘텐츠",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "인천 섬·바다 여행",
            "크루즈·카페리 여행",
            "항만물류·수출입 이야기",
            "공사 직원·현장 비하인드",
            "해룡이·해린이·해벗이 캐릭터 콘텐츠",
            "퀴즈·참여형 이벤트",
            "채용·지원사업 정보"
          ]
        },
        {
          id: "wish",
          label: "아쉬운 점, 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "account",
          label: "팔로우한 채널과 SNS 아이디(닉네임)",
          hint: "어느 채널인지도 함께 적어 주세요. 예: 인스타그램 / 아이디",
          maxLength: 100,
          prefill: "인스타그램 / {profile.instagram}"
        }
      ],
      consents: [
        {
          label: "인천항만공사의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집·이용에 동의합니다'에 체크해요. 항목: 이름, 휴대폰 번호, SNS 아이디. 목적: 당첨자 확인과 경품 발송. 보관: 경품 발송 완료 후 파기. 동의하지 않으면 이벤트 참여가 어려워요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdM3jhYLTScfKSD-nUk3mQjBz--N1UVDeGAMQ_0ESgA8B_c3A/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "1. 귀하의 연령대를 선택해 주세요"
              },
              {
                selector: "[role=listitem]",
                text: "3. 이번 이벤트를 어디서 보고 오셨나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2015611038,\"]",
                value: "answer.age"
              },
              {
                selector: "[data-params*=\"[329948259,\"]",
                value: "answer.region"
              },
              {
                selector: "[data-params*=\"[37026965,\"]",
                value: "answer.source"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "4. 구독(팔로우) 중인 인천항만공사 SNS 채널은?"
              },
              {
                selector: "[role=listitem]",
                text: "8. 인천항만공사 SNS 콘텐츠 만족도는?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[434626440,\"]",
                value: "answer.following"
              },
              {
                selector: "[data-params*=\"[1734993502,\"]",
                value: "answer.why"
              },
              {
                selector: "[data-params*=\"[1115836891,\"]",
                value: "answer.useful"
              },
              {
                selector: "[data-params*=\"[168846708,\"]",
                value: "answer.best"
              },
              {
                selector: "[data-params*=\"[1080625551,\"]",
                value: "answer.sat"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "9. 2027년도에 인천항만공사 SNS 채널에서 보고 싶은 콘텐츠는"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1731681741,\"]",
                value: "answer.wantSee"
              },
              {
                selector: "[data-params*=\"[1498562462,\"]",
                value: "answer.wish",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "11. 개인정보 수집·이용 동의 (필수)"
          },
          {
            selector: "[role=listitem]",
            text: "■ 수집 항목: 이름, 휴대폰 번호, SNS 아이디"
          },
          {
            selector: "[role=listitem]",
            text: "14. 팔로우한 채널의 SNS 아이디(닉네임)"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1388664923,\"]",
            value: "text:개인정보 수집·이용에 동의합니다"
          },
          {
            selector: "[data-params*=\"[812708702,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1021546500,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1795977202,\"]",
            value: "answer.account"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응모가 완료됐어요"
        }
      }
    },
    note: "12월 27일(일)까지. 인천항만공사 SNS 채널을 팔로우(구독)하고 설문을 끝까지 내면 100명을 추첨해 투썸 커피 & 디저트 세트를 줘요. 당첨자는 12월 30일(수)에 개별 문자로 알려요. 1인 1회, 만 14세 이상만 참여할 수 있고 무성의한 답은 추첨에서 빠져요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "khnmc-foryou-165-quiz",
    title: "강동경희대학교병원 웹진 <FOR YOU+> 겨울호 빈칸 퀴즈",
    host: "강동경희대학교병원",
    url: "https://form.naver.com/response/KhUm4JnbYck",
    prize: "커피 기프티콘, 10명(추첨)",
    deadline: "2027-01-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "address",
      "addressDetail"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "빈칸 1번 정답을 '심근경색'으로 적어 응모해요",
          detail: "겨울호 'The Difference'에 '심근경색은 관상동맥이 혈전으로 갑자기 막혀 심장근육이 손상되거나 괴사하는 질환이다'라고 나와요. 힌트(ㅅㄱㄱㅅ)와도 맞아요."
        },
        {
          label: "빈칸 2번 정답을 '관상동맥우회술'로 적어 응모해요",
          detail: "겨울호 'Solution ②'에 '관상동맥우회술은 좁아지거나 막힌 혈관을 직접 뚫는 대신 새로운 혈류의 길을 만드는 수술이다'라고 나와요. 힌트(ㄱㅅㄷㅁㅇㅎㅅ)와도 맞아요."
        },
        {
          label: "빈칸 3번 정답을 '부정맥'으로 적어 응모해요",
          detail: "겨울호 '닥터's Pick ① 놓치기 쉬운 부정맥, 정확히 찾고 제대로 치료한다'에서 심장이 빠르거나 느리게, 불규칙하게 뛰는 질환으로 설명해요. 힌트(ㅂㅈㅁ)와도 맞아요."
        },
        {
          label: "강동경희대학교병원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소, 답변. 목적: 이벤트 진행과 당첨 안내. 보관: 당첨자 안내 후 1개월. 동의하지 않으면 참여할 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "제공받는 곳: 큐라인, 강동경희대학교병원. 목적: 이벤트 진행과 당첨 안내. 항목: 이름, 연락처, 주소, 답변 등. 보관: 당첨자 안내 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "form.nsv_survey_reply",
            text: "관상동맥이 혈전으로 갑자기 막혀 심장근육이 손상되거나 괴사하는 질환이다"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "우리 몸의 다른 혈관을 이용해 새로운 혈류의 길을 만드는 수술이다"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "심장이 비정상적으로 빠르거나 느리게 뛰거나, 불규칙하게 뛰는 질환이다"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            selector: "#nsv-survey-question-2-short-text-input",
            value: "text:심근경색"
          },
          {
            selector: "#nsv-survey-question-3-short-text-input",
            value: "text:관상동맥우회술"
          },
          {
            selector: "#nsv-survey-question-4-short-text-input",
            value: "text:부정맥"
          },
          {
            selector: "input[placeholder=\"이름을 입력해주세요.\"]",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            selector: "input[placeholder=\"상세 주소를 입력해주세요.\"]",
            value: "profile.addressDetail",
            optional: true
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            question: "개인정보 제 3자 제공 동의",
            value: "text:개인정보 제 3자 제공에 동의합니다."
          }
        ],
        checks: [],
        stopBeforeSubmit: true
      }
    },
    answers: [
      {
        label: "빈칸 1번",
        text: "심근경색"
      },
      {
        label: "빈칸 2번",
        text: "관상동맥우회술"
      },
      {
        label: "빈칸 3번",
        text: "부정맥"
      }
    ],
    note: "2027년 1월 31일(일) 밤 11시 30분까지. 정답자 중 10명을 추첨해 커피 기프티콘을 줘요. 폼의 기본 주소는 '주소검색' 버튼으로만 넣을 수 있어서, 정답·이름·연락처·동의는 자동으로 채우고 주소 검색과 제출은 직접 해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "khnmc-foryou-165-review",
    title: "강동경희대학교병원 웹진 <FOR YOU+> 겨울호 독자 후기 이벤트",
    host: "강동경희대학교병원",
    url: "https://form.naver.com/response/9UKdjnOpvcP",
    prize: "교보문고 기프트카드 2만 원권, 3명(추첨)",
    deadline: "2027-01-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "address",
      "addressDetail"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "review",
          label: "겨울호를 읽고 느낀 점",
          hint: "전반적인 소감이나 인상 깊었던 기사를 한두 문장으로 적어요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "satisfaction",
          label: "<FOR YOU+> 전반적 만족도",
          hint: "",
          maxLength: 20,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "favorite",
          label: "가장 즐겨 보는 콘텐츠",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 80,
          options: [
            "질환별 특집 및 심층 의학 정보(The Difference, Solution)",
            "전문의가 전하는 건강 정보(내일을 여는 의사, 명의의 계절 처방, 닥터's Pick)",
            "최신 의학 연구 및 의료 기술(메디쿠와 논문 읽기)",
            "건강한 식생활 및 영양 정보(슈퍼푸드 컬렉션)",
            "건강 및 생활문화 트렌드(몸을 읽는 시대, 지금, 이게 뜬다!)",
            "여행·산책 및 지역 생활 정보(병원 밖 건강 지도)",
            "환자와 후원인 등 병원과 함께하는 사람들의 이야기(고마운 당신)",
            "협력병원 및 의료 네트워크 소개(베스트 파트너)"
          ]
        },
        {
          id: "topic",
          label: "더 많이 다뤘으면 하는 주제",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "주요 질환의 증상·진단·치료",
            "암 예방 및 치료",
            "만성질환 예방 및 관리",
            "건강검진 및 질환 조기 발견",
            "연령대별·생애주기별 건강 관리",
            "정신 건강 및 스트레스 관리",
            "운동 및 재활",
            "식생활 및 영양 관리",
            "최신 의료 기술 및 의학 연구",
            "건강·생활문화 트렌드",
            "여행·문화·취미 등 일상생활 정보",
            "병원 이용 및 의료 서비스 안내"
          ]
        },
        {
          id: "format",
          label: "가장 선호하는 콘텐츠 형태",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 60,
          options: [
            "핵심 정보를 간결하게 정리한 카드뉴스·인포그래픽",
            "의료진이 설명하는 심층 의학 기사",
            "의료진 인터뷰 및 실제 사례를 담은 스토리형 기사",
            "건강 궁금증을 해결하는 Q&A",
            "실생활에 활용할 수 있는 체크리스트·건강 가이드",
            "사진과 일러스트를 활용한 기사",
            "영상 콘텐츠"
          ]
        },
        {
          id: "help",
          label: "<FOR YOU+>가 어떤 도움이 되었나요?",
          hint: "",
          maxLength: 60,
          options: [
            "질환에 대한 이해가 높아졌다",
            "질환 예방 및 건강 관리에 도움이 되었다",
            "일상생활 속 건강 습관을 실천하는 계기가 되었다",
            "병원의 의료진과 전문 진료 분야를 알게 되었다",
            "강동경희대학교병원에 대한 신뢰가 높아졌다",
            "병원 이용 및 의료 서비스에 대한 정보를 얻었다",
            "다양한 생활문화 정보를 얻었다",
            "특별히 도움이 된 점은 없다"
          ]
        },
        {
          id: "source",
          label: "<FOR YOU+>를 처음 알게 된 경로",
          hint: "",
          maxLength: 60,
          personal: true,
          options: [
            "병원 내 비치된 인쇄 병원보",
            "우편으로 받아 본 인쇄 병원보",
            "강동경희대학교병원 홈페이지",
            "병원 공식 SNS(블로그, 인스타그램, 유튜브 등)",
            "인터넷 검색",
            "의료진 및 병원 관계자 소개",
            "가족 및 지인 소개"
          ]
        },
        {
          id: "frequency",
          label: "얼마나 자주 읽나요?",
          hint: "",
          maxLength: 40,
          personal: true,
          options: [
            "매호 꾸준히 읽는다",
            "1년에 2~3회 정도 읽는다",
            "1년에 1회 정도 읽는다",
            "관심 있는 주제가 있을 때만 읽는다",
            "이번 호를 처음 읽었다"
          ]
        },
        {
          id: "medium",
          label: "인쇄 병원보와 웹진 중 더 자주 보는 것",
          hint: "",
          maxLength: 40,
          personal: true,
          options: [
            "인쇄 병원보만 이용한다",
            "인쇄 병원보를 더 자주 이용한다",
            "인쇄 병원보와 웹진을 비슷하게 이용한다",
            "웹진을 더 자주 이용한다",
            "웹진만 이용한다"
          ]
        },
        {
          id: "wish",
          label: "웹진에 추가·강화됐으면 하는 것",
          hint: "",
          maxLength: 60,
          options: [
            "인쇄 병원보에는 없는 웹진 전용 기사",
            "의료진이 직접 설명하는 건강 정보 영상",
            "핵심 건강 정보를 짧게 전달하는 쇼츠 영상",
            "카드뉴스 및 인포그래픽",
            "질환별 자가 점검 체크리스트",
            "질환 및 건강 정보 검색 기능",
            "관심 주제별 콘텐츠 모아 보기",
            "지난 호 및 지난 기사 모아 보기",
            "관련 진료과·의료진·진료 예약 안내 연계",
            "독자 설문조사 및 참여형 이벤트",
            "신규 발행 및 콘텐츠 업데이트 알림"
          ]
        },
        {
          id: "pain",
          label: "웹진을 쓰면서 불편했던 점",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 60,
          options: [
            "특별히 불편한 점이 없다",
            "웹진에 접속하는 방법을 찾기 어렵다",
            "원하는 콘텐츠를 찾기 어렵다",
            "글자 크기나 화면 구성이 보기 불편하다",
            "스마트폰에서 이용하기 불편하다",
            "콘텐츠를 읽거나 화면을 이동하는 데 시간이 오래 걸린다",
            "지난 호나 지난 기사를 찾아보기 어렵다",
            "웹진을 이용해 본 적이 없다"
          ]
        },
        {
          id: "relation",
          label: "강동경희대학교병원과의 관계",
          hint: "",
          maxLength: 40,
          personal: true,
          options: [
            "환자(입원·외래·건강검진 등)",
            "환자의 보호자 및 가족",
            "지역 주민",
            "병원 교직원",
            "보건·의료 분야 종사자",
            "일반 독자"
          ]
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 10,
          personal: true,
          options: [
            "남성",
            "여성",
            "응답하지 않음"
          ]
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          personal: true,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대",
            "70대 이상"
          ]
        }
      ],
      consents: [
        {
          label: "강동경희대학교병원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소, 답변 등. 목적: 이벤트 진행과 당첨 안내. 보관: 당첨자 안내 후 1개월. 동의하지 않으면 참여할 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "제공받는 곳: 큐라인, 강동경희대학교병원. 목적: 이벤트 진행과 당첨 안내. 항목: 이름, 연락처, 주소, 답변 등. 보관: 당첨자 안내 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        stopBeforeSubmit: true,
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "겨울호를 읽고 난 뒤 느낌 점을 들려주세요!"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "가장 즐겨 보는 콘텐츠는 무엇인가요?"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "독자님은 강동경희대학교병원과 어떤 관계이신가요?"
              }
            ],
            fields: [
              {
                question: "겨울호를 읽고 난 뒤 느낌 점을 들려주세요!",
                value: "answer.review"
              },
              {
                question: "전반적으로 얼마나 만족하시나요?",
                value: "answer.satisfaction"
              },
              {
                question: "가장 즐겨 보는 콘텐츠는 무엇인가요?",
                value: "answer.favorite"
              },
              {
                question: "더 많이 다뤘으면 하는 주제는 무엇인가요?",
                value: "answer.topic"
              },
              {
                question: "어떤 형태의 콘텐츠를 가장 선호하시나요?",
                value: "answer.format"
              },
              {
                question: "읽는 것이 독자님에게 어떤 도움이 되었나요?",
                value: "answer.help"
              },
              {
                question: "처음 알게 된 경로는 무엇인가요?",
                value: "answer.source"
              },
              {
                question: "얼마나 자주 읽으시나요?",
                value: "answer.frequency"
              },
              {
                question: "인쇄 병원보와 웹진 중 어느 것을 더 자주 이용하시나요?",
                value: "answer.medium"
              },
              {
                question: "웹진에 추가되거나 강화되었으면 하는 콘텐츠 및 기능은 무엇인가요?",
                value: "answer.wish"
              },
              {
                question: "웹진을 이용하면서 불편했던 점은 무엇인가요?",
                value: "answer.pain"
              },
              {
                question: "독자님은 강동경희대학교병원과 어떤 관계이신가요?",
                value: "answer.relation"
              },
              {
                question: "성별은 무엇인가요?",
                value: "answer.gender"
              },
              {
                question: "연령대는 어떻게 되시나요?",
                value: "answer.age"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "참여 정보 입력"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            selector: "input[placeholder=\"이름을 입력해주세요.\"]",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            selector: "input[placeholder=\"상세 주소를 입력해주세요.\"]",
            value: "profile.addressDetail",
            optional: true
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            question: "개인정보 제 3자 제공 동의",
            value: "text:개인정보 제 3자 제공에 동의합니다."
          }
        ],
        checks: []
      }
    },
    note: "2027년 1월 31일(일) 밤 11시 30분까지. 겨울호 소감과 독자 설문(약 8분)에 답하면 3명을 추첨해 교보문고 기프트카드 2만 원권을 줘요. 폼의 기본 주소는 '주소검색' 버튼으로만 넣을 수 있어서, 답과 이름·연락처·동의는 자동으로 채우고 주소 검색과 제출은 직접 해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kigam-2026-newsletter-sns-survey",
    title: "KIGAM e-소식지 <지질자원사람>·공식 SNS 만족도조사",
    host: "한국지질자원연구원(KIGAM)",
    url: "https://www.kigam.re.kr/gallery.es?mid=a11301000000&bid=0051&act=view&act2=latest",
    applyUrl: "https://form.naver.com/response/FJ79E5yC8NY",
    prize: "추첨 선물",
    deadline: "2027-01-07",
    deadlineTime: "23:59",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대 이하",
            "20대",
            "30대",
            "40대",
            "50대 이상"
          ],
          personal: true
        },
        {
          id: "job",
          label: "직업",
          hint: "맞는 게 없으면 가장 가까운 것을 골라 주세요.",
          maxLength: 20,
          options: [
            "초·중·고등학생",
            "대학(원)생",
            "연구기관·공공기관 종사자",
            "일반 기업 종사자",
            "교사·교육 관계자"
          ],
          personal: true
        },
        {
          id: "channels",
          label: "지금 이용(구독)하는 KIGAM 채널",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요. 이용하는 곳이 없으면 '없음'이에요.",
          maxLength: 40,
          options: [
            "e-소식지 <지질자원사람> 뉴스레터(이메일)",
            "유튜브",
            "인스타그램",
            "페이스북",
            "네이버 블로그",
            "없음"
          ],
          personal: true
        },
        {
          id: "know",
          label: "한국지질자원연구원(KIGAM)을 얼마나 잘 아나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 잘 안다",
            "잘 안다",
            "보통이다",
            "잘 모른다",
            "전혀 모른다"
          ]
        },
        {
          id: "freq",
          label: "<지질자원사람>·KIGAM SNS 콘텐츠를 얼마나 자주 보나요?",
          hint: "",
          maxLength: 10,
          options: [
            "거의 매일",
            "주 2~3회",
            "주 1회",
            "월 1~2회",
            "거의 접하지 않음"
          ],
          personal: true
        },
        {
          id: "route",
          label: "KIGAM 콘텐츠를 주로 보는 경로",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "<지질자원사람> 뉴스레터(이메일)",
            "KIGAM 홈페이지",
            "인스타그램 피드·릴스",
            "유튜브(영상·쇼츠)",
            "네이버 블로그",
            "페이스북",
            "지인의 공유",
            "기타(검색, 보도자료 등)"
          ]
        },
        {
          id: "sat",
          label: "<지질자원사람> 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "satReason",
          label: "<지질자원사람>에 만족하는 가장 큰 이유",
          hint: "위에서 '보통' 이상을 고르면 이 답을 써요.",
          maxLength: 40,
          options: [
            "KIGAM의 연구성과와 소식을 한 번에 모아 볼 수 있음",
            "영상·카드뉴스·기사 등 형식이 다양함",
            "어려운 지질과학을 쉽게 풀어 줌",
            "정기적으로 받아 볼 수 있음"
          ]
        },
        {
          id: "unsatReason",
          label: "<지질자원사람>에 만족하지 않는 가장 큰 이유",
          hint: "위에서 '불만족'이나 '매우 불만족'을 고르면 이 답을 써요.",
          maxLength: 40,
          options: [
            "원하는 정보를 찾기 어려움",
            "내용이 어렵거나 지나치게 전문적임",
            "콘텐츠 구성이 단조로움",
            "발송 주기·시점이 맞지 않음"
          ]
        },
        {
          id: "find",
          label: "<지질자원사람>에서 원하는 정보를 쉽게 찾을 수 있나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "design",
          label: "<지질자원사람>의 디자인(레이아웃·이미지)에 만족하나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "useful",
          label: "<지질자원사람>에 소개된 콘텐츠 중 가장 유익했던 것",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "유튜브 영상",
            "블로그 기획기사(연구성과·연구자 인터뷰)",
            "인스타그램 카드뉴스",
            "인스타그램 릴스",
            "SNS 이벤트"
          ]
        },
        {
          id: "snsSat",
          label: "KIGAM SNS 채널 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "snsSatReason",
          label: "KIGAM SNS에 만족하는 가장 큰 이유",
          hint: "위에서 '보통' 이상을 고르면 이 답을 써요.",
          maxLength: 40,
          options: [
            "정보 전달이 명확하고 적절함",
            "다양하고 창의적인 콘텐츠를 제공함",
            "콘텐츠의 전문성과 깊이가 있음",
            "댓글 등 소통과 응대가 빠름"
          ]
        },
        {
          id: "snsUnsatReason",
          label: "KIGAM SNS에 만족하지 않는 가장 큰 이유",
          hint: "위에서 '불만족'이나 '매우 불만족'을 고르면 이 답을 써요.",
          maxLength: 40,
          options: [
            "정보 전달이 불명확하고 어려움",
            "콘텐츠 구성이 단편적임",
            "내용의 전문성이 부족함",
            "댓글 등 소통과 응대가 느림"
          ]
        },
        {
          id: "channelSat",
          label: "채널별(유튜브·인스타그램·블로그·페이스북) 만족도",
          hint: "네 채널 모두 같은 답으로 넣어요. 이용하지 않으면 '이용 안 함'이에요.",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용 안 함"
          ],
          personal: true
        },
        {
          id: "contentSat",
          label: "채널별 콘텐츠 내용(재미·유익함) 만족도",
          hint: "네 채널 모두 같은 답으로 넣어요.",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용 안 함"
          ],
          personal: true
        },
        {
          id: "commSat",
          label: "채널별 소통(댓글 답변, 이벤트 운영) 만족도",
          hint: "네 채널 모두 같은 답으로 넣어요.",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족",
            "이용 안 함"
          ],
          personal: true
        },
        {
          id: "compare",
          label: "다른 공공기관 채널과 비교한 운영 수준",
          hint: "네 채널 모두 같은 답으로 넣어요.",
          maxLength: 10,
          options: [
            "매우 잘함",
            "잘함",
            "보통",
            "못함",
            "매우 못함",
            "이용 안 함"
          ],
          personal: true
        },
        {
          id: "format",
          label: "가장 흥미로운 콘텐츠 형태",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "최신 연구성과 소식",
            "일상 속 지질·자원 이야기",
            "연구자 인터뷰·연구 현장 비하인드",
            "캐릭터(지오·지하)가 등장하는 콘텐츠",
            "릴스·쇼츠 등 1분 내외 숏폼",
            "퀴즈·댓글 등 참여형 이벤트",
            "어린이·가족 대상 교육 콘텐츠"
          ]
        },
        {
          id: "improve",
          label: "KIGAM SNS에서 개선됐으면 하는 점",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "정기적인 콘텐츠 업로드",
            "댓글 등 채널 소통 강화",
            "연구성과 설명 콘텐츠 확대",
            "쉬운 기초 과학지식 콘텐츠 확대",
            "짧고 간결한 숏폼 확대",
            "디자인 및 그래픽 개선",
            "이벤트·프로모션 확대",
            "<지질자원사람>과 SNS 간 연결(바로가기·링크) 강화"
          ]
        },
        {
          id: "understand",
          label: "콘텐츠로 KIGAM 연구를 더 잘 이해하고 친근하게 느끼게 됐나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "react",
          label: "콘텐츠에 좋아요·댓글·공유를 한 적이 있나요?",
          hint: "",
          maxLength: 10,
          options: [
            "자주 함",
            "가끔 있음",
            "전혀 없음"
          ],
          personal: true
        },
        {
          id: "recommend",
          label: "주변에 추천할 마음",
          hint: "",
          maxLength: 10,
          options: [
            "매우 있다",
            "있다",
            "보통",
            "없다",
            "전혀 없다"
          ]
        },
        {
          id: "wish",
          label: "2027년에 다뤄 줬으면 하는 주제나 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "newsletterEmail",
          label: "<지질자원사람> 뉴스레터 구독용 이메일",
          hint: "뉴스레터를 받아 보고 싶을 때만 적어요. 응모와는 상관없어요.",
          maxLength: 100,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국지질자원연구원의 개인정보 수집·활용 및 위탁에 동의해요",
          detail: "항목: 휴대전화 번호(필수). 목적: 경품 제공. 보관: 경품 지급 후 즉시 파기. 동의하지 않으면 이벤트에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/FJ79E5yC8NY",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "현재 이용(구독)하고 계신 KIGAM 채널을 모두 선택해 주세요."
              }
            ],
            fields: [
              {
                question: "귀하의 성별은 무엇입니까?",
                value: "answer.gender"
              },
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "귀하의 직업은 무엇입니까?",
                value: "answer.job"
              },
              {
                question: "현재 이용(구독)하고 계신 KIGAM 채널을",
                value: "answer.channels"
              },
              {
                question: "한국지질자원연구원(KIGAM)에 대해 얼마나 잘 알고",
                value: "answer.know"
              },
              {
                question: "SNS 콘텐츠를 얼마나 자주 접하십니까?",
                value: "answer.freq"
              },
              {
                question: "KIGAM 콘텐츠를 주로 어떤 경로로 접하십니까?",
                value: "answer.route"
              },
              {
                question: "<지질자원사람>에 대해 전반적으로 얼마나 만족하십니까?",
                value: "answer.sat"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "KIGAM의 연구성과와 소식을 한 번에 모아 볼 수 있음"
              }
            ],
            fields: [
              {
                question: "만족하신다면 가장 큰 이유는 무엇입니까?",
                value: "answer.satReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "원하는 정보를 찾기 어려움"
              }
            ],
            fields: [
              {
                question: "만족하지 않으신다면 가장 큰 이유는 무엇입니까?",
                value: "answer.unsatReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "KIGAM SNS 채널에 대해 전반적으로 얼마나 만족하십니까?"
              }
            ],
            fields: [
              {
                question: "원하는 정보를 쉽게 찾을 수 있다고 생각하십니까?",
                value: "answer.find"
              },
              {
                question: "전반적인 디자인(레이아웃·이미지)에 만족하십니까?",
                value: "answer.design"
              },
              {
                question: "소개된 콘텐츠 중 가장 유익했던 것은 무엇입니까?",
                value: "answer.useful"
              },
              {
                question: "KIGAM SNS 채널에 대해 전반적으로 얼마나 만족하십니까?",
                value: "answer.snsSat"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "정보 전달이 명확하고 적절함"
              }
            ],
            fields: [
              {
                question: "만족하신다면 가장 큰 이유는 무엇입니까?",
                value: "answer.snsSatReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "정보 전달이 불명확하고 어려움"
              }
            ],
            fields: [
              {
                question: "만족하지 않으신다면 가장 큰 이유는 무엇입니까?",
                value: "answer.snsUnsatReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "7/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "이용 중인 채널별 만족도를 선택해 주세요."
              }
            ],
            fields: [
              {
                question: "이용 중인 채널별 만족도를 선택해 주세요.",
                value: "answer.channelSat",
                grid: true
              },
              {
                question: "KIGAM SNS 콘텐츠의 내용(재미·유익함)에",
                value: "answer.contentSat",
                grid: true
              },
              {
                question: "KIGAM SNS 채널의 소통(댓글 답변, 이벤트 운영)에",
                value: "answer.commSat",
                grid: true
              },
              {
                question: "다른 공공기관 채널과 비교해 잘 운영되고",
                value: "answer.compare",
                grid: true
              },
              {
                question: "가장 흥미롭다고 느끼는 콘텐츠 형태는",
                value: "answer.format"
              },
              {
                question: "KIGAM SNS 채널에서 개선되었으면 하는 사항은",
                value: "answer.improve"
              },
              {
                question: "KIGAM의 연구를 더 잘 이해하고 친근하게",
                value: "answer.understand"
              },
              {
                question: "좋아요·댓글·공유 등의 행동을 하신 적이",
                value: "answer.react"
              },
              {
                question: "주변에 추천할 의향이 있으십니까?",
                value: "answer.recommend"
              },
              {
                question: "다뤄 주었으면 하는 주제나 바라는 점을",
                value: "answer.wish",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "8/9"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "개인정보 수집·활용 및 위탁에 대하여 동의하십니까?"
              }
            ],
            fields: [
              {
                question: "개인정보 수집·활용 및 위탁에 대하여 동의하십니까?",
                value: "text:동의"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "9/9"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "추첨에 응모하실 분께서는 휴대전화 번호를 적어 주세요."
          }
        ],
        fields: [
          {
            question: "추첨에 응모하실 분께서는 휴대전화 번호를",
            value: "profile.phone"
          },
          {
            question: "뉴스레터를 구독하시려면 이메일 주소를",
            value: "answer.newsletterEmail",
            optional: true
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 7일(목)까지(폼은 1월 7일 밤 12시에 닫혀요). 25문항 설문에 답하고 휴대전화 번호를 남기면 추첨으로 선물을 줘요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kmedi-2026-youtube-subscriber-event",
    title: "서울한방진흥센터 2026년 연말 구독자 이벤트",
    host: "서울한방진흥센터 (유튜브 채널)",
    url: "https://www.youtube.com/watch?v=J8RJ-EaI_BY",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdB1zDAPzZZD7Tl4kDoWFmFkI21x0dhWIDjyQrO5s6pdB_12w/viewform",
    prize: "모바일 상품권 3만 원 10명, 2만 원 20명, 5천 원 50명",
    deadline: "2026-12-31",
    announceDate: "2027-01-07",
    method: "comment",
    fields: [
      "name",
      "phone",
      "youtube"
    ],
    tasks: [
      {
        text: "유튜브에서 '서울한방진흥센터' 채널 구독하기",
        url: "https://www.youtube.com/@kmedicenter"
      },
      {
        text: "이벤트 영상에 가장 추천하고 싶은 영상과 이유를 댓글로 남기기 (이름·전화번호는 쓰지 마세요)",
        url: "https://www.youtube.com/watch?v=J8RJ-EaI_BY"
      }
    ],
    auto: {
      questions: [
        {
          id: "nickname",
          label: "유튜브 닉네임 (구독·댓글 확인용)",
          hint: "구독하고 댓글을 단 계정의 유튜브 닉네임(채널명)을 적어 주세요.",
          maxLength: 100,
          prefill: "{profile.youtube}"
        },
        {
          id: "recommend",
          label: "댓글로 추천한 영상과 이유",
          hint: "영상에 단 댓글과 같은 내용을 적어 주세요. 예: 약선맛남 버섯솥밥 추천해요! 따라 했더니 온 가족이 좋아했어요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "채널을 구독한 뒤 '네, 구독했습니다'로 답해요",
          detail: "폼의 '서울한방진흥센터 유튜브 채널을 구독하셨나요?'에 보기가 '네, 구독했습니다' 하나뿐이에요. 구독과 댓글이 확인되지 않으면 추첨에서 빠져요."
        },
        {
          label: "서울한방진흥센터의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집·이용에 동의하시나요?'에 '동의합니다'로 답해요. 항목: 이름, 휴대폰 번호, 유튜브 닉네임. 목적: 참여 확인, 당첨자 선정, 상품권 발송. 보관: 상품권 발송이 끝나면 바로 파기. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdB1zDAPzZZD7Tl4kDoWFmFkI21x0dhWIDjyQrO5s6pdB_12w/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "2026 서울한방진흥센터 연말 구독자 이벤트 참여 신청서"
          },
          {
            selector: "#mG61Hd",
            text: "유튜브 닉네임 (구독·댓글 확인용)"
          },
          {
            selector: "#mG61Hd",
            text: "댓글로 추천하신 영상과 이유를 적어 주세요"
          },
          {
            selector: "#mG61Hd",
            text: "▪ 수집 항목: 이름, 휴대폰 번호, 유튜브 닉네임"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1742222604,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[719677995,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1692090962,\"]",
            value: "answer.nickname"
          },
          {
            selector: "[data-params*=\"[1855476486,\"]",
            value: "text:네, 구독했습니다"
          },
          {
            selector: "[data-params*=\"[1015323902,\"]",
            value: "answer.recommend"
          },
          {
            selector: "[data-params*=\"[573110550,\"]",
            value: "text:동의합니다"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "참여가 완료되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 서울한방진흥센터 유튜브 채널을 구독하고 이벤트 영상에 추천 영상과 이유를 댓글로 남긴 뒤 신청서를 내면, 80명을 추첨해 모바일 상품권(3만 원 10명, 2만 원 20명, 5천 원 50명)을 줘요. 당첨자는 2027년 1월 7일(목)에 발표해요. 구독과 댓글이 확인되지 않으면 추첨에서 빠져요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "koagi-2026-nocknock-reader-survey",
    title: "한수정 사보 「녹녹, 자연을 두드리다」 2026 가을·겨울호 만족도 조사",
    host: "한국수목원정원관리원",
    url: "https://blog.naver.com/koagi1/224519966263",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSd3rbBoEpR9TrSgZz-jen6KpsFy11g1o3d9N9kP2i7AgmaAhw/viewform",
    prize: "투썸플레이스 아메리카노 기프티콘, 20명",
    deadline: "2027-01-08",
    announceDate: "2027-01-15",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "구글 폼에서 설문에 답하고 응모 정보를 적어 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSd3rbBoEpR9TrSgZz-jen6KpsFy11g1o3d9N9kP2i7AgmaAhw/viewform"
      }
    ],
    note: "2027년 1월 8일(금)까지. 사보 만족도 조사에 답하고 의견을 남기면 20명을 뽑아 투썸플레이스 아메리카노 기프티콘을 줘요. 당첨자에게만 1월 15일(금)에 개별 연락해요. 블로그 댓글은 참여로 치지 않아요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kocca-2026-sns-survey",
    title: "2026년 한국콘텐츠진흥원 SNS 이용 만족도 및 정책사업 체감도 조사",
    host: "한국콘텐츠진흥원",
    url: "https://form.naver.com/response/9y1ZKj5HJeS",
    prize: "네이버페이 포인트 1만 원, 250명",
    deadline: "2026-12-30",
    deadlineTime: "23:59",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "여성",
            "남성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "14~19세",
            "20~29세",
            "30~39세",
            "40~49세",
            "50~59세",
            "60세 이상"
          ],
          personal: true
        },
        {
          id: "relation",
          label: "콘텐츠산업과의 관계",
          hint: "",
          maxLength: 40,
          options: [
            "콘텐츠산업 종사자(운영자, 창작자 등)",
            "콘텐츠 관련 전공 학생 및 취업준비생",
            "콘텐츠산업에 관심 있는 일반인",
            "콘텐츠산업과 관심이 없는 일반인"
          ],
          personal: true
        },
        {
          id: "following",
          label: "팔로우(구독)하고 있는 한국콘텐츠진흥원 SNS 채널",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "인스타그램",
            "네이버 블로그",
            "유튜브",
            "X(구 트위터)",
            "페이스북",
            "팔로우(구독)하고 있는 채널 없음."
          ],
          personal: true
        },
        {
          id: "purpose",
          label: "SNS를 이용하는 주된 목적",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "콘텐츠산업 관련 최신 뉴스 및 트렌드 파악",
            "정부 정책·지원사업·공모·모집 정보를 확인",
            "한국콘텐츠진흥원의 사업 및 주요 성과 확인",
            "한국콘텐츠진흥원 관련 행사·프로그램 정보 확인",
            "콘텐츠산업 관련 진로·취업·교육 정보 확인",
            "흥미로운 콘텐츠 및 참여형 이벤트 이용"
          ]
        },
        {
          id: "sat",
          label: "SNS 채널 운영 전반 만족도",
          hint: "1(매우 불만족)부터 5(매우 만족)까지 골라 주세요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "detail",
          label: "SNS 운영 항목별 만족도",
          hint: "정확성, 신속성, 유용성, 가독성, 소통 5개 항목에 모두 같은 답으로 들어가요.",
          maxLength: 10,
          options: [
            "매우 불만족",
            "불만족",
            "보통",
            "만족",
            "매우 만족"
          ]
        },
        {
          id: "action",
          label: "SNS 콘텐츠를 본 뒤 해 본 행동",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "게시물 좋아요 또는 댓글 작성",
            "게시물 저장 또는 타인에게 공유",
            "관련 정보 추가 검색",
            "한국콘텐츠진흥원 홈페이지 방문",
            "지원사업·공모전·교육 프로그램 신청",
            "콘텐츠 관련 행사 방문 및 참여",
            "별도의 행동을 한 경험 없음"
          ]
        },
        {
          id: "fix1",
          label: "SNS에서 개선됐으면 하는 부분",
          hint: "폼에서 3개를 고르라고 해요. 서로 다른 것으로 3개 골라 주세요.",
          maxLength: 40,
          options: [
            "최신 정보의 신속하고 정기적인 제공",
            "지원사업 및 행사 정보의 구체적인 안내",
            "전문적인 산업 정보를 쉽게 전달하는 콘텐츠 확대",
            "채널별 특성에 맞는 차별화된 콘텐츠 운영",
            "콘텐츠 디자인 및 가독성 개선",
            "댓글 및 문의에 대한 적극적인 소통",
            "이용자 참여형 콘텐츠 및 이벤트 확대",
            "개선이 필요한 부분 없음"
          ]
        },
        {
          id: "fix2",
          label: "SNS에서 개선됐으면 하는 부분 (2번째)",
          hint: "",
          maxLength: 40,
          options: [
            "최신 정보의 신속하고 정기적인 제공",
            "지원사업 및 행사 정보의 구체적인 안내",
            "전문적인 산업 정보를 쉽게 전달하는 콘텐츠 확대",
            "채널별 특성에 맞는 차별화된 콘텐츠 운영",
            "콘텐츠 디자인 및 가독성 개선",
            "댓글 및 문의에 대한 적극적인 소통",
            "이용자 참여형 콘텐츠 및 이벤트 확대",
            "개선이 필요한 부분 없음"
          ]
        },
        {
          id: "fix3",
          label: "SNS에서 개선됐으면 하는 부분 (3번째)",
          hint: "",
          maxLength: 40,
          options: [
            "최신 정보의 신속하고 정기적인 제공",
            "지원사업 및 행사 정보의 구체적인 안내",
            "전문적인 산업 정보를 쉽게 전달하는 콘텐츠 확대",
            "채널별 특성에 맞는 차별화된 콘텐츠 운영",
            "콘텐츠 디자인 및 가독성 개선",
            "댓글 및 문의에 대한 적극적인 소통",
            "이용자 참여형 콘텐츠 및 이벤트 확대",
            "개선이 필요한 부분 없음"
          ]
        },
        {
          id: "role",
          label: "앞으로 SNS가 중점적으로 했으면 하는 역할",
          hint: "",
          maxLength: 60,
          options: [
            "콘텐츠산업 최신 동향 및 전문 정보를 제공하는 채널",
            "정책 및 지원사업 정보를 쉽고 빠르게 전달하는 채널",
            "기관의 주요 사업 성과와 사회적 가치를 알리는 채널",
            "콘텐츠산업 종사자 및 창작자에게 실질적인 도움을 제공하는 채널",
            "국민의 콘텐츠 향유 및 문화생활 기회를 확대하는 채널",
            "국민과 적극적으로 소통하고 의견을 수렴하는 채널"
          ]
        },
        {
          id: "channel",
          label: "지원사업·성과를 알게 된 데 가장 도움이 된 홍보 채널",
          hint: "",
          maxLength: 40,
          options: [
            "언론보도(신문, 방송, 인터넷 뉴스 등)",
            "SNS(인스타그램, 유튜브, 블로그 등)",
            "한국콘텐츠진흥원 공식 홈페이지 및 뉴스레터",
            "오프라인 행사 및 홍보물",
            "관련 정보를 접한 경험이 없음"
          ]
        },
        {
          id: "joinedProgram",
          label: "한국콘텐츠진흥원 지원 사업에 참여한 적",
          hint: "",
          maxLength: 5,
          options: [
            "있다.",
            "없다."
          ],
          personal: true
        },
        {
          id: "joinedEvent",
          label: "한국콘텐츠진흥원 주관 행사에 참여한 경험",
          hint: "",
          maxLength: 30,
          options: [
            "참여한 적이 있다.",
            "행사는 알지만, 참여한 적은 없다.",
            "행사도 모르고, 참여한 적도 없다."
          ],
          personal: true
        },
        {
          id: "usedContent",
          label: "한국콘텐츠진흥원이 지원한 콘텐츠를 경험한 적",
          hint: "",
          maxLength: 40,
          options: [
            "경험한 적이 있다.",
            "지원 콘텐츠는 알지만, 경험한 적은 없다.",
            "지원 콘텐츠도 모르고, 경험한 적도 없다."
          ],
          personal: true
        },
        {
          id: "impact",
          label: "국민의 삶에 가장 긍정적인 영향을 주는 사업 성과",
          hint: "",
          maxLength: 60,
          options: [
            "다양한 콘텐츠 향유 및 문화생활 기회 확대",
            "콘텐츠 분야 일자리 창출 및 취·창업기회 확대",
            "콘텐츠 기업 및 창작자 지원을 통한 우수 콘텐츠 창출",
            "K-콘텐츠 해외 진출 확대 및 국가 경쟁력 강화",
            "지역 콘텐츠 활성화를 통한 지역 간 문화격차 완화"
          ]
        },
        {
          id: "promo",
          label: "더 강화됐으면 하는 홍보 내용",
          hint: "",
          maxLength: 60,
          options: [
            "지원사업을 통해 성장한 기업 및 창작자의 실제 성공 사례",
            "국민이 직접 참여한 사업 및 행사 사례",
            "K-콘텐츠의 해외 진출 및 국내외 산업적 성과",
            "주요 정책 및 사업 성과에 대한 알기 쉬운 설명",
            "국민이 직접 활용할 수 있는 지원사업 및 행사 참여 정보"
          ]
        },
        {
          id: "participate",
          label: "국민이 직접 참여한다면 하고 싶은 방식",
          hint: "",
          maxLength: 60,
          options: [
            "국민이 직접 선정하는 우수 사업 성과 투표",
            "사업 및 행사에 직접 참여하는 시민 모니터링단",
            "국민이 체감한 사업 수혜 경험 및 우수사례 제보",
            "국민이 원하는 홍보 주제 및 콘텐츠 아이디어 제안",
            "참여할 의향이 없음"
          ]
        },
        {
          id: "opinion",
          label: "기관 홍보와 SNS 운영에 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국콘텐츠진흥원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 휴대전화번호. 목적: 설문조사 이벤트 참여와 운영. 보관: 동의일로부터 1개월. 동의하지 않으면 설문 참여가 제한될 수 있어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: ㈜에이엠피알. 목적: 이벤트 접수와 경품 발송 대행. 항목: 휴대전화번호. 보관: 동의일로부터 1개월. 동의하지 않으면 설문 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/9y1ZKj5HJeS",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/3"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "한국콘텐츠진흥원 SNS 채널 운영 전반에 대해 얼마나 만족하십니까?"
              }
            ],
            fields: [
              {
                question: "1. 귀하의 성별은 무엇인가요?",
                value: "answer.gender"
              },
              {
                question: "2. 귀하의 연령대는 어떻게 되시나요?",
                value: "answer.age"
              },
              {
                question: "3. 귀하는 콘텐츠산업과 어떤 관련이 있으신가요?",
                value: "answer.relation"
              },
              {
                question: "4. 현재 팔로우(구독)하고 있는 한국콘텐츠진흥원의 SNS 채널은",
                value: "answer.following"
              },
              {
                question: "5. 한국콘텐츠진흥원 SNS를 이용하는 주된 목적은",
                value: "answer.purpose"
              },
              {
                question: "6. 한국콘텐츠진흥원 SNS 채널 운영 전반에 대해",
                value: "answer.sat"
              },
              {
                question: "7. 한국콘텐츠진흥원 SNS 운영과 관련하여 다음 항목별로",
                value: "answer.detail",
                grid: true
              },
              {
                question: "8. 한국콘텐츠진흥원 SNS 콘텐츠를 접한 후",
                value: "answer.action"
              },
              {
                question: "9. 한국콘텐츠진흥원 SNS 운영 및 콘텐츠에서 개선되었으면",
                value: "answer.fix1"
              },
              {
                question: "9. 한국콘텐츠진흥원 SNS 운영 및 콘텐츠에서 개선되었으면",
                value: "answer.fix2"
              },
              {
                question: "9. 한국콘텐츠진흥원 SNS 운영 및 콘텐츠에서 개선되었으면",
                value: "answer.fix3"
              },
              {
                question: "10. 향후 한국콘텐츠진흥원 SNS가 어떤 역할을",
                value: "answer.role"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/3"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "한국콘텐츠진흥원이 지원하는 사업에 참여한 적이 있나요?"
              }
            ],
            fields: [
              {
                question: "11. 한국콘텐츠진흥원의 주요 지원사업 및 사업 성과를 알게 된",
                value: "answer.channel"
              },
              {
                question: "12-1. 한국콘텐츠진흥원이 지원하는 사업에",
                value: "answer.joinedProgram"
              },
              {
                question: "12-2. 한국콘텐츠진흥원이 주관한 행사에",
                value: "answer.joinedEvent"
              },
              {
                question: "12-3. 한국콘텐츠진흥원이 지원한 콘텐츠를",
                value: "answer.usedContent"
              },
              {
                question: "13. 한국콘텐츠진흥원의 주요 사업 성과 중",
                value: "answer.impact"
              },
              {
                question: "14. 한국콘텐츠진흥원이 지원한 주요 사업 성과와",
                value: "answer.promo"
              },
              {
                question: "15. 한국콘텐츠진흥원의 주요 사업 성과를 발굴하고",
                value: "answer.participate"
              },
              {
                question: "16. 한국콘텐츠진흥원의 기관 홍보 및 SNS 운영에 바라는 점",
                value: "answer.opinion",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "3/3"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "17. 설문조사 이벤트 참여를 위한 연락처를 남겨주세요."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "17. 설문조사 이벤트 참여를 위한 연락처를 남겨주세요.",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-119-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-120-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 30일(수) 밤 11시 59분까지. 설문에 답하고 휴대전화 번호를 남기면 250명을 추첨해 네이버페이 포인트 1만 원권을 줘요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "korfish-2026-12-seafood-quiz",
    title: "어식백세 12월 이달의 수산물 돋보기 퀴즈",
    host: "한국수산회 (어식백세 블로그)",
    url: "https://blog.naver.com/korfish01/224511363049",
    applyUrl: "https://form.naver.com/response/7nyfiHbqeVP",
    prize: "CU 모바일상품권 1만 원, 10명",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "이벤트 게시물에 정답 '숭어 초밥'을 공개 댓글로 남기기 (네이버 로그인 필요)",
        url: "https://blog.naver.com/korfish01/224511363049"
      }
    ],
    auto: {
      questions: [
        {
          id: "naverId",
          label: "네이버 아이디",
          hint: "댓글을 단 네이버 아이디를 적어 주세요.",
          maxLength: 100
        },
        {
          id: "nickname",
          label: "블로그 별명",
          hint: "댓글에 보이는 블로그 별명(닉네임)을 적어 주세요.",
          maxLength: 100
        }
      ],
      consents: [
        {
          label: "정답 '숭어 초밥'으로 응모해요",
          detail: "문제는 '쫄깃하고 두툼한 숭어회를 새콤달콤한 밥에 올린 숭어 요리는?'이고, 힌트로 알려 준 '12월 손쉬운 이달수 레시피' 글이 '숭어 초밥'을 단촛물 밥에 숭어를 올려 만드는 법을 소개해요."
        },
        {
          label: "한국수산회의 개인정보 수집·이용에 동의해요",
          detail: "항목: 네이버 아이디, 블로그 별명, 성명, 휴대폰 번호. 목적: 이벤트 진행과 당첨자 경품 발송. 보관: 당첨자 발표 후 14일. 동의하지 않으면 상품을 받을 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)노을커뮤니케이션즈. 목적: 이벤트 진행과 당첨자 안내. 항목: 네이버 아이디, 블로그 별명, 성명, 휴대폰 번호. 동의하지 않으면 상품을 받을 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/7nyfiHbqeVP",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "12월 이달의 수산물 돋보기 퀴즈 이벤트"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "네이버 아이디"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "블로그 별명"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            selector: "#nsv-survey-question-2-short-text-input",
            value: "text:숭어 초밥"
          },
          {
            selector: "#nsv-survey-question-3-short-text-input",
            value: "answer.naverId"
          },
          {
            selector: "#nsv-survey-question-4-short-text-input",
            value: "answer.nickname"
          },
          {
            selector: "#nsv-survey-question-5-short-text-input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-7-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-8-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    answers: [
      {
        label: "퀴즈 정답(댓글과 폼에 같이 적어요)",
        text: "숭어 초밥"
      }
    ],
    note: "12월 27일(일)까지. 이벤트 글에 정답을 공개 댓글로 남기고 네이버 폼을 내면 10명을 추첨해 CU 모바일상품권 1만 원권을 줘요. 당첨자는 12월 28일(월)에 발표해요. 댓글을 달려면 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "luvum-2027-beauty-survey",
    title: "러븀 2027 뷰티 서베이",
    host: "러븀(LUVUM)",
    url: "https://docs.google.com/forms/d/e/1FAIpQLScdZQzT7mmaKz76dp2LjzsVCF6GnG6R0f1YowzZPhnqVk2VXg/viewform",
    prize: "베스트 응답 3명: 신세계 상품권 30만·20만·10만 원권(각 1명), 성실 응답 30명: 러븀 베스트셀러 시딩박스",
    deadline: "2026-12-27",
    announceDate: "2027-01-05",
    method: "survey",
    fields: [
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "구글 폼에서 설문에 답하고 응모 정보를 적어 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLScdZQzT7mmaKz76dp2LjzsVCF6GnG6R0f1YowzZPhnqVk2VXg/viewform"
      }
    ],
    note: "12월 27일(일)까지. 스킨케어 설문(약 5분)에 구체적으로 답한 사람 중 베스트 응답 3명에게 신세계 상품권 30만·20만·10만 원권, 성실 응답 30명에게 러븀 시딩박스를 줘요. 당첨자는 2027년 1월 5일(화)에 인스타그램 DM과 문자로 알려요. 인스타그램 아이디를 적어야 해요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "opm-reg-2026-12-bungeoppang-quiz",
    title: "국무조정실 규제합리화 퀴즈 이벤트 (규알이가 먹고 싶은 붕어빵은?)",
    host: "국무조정실",
    url: "https://form.naver.com/response/4DPdjaCekxJ",
    prize: "편의점 상품권 1만 원, 20명",
    deadline: "2026-12-28",
    announceDate: "2026-12-29",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "국무조정실 규제정책 인스타그램(@koreareg) 팔로우하기",
        url: "https://www.instagram.com/koreareg/"
      },
      {
        text: "@koreareg의 붕어빵 퀴즈 이벤트 게시물에 '팥 붕어빵'처럼 규알이가 먹고 싶은 붕어빵 맛을 댓글로 남기기",
        url: "https://www.instagram.com/koreareg/"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답 '팥 붕어빵 (규제합리화위원회)'로 응모해요",
          detail: "폼 안내에 '규제합리화위원회는 12월 22일(화) 제3차 전체회의 겸 민관합동 전략회의를 개최했습니다'가 나오고, 힌트 'ㅇㅇㅇㅇㅇㅇㅇㅇ(8글자)는 제3차 전체회의를 열고…'의 답도 규제합리화위원회예요. 보기 중 이 이름이 붙은 것은 '팥 붕어빵'뿐이에요."
        },
        {
          label: "국무조정실의 개인정보 수집·이용에 동의해요",
          detail: "항목: 참여 계정(인스타그램 아이디), 이름, 휴대폰 번호. 목적: 이벤트 참여 확인, 당첨자 선정과 경품 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)무나. 목적: 이벤트 참여 확인, 당첨자 선정과 경품 발송. 항목: 참여 계정, 이름, 휴대폰 번호. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/4DPdjaCekxJ",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "인스타그램 이벤트 게시물의 설명을 읽고 정답을 선택해 주세요"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "팥 붕어빵 (규제합리화위원회)"
              }
            ],
            fields: [
              {
                question: "인스타그램 이벤트 게시물의 설명을 읽고 정답을 선택해 주세요",
                value: "text:팥 붕어빵 (규제합리화위원회)"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "참여자 인스타그램 아이디 (사용자이름 X)"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "참여자 인스타그램 아이디 (사용자이름 X)",
            value: "profile.instagram"
          },
          {
            question: "참여자 성함",
            value: "profile.name"
          },
          {
            question: "참여자 휴대폰 번호",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-6-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-7-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    answers: [
      {
        label: "퀴즈 정답",
        text: "팥 붕어빵 (규제합리화위원회)",
        choice: true
      }
    ],
    note: "12월 28일(월)까지. 국무조정실 규제정책 인스타그램을 팔로우하고 붕어빵 퀴즈 게시물에 댓글을 단 뒤 네이버 폼을 내면 20명을 추첨해 편의점 상품권 1만 원을 줘요. 당첨자는 12월 29일(화)에 발표해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "opm-reg-2026-12-maze-quiz",
    title: "국무조정실 규제합리화 '미로 탈출하며 글자를 모아라' 이벤트",
    host: "국무조정실",
    url: "https://blog.naver.com/koreareg/224526929829",
    applyUrl: "https://form.naver.com/response/GxYGLWFGzzs",
    prize: "편의점 상품권 1만 원, 20명",
    deadline: "2026-12-28",
    announceDate: "2026-12-29",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "국무조정실 규제정책 블로그 이웃 추가하기",
        url: "https://blog.naver.com/koreareg"
      },
      {
        text: "이벤트 게시글에 완성한 단어 '규제합리화위원회'를 댓글로 남기기",
        url: "https://blog.naver.com/koreareg/224526929829"
      }
    ],
    auto: {
      questions: [
        {
          id: "blogId",
          label: "네이버 블로그 아이디(영문)",
          hint: "이웃 추가와 댓글에 쓴 네이버 블로그 아이디예요. 블로그 이름이 아니라 영문 아이디를 적어 주세요. 틀리면 당첨이 취소될 수 있어요.",
          maxLength: 200
        }
      ],
      consents: [
        {
          label: "정답 '규제합리화위원회'로 응모해요",
          detail: "미로 그림에서 출발점부터 도착점까지 '규·제·합·리·화·위·원·회'가 놓여 있고, 힌트 'ㅇㅇㅇㅇㅇㅇㅇㅇ(8글자)는 제3차 전체회의를 열고…'의 주어가 공고 본문에 '규제합리화위원회는 12월 22일(화) 제3차 전체회의…를 개최했습니다'로 나와요."
        },
        {
          label: "국무조정실의 개인정보 수집·이용에 동의해요",
          detail: "항목: 참여 계정, 이름, 휴대폰 번호. 목적: 이벤트 참여 확인, 당첨자 선정과 경품 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)무나. 목적: 이벤트 참여 확인, 당첨자 선정과 경품 발송. 항목: 참여 계정, 이름, 휴대폰 번호. 보관: 당첨자 발표 후 1개월."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/GxYGLWFGzzs",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "정답을 입력해주세요"
              }
            ],
            fields: [
              {
                selector: "#nsv-survey-question-11-short-text-input",
                value: "text:규제합리화위원회"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "참여자 블로그 아이디 (사용자이름 X)"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "참여자 블로그 아이디 (사용자이름 X)",
            value: "answer.blogId"
          },
          {
            question: "참여자 성함",
            value: "profile.name"
          },
          {
            question: "참여자 휴대폰 번호",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-6-0"
          },
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-7-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    answers: [
      {
        label: "미로 속 단어(댓글과 폼에 같이 적어요)",
        text: "규제합리화위원회"
      }
    ],
    note: "12월 28일(월)까지. 국무조정실 규제정책 블로그를 이웃 추가하고, 미로에서 모은 단어를 이벤트 글 댓글로 남긴 뒤 네이버 폼을 내면 20명을 추첨해 편의점 상품권 1만 원을 줘요. 당첨자는 12월 29일(화)에 발표해요. 댓글을 달려면 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "programmers-ai-campus-2027-survey",
    title: "[AI 캠퍼스 이벤트] 프로그래머스와 역량(羊) 키우기 1분 설문",
    host: "프로그래머스(그렙)",
    url: "https://docs.google.com/forms/d/e/1FAIpQLScaT_mHxue-dUsG5zFV1b34nrAZHP5shSD8Sxtz64C3DDU-IA/viewform",
    prize: "취업 포트폴리오 가이드(참여자 전원, 이메일), 배달의민족 5만 원권·커피 기프티콘(추첨)",
    deadline: "",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "skill",
          label: "AI 분야 취업·커리어를 위해 가장 채우고 싶은 역량",
          hint: "",
          maxLength: 40,
          options: [
            "실제 서비스를 구현하는 실전 프로젝트 역량",
            "실무에 가까운 프로젝트를 끝까지 완주하는 역량",
            "면접 문제 해결 및 직무 Fit을 증명하는 역량",
            "최신 AI 기술 활용한 취업 포트폴리오 역량"
          ]
        },
        {
          id: "course",
          label: "AI 캠퍼스 과정 중 나의 원픽",
          hint: "",
          maxLength: 30,
          options: [
            "Agentic AI 엔지니어링",
            "OnDevice AI 제품 개발자 양성",
            "AI 풀스택 서비스 개발",
            "LLM 엔지니어링",
            "LLM FinOps 엔지니어링"
          ]
        },
        {
          id: "goal",
          label: "프로그래머스와 함께 꼭 키우고 싶은 나만의 AI 역량",
          hint: "한 줄이면 돼요.",
          maxLength: 300
        },
        {
          id: "mobile",
          label: "기프티콘 받을 휴대폰 번호",
          hint: "폼이 010-0000-0000 모양으로 적어 달라고 해요.",
          maxLength: 13,
          prefill: "{phone.1}-{phone.2}-{phone.3}"
        },
        {
          id: "marketing",
          label: "마케팅 활용·광고 수신 동의(선택)",
          hint: "폼에서 꼭 답해야 하는 질문이지만 '동의하지 않습니다'를 골라도 응모돼요. 동의하면 이벤트·강의 할인 쿠폰 안내를 1년간 받아요.",
          maxLength: 10,
          options: [
            "동의하지 않습니다",
            "동의합니다"
          ]
        }
      ],
      consents: [
        {
          label: "프로그래머스의 개인정보 수집·이용에 동의해요",
          detail: "목적: 프로그래머스 AI 캠퍼스 오픈 이벤트 안내·전달. 항목: 이름, 연락처, 이메일. 보관: 신청서 제출 후 1년(삭제를 원하면 바로 삭제). 동의하지 않으면 이벤트에 참여할 수 없어요."
        }
      ],
      recipe: {
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "현재 AI 분야 취업/커리어 성장을 위해 가장 채우고 싶은 역량은 무엇인가요?"
          },
          {
            selector: "[role=listitem]",
            text: "프로그래머스 AI 캠퍼스 과정 중 나의 원픽 과정은 무엇인가요?"
          },
          {
            selector: "[role=listitem]",
            text: "마케팅 활용 및 광고 수신에 동의합니다."
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[508145373,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1357531061,\"]",
            value: "answer.mobile"
          },
          {
            selector: "[data-params*=\"[217896955,\"]",
            value: "profile.email"
          },
          {
            selector: "[data-params*=\"[1383538859,\"]",
            value: "answer.skill"
          },
          {
            selector: "[data-params*=\"[1960105998,\"]",
            value: "answer.course"
          },
          {
            selector: "[data-params*=\"[565335520,\"]",
            value: "answer.goal"
          },
          {
            selector: "[data-params*=\"[331484730,\"]",
            value: "text:동의합니다"
          },
          {
            selector: "[data-params*=\"[605726203,\"]",
            value: "answer.marketing"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "구글폼이 제출되었습니다"
        }
      }
    },
    note: "프로그래머스 AI 캠퍼스 오픈 기념 1분 설문이에요. 참여하면 취업 포트폴리오 가이드를 이메일로 모두 받고, 추첨으로 배달의민족 5만 원권과 커피 기프티콘을 줘요. 자격증 응시권 경품은 조기 마감됐어요. 교육 과정 홍보 이벤트라 마케팅 수신은 선택이에요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "smd-newsroom-2026-12-puzzle",
    title: "상미당 뉴스룸 가로세로 낱말 퍼즐 이벤트",
    host: "상미당홀딩스(SPC) 상미당 뉴스룸",
    url: "https://www.smdnewsroom.co.kr/spc-event-2026-1210/",
    prize: "해피콘 1만 원권 10명, 해피콘 2만 원권 5명, 해피 폭탄 패키지 3명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "퍼즐 칸을 하나씩 눌러 뜨는 창에 답을 넣고 '입력'을 눌러요(가로 1·2번, 세로 3·4번).",
      "이름과 전화번호(숫자만)를 적고 맨 아래 '퀴즈 참여하기' 그림을 눌러요. '제출하시겠습니까?' 창이 뜨면 확인을 눌러요."
    ],
    answers: [
      {
        label: "가로 1번 (2027 소비 트렌드 키워드)",
        text: "알파쉽"
      },
      {
        label: "가로 2번 (1998년부터 함께한 사회공헌 사업)",
        text: "푸드뱅크"
      },
      {
        label: "세로 3번 (파리바게뜨 2단 딸기 케이크)",
        text: "베리밤파티"
      },
      {
        label: "세로 4번 (파스쿠찌 루돌프 케이크)",
        text: "레드루돌프"
      }
    ],
    note: "12월 31일(목)까지. 퍼즐을 다 채워 응모하면 추첨으로 해피콘 1만 원권 10명, 2만 원권 5명, 해피 폭탄 패키지 3명에게 줘요. 퍼즐 칸을 눌러 답을 넣는 방식이라 직접 응모해요. 제출하면 답을 고칠 수 없고, 한 번만 참여할 수 있어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "uniplus-2026-homepage-survey",
    title: "통일플러스센터 홈페이지 2026년도 만족도 설문조사",
    host: "통일부 통일플러스센터",
    url: "https://form.naver.com/response/59eD6Nhi0bG",
    prize: "스타벅스 아메리카노(Tall) 모바일 상품권, 50명",
    deadline: "2026-12-31",
    announceDate: "2027-01-04",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대 미만",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "",
          maxLength: 10,
          options: [
            "서울",
            "인천/경기권",
            "강원권",
            "충청권",
            "전라권",
            "경상권",
            "제주"
          ],
          personal: true
        },
        {
          id: "find",
          label: "홈페이지에서 원하는 정보를 정확하고 빠르게 찾을 수 있나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "menu",
          label: "메뉴 구성과 배열이 이용하기 편리한가요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "speed",
          label: "접속 속도에 만족하나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "design",
          label: "디자인·화면 구성(색상, 이미지 등)에 만족하나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "ease",
          label: "전반적인 사용 편의성에 만족하나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "visitInfo",
          label: "센터소개·시설안내 콘텐츠가 실제 방문에 도움이 되나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "sns",
          label: "각 센터의 SNS 연동 콘텐츠가 홍보에 도움이 되나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "infra",
          label: "'통일인프라' 메뉴의 지역 선택·센터명 검색 기능 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통이다",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "chungcheong",
          label: "새로 연 '충청권 통일플러스센터' 홈페이지 안내 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통이다",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "recommend",
          label: "다시 방문하거나 다른 사람에게 추천하고 싶나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "pain",
          label: "홈페이지를 쓰면서 가장 불편한 점",
          hint: "",
          maxLength: 30,
          options: [
            "다양한 콘텐츠와 정보 부족",
            "고객 참여 및 소통 공간 부재",
            "시스템 성능 및 속도 개선",
            "홈페이지 전반적인 디자인",
            "불편사항 없음"
          ]
        },
        {
          id: "menuIdea",
          label: "추가되거나 개선됐으면 하는 메뉴",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "helpVisit",
          label: "홈페이지가 센터를 실제로 방문하는 데 도움이 되나요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "visitIdea",
          label: "실제 방문에 도움이 되도록 개선됐으면 하는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "통일플러스센터의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처(이벤트 참여자만). 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 설문 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/59eD6Nhi0bG",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하의 성함을 입력해주세요."
              }
            ],
            fields: [
              {
                question: "귀하의 성별은 어떻게 되시나요?",
                value: "answer.gender"
              },
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "귀하의 거주 지역은 어디십니까?",
                value: "answer.region"
              },
              {
                question: "귀하의 성함을 입력해주세요.",
                value: "profile.name"
              },
              {
                question: "귀하의 연락처를 입력해주세요.",
                value: "profile.phone"
              }
            ],
            checks: [
              {
                selector: "#nsv-survey-question-personal-info-agree-v2-65-0"
              }
            ],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "전반적인 사용 편의성에 대해 어느 정도 만족하십니까?"
              }
            ],
            fields: [
              {
                question: "원하는 정보를 정확하고 신속하게 찾을 수",
                value: "answer.find"
              },
              {
                question: "메뉴 구성 및 배열은 이용하기 편리하신가요?",
                value: "answer.menu"
              },
              {
                question: "홈페이지 접속 속도에 만족하십니까?",
                value: "answer.speed"
              },
              {
                question: "디자인화면 구성 (색상, 이미지 등)에 만족하십니까?",
                value: "answer.design"
              },
              {
                question: "전반적인 사용 편의성에 대해 어느 정도 만족하십니까?",
                value: "answer.ease"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/4"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "충청권 통일플러스센터"
              }
            ],
            fields: [
              {
                question: "센터소개, 시설안내 등의 콘텐츠는 실제 방문에",
                value: "answer.visitInfo"
              },
              {
                question: "각 센터의 SNS 연동 콘텐츠가",
                value: "answer.sns"
              },
              {
                question: "지역(시·도) 선택 및 센터명 검색 기능에",
                value: "answer.infra"
              },
              {
                question: "신규 개관한 ‘충청권 통일플러스센터’의 홈페이지 안내",
                value: "answer.chungcheong"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "4/4"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "가장 불편한 사항은 무엇입니까?"
          }
        ],
        fields: [
          {
            question: "다시 방문하거나 다른 사람들에게 이용하도록 추천하고",
            value: "answer.recommend"
          },
          {
            question: "가장 불편한 사항은 무엇입니까?",
            value: "answer.pain"
          },
          {
            question: "메뉴들 중 추가되거나 개선되었으면 하는 점이",
            value: "answer.menuIdea",
            optional: true
          },
          {
            question: "실제로 방문하는데 도움이 된다고 생각하십니까?",
            value: "answer.helpVisit"
          },
          {
            question: "실제 방문에 도움이 되도록 홈페이지에서 개선되었으면",
            value: "answer.visitIdea",
            optional: true
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "설문에 참여해 주셔서 감사합니다"
        }
      }
    },
    note: "12월 31일(목)까지. 홈페이지 만족도 설문에 답하면 50명을 뽑아 스타벅스 아메리카노(Tall) 모바일 상품권을 줘요. 당첨자는 2027년 1월 4일(월) 통일플러스센터 홈페이지 공지사항에 올라와요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "ggcf-2026-sns-survey",
    title: "경기문화재단 SNS 만족도 조사 이벤트",
    host: "경기문화재단",
    url: "https://www.instagram.com/p/DhPL5gFGaD8/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeZEkNvsSC-AUp7UPAo_0B0KoZo0xmlur5A40WGzwvPJ0XlSg/viewform",
    prize: "GS25 모바일 상품권 2천 원권 300명(추첨)",
    deadline: "2026-12-28",
    announceDate: "2026-12-31",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "igUse",
          label: "올해 경기문화재단 인스타그램을 이용한 적이 있나요?",
          hint: "'아니요'면 이 채널 질문은 건너뛰어요.",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "igSat",
          label: "인스타그램 이용 만족도",
          hint: "5 매우 만족, 4 만족, 3 보통, 2 불만족, 1 매우 불만족. 기억나지 않으면 '모름'이에요. 인스타그램 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "igImpression",
          label: "인스타그램 프로필 피드의 첫인상",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요. 인스타그램 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "깔끔하게 정돈돼 있다",
            "다채롭고 볼거리가 많다",
            "재단만의 개성이 있다",
            "디자인이 제각각이라 산만하다",
            "글자와 정보가 많아 복잡하다",
            "비슷한 이미지가 반복돼 단조롭다",
            "특별한 인상이 없다",
            "프로필을 본 적이 없거나 기억나지 않는다"
          ]
        },
        {
          id: "fbUse",
          label: "올해 경기문화재단 페이스북을 이용한 적이 있나요?",
          hint: "'아니요'면 이 채널 질문은 건너뛰어요.",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "fbSat",
          label: "페이스북 이용 만족도",
          hint: "5 매우 만족, 4 만족, 3 보통, 2 불만족, 1 매우 불만족. 기억나지 않으면 '모름'이에요. 페이스북 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "fbReason",
          label: "페이스북에서 재단 소식을 보는 가장 큰 이유",
          hint: "페이스북 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 30,
          options: [
            "평소 페이스북을 주로 이용해서",
            "상세한 설명을 읽을 수 있어서",
            "지인에게 공유하기 편해서",
            "다른 곳에 없는 정보가 있어서",
            "피드에 우연히 떠서",
            "이벤트에 참여하려고"
          ]
        },
        {
          id: "blogUse",
          label: "올해 경기문화재단 네이버 블로그를 이용한 적이 있나요?",
          hint: "'아니요'면 이 채널 질문은 건너뛰어요.",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "blogSat",
          label: "네이버 블로그 이용 만족도",
          hint: "5 매우 만족, 4 만족, 3 보통, 2 불만족, 1 매우 불만족. 기억나지 않으면 '모름'이에요. 네이버 블로그 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "blogWant",
          label: "블로그에서 가장 읽고 싶은 글",
          hint: "네이버 블로그 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "문화시민기자단이 직접 다녀온 후기",
            "학예사·기획자가 들려주는 전시 이야기",
            "관람료·교통·예약 등 방문 안내",
            "지역별 나들이 코스",
            "예술가 인터뷰",
            "문화기관의 행사 준비 뒷이야기",
            "지원사업·공모 안내"
          ]
        },
        {
          id: "ytUse",
          label: "올해 경기문화재단 유튜브를 이용한 적이 있나요?",
          hint: "'아니요'면 이 채널 질문은 건너뛰어요.",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "ytSat",
          label: "유튜브 이용 만족도",
          hint: "5 매우 만족, 4 만족, 3 보통, 2 불만족, 1 매우 불만족. 기억나지 않으면 '모름'이에요. 유튜브 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "ytTopic",
          label: "유튜브에서 가장 보고 싶은 주제",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요. 유튜브 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "업무를 직접 체험해보는 예능",
            "도민의 질문에 문화기관이 답하는 예능형 토크쇼",
            "예술가의 작업실 탐방 및 토크",
            "예술인 및 직원의 브이로그",
            "전문가가 들려주는 문화예술 지식",
            "주말 전시·공연 추천",
            "유행과 밈을 활용한 짧은 예능",
            "공연·행사 실황"
          ]
        },
        {
          id: "ytSeries",
          label: "2026년 재단 유튜브 기획 시리즈(<수작UP>, <대표님은 신입사원>, <무엇이든 물어보세요>, <알려줘요 GGC> 등, 쇼츠 포함)를 봤나요?",
          hint: "고른 답에 따라 다음 질문(지난해와 비교, 보고 난 뒤 경험)이 달라져요. 유튜브 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 60,
          options: [
            "올해 기획 시리즈를 봤고, 2025년에 본 재단 유튜브 영상도 기억나요.",
            "올해 기획 시리즈는 봤지만 2025년 재단 영상은 보지 않았거나 기억나지 않아요.",
            "올해 기획 시리즈를 보지 않았거나 기억나지 않아요."
          ],
          personal: true
        },
        {
          id: "ytCompare",
          label: "2025년 재단 유튜브 영상과 비교한 2026년 기획 시리즈",
          hint: "만족도·다양성·참신함·재미·이해하기 쉬운 정도·친근감·기대감 7개 항목 모두 같은 답으로 넣어요. 5 훨씬 높다, 4 조금 높다, 3 비슷하다, 2 조금 낮다, 1 훨씬 낮다. 기획 시리즈 질문에서 첫째 답(2025년 영상도 기억나요)을 골랐을 때만 써요. 아니면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "ytEffect",
          label: "올해 기획 시리즈를 보고 한 경험",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요. 기획 시리즈를 봤다고 골랐을 때만 써요. 아니면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "경기문화재단이 어떤 일을 하는지 알게 됐다",
            "문화예술 이야기가 이해하기 쉬워졌다",
            "재단이 더 친근하게 느껴졌다",
            "몰랐던 경기도 문화공간이나 프로그램을 발견했다",
            "소개된 전시나 공연에 가 보고 싶어졌다",
            "영상에 나온 장소나 행사를 검색했다",
            "소개된 장소나 행사를 직접 방문했다",
            "재단의 다른 영상이나 다음 편을 찾아봤다",
            "주변에 영상을 추천하거나 공유했다",
            "특별한 변화가 없었다"
          ]
        },
        {
          id: "ggcUse",
          label: "올해 지지씨(ggc.ggcf.kr)를 이용한 적이 있나요?",
          hint: "'아니요'면 이 채널 질문은 건너뛰어요.",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "ggcSat",
          label: "지지씨플랫폼 이용 만족도",
          hint: "5 매우 만족, 4 만족, 3 보통, 2 불만족, 1 매우 불만족. 기억나지 않으면 '모름'이에요. 지지씨 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 5,
          options: [
            "5",
            "4",
            "3",
            "2",
            "1",
            "모름"
          ]
        },
        {
          id: "ggcImprove",
          label: "지지씨에서 가장 먼저 개선했으면 하는 점",
          hint: "지지씨 이용에 '예'를 골랐을 때만 써요. '아니요'를 골랐다면 아무거나 둬도 돼요(폼에 넣지 않아요).",
          maxLength: 30,
          options: [
            "첫 화면과 메뉴 구성",
            "검색 결과의 정확성",
            "지역·날짜별 검색",
            "행사 상세정보",
            "최신 정보 업데이트",
            "모바일 화면",
            "신청·예매 페이지 연결",
            "맞춤형 추천",
            "로딩 속도와 오류",
            "특별히 불편한 점이 없다"
          ]
        },
        {
          id: "why",
          label: "재단 온라인 채널을 이용하는 이유",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "전시·공연·행사 정보를 얻으려고",
            "주말에 갈 곳을 찾으려고",
            "문화예술 지식을 얻으려고",
            "재미있는 콘텐츠를 보려고",
            "지원사업·공모 정보를 찾으려고",
            "재단과 소속기관의 소식을 보려고",
            "이벤트에 참여하려고",
            "특별한 목적 없이 우연히 접했다",
            "최근 3개월간 이용하지 않았다"
          ]
        },
        {
          id: "action",
          label: "올해 재단 온라인 채널을 보고 한 행동",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "전시·공연·행사에 방문했다",
            "교육·체험 프로그램을 신청했다",
            "지원사업·공모에 참여했다",
            "다른 사람에게 공유했다",
            "나중에 보려고 저장했다",
            "관련 정보를 더 찾아봤다",
            "해당 없음"
          ]
        },
        {
          id: "wantNext",
          label: "내년에 재단 채널에서 가장 자주 보고 싶은 내용",
          hint: "",
          maxLength: 30,
          options: [
            "이번 주말 가볼 만한 곳",
            "월별 문화행사 달력",
            "지역별 나들이 코스",
            "전시·공연 현장 후기",
            "쉽고 재미있는 문화예술 지식",
            "직원·예술인의 뒷이야기",
            "유행을 반영한 재미있는 영상",
            "지원사업·공모 안내",
            "참여형 이벤트"
          ]
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대 이하",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상",
            "응답하고 싶지 않음"
          ],
          personal: true
        },
        {
          id: "resident",
          label: "경기도민인가요?",
          hint: "",
          maxLength: 10,
          options: [
            "경기도민",
            "경기도민이 아님"
          ],
          personal: true
        },
        {
          id: "memory",
          label: "기억에 남는 순간이나 콘텐츠(채널 이름과 함께)",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "만 14세 이상이고, 경기문화재단의 개인정보 수집·이용에 동의해 응모해요",
          detail: "항목: 이름, 휴대전화번호. 목적: 응모자 확인, 당첨자 선정·안내, 경품 발송. 위탁: ㈜클콩(이벤트 운영·경품 발송). 보관: 경품 발송이 끝나면 바로 파기. 동의하지 않으면 경품 추첨에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeZEkNvsSC-AUp7UPAo_0B0KoZo0xmlur5A40WGzwvPJ0XlSg/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "2026 경기문화재단 고객소통채널 이용자 만족도 조사"
              },
              {
                selector: "[role=listitem]",
                text: "올해 경기문화재단 인스타그램을 이용하신 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1134651312,\"]",
                value: "answer.igUse"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "인스타그램 이용 경험은 어땠나요?"
              },
              {
                selector: "[role=listitem]",
                text: "인스타그램 프로필 피드를 봤을 때 첫인상은 어땠나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1750975998,\"]",
                value: "answer.igSat"
              },
              {
                selector: "[data-params*=\"[53126051,\"]",
                value: "answer.igImpression"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "올해 경기문화재단 페이스북을 이용하신 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[770389277,\"]",
                value: "answer.fbUse"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "페이스북 이용 경험은 어땠나요?"
              },
              {
                selector: "[role=listitem]",
                text: "페이스북에서 재단 소식을 보는 가장 큰 이유는 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[171902445,\"]",
                value: "answer.fbSat"
              },
              {
                selector: "[data-params*=\"[151467481,\"]",
                value: "answer.fbReason"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "올해 경기문화재단 네이버 블로그를 이용하신 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1794866097,\"]",
                value: "answer.blogUse"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "네이버 블로그 이용 경험은 어땠나요?"
              },
              {
                selector: "[role=listitem]",
                text: "블로그에서 가장 읽고 싶은 글은 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1220820948,\"]",
                value: "answer.blogSat"
              },
              {
                selector: "[data-params*=\"[1851497346,\"]",
                value: "answer.blogWant"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "올해 경기문화재단 유튜브를 이용하신 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1172255703,\"]",
                value: "answer.ytUse"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "유튜브 이용 경험은 어땠나요?"
              },
              {
                selector: "[role=listitem]",
                text: "2026년 경기문화재단 유튜브 기획 시리즈를 보셨나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[407712365,\"]",
                value: "answer.ytSat"
              },
              {
                selector: "[data-params*=\"[1775059194,\"]",
                value: "answer.ytTopic"
              },
              {
                selector: "[data-params*=\"[868385005,\"]",
                value: "answer.ytSeries"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "2025년에 보신 경기문화재단 유튜브 영상과 비교하면, 2026년 기획 시리즈는 어땠나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2118749459,\"]",
                value: "answer.ytCompare"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "올해 경기문화재단 유튜브 기획 시리즈를 보고 어떤 경험을 하셨나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[704140062,\"]",
                value: "answer.ytEffect"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "올해 지지씨(ggc.ggcf.kr)를 이용하신 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1874547141,\"]",
                value: "answer.ggcUse"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "지지씨플랫폼 이용 경험은 어땠나요?"
              },
              {
                selector: "[role=listitem]",
                text: "지지씨에서 가장 먼저 개선했으면 하는 점은 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1559829185,\"]",
                value: "answer.ggcSat"
              },
              {
                selector: "[data-params*=\"[2081836834,\"]",
                value: "answer.ggcImprove"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "재단 온라인 채널을 이용하는 이유는 무엇인가요?"
              },
              {
                selector: "[role=listitem]",
                text: "이벤트 응모를 위해 개인정보 수집·이용에 동의하시나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[626522321,\"]",
                value: "answer.why"
              },
              {
                selector: "[data-params*=\"[378719137,\"]",
                value: "answer.action"
              },
              {
                selector: "[data-params*=\"[1567758458,\"]",
                value: "answer.wantNext"
              },
              {
                selector: "[data-params*=\"[318465701,\"]",
                value: "answer.age"
              },
              {
                selector: "[data-params*=\"[1059439579,\"]",
                value: "answer.resident"
              },
              {
                selector: "[data-params*=\"[92956694,\"]",
                value: "answer.memory",
                optional: true
              },
              {
                selector: "[data-params*=\"[1567395387,\"]",
                value: "text:만 14세 이상이며, 개인정보 수집·이용에 동의하고 응모합니다."
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "이벤트 응모 정보"
          },
          {
            selector: "[role=listitem]",
            text: "응모자 이름"
          },
          {
            selector: "[role=listitem]",
            text: "경품을 받으실 본인의 휴대전화번호"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[124265286,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[673249774,\"]",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 28일(월)까지. 경기문화재단 인스타그램·페이스북·블로그·유튜브·지지씨 이용 만족도 설문에 답하고 이름과 휴대전화번호로 응모하면 추첨으로 300명에게 GS25 모바일 상품권 2천 원권을 줘요. 당첨자는 12월 31일(목)에 발표하고, 상품권은 2027년 1월 4일(월)에 보내요. 이용하지 않은 채널은 '아니요'를 고르면 건너뛰어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "gov24-2026-improvement-opinion-event",
    title: "정부24 개선의견 이벤트 「정부24, 이렇게 바뀌면 좋겠어요!」",
    host: "행정안전부 정부24",
    url: "https://plus.gov.kr/portal/ntcmttr/ntcmttrdtl?pstSn=402154",
    applyUrl: "https://intraplus.gov.kr/mngpor/otsd/surveyMng/srvyUrl.do?param=6d454e1b8902a98ce3a262f056e443932682f8aef8e9b22071cfa111b3d3db38:6c60e1d6e425c35b8af67a9d8dbe4949:lHdVIpeyQ1mgAUY+ndvITspRZJaiHMplLsImCR3IfHAMOfs4LUqozbvhd/9CLPalD1WoqpjxokIDjcjli6WuNA==",
    prize: "네이버페이 상품권 1만 원권, 400명(선정)",
    deadline: "2026-12-30",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "정부24에 회원으로 로그인하기(회원이 아니면 가입부터 해요)",
        url: "https://plus.gov.kr/"
      },
      {
        text: "이벤트 페이지에서 이름·연락처를 적고 개인정보 수집·이용에 '동의'를 고른 뒤, 온동네돌봄·모바일신분증·AI국민비서 검색·정부24 서비스 중 원하는 분야에 실제 이용 경험과 개선 의견을 구체적으로 적어 제출하기",
        url: "https://intraplus.gov.kr/mngpor/otsd/surveyMng/srvyUrl.do?param=6d454e1b8902a98ce3a262f056e443932682f8aef8e9b22071cfa111b3d3db38:6c60e1d6e425c35b8af67a9d8dbe4949:lHdVIpeyQ1mgAUY+ndvITspRZJaiHMplLsImCR3IfHAMOfs4LUqozbvhd/9CLPalD1WoqpjxokIDjcjli6WuNA=="
      }
    ],
    note: "12월 30일(수)까지. 정부24 회원이 로그인한 뒤 이벤트 페이지에서 정부24를 쓰며 느낀 불편이나 바라는 점을 적어 내면, 400명을 뽑아 네이버페이 1만 원권을 줘요. 4개 분야(온동네돌봄, 모바일신분증, AI국민비서 검색, 정부24 서비스 개선·신규 제안) 중 하나 이상에 적으면 되고, 온동네돌봄은 신청까지 하지 않고 화면만 써 봐도 돼요. 구체적인 경험이 담긴 의견만 인정되고 같은 내용 반복은 빠질 수 있어요. 경품은 1인 1회. 당첨자는 2027년 1월 셋째 주에 개별로 알리고 정부24 블로그에도 올려요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "i815-2026-winter-webzine-timeline-quiz",
    title: "독립기념관 소식지 2026 겨울호 퀴즈 이벤트 「독립 타임라인을 맞춰라!」",
    host: "독립기념관",
    url: "https://i815.or.kr/upload/kr/magazine/magazine/97/event.html",
    applyUrl: "https://form.naver.com/response/JF5JNqldAvq",
    prize: "커피 기프티콘 10명(추첨)",
    deadline: "2027-01-22",
    deadlineTime: "23:30",
    announceDate: "2027-01-25",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "퀴즈 정답을 '② - ③ - ①'(2·8독립선언 → 신규식·쑨원 회담 → 이봉창 의사의 도쿄 의거)로 골라 응모해요",
          detail: "2·8독립선언은 1919년 2월 8일, 신규식·쑨원 회담은 1921년 11월 광저우, 이봉창 의사의 도쿄 의거는 1932년 1월 8일이에요. 소식지 겨울호 '나의 독립탐구활동'과 '세계 속 독립운동' 글에 나와 있어요."
        },
        {
          label: "독립기념관의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처(휴대전화번호). 목적: 소식지 이벤트 경품 발송과 발송 관련 문의 처리. 보관: 경품 지급 후 파기(당첨자 발표일로부터 최대 180일)."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/JF5JNqldAvq",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "form.nsv_survey_reply",
            text: "다음 사건이 일어난 순서대로 올바른 번호를 선택해 주세요."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "신규식·쑨원 회담"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "다음 사건이 일어난 순서대로 올바른 번호를",
            value: "text:② - ③ - ①"
          },
          {
            selector: "#nsv-survey-question-3-short-text-input",
            value: "profile.name"
          },
          {
            selector: "input[placeholder='숫자만 입력 가능합니다.'].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-5-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    answers: [
      {
        label: "사건이 일어난 순서",
        text: "② - ③ - ① (2·8독립선언 → 신규식·쑨원 회담 → 이봉창 의사의 도쿄 의거)"
      }
    ],
    note: "2027년 1월 22일(금)까지(폼은 밤 11시 30분에 닫혀요). 세 사건을 일어난 순서대로 맞히고 이름·연락처를 남기면 추첨으로 10명에게 커피 기프티콘을 줘요. 당첨자는 1월 25일(월)에 뽑고, 기프티콘은 그 뒤 2주 안에 차례로 보내요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kepcoenc-2026-sns-survey",
    title: "한국전력기술 SNS 만족도 조사 EVENT",
    host: "한국전력기술(KEPCO E&C)",
    url: "https://www.facebook.com/kepcoenc/posts/pfbid0EsEj4XaKAhzECTjA8yH9zF9Pg3ayX36T5XDYNdajJyWVWqkaxfj9XS6G2N8UNgvFl",
    applyUrl: "https://form.naver.com/response/2qAFTy4CL17",
    prize: "올리브영 상품권 1만 원권 30명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-05",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "네이버 로그인",
      {
        text: "네이버 폼에서 한국전력기술 SNS 만족도 설문에 답하고, 경품 받을 이름과 연락처 입력",
        url: "https://form.naver.com/response/2qAFTy4CL17"
      }
    ],
    note: "12월 31일(목)까지. SNS 만족도 설문에 답하면 추첨으로 30명에게 올리브영 상품권 1만 원권을 줘요. 당첨자는 2027년 1월 5일(화)에 발표하고, 상품권은 발표 후 4주 안에 카카오톡으로 보내요. 응모 폼은 네이버 로그인이 필요해요. 중복 참여는 당첨이 취소될 수 있어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "nis-697-year-end-party-quiz",
    title: "국가정보원 제697회 추리퀴즈 「송년회가 너무 많아」",
    host: "국가정보원",
    url: "https://www.nis.go.kr/CM/1_5_1/view.do?seq=3760&currentPage=1&selectBox=&searchKeyword=&fromDate=&toDate=&top_check=1",
    applyUrl: "https://www.nis.go.kr/CM/1_5_1/write.do?seq=3760&currentPage=1&selectBox=&searchKeyword=&fromDate=&toDate=",
    prize: "모바일 문화상품권, 10명(정답자 중 추첨)",
    deadline: "2027-01-05",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "email",
      "phone",
      "zip",
      "address",
      "addressDetail"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "응모 내용에 정답 풀이를 적어 내요",
          detail: "내용 칸에 '②번(용의자②). 시계 숫자가 좌우로 뒤집혀 있어(6시 자리 VI가 IV로 보임) 거울에 비친 시계예요. 거울 속 9시는 실제로는 3시라서, 밤 9시에 송년회에 있었다는 알리바이는 거짓이에요.'라고 적어요."
        },
        {
          label: "국가정보원의 개인정보 수집·활용에 동의해요",
          detail: "항목: 이름, 전화번호, 주소, 이메일. 목적: 선물 발송 및 당첨자 연락. 동의하지 않거나 잘못 적으면 상품권을 받지 못할 수 있어요. 상품권은 휴대폰 문자(MMS)로 보내요."
        }
      ],
      recipe: {
        url: "https://www.nis.go.kr/CM/1_5_1/write.do?seq=3760&currentPage=1&selectBox=&searchKeyword=&fromDate=&toDate=",
        form: "form#form",
        expect: [
          {
            selector: "form#form",
            text: "모바일 상품권은 휴대폰 MMS로 발송되며"
          },
          {
            selector: "form#form",
            text: "개인정보 수집ㆍ활용 동의 및 필수항목의 고지"
          },
          {
            selector: "form#form",
            text: "응모자 인적사항"
          }
        ],
        fields: [
          {
            selector: "#input_title",
            value: "text:제697회 추리퀴즈 - [ 송년회가 너무 많아 ]"
          },
          {
            selector: "#input-txt",
            value: "text:②번(용의자②). 시계 숫자가 좌우로 뒤집혀 있어(6시 자리 VI가 IV로 보임) 거울에 비친 시계예요. 거울 속 9시는 실제로는 3시라서, 밤 9시에 송년회에 있었다는 알리바이는 거짓이에요."
          },
          {
            selector: "#name",
            value: "profile.name"
          },
          {
            selector: "input[name=user_email]",
            value: "profile.email"
          },
          {
            selector: "#tel",
            value: "profile.phone"
          },
          {
            selector: "#nisZip_code",
            value: "profile.zip"
          },
          {
            selector: "#nisAddr",
            value: "profile.address"
          },
          {
            selector: "#nisAddr_de",
            value: "profile.addressDetail"
          }
        ],
        checks: [
          {
            selector: "#for-id02-1"
          }
        ],
        submit: {
          selector: "button",
          text: "응모하기"
        }
      }
    },
    note: "2027년 1월 5일(화)까지. 네 장의 송년회 사진 중 거짓이 담긴 사진(범인)을 찾아 응모하면 정답자 중 10명을 뽑아 모바일 문화상품권을 줘요. 정답과 당첨자는 국정원 누리집 추리퀴즈 정답 게시판에 올라와요. 이름·이메일·전화번호·주소를 적어야 해요.",
    verifiedAt: "2026-12-25",
    answers: [
      {
        label: "정답",
        text: "②번(용의자②). 시계 숫자가 좌우로 뒤집혀 있어(6시 자리 VI가 IV로 보임) 거울에 비친 시계예요. 거울 속 9시는 실제로는 3시라서, 밤 9시에 송년회에 있었다는 알리바이는 거짓이에요."
      }
    ]
  },
  {
    id: "nodrugzone-2026-system-survey",
    title: "2026년 마약청정 대한민국 정보시스템 만족도 조사",
    host: "식품의약품안전처·한국의약품안전관리원",
    url: "https://nodrugzone.mfds.go.kr/home/kor/M782609475/board.do?act=detail&idx=cb00d1a0008a85e71a41b8741facbffe319a6426f0dc225a80a8f76633172bc9",
    applyUrl: "https://form.drugsafe.or.kr/v/lPACrd9aG38LAVw86CJQ",
    prize: "3,000원 상당 기프티콘, 40명(추첨)",
    deadline: "2026-12-27",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      "성별·연령·홈페이지 접속 빈도·유입 경로를 고르고, 홈페이지 이용 편의성 질문(Q1~Q13)에 답해요. Q9-1·Q10-1은 비워 둬도 돼요.",
      "마지막 Q14 칸에 휴대폰 번호를 적고 '응답 제출'을 눌러요."
    ],
    note: "12월 27일(일)까지. '마약청정 대한민국' 홈페이지(nodrugzone.mfds.go.kr) 이용자를 위한 만족도 조사예요. 5~10분 걸리는 설문에 성실히 답하고 휴대폰 번호를 남기면 40명을 추첨해 3,000원 상당 기프티콘을 줘요. 로그인은 필요 없지만 홈페이지 메뉴·디자인·속도 등을 묻기 때문에 이용해 본 사람이 답하는 설문이에요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "nowonarts-2026-customer-survey",
    title: "2026년 노원문화재단 고객만족도 조사",
    host: "노원문화재단",
    url: "https://www.nowonarts.kr/channels/notice/posts/6538",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdliuZFJ2oXM7jJYPHlpQjLa6zSKo4JvcP2vGH5wZwYaQzBig/viewform",
    prize: "커피 쿠폰, 100명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "used",
          label: "최근 1년 안에 노원문화재단 서비스를 이용했거나 사업에 참여한 적이 있나요?",
          hint: "1이 '예'예요. 이용한 적이 없으면 설문 대상이 아니에요.",
          maxLength: 1,
          options: [
            "1"
          ],
          personal: true
        },
        {
          id: "quality",
          label: "노원문화재단 서비스 품질 점수",
          hint: "1(전혀 그렇지 않다)부터 10(매우 그렇다)까지. 문제 해결, 도움, 업무 처리, 직원 소통, 시설, 공정성 등 12문항에 같은 점수로 넣어요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ]
        },
        {
          id: "compare",
          label: "기대·이상적인 수준·다른 기관과 비교한 서비스 점수",
          hint: "1(매우 나쁘다·못 미친다)부터 10(매우 좋다·가깝다)까지. 3문항에 같은 점수로 넣어요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ]
        },
        {
          id: "overall",
          label: "서비스를 이용한 뒤 전반적인 만족 점수",
          hint: "1(전혀 그렇지 않다)부터 10(매우 그렇다)까지. '바라던 것이 충족됐다', '만족스러웠다', '긍정적인 느낌이 들었다' 3문항에 같은 점수로 넣어요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ]
        },
        {
          id: "negative",
          label: "서비스를 이용한 뒤 기관에 대해 부정적인 느낌이 들었다",
          hint: "1(전혀 그렇지 않다)부터 10(매우 그렇다)까지. 점수가 높을수록 부정적이라는 뜻이에요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ]
        },
        {
          id: "outcome",
          label: "재단 활동에 대한 신뢰와 지역 삶의 질 향상 점수",
          hint: "1(전혀 그렇지 않다)부터 10(매우 그렇다)까지. 2문항에 같은 점수로 넣어요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ]
        },
        {
          id: "wish",
          label: "노원문화재단에 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "memorable",
          label: "2026년 주요 사업 중 기억에 남는 사업",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 50,
          options: [
            "노원 수제맥주축제",
            "노원 달빗산책",
            "노원 스타N",
            "시각예술 지원사업",
            "꿈의 무용단",
            "꿈의 스튜디오",
            "뮤지컬 푸른사자 와니니 등 문화예술회관 기획공연",
            "인상파 찬란한 순간들 등 노원아트뮤지엄 기획전시",
            "찾아가는 오케스트라",
            "찾아가는 신명마당",
            "삼양동화 등 노원어린이극장 기획공연 및 교육프로그램",
            "이상한 초대장 등 경춘선숲길 갤러리 기획전시",
            "1926 종로에 울린 만세 등 상계예술마당 전시",
            "문화공간 정담 운영"
          ]
        },
        {
          id: "town",
          label: "노원구·우리 동네에 대한 마음 점수",
          hint: "1(전혀 그렇지 않다)부터 10(매우 그렇다)까지. 계속 살 마음, 동네에서 시간 보내기, 동네가 좋음, 동네의 일부라는 느낌, 삶의 만족 5문항에 같은 점수로 넣어요.",
          maxLength: 2,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "폼에서 1은 여성, 2는 남성이에요.",
          maxLength: 1,
          options: [
            "1",
            "2"
          ],
          personal: true
        },
        {
          id: "age",
          label: "만 나이",
          hint: "숫자만 적어 주세요. 예: 35",
          maxLength: 3,
          personal: true
        },
        {
          id: "region",
          label: "사는 곳",
          hint: "노원구 밖이면 '기타 지역'이에요.",
          maxLength: 40,
          options: [
            "마들지역 생활권(상계1동, 8동, 9동)",
            "상계지역 생활권(상계3동, 4동, 5동)",
            "노원지역 생활권(상계2동, 6동, 7동, 10동)",
            "중계지역 생활권(중계본동, 1동, 4동)",
            "하계지역 생활권(하계1동, 2동, 중계2동, 중계3동)",
            "월계지역 생활권(월계1동, 2동, 3동)",
            "공릉지역 생활권(공릉1동, 2동)",
            "기타 지역"
          ],
          personal: true
        },
        {
          id: "years",
          label: "노원구에 산 기간(년)",
          hint: "숫자만 적어 주세요. 노원구에 살지 않으면 비워 둬요.",
          maxLength: 3,
          optional: true,
          personal: true
        },
        {
          id: "type",
          label: "구분",
          hint: "",
          maxLength: 20,
          options: [
            "전문문화예술 분야",
            "생활예술 분야",
            "일반구민"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "추첨을 위한 개인정보 사용에 동의해요",
          detail: "폼의 '추첨 위한 개인정보 사용에 동의 하십니까?'에 '예'로 답해요. 수집한 개인정보(휴대폰 번호)는 추첨 후 폐기한대요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdliuZFJ2oXM7jJYPHlpQjLa6zSKo4JvcP2vGH5wZwYaQzBig/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "지방출자‧출연기관 평가 권고에 의거하여 실시됩니다"
              },
              {
                selector: "[role=button]",
                text: "다음"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "지난 2019년 6월에 설립된 노원문화재단은"
              },
              {
                selector: "[role=listitem]",
                text: "최근 1년 이내에 노원문화재단에서 제공하는 서비스를 경험하시거나"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[191016099,\"]",
                value: "answer.used"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "1. 노원문화재단 서비스 품질"
              },
              {
                selector: "[role=listitem]",
                text: "노원문화재단의 업무수행은 공정하고 투명하게 이루어진다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1597520013,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[1136392706,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[777578325,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[795871489,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[1416732280,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[432772691,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[2114998771,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[2086268718,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[2145871688,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[1834685353,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[412127866,\"]",
                value: "answer.quality"
              },
              {
                selector: "[data-params*=\"[1294764546,\"]",
                value: "answer.quality"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "2. 노원문화재단 서비스 비교평가"
              },
              {
                selector: "[role=listitem]",
                text: "‘다른 기관의 서비스’와 비교할 때"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1847967976,\"]",
                value: "answer.compare"
              },
              {
                selector: "[data-params*=\"[1062749200,\"]",
                value: "answer.compare"
              },
              {
                selector: "[data-params*=\"[842564126,\"]",
                value: "answer.compare"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "3. 노원문화재단 서비스에 대한 전반적 만족"
              },
              {
                selector: "[role=listitem]",
                text: "기관에 대해 부정적인 느낌이 들었다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[310799833,\"]",
                value: "answer.overall"
              },
              {
                selector: "[data-params*=\"[1585529887,\"]",
                value: "answer.overall"
              },
              {
                selector: "[data-params*=\"[569332591,\"]",
                value: "answer.overall"
              },
              {
                selector: "[data-params*=\"[732157868,\"]",
                value: "answer.negative"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "4. 노원문화재단 서비스에 대한 성과"
              },
              {
                selector: "[role=listitem]",
                text: "기억에 남는 사업이 있다면 말씀해 주십시오."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1819764078,\"]",
                value: "answer.outcome"
              },
              {
                selector: "[data-params*=\"[481509560,\"]",
                value: "answer.outcome"
              },
              {
                selector: "[data-params*=\"[1676466917,\"]",
                value: "answer.wish",
                optional: true
              },
              {
                selector: "[data-params*=\"[380738486,\"]",
                value: "answer.memorable"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "일반사항"
              },
              {
                selector: "[role=listitem]",
                text: "나는 다른 동네보다 우리 동네가 좋다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1681023451,\"]",
                value: "answer.town"
              },
              {
                selector: "[data-params*=\"[793821228,\"]",
                value: "answer.town"
              },
              {
                selector: "[data-params*=\"[95123386,\"]",
                value: "answer.town"
              },
              {
                selector: "[data-params*=\"[659538620,\"]",
                value: "answer.town"
              },
              {
                selector: "[data-params*=\"[1822584548,\"]",
                value: "answer.town"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "다음은 통계처리를 위한 일반사항에 대한 질문입니다."
              },
              {
                selector: "[role=listitem]",
                text: "노원구 거주 기간"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1842071345,\"]",
                value: "answer.gender"
              },
              {
                selector: "[data-params*=\"[644099135,\"]",
                value: "answer.age"
              },
              {
                selector: "[data-params*=\"[2005523267,\"]",
                value: "answer.region"
              },
              {
                selector: "[data-params*=\"[100381349,\"]",
                value: "answer.years",
                optional: true
              },
              {
                selector: "[data-params*=\"[184953032,\"]",
                value: "answer.type"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "추첨을 통해 응답자분들께 소정의 기프티콘을 드립니다."
          },
          {
            selector: "[role=listitem]",
            text: "추첨 위한 개인정보 사용에 동의 하십니까?"
          },
          {
            selector: "[role=listitem]",
            text: "선생님의 휴대폰 번호를 남겨주시기 바랍니다."
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[742436210,\"]",
            value: "text:예"
          },
          {
            selector: "[data-params*=\"[1123551995,\"]",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 노원문화재단 서비스를 경험한 사람이면 누구나 만족도 설문에 답하고 휴대폰 번호를 남길 수 있고, 추첨으로 100명에게 커피 쿠폰을 줘요. 최근 1년 안에 재단 공연·전시·축제·교육 등을 이용하지 않았다면 대상이 아니에요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "seosan-2027-01-newsletter-spot-difference",
    title: "「서산소식」 2027년 1월호 독자 이벤트: 다른그림 찾기",
    host: "서산시",
    url: "https://www.facebook.com/seosancity1991/posts/1519012210362009/",
    prize: "커피 기프티콘 1만 원권(추첨)",
    deadline: "2027-01-13",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "「서산소식」 2027년 1월호 26쪽 독자 이벤트(다른그림 찾기)를 펴서 문제를 풀어요. 종이 소식지나 서산시 e-Book 자료관의 서산소식지에서 볼 수 있어요.",
        url: "https://www.seosan.go.kr/ebook/index.do"
      },
      "푼 답안을 사진으로 찍거나 캡처해서 이메일(new-s@daum.net)로 보내요. 당첨 연락을 받을 수 있게 이름과 휴대폰 번호도 메일에 함께 적어요."
    ],
    note: "2027년 1월 13일(수)까지. 「서산소식」 1월호 26쪽 다른그림 찾기를 풀고 답안 사진(캡처)을 이메일(new-s@daum.net)로 보내면 추첨으로 커피 기프티콘(1만 원 상당)을 줘요. 경품은 매월 5일 전후에 보내요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "siheung-2027-basic-society-survey",
    title: "시흥시 기본사회 설문조사(시민 인식·수요조사)",
    host: "시흥시",
    url: "https://www.siheung.go.kr/main/bbs/view.do?mId=0401010000&bIdx=192631&ptIdx=46",
    applyUrl: "https://form.naver.com/response/8AvK2gRNnfR",
    prize: "2027년 기본사회 with 해로토로 탁상달력 300명(추첨)",
    deadline: "2027-01-15",
    deadlineTime: "23:30",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "address"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "age",
          label: "나이(만 나이)",
          hint: "",
          maxLength: 11,
          options: [
            "18세 이하",
            "19~29세",
            "30~39세",
            "40~49세",
            "50~59세",
            "60~69세",
            "70세 이상"
          ],
          personal: true
        },
        {
          id: "area",
          label: "사는 곳",
          hint: "시흥시민 대상 설문이에요. 시흥시에 살지 않으면 '그 밖의 지역'이에요.",
          maxLength: 61,
          options: [
            "시흥시 북부권 (대야동, 신천동, 신현동, 은행동, 매화동, 과림동)",
            "시흥시 중부권 (목감동, 군자동, 월곶동, 연성동, 능곡동, 장곡동)",
            "시흥시 남부권 (정왕본동, 정왕1동, 정왕2동, 정왕3동, 정왕4동, 배곧1동, 배곧2동, 거북섬동)",
            "그 밖의 지역"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 10,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "household",
          label: "본인 포함 함께 사는 가구원 수",
          hint: "",
          maxLength: 17,
          options: [
            "1명(혼자 살고 있음)",
            "2명",
            "3명",
            "4명",
            "5명 이상"
          ],
          personal: true
        },
        {
          id: "members",
          label: "가구에 해당하는 분",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "만 12세 이하 아동",
            "만 65세 이상 어르신",
            "장애나 만성 질환을 가진 자",
            "이주배경주민",
            "해당 없음"
          ],
          personal: true
        },
        {
          id: "job",
          label: "현재 직업·경제활동 상태",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 32,
          options: [
            "임금 근로자 (정규직)",
            "임금 근로자 (비정규직, 계약직 등)",
            "자영업자, 소상공인",
            "특수고용직 (프리랜서, 이동노동자, 방문교사 등)",
            "농·림·축산·어업 등 종사자",
            "학생",
            "구직 중",
            "육아·가사",
            "일하지 않음(은퇴 등)"
          ],
          personal: true
        },
        {
          id: "income",
          label: "가구 월평균 소득(세전)",
          hint: "",
          maxLength: 20,
          options: [
            "200만 원 미만",
            "200~400만 원 미만",
            "400~600만 원 미만",
            "600~800만 원 미만",
            "800~1,000만 원 미만",
            "1,000만 원 이상",
            "잘 모르겠다"
          ],
          personal: true
        },
        {
          id: "lifeSat",
          label: "시흥시 생활 만족도",
          hint: "",
          maxLength: 14,
          options: [
            "매우 불만족한다",
            "대체로 불만족한다",
            "보통이다",
            "대체로 만족한다",
            "매우 만족한다"
          ]
        },
        {
          id: "safetyNet",
          label: "시흥시 사회안전망(실직·질병·재난 때 돕는 제도) 수준",
          hint: "",
          maxLength: 13,
          options: [
            "매우 부족하다",
            "대체로 부족하다",
            "보통이다",
            "대체로 충분하다",
            "매우 충분하다"
          ]
        },
        {
          id: "heard",
          label: "'기본사회'라는 말을 들어 본 적이 있나요?",
          hint: "",
          maxLength: 23,
          options: [
            "처음 들어본다",
            "들어봤지만 내용은 잘 모른다",
            "들어봤고 내용을 조금은 알고 있다",
            "전반적인 내용을 알고 있다"
          ],
          personal: true
        },
        {
          id: "word",
          label: "'기본사회' 하면 떠오르는 단어나 느낌",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "need",
          label: "시흥시 기본사회 정책이 얼마나 필요한가요?",
          hint: "",
          maxLength: 15,
          options: [
            "전혀 필요하지 않다",
            "별로 필요하지 않다",
            "보통이다",
            "대체로 필요하다",
            "매우 필요하다"
          ]
        },
        {
          id: "worry",
          label: "기본사회 정책 추진 때 가장 걱정되는 점",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "정책이 꾸준히 이어질 수 있을지",
            "세금 부담이 늘어나는 것은 아닐지",
            "일하려는 의욕이 줄어들지는 않을지",
            "꼭 필요한 사람이 혜택을 못 받는 것은 아닐지",
            "정책 효과가 분명하게 나타날지",
            "걱정되는 점이 없다"
          ]
        },
        {
          id: "image",
          label: "생각하는 '기본사회'에 가장 가까운 모습",
          hint: "",
          maxLength: 35,
          options: [
            "갑작스러운 어려움이 있어도 생활을 이어갈 수 있는 사회",
            "누구나 공정한 기회를 가질 수 있는 사회",
            "생활에 필요한 서비스를 부담 없이 이용할 수 있는 사회",
            "이웃과 지역이 서로 돕는 사회",
            "나이가 들어도 불안하지 않은 사회"
          ]
        },
        {
          id: "direction",
          label: "가장 먼저 힘쓸 정책 방향",
          hint: "",
          maxLength: 48,
          options: [
            "나이대별로 필요한 소득을 지원하는 것",
            "누구나 돌봄·의료·주거 등 공공서비스를 가까이에서 이용하도록 하는 것",
            "시민과 지역 공동체가 함께 참여하는 사회연대경제를 키우는 것(AI 활용 포함)",
            "잘 모르겠다"
          ]
        },
        {
          id: "area5y",
          label: "앞으로 5년 동안 우선 강화할 영역",
          hint: "폼은 3개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 13,
          options: [
            "기본소득",
            "기본주거",
            "기본돌봄",
            "기본의료",
            "기본교육",
            "기본노동·일자리",
            "기본교통",
            "기본환경·에너지",
            "기본먹거리",
            "기본문화",
            "기본AI·통신",
            "기본안전",
            "사회연대경제"
          ]
        },
        {
          id: "way",
          label: "시민 생활을 돕는 방식",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 35,
          options: [
            "현금으로 지원 (환급, 할인 등 포함)",
            "지역화폐로 지원 (환급, 할인 등 포함)",
            "이용권·바우처로 지원 (특정 서비스에 이용)",
            "서비스 직접 제공 (돌봄·의료·주거 등의 현물 서비스)",
            "현금성 지원 + 서비스 방식을 혼합하여 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "income2",
          label: "먼저 추진할 사업: 기본소득",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 25,
          options: [
            "아동 소득 지원",
            "청년 소득 지원",
            "어르신 소득 지원",
            "농어업인 소득 지원",
            "실직·이직 등 전환기 시민 소득 지원",
            "저소득 시민 소득 지원",
            "모든 시민 대상 소득 지원",
            "채무 조정 상담·법률비용 지원",
            "목돈 마련 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "housing",
          label: "먼저 추진할 사업: 기본주거",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 19,
          options: [
            "청년 주거 지원",
            "신혼부부 주거 지원",
            "아동 양육 가구 주거 지원",
            "어르신 주거 지원",
            "저소득층 주거 지원",
            "장애인 주거 지원",
            "공공임대주택 확대",
            "잘 모르겠다"
          ]
        },
        {
          id: "care",
          label: "먼저 추진할 사업: 기본돌봄",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 23,
          options: [
            "영유아 보육 서비스 지원",
            "초등학생 방과 후·방학 돌봄 지원",
            "어르신 돌봄 서비스 지원",
            "장애인 돌봄 서비스 지원",
            "청년·중장년의 돌봄 서비스 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "medical",
          label: "먼저 추진할 사업: 기본의료",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 21,
          options: [
            "보건소 등 공공의료 기능 강화",
            "의료비 부담 완화",
            "마음건강 검진·상담",
            "거동 불편 시민 방문 진료",
            "잘 모르겠다"
          ]
        },
        {
          id: "edu",
          label: "먼저 추진할 사업: 기본교육",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 21,
          options: [
            "평생교육 서비스 지원",
            "교육비 부담 완화",
            "학습 격차 해소(상담·멘토링)",
            "특수교육 지원",
            "이주배경주민 교육 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "work",
          label: "먼저 추진할 사업: 기본노동·일자리",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 17,
          options: [
            "일자리 연계·취업 지원",
            "직업훈련·재교육",
            "노동 권익 상담",
            "공공일자리 지원",
            "소상공인 경영 지원",
            "창업 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "traffic",
          label: "먼저 추진할 사업: 기본교통",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 22,
          options: [
            "시내·마을버스 노선과 배차 개선",
            "광역버스 노선과 배차 개선",
            "철도, 지하철 등 연결 개선",
            "교통이 불편한 지역 교통 지원",
            "대중교통비 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "energy",
          label: "먼저 추진할 사업: 기본환경·에너지",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 26,
          options: [
            "가정의 에너지 비용 부담 완화",
            "재생에너지 수익의 시민 환원(에너리턴)",
            "주민 참여형 태양광(에너지 자립마을)",
            "공원·녹지 확충",
            "탄소배출 저감",
            "잘 모르겠다"
          ]
        },
        {
          id: "food",
          label: "먼저 추진할 사업: 기본먹거리",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 23,
          options: [
            "아동·어르신 급식 지원",
            "지역 농산물(로컬푸드) 이용 확대",
            "푸드뱅크 등 먹거리 나눔",
            "잘 모르겠다"
          ]
        },
        {
          id: "culture",
          label: "먼저 추진할 사업: 기본문화",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 17,
          options: [
            "문화 프로그램 확대",
            "지역 축제·행사 활성화",
            "문화 이용권 지원",
            "생활체육 확대",
            "잘 모르겠다"
          ]
        },
        {
          id: "ai",
          label: "먼저 추진할 사업: 기본AI·통신",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 32,
          options: [
            "디지털 취약계층 대상 AI·디지털 기기 활용 교육",
            "AI·디지털 전환기 대비 직업교육·전직 지원",
            "AI를 활용한 행정·복지 안내",
            "보이스피싱 등 AI·디지털 범죄 예방",
            "통신비·디지털 기기 지원",
            "잘 모르겠다"
          ]
        },
        {
          id: "safety",
          label: "먼저 추진할 사업: 기본안전",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 15,
          options: [
            "산업재해 예방",
            "생활안전 시설 확충",
            "기후재난 대응",
            "시민안전보험",
            "안전교육 확대",
            "잘 모르겠다"
          ]
        },
        {
          id: "sse",
          label: "먼저 추진할 사업: 사회연대경제",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 31,
          options: [
            "사회적기업 확충",
            "사회적기업 경영지원(판로확대, 컨설팅 지원 등)",
            "제공 서비스의 질 개선",
            "사회적기업 금융지원 강화",
            "잘 모르겠다"
          ]
        },
        {
          id: "lifeStage",
          label: "지원이 가장 필요한 생애 시기",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "임신·출산과 영유아 양육기",
            "초등학교 입학 전후(돌봄 공백기)",
            "청소년기(진로 탐색)",
            "사회 진출기(취업·독립)",
            "결혼·신혼기",
            "중장년기 실직·이직",
            "은퇴 전후(연금을 받기 전까지의 소득 공백기)",
            "노년기(돌봄·건강)",
            "생애 마무리(장례 등)"
          ]
        },
        {
          id: "missed",
          label: "최근 3년간 받을 수 있는 지원을 몰라서 못 받은 적이 있나요?",
          hint: "",
          maxLength: 11,
          options: [
            "있다",
            "없다",
            "잘 모르겠다"
          ],
          personal: true
        },
        {
          id: "guide",
          label: "생애단계별 지원을 안내받기 좋은 방식",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 38,
          options: [
            "한 번 신청하면 관련 지원이 함께 연결되는 통합 신청",
            "동 행정복지센터 등의 상담 창구",
            "온라인 (SNS, 누리집, AI 상담 챗봇 등)을 통한 안내",
            "생애단계별 지원을 한눈에 볼 수 있는 안내 책자·홍보물"
          ]
        },
        {
          id: "eneReturn",
          label: "재생에너지 수익 환원사업 '에너리턴'에 대한 생각",
          hint: "",
          maxLength: 13,
          options: [
            "매우 반대한다",
            "대체로 반대한다",
            "보통이다",
            "대체로 찬성한다",
            "매우 찬성한다",
            "잘 모르겠다"
          ]
        },
        {
          id: "returnWay",
          label: "에너리턴 수익을 시민에게 돌려주는 방식",
          hint: "",
          maxLength: 39,
          options: [
            "모든 시민에게 똑같이 나누기",
            "에너지 비용 부담이 큰 가구에 먼저 지원하기",
            "사업에 참여한 시민에게 먼저 돌려주기",
            "돌봄·교통 등 모든 시민이 이용하는 공공서비스에 다시 투자하기",
            "잘 모르겠다"
          ]
        },
        {
          id: "sseKnow",
          label: "알고 있는 사회연대경제조직",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 21,
          options: [
            "사회적 기업",
            "협동조합 또는 사회적 협동조합",
            "마을기업",
            "자활기업",
            "소셜벤처기업",
            "소비자생활협동조합(생협)"
          ],
          personal: true
        },
        {
          id: "sseUse",
          label: "사회연대경제조직 서비스를 이용·구매·참여해 본 적",
          hint: "",
          maxLength: 13,
          options: [
            "연 10회 이상",
            "연 5~9회",
            "연 5회 미만",
            "없음"
          ],
          personal: true
        },
        {
          id: "sseService",
          label: "이용·참여했던 사회연대경제조직 서비스",
          hint: "앞에서 이용해 본 적이 '없음'이면 '없음'을 골라요. 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 24,
          options: [
            "교육·체험 서비스",
            "일자리·근로 서비스",
            "환경 정화·자원순환·조경 서비스",
            "먹거리·식농·로컬푸드 서비스",
            "돌봄(아동·노인·장애인 등) 서비스",
            "문화예술·관광 서비스",
            "없음"
          ],
          personal: true
        },
        {
          id: "sseJoin",
          label: "앞으로 사회연대경제 활동에 참여할 마음",
          hint: "",
          maxLength: 11,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "없다",
            "전혀 없다"
          ]
        },
        {
          id: "sseComment",
          label: "사회연대경제 조직에 하고 싶은 말",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "aiUse",
          label: "평소 생성형 AI·AI 서비스 이용 정도",
          hint: "",
          maxLength: 16,
          options: [
            "거의 매일 이용한다",
            "가끔 이용한다",
            "이용해 본 적은 있다",
            "이용해 본 적이 없다"
          ],
          personal: true
        },
        {
          id: "aiNeed",
          label: "시흥시가 AI 안내·상담을 하면 가장 필요한 것",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 37,
          options: [
            "필요할 때 언제든 담당자 상담으로 연결될 것",
            "개인정보가 안전하게 보호될 것",
            "안내하는 정보가 정확할 것",
            "사용법을 배우거나 도움 받을 곳이 있을 것",
            "어르신·장애인·이주배경 주민도 쓰기 쉬운 화면과 언어일 것",
            "AI 상담·안내 등을 이용할 생각이 없음"
          ]
        },
        {
          id: "join",
          label: "기본사회 정책 논의(토론회·시민참여단 등)에 참여할 마음",
          hint: "",
          maxLength: 11,
          options: [
            "있다",
            "없다",
            "잘 모르겠다"
          ]
        },
        {
          id: "joinHow",
          label: "참여하고 싶은 방식",
          hint: "바로 위에서 '있다'를 고른 경우에만 골라요. 아니면 비워 둬요. 폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 22,
          options: [
            "온라인 설문·투표",
            "시민토론회·간담회",
            "주민 주도의 사업",
            "위원회 등 시민위원 활동",
            "자원봉사·마을활동 등의 지역활동"
          ],
          optional: true
        },
        {
          id: "budget",
          label: "예산 마련 때 먼저 검토할 방법",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 28,
          options: [
            "기존 예산을 점검하여 효율적으로 쓰기",
            "국가·경기도 예산(국·도비) 확보",
            "재생에너지 등 지역 공동 자원의 수익 활용",
            "기업·대학 등 지역 기관과의 협력",
            "시민·기업의 기부와 참여"
          ]
        },
        {
          id: "wish",
          label: "시흥시 기본사회에 바라는 점·제안",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "시흥시의 경품 추첨용 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 주소, 휴대전화번호. 목적: 경품(기본사회 탁상달력) 추첨, 당첨 안내와 경품 전달. 보관: 경품 전달 후 바로 파기(최대 2027년 2월 28일까지). 이름·주소·전화번호는 설문 답과 따로 보관해요. 동의하지 않으면 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/8AvK2gRNnfR",
        stopBeforeSubmit: true,
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시흥시 기본사회 시민 인식·수요조사"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하의 나이(만 나이)는 어디에 해당합니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 나이(만 나이)는 어디에 해당합니까?",
                value: "answer.age"
              },
              {
                question: "귀하가 살고 있는 곳은 어디입니까?",
                value: "answer.area"
              },
              {
                question: "귀하의 성별은 무엇입니까?",
                value: "answer.gender"
              },
              {
                question: "함께 사는 가구원은 본인을 포함하여 모두 몇 명입니까?",
                value: "answer.household"
              },
              {
                question: "가구에 다음에 해당하는 분이 있습니까?",
                value: "answer.members"
              },
              {
                question: "귀하의 현재 직업·경제활동 상태는 어디에 해당하십니까?",
                value: "answer.job"
              },
              {
                question: "가구의 월평균 소득(세전)은 어느 정도입니까?",
                value: "answer.income"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하는 시흥시에서 생활하는 것에 대해 얼마나 만족하십니"
              }
            ],
            fields: [
              {
                question: "귀하는 시흥시에서 생활하는 것에 대해 얼마나 만족하십니",
                value: "answer.lifeSat"
              },
              {
                question: "실직·질병·재난 등 어려운 일이 생겼을 때 시민을 돕는",
                value: "answer.safetyNet"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하는 '기본사회'라는 말을 들어본 적이 있습니까?"
              }
            ],
            fields: [
              {
                question: "귀하는 '기본사회'라는 말을 들어본 적이 있습니까?",
                value: "answer.heard"
              },
              {
                question: "'기본사회'라는 말을 들으면 가장 먼저 떠오르는 단어나",
                value: "answer.word",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시흥시가 기본사회 정책을 추진하는 것이 얼마나 필요하다"
              }
            ],
            fields: [
              {
                question: "시흥시가 기본사회 정책을 추진하는 것이 얼마나 필요하다",
                value: "answer.need"
              },
              {
                question: "시흥시가 기본사회 정책을 추진할 때 가장 걱정되는 점은",
                value: "answer.worry"
              },
              {
                question: "귀하가 생각하는 '기본사회'에 가장 가까운 모습은 무엇",
                value: "answer.image"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시흥시 기본사회 정책은 다음 3가지 방향으로 준비하고 "
              }
            ],
            fields: [
              {
                question: "시흥시 기본사회 정책은 다음 3가지 방향으로 준비하고 ",
                value: "answer.direction"
              },
              {
                question: "앞으로 5년(2027~2031년) 동안 시흥시가 우선 ",
                value: "answer.area5y"
              },
              {
                question: "시민의 기본적인 생활을 돕기 위해 시흥시가 어떤 방식에",
                value: "answer.way"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "7/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "기본소득"
              }
            ],
            fields: [
              {
                question: "기본소득",
                value: "answer.income2"
              },
              {
                question: "기본주거 (현금 또는 서비스 등)",
                value: "answer.housing"
              },
              {
                question: "기본돌봄",
                value: "answer.care"
              },
              {
                question: "기본의료",
                value: "answer.medical"
              },
              {
                question: "기본교육",
                value: "answer.edu"
              },
              {
                question: "기본노동·일자리",
                value: "answer.work"
              },
              {
                question: "기본교통",
                value: "answer.traffic"
              },
              {
                question: "기본환경·에너지",
                value: "answer.energy"
              },
              {
                question: "기본먹거리",
                value: "answer.food"
              },
              {
                question: "기본문화",
                value: "answer.culture"
              },
              {
                question: "기본AI·통신",
                value: "answer.ai"
              },
              {
                question: "기본안전",
                value: "answer.safety"
              },
              {
                question: "사회연대경제",
                value: "answer.sse"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "8/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "다음 중 지원이 가장 필요한 생애 시기는 언제라고 생각"
              }
            ],
            fields: [
              {
                question: "다음 중 지원이 가장 필요한 생애 시기는 언제라고 생각",
                value: "answer.lifeStage"
              },
              {
                question: "최근 3년간 귀하나 가족이 받을 수 있는 지원이 있었는",
                value: "answer.missed"
              },
              {
                question: "생애단계별 지원을 안내받는다면 어떤 방식이 가장 좋겠습",
                value: "answer.guide"
              },
              {
                question: "재생에너지 수익 환원사업인‘에너리턴’에 대해 어떻게 생",
                value: "answer.eneReturn"
              },
              {
                question: "위의 수익을 시민에게 돌려준다면 어떤 방식이 가장 적절",
                value: "answer.returnWay"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "9/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하가 알고 있는 사회연대경제조직을 모두 선택해 주십시"
              }
            ],
            fields: [
              {
                question: "귀하가 알고 있는 사회연대경제조직을 모두 선택해 주십시",
                value: "answer.sseKnow"
              },
              {
                question: "귀하는 사회연대경제조직이 운영 서비스를 이용·구매하거나",
                value: "answer.sseUse"
              },
              {
                question: "귀하가 이용했거나 참여했던 사회연대경제조직의 서비스는 ",
                value: "answer.sseService"
              },
              {
                question: "귀하는 향후 사회연대경제 활동(조합원 가입, 자원활동,",
                value: "answer.sseJoin"
              },
              {
                question: "귀하께서 향후 사회연대경제 조직(활성화, 불만족 사항이",
                value: "answer.sseComment",
                optional: true
              },
              {
                question: "귀하는 평소 생성형 AI(챗GPT 등)나 AI 서비스를",
                value: "answer.aiUse"
              },
              {
                question: "시흥시가 행정·복지생활 지원 안내나 상담에 AI를 활용",
                value: "answer.aiNeed"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "10/11"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하는 시흥시 기본사회 정책을 논의·실현하는 과정(토론"
              }
            ],
            fields: [
              {
                question: "귀하는 시흥시 기본사회 정책을 논의·실현하는 과정(토론",
                value: "answer.join"
              },
              {
                question: "(43번 문항에서 ①번 \"있다\"를 고른 분만) 어떤 방",
                value: "answer.joinHow",
                optional: true
              },
              {
                question: "기본사회 정책에 필요한 예산을 마련할 때, 시흥시가 먼",
                value: "answer.budget"
              },
              {
                question: "시흥시 기본사회에 바라는 점이나 제안하고 싶은 사업이 ",
                value: "answer.wish",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "11/11"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "경품 추첨에 동의하는 경우에만"
          }
        ],
        fields: [
          {
            selector: "input[type=text].nsv_survey_question_respondent_input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-67-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 15일(금)까지(폼은 밤 11시 30분에 닫혀요). 시흥시민을 대상으로 한 기본사회 정책 설문(약 15분)에 답하고 경품 추첨에 동의해 이름·연락처·주소를 남기면 추첨으로 300명에게 2027년 기본사회 탁상달력을 우편으로 보내요. 주소는 폼의 '주소 검색'으로만 넣을 수 있어서, 자동 입력은 나머지 칸을 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "yeosu-2026-culture-center-survey",
    title: "2026 여수시 생활문화센터 설문조사",
    host: "여수시 문화예술과",
    url: "https://m.yeosu.go.kr/www/govt/news/notice?page=1&idx=585864&mode=view",
    applyUrl: "https://form.naver.com/response/7cxngKkRZ1y",
    prize: "목 마사지기, 66명(추첨)",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "2027-01-13",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남자",
            "여자"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "area",
          label: "여수시에 사나요? (여수시 / 타지역)",
          hint: "여수시 밖에 살면 '타지역'을 골라요. 아래 '거주 시·도·동네'와 짝이 맞아야 응모돼요(여수시 → 읍·면·동, 타지역 → 시·도).",
          maxLength: 5,
          options: [
            "여수시",
            "타지역"
          ],
          personal: true
        },
        {
          id: "region",
          label: "거주 시·도·동네",
          hint: "위에서 '타지역'을 골랐으면 시·도(목록 아래쪽 서울특별시~제주특별자치도)를, '여수시'를 골랐으면 읍·면·동(목록 위쪽)을 골라요. 짝이 안 맞으면 응모가 멈춰요.",
          maxLength: 10,
          options: [
            "광림동",
            "국 동",
            "남 면",
            "대교동",
            "돌산읍",
            "동문동",
            "둔덕동",
            "만덕동",
            "묘도동",
            "문수동",
            "미평동",
            "삼산면",
            "삼일동",
            "서강동",
            "소라면",
            "시전동",
            "쌍봉동",
            "여서동",
            "여천동",
            "월호동",
            "율촌면",
            "주삼동",
            "중앙동",
            "충무동",
            "한려동",
            "화양면",
            "화정면",
            "서울특별시",
            "부산광역시",
            "대구광역시",
            "인천광역시",
            "광주광역시",
            "대전광역시",
            "울산광역시",
            "세종특별자치시",
            "경기도",
            "강원특별자치도",
            "충청북도",
            "충청남도",
            "전북특별자치도",
            "전라남도",
            "경상북도",
            "경상남도",
            "제주특별자치도"
          ],
          personal: true
        },
        {
          id: "interest",
          label: "생활문화 활동에 관심이 있는 편인가요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "field",
          label: "관심 있는 생활문화 분야",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 10,
          options: [
            "문학",
            "음악",
            "연극",
            "미술,공예",
            "무용(댄스)",
            "시청각 미디어"
          ]
        },
        {
          id: "time",
          label: "생활문화 활동에 가장 자유롭게 시간을 쓸 수 있는 요일·시간대",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 10,
          options: [
            "월요일 오전",
            "월요일 오후",
            "화요일 오전",
            "화요일 오후",
            "수요일 오전",
            "수요일 오후",
            "목요일 오전",
            "목요일 오후",
            "금요일 오전",
            "금요일 오후",
            "토요일 오전",
            "토요일 오후",
            "일요일 오전",
            "일요일 오후"
          ],
          personal: true
        },
        {
          id: "barrier",
          label: "생활문화 활동에 가장 장애가 되는 것",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 15,
          options: [
            "육아문제",
            "이동문제",
            "가족의 동의 및 이해",
            "시간문제"
          ],
          personal: true
        },
        {
          id: "visited",
          label: "여수시 생활문화센터를 이용해 본 적이 있나요?",
          hint: "'예'면 이용 경험 질문, '아니오'면 이용하지 않는 이유 질문이 이어져요.",
          maxLength: 5,
          options: [
            "예",
            "아니오"
          ],
          personal: true
        },
        {
          id: "use",
          label: "생활문화센터를 어떤 용도로 이용하나요?",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "공간 대관",
            "교육 프로그램 참여",
            "동아리 지원 사업 참여"
          ]
        },
        {
          id: "freq",
          label: "생활문화센터를 일주일에 얼마나 자주 이용하나요?",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요).",
          maxLength: 10,
          options: [
            "1번",
            "2번~3번",
            "4번~5번",
            "6번 이상",
            "비정기적으로 가끔"
          ]
        },
        {
          id: "purpose",
          label: "생활문화센터를 이용하는 주된 목적",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "여가를 활용하기 위해서",
            "자녀들에게 정보 및 문화를 접하도록 하기 위해",
            "단체 및 동호회 교류활동을 하기 위해서",
            "문화자원봉사를 하기 위해서"
          ]
        },
        {
          id: "facility",
          label: "이용해 본 시설",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "2층 연습실 1,2",
            "2층 연습실 3",
            "3층 동아리실 1,2,3",
            "3층 학습실",
            "3층 프로그램실",
            "4층 콘텐츠제작실1,2",
            "4층 스튜디오",
            "4층 다목적홀"
          ]
        },
        {
          id: "route",
          label: "시설을 알게 된 경로",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "여수시 생활문화센터 방문 경험(교육 프로그램 참여 등)",
            "생활문화센터 자체 홍보물 또는 센터 소셜미디어(SNS)",
            "여수시 누리집 또는 여수시 소셜미디어(SNS)",
            "인터넷 검색",
            "지인이나 친지의 소개"
          ]
        },
        {
          id: "important",
          label: "시설을 이용할 때 중요하게 생각하는 것",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "공간 규모 및 수용인원",
            "기자재(비품 등)의 현황 및 상태",
            "거리 접근성",
            "시설의 운영주체(공공기관/사설기관 등)",
            "시설의 공익 추구 목표",
            "시설 이용 시 대응(직원의 친절도, 민원 해결 등)",
            "신청 절차의 편의성",
            "이용 금액"
          ]
        },
        {
          id: "size",
          label: "시설 규모(면적)가 충분하다고 생각하나요?",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요).",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "equip",
          label: "시설 장비(빔프로젝터, 책상 등)가 잘 갖춰져 있다고 생각하나요?",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요).",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "sat",
          label: "시설 운영에 전반적으로 만족하나요?",
          hint: "이용해 봤다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). '보통이다' 이상이면 만족 이유, '그렇지 않다' 이하면 불만족 이유를 물어요.",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통이다",
            "그렇지 않다",
            "매우 그렇지 않다"
          ]
        },
        {
          id: "satReason",
          label: "시설 운영에 만족하는 이유",
          hint: "위에서 '보통이다' 이상을 골랐을 때만 폼에 들어가요(아니면 아무거나 둬도 돼요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "시설 및 규모 적절하다",
            "접근성이 용이하다",
            "대관 시설이 쾌적하다",
            "직원의 응대가 신속하고 친절하다",
            "시설이 지역사회에 도움이 된다"
          ]
        },
        {
          id: "unsatReason",
          label: "시설 운영에 만족하지 않는 이유",
          hint: "위에서 '그렇지 않다'나 '매우 그렇지 않다'를 골랐을 때만 폼에 들어가요. 아니면 '없음'이라고 적어도 돼요.",
          multiline: true,
          maxLength: 2000
        },
        {
          id: "notUse",
          label: "생활문화센터를 이용하지 않는 이유",
          hint: "이용해 본 적이 없다고 답했을 때만 폼에 들어가요(아니면 아무거나 둬도 보내지지 않아요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "생활문화 활동에 관심이 없어서",
            "홍보 부족으로 알지 못해서",
            "운영 프로그램이 다양하지 않아서",
            "비용이 비싸서",
            "거리가 멀어서"
          ]
        },
        {
          id: "opinion",
          label: "여수시 생활문화센터 이용에 대한 의견",
          hint: "필수 질문이에요. 짧게라도 적어 주세요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "여수시의 개인정보 수집·이용에 동의해요",
          detail: "폼의 '개인정보 수집 및 이용에 동의합니다.'에 체크해요. 항목: 연락처. 목적: 이벤트 진행 및 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 설문에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/7cxngKkRZ1y",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/6"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026 여수시 생활문화센터 설문조사"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "여수시 생활문화센터를 이용해 본 경험이 있습니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 성별은 어떻게 되십니까?",
                value: "answer.gender"
              },
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "거주지역은 어디입니까?",
                value: "answer.area"
              },
              {
                question: "거주지역은 어디입니까?",
                value: "answer.region"
              },
              {
                question: "생활문화 활동에 관심이 있는 편인가요?",
                value: "answer.interest"
              },
              {
                question: "생활문화 관심있는 분야는 무엇인가요?",
                value: "answer.field"
              },
              {
                question: "가장 자유롭게 시간을 쓸 수 있는 요일과 시간대는",
                value: "answer.time"
              },
              {
                question: "생활문화 활동할 때 가장 장애가 되는 요소는",
                value: "answer.barrier"
              },
              {
                question: "여수시 생활문화센터를 이용해 본 경험이 있습니까?",
                value: "answer.visited"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/6"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026 여수시 생활문화센터 설문조사"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "생활문화센터를 어떤 용도로 이용하십니까?"
              }
            ],
            fields: [
              {
                question: "생활문화센터를 어떤 용도로 이용하십니까?",
                value: "answer.use"
              },
              {
                question: "생활문화센터를 일주일에 얼마나 자주 이용하십니까?",
                value: "answer.freq"
              },
              {
                question: "생활문화센터를 이용하시는 주된 목적은 무엇입니까?",
                value: "answer.purpose"
              },
              {
                question: "귀하께서 이용해 본 시설은 무엇입니까?",
                value: "answer.facility"
              },
              {
                question: "시설을 알게 된 경로가 무엇입니까?",
                value: "answer.route"
              },
              {
                question: "평소 시설 이용 시 중요하게 생각하는 부분은",
                value: "answer.important"
              },
              {
                question: "시설의 규모(면적/평수)가 충분하다고",
                value: "answer.size"
              },
              {
                question: "시설의 장비(빔프로젝터, 책상 등)가 잘 갖춰져",
                value: "answer.equip"
              },
              {
                question: "시설운영에 대해 전반적으로 만족하십니까?",
                value: "answer.sat"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/6"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026 여수시 생활문화센터 설문조사"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시설운영에 대해 만족한다면 그 이유는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "시설운영에 대해 만족한다면 그 이유는",
                value: "answer.satReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/6"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026 여수시 생활문화센터 설문조사"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시설운영에 대해 불만족한다면 그 이유는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "시설운영에 대해 불만족한다면 그 이유는",
                value: "answer.unsatReason"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/6"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "2026 여수시 생활문화센터 설문조사"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "시설을 이용하지 않는 이유는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "시설을 이용하지 않는 이유는 무엇입니까?",
                value: "answer.notUse"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "6/6"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "2026 여수시 생활문화센터 설문조사"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "설문 응답자 경품 추첨을 위하여 연락처 기재 바랍니다."
          },
          {
            selector: "form.nsv_survey_reply",
            text: "당첨자 발표 후 1개월 보관"
          }
        ],
        fields: [
          {
            question: "여수시 생활문화센터 이용에 대한 의견을 자유롭게",
            value: "answer.opinion"
          },
          {
            question: "설문 응답자 경품 추첨을 위하여 연락처 기재",
            value: "profile.phone"
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 여수시 생활문화센터에 관심 있는 지역 주민·이용자를 위한 설문이에요. 끝까지 답하고 연락처를 남기면 66명을 무작위로 뽑아 목 마사지기를 줘요. 당첨자는 2027년 1월 13일(수) 생활문화센터 홈페이지에 공고하고, 경품은 1월 14일~30일에 여수시 생활문화센터에 직접 가서 받아야 해요. 연락처 1개당 1번만 참여할 수 있어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "yongin-2026-homepage-survey",
    title: "2026년 용인시 대표 홈페이지 만족도 설문조사",
    host: "용인특례시(정보통신과)",
    url: "https://www.yongin.go.kr/citizen/qestnar/BD_selectQestnarList.do?q_domnCode=114",
    applyUrl: "https://www.yongin.go.kr/citizen/qestnar/BD_selectQestnar.do?q_domnCode=114&q_sn=125&q_realmCode=ctznPropse",
    prize: "모바일상품권 1만 원권(CU 150명, GS25 150명), 300명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-29",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "용인시 홈페이지에 로그인하기(회원이 아니면 휴대폰 본인인증으로도 참여할 수 있어요)",
        url: "https://www.yongin.go.kr/login/BD_login.do"
      },
      {
        text: "설문조사 목록에서 '(회원전용)2026년 용인시 대표 홈페이지 만족도 설문조사'를 열어 10문항에 답하고 제출하기. 당첨 문자를 받을 휴대폰 번호가 맞는지 꼭 확인해요.",
        url: "https://www.yongin.go.kr/citizen/qestnar/BD_selectQestnar.do?q_domnCode=114&q_sn=125&q_realmCode=ctznPropse"
      }
    ],
    note: "12월 27일(일)까지. 용인시 홈페이지에 로그인(또는 휴대폰 본인인증)한 뒤 홈페이지 만족도 설문 10문항에 답하면, 300명을 추첨해 모바일상품권 1만 원권(CU 150명, GS25 150명)을 줘요. 당첨자는 12월 29일(화)에 문자로 알려 줘요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "arawoom-2026-squid-bumeok-chikmeok",
    title: "아라움 후라이드 오징어 부먹 VS 찍먹 투표 이벤트",
    host: "아라움",
    url: "https://www.instagram.com/p/DhSJlqiny4P/",
    prize: "아라움 후라이드 오징어 4종(오리지널·트러플·케이준·별톡떡볶이맛), 26명",
    deadline: "2026-12-29",
    announceDate: "2026-12-30",
    method: "vote",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @arawoom_official 팔로우",
        url: "https://www.instagram.com/arawoom_official/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르기",
        url: "https://www.instagram.com/p/DhSJlqiny4P/"
      },
      {
        text: "댓글로 '부먹' 또는 '찍먹' 남기기(함께 먹을 친구를 태그하면 당첨 확률이 올라가요)",
        url: "https://www.instagram.com/p/DhSJlqiny4P/"
      }
    ],
    note: "12월 29일(화)까지. 아라움 인스타그램을 팔로우하고 게시물에 좋아요를 누른 뒤 댓글로 '부먹' 또는 '찍먹'을 남기면 26명을 뽑아 후라이드 오징어 4종을 줘요. 당첨자 발표는 12월 30일(수)이에요. 친구를 태그하면 당첨 확률이 올라가요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "autoinside-2026-niro-kona-comment",
    title: "오토인사이드 니로 vs 코나 하이브리드 중고차 댓글 이벤트",
    host: "오토인사이드 (유튜브 채널)",
    url: "https://www.youtube.com/watch?v=FM_q_k9e3-E",
    applyUrl: "https://naver.me/xll5D8Ci",
    prize: "네이버페이 포인트 2만 원, 10명",
    deadline: "2026-12-30",
    deadlineTime: "23:30",
    announceDate: "2027-01-06",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "유튜브 '오토인사이드' 채널 구독하고 구독된 화면 캡처하기",
        url: "https://www.youtube.com/@auto_inside_tv"
      },
      {
        text: "영상에 '나라면 니로와 코나 중 어떤 차를 고를지와 그 이유'를 댓글로 달고 댓글 화면 캡처하기",
        url: "https://www.youtube.com/watch?v=FM_q_k9e3-E"
      },
      {
        text: "네이버 로그인 후 응모 폼에 캡처를 첨부해 제출하기",
        url: "https://naver.me/xll5D8Ci"
      }
    ],
    note: "12월 30일(수) 밤 11시 30분까지. 오토인사이드 유튜브를 구독하고, 영상에 니로·코나 중 고를 차와 이유를 댓글로 단 뒤 구독 화면과 댓글을 캡처해 네이버 폼으로 내면 10명을 뽑아 네이버페이 포인트 2만 원을 줘요. 당첨자 발표는 2027년 1월 6일(수)이에요. 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "busanpa-2026-container-volume-quiz",
    title: "부산항만공사 '부산항의 놀라운 기록을 맞혀라!' 퀴즈 이벤트",
    host: "부산항만공사(BPA)",
    url: "https://www.instagram.com/p/DhPQTP6jyHr/",
    applyUrl: "https://form.naver.com/response/GbdMaxSstiu",
    prize: "배스킨라빈스 싱글킹 아이스크림 20명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-04",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @busanportauthority 팔로우(또는 BPA 유튜브 구독)",
        url: "https://www.instagram.com/busanportauthority/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르고 정답 댓글 달기",
        url: "https://www.instagram.com/p/DhPQTP6jyHr/"
      },
      "팔로우(구독)·좋아요·댓글 화면 캡처하기",
      {
        text: "네이버 로그인 후 폼에 캡처를 첨부하고 정보 입력해 제출",
        url: "https://form.naver.com/response/GbdMaxSstiu"
      }
    ],
    answers: [
      {
        label: "정답 댓글",
        text: "2,500만 TEU",
        url: "https://www.instagram.com/p/DhPQTP6jyHr/"
      }
    ],
    note: "12월 31일(목)까지. 부산항이 개항 이래 처음 돌파한 연간 컨테이너 물동량(O,OOO만 TEU)을 맞히는 퀴즈예요. 인스타그램 팔로우(또는 유튜브 구독) 후 게시물에 좋아요와 정답 댓글을 남기고, 네이버 폼에 인증 캡처와 정보를 내면 추첨으로 20명에게 배스킨라빈스 싱글킹을 줘요. 당첨자는 2027년 1월 4일(월)에 발표하고, 이름 일부와 휴대폰 번호 뒷자리가 공개돼요. 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "fira-2026-sns-content-survey",
    title: "한국수산자원공단 공식 SNS 콘텐츠 만족도 설문조사",
    host: "한국수산자원공단(FIRA)",
    url: "https://www.instagram.com/p/Dg9MkaHjwjg/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScEd2wRZv07p-0UR0O0ubrRNfEkvxvEXkItsqRJkCCKVSPQxQ/viewform",
    prize: "커피 쿠폰, 30명",
    deadline: "2026-12-27",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 10,
          options: [
            "① 남성",
            "② 여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "① 10대",
            "② 20대",
            "③ 30대",
            "④ 40대",
            "⑤ 50대",
            "⑥ 60대 이상"
          ],
          personal: true
        },
        {
          id: "job",
          label: "직업",
          hint: "맞는 게 없으면 가장 가까운 것을 골라 주세요.",
          maxLength: 20,
          options: [
            "① 초중고생",
            "② 대학(원)생",
            "③ 회사원",
            "④ 전문직",
            "⑤ 자영업(사업)",
            "⑥ 전업주부"
          ],
          personal: true
        },
        {
          id: "relation",
          label: "한국수산자원공단(FIRA)과 관련이 있나요?",
          hint: "직업에서 대학(원)생·회사원·전문직·자영업을 골랐을 때만 써요.",
          maxLength: 20,
          options: [
            "① 관련 전공자이다.",
            "② 관련 직업이다.",
            "③ FIRA 직원이다.",
            "④ 무관하다."
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "",
          maxLength: 10,
          options: [
            "① 서울·경기권",
            "② 강원권",
            "③ 충청권",
            "④ 전라권",
            "⑤ 경상권",
            "⑥ 제주권/기타"
          ],
          personal: true
        },
        {
          id: "know",
          label: "한국수산자원공단(FIRA)을 알고 있나요?",
          hint: "",
          maxLength: 30,
          options: [
            "① 전혀 모른다./처음 들었다.",
            "② 들어봤지만 잘 모른다.",
            "③ 대략적으로 알고 있다.",
            "④ 매우 잘 안다."
          ],
          personal: true
        },
        {
          id: "abbr",
          label: "FIRA의 약칭으로 알고 있는 것",
          hint: "위에서 '전혀 모른다'가 아니면 이 답을 써요.",
          maxLength: 20,
          options: [
            "① 피라(FIRA)",
            "② 수산공단",
            "③ 수산자원공단",
            "④ 한수단"
          ]
        },
        {
          id: "abbrPref",
          label: "FIRA의 약칭 중 가장 좋은 것",
          hint: "위에서 '전혀 모른다'가 아니면 이 답을 써요.",
          maxLength: 20,
          options: [
            "① 피라(FIRA)",
            "② 수산공단",
            "③ 수산자원공단",
            "④ 한수단",
            "⑤ 기타(직접입력)"
          ]
        },
        {
          id: "firstRoute",
          label: "FIRA를 처음 알게 된 경로",
          hint: "위에서 '전혀 모른다'가 아니면 이 답을 써요.",
          maxLength: 40,
          options: [
            "① 언론보도(신문, 방송, 인터넷 기사 등)를 통해",
            "② 기관 홈페이지를 통해",
            "③ 기관 SNS를 통해",
            "④ 기관 간행물을 통해",
            "⑤ 지인을 통해"
          ],
          personal: true
        },
        {
          id: "newsRoute",
          label: "FIRA 소식을 접하는 경로",
          hint: "위에서 '전혀 모른다'가 아니면 이 답을 써요. 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 언론보도(신문, 방송, 인터넷 기사 등)를 통해",
            "② 기관 홈페이지를 통해",
            "③ 기관 SNS를 통해",
            "④ 기관 간행물(인쇄물, 소식지 등)을 통해",
            "⑥ 지인을 통해"
          ],
          personal: true
        },
        {
          id: "role",
          label: "FIRA가 하는 일로 알고 있는 것",
          hint: "위에서 '전혀 모른다'가 아니면 이 답을 써요.",
          maxLength: 30,
          options: [
            "① 바다숲 조성",
            "② 산란서식장 조성",
            "③ 총허용어획량(TAC)관리",
            "④ 국제옵서버 운영"
          ]
        },
        {
          id: "search",
          label: "포털에서 FIRA를 찾는다면 검색할 단어",
          hint: "",
          maxLength: 20,
          options: [
            "① FIRA",
            "② 수산공단",
            "③ 수산자원공단",
            "④ 한국수산자원공단"
          ]
        },
        {
          id: "interest",
          label: "수산자원에 대한 관심도",
          hint: "",
          maxLength: 20,
          options: [
            "① 매우 관심이 많다.",
            "② 어느 정도 관심이 있다.",
            "③ 보통이다.",
            "④ 관심이 없다.",
            "⑤ 전혀 관심이 없다."
          ],
          personal: true
        },
        {
          id: "snsSeen",
          label: "FIRA 공식 SNS 채널을 본 적이 있나요?",
          hint: "'아니오'면 아래 채널 질문은 폼에 나오지 않아요. 구독 질문도 '아니오'로 골라 두면 돼요.",
          maxLength: 30,
          options: [
            "① 네, 접해본 적이 있습니다.",
            "② 아니오, 접해본 적 없습니다."
          ],
          personal: true
        },
        {
          id: "channelRoute",
          label: "FIRA 공식 채널을 알게 된 경로",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 30,
          options: [
            "① SNS 피드",
            "② 네이버 등 포털사이트",
            "③ 이벤트 참여",
            "④ 지인 및 친구",
            "⑤ 홈페이지"
          ],
          personal: true
        },
        {
          id: "snsSat",
          label: "FIRA 공식 SNS 전반 만족도",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "blogSub",
          label: "FIRA 공식 블로그를 구독 중인가요?",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 30,
          options: [
            "① 예, 구독 중입니다.",
            "② 아니오, 미구독 중입니다."
          ],
          personal: true
        },
        {
          id: "blogImportant",
          label: "기관 공식 채널(블로그)을 구독할 때 중요하게 보는 것",
          hint: "블로그을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 세련된 블로그 스킨",
            "② 대중들을 위한 다양한 정보(여행, 요리, 유래 등)",
            "③ 잘 알지 못했던 전문적인 내용",
            "④ 알기 쉽게 전달되는 글과 사진",
            "⑤ 파워블로거 인플루언서 협업",
            "⑥ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "blogWant",
          label: "블로그에서 더 다뤘으면 하는 콘텐츠",
          hint: "블로그을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 대중들을 위한 다양한 정보(여행, 요리 등)",
            "② 깊이 있고 전문적인 수산자원 정보",
            "③ 파워블로거 인플루언서 협업",
            "④ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "blogMemory",
          label: "블로그 콘텐츠 중 가장 기억에 남는 것",
          hint: "블로그을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 300,
          optional: true
        },
        {
          id: "blogSat",
          label: "블로그 전반 만족도",
          hint: "블로그을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ],
          optional: true
        },
        {
          id: "blogUnsat",
          label: "블로그에서 불만족스러운 점",
          hint: "블로그 만족도에서 '불만족'이나 '매우 불만족'을 골랐을 때만 써요. 그때는 꼭 적어요.",
          maxLength: 300,
          optional: true
        },
        {
          id: "fbSub",
          label: "FIRA 공식 페이스북을 구독 중인가요?",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 30,
          options: [
            "① 예, 구독 중입니다.",
            "② 아니오, 미구독 중입니다."
          ],
          personal: true
        },
        {
          id: "fbLike",
          label: "페이스북에서 만족스러운 점",
          hint: "페이스북을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 보기 쉬운 카드뉴스",
            "② 다양한 수산자원에 대한 정보",
            "③ 기관의 소식",
            "④ 마스코트를 활용한 웹툰",
            "⑤ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "fbMemory",
          label: "페이스북 콘텐츠 중 가장 기억에 남는 것",
          hint: "페이스북을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 300,
          optional: true
        },
        {
          id: "fbWant",
          label: "페이스북에서 더 다뤘으면 하는 콘텐츠",
          hint: "페이스북을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 대중들을 위한 다양한 정보(여행, 요리, 유래 등)",
            "② 다양한 수산자원에 대한 정보",
            "③ 기관의 소식",
            "④ 마스코트를 활용한 웹툰",
            "⑤ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "fbSat",
          label: "페이스북 전반 만족도",
          hint: "페이스북을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ],
          optional: true
        },
        {
          id: "fbUnsat",
          label: "페이스북에서 불만족스러운 점",
          hint: "페이스북 만족도에서 '불만족'이나 '매우 불만족'을 골랐을 때만 써요. 그때는 꼭 적어요.",
          maxLength: 300,
          optional: true
        },
        {
          id: "igSub",
          label: "FIRA 공식 인스타그램을 구독(팔로우) 중인가요?",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 30,
          options: [
            "① 예, 구독 중입니다.",
            "② 아니오, 미구독 중입니다."
          ],
          personal: true
        },
        {
          id: "igLike",
          label: "인스타그램에서 만족스러운 점",
          hint: "인스타그램을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 한눈에 알아보기 쉽고 깔끔한 피드",
            "② 대중들을 위한 다양한 정보(여행, 요리, 유래 등)",
            "③ 다양한 수산자원에 대한 정보",
            "④ 다양한 릴스",
            "⑤ 마스코트를 활용한 웹툰",
            "⑥ 인플루언서 활용한 콘텐츠",
            "⑦ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "igMemory",
          label: "인스타그램 콘텐츠 중 가장 기억에 남는 것",
          hint: "인스타그램을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 300,
          optional: true
        },
        {
          id: "igWant",
          label: "인스타그램에서 더 다뤘으면 하는 콘텐츠",
          hint: "인스타그램을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 대중들을 위한 다양한 정보(여행, 요리, 유래 등)",
            "② 다양한 수산자원에 대한 정보",
            "③ 다양한 릴스",
            "④ 마스코트를 활용한 웹툰",
            "⑤ 인플루언서 활용한 콘텐츠",
            "⑥ 다양한 이벤트"
          ],
          optional: true
        },
        {
          id: "igSat",
          label: "인스타그램 전반 만족도",
          hint: "인스타그램을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ],
          optional: true
        },
        {
          id: "igUnsat",
          label: "인스타그램에서 불만족스러운 점",
          hint: "인스타그램 만족도에서 '불만족'이나 '매우 불만족'을 골랐을 때만 써요. 그때는 꼭 적어요.",
          maxLength: 300,
          optional: true
        },
        {
          id: "ytSub",
          label: "FIRA 공식 유튜브를 구독 중인가요?",
          hint: "SNS를 본 적 있다고 답했을 때만 써요.",
          maxLength: 30,
          options: [
            "① 예, 구독 중입니다.",
            "② 아니오, 미구독 중입니다."
          ],
          personal: true
        },
        {
          id: "ytLike",
          label: "유튜브에서 만족스러운 점",
          hint: "유튜브을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 대중들이 궁금해 하는 다양한 정보",
            "② 다양한 수산자원에 대한 정보",
            "③ 직원을 활용한 예능 토크",
            "④ 다양한 기관 행사 소식",
            "⑤ 전문적인 정보"
          ],
          optional: true
        },
        {
          id: "ytMemory",
          label: "유튜브 콘텐츠 중 가장 기억에 남는 것",
          hint: "유튜브을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 300,
          optional: true
        },
        {
          id: "ytWant",
          label: "유튜브에서 더 다뤘으면 하는 콘텐츠",
          hint: "유튜브을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요). 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 일반인들이 궁금해 하는 다양한 정보",
            "② 다양한 수산자원에 대한 정보",
            "③ 직원을 활용한 예능 토크",
            "④ 현업에 종사하는 관련 종사자들의 현장 이야기",
            "⑤ 인플루언서 협업",
            "⑥ 다양한 기관 행사 소식",
            "⑦ 전문적인 정보"
          ],
          optional: true
        },
        {
          id: "ytSat",
          label: "유튜브 전반 만족도",
          hint: "유튜브을(를) 구독 중이라고 답했을 때만 써요. 그때는 꼭 답해요(비우면 응모가 멈춰요).",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ],
          optional: true
        },
        {
          id: "ytUnsat",
          label: "유튜브에서 불만족스러운 점",
          hint: "유튜브 만족도에서 '불만족'이나 '매우 불만족'을 골랐을 때만 써요. 그때는 꼭 적어요.",
          maxLength: 300,
          optional: true
        },
        {
          id: "prefer",
          label: "좋아하는 콘텐츠 종류",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "① 카드뉴스(이미지)",
            "② 영상(롱폼/숏폼)",
            "③ 원고(블로그)",
            "④ 웹툰"
          ]
        },
        {
          id: "important",
          label: "기관 공식 채널을 구독할 때 중요하게 보는 것",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "① 나에게 도움이 되는 유익한 정보인가",
            "② 디자인(또는 캐릭터)이 예쁜가",
            "③ 공감이 많이 되는가",
            "④ 이벤트를 자주 하는가",
            "⑤ 내가 자주 접하는 채널이 있는가",
            "⑥ 내가 좋아하는 유형의 콘텐츠가 많은가",
            "⑦ 내가 관심있는 분야의 기관(기업)인가",
            "⑧ 크게 신경 쓰지 않는다."
          ]
        },
        {
          id: "opinion",
          label: "더 나은 FIRA 공식 채널을 위한 의견",
          hint: "짧게 적어도 돼요. 이름·연락처 같은 개인정보는 적지 말아 주세요.",
          multiline: true,
          maxLength: 1000
        }
      ],
      consents: [
        {
          label: "한국수산자원공단의 개인정보 활용에 동의해요",
          detail: "폼 첫 화면의 '동의 합니다.'에 체크해요. 이름과 연락처를 받아요. 동의하지 않으면 만족도 조사에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScEd2wRZv07p-0UR0O0ubrRNfEkvxvEXkItsqRJkCCKVSPQxQ/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "개인정보 활용에 동의하지 않으면 콘텐츠 만족도 조사에 참여하실 수 없습니다."
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[879085965,\"]",
                value: "text:동의 합니다."
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "연락처(-제외 후 입력해 주세요.)"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1553291973,\"]",
                value: "profile.name"
              },
              {
                selector: "[data-params*=\"[2121438768,\"]",
                value: "profile.phone"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q3. 귀하의 직업은?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2068837581,\"]",
                value: "answer.gender"
              },
              {
                selector: "[data-params*=\"[787330931,\"]",
                value: "answer.age"
              },
              {
                selector: "[data-params*=\"[1058589407,\"]",
                value: "answer.job"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q3-1. 귀하는 한국수산자원공단(FIRA)과 관련이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1154719221,\"]",
                value: "answer.relation"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q4. 귀하의 거주지역은 어디인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[851735177,\"]",
                value: "answer.region"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q1. 한국수산자원공단(FIRA)을 알고 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[440855280,\"]",
                value: "answer.know"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q1-1. 한국수산자원공단(FIRA)의 약칭을 어떤 것으로 인지하고 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1033358786,\"]",
                value: "answer.abbr"
              },
              {
                selector: "[data-params*=\"[1033325548,\"]",
                value: "answer.abbrPref"
              },
              {
                selector: "[data-params*=\"[756783232,\"]",
                value: "answer.firstRoute"
              },
              {
                selector: "[data-params*=\"[1980808077,\"]",
                value: "answer.newsRoute"
              },
              {
                selector: "[data-params*=\"[1971686386,\"]",
                value: "answer.role"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q3. 귀하의 수산자원에 대한 관심도는 어느 정도인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1116849186,\"]",
                value: "answer.search"
              },
              {
                selector: "[data-params*=\"[1518296740,\"]",
                value: "answer.interest"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 SNS 채널을 접해본 적이 있나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2021306581,\"]",
                value: "answer.snsSeen"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "Q1-1. 한국수산자원공단(FIRA) 공식 채널은 어떤 경로를 통해 알게 되었나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1420166834,\"]",
                value: "answer.channelRoute"
              },
              {
                selector: "[data-params*=\"[470089221,\"]",
                value: "answer.snsSat"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 블로그 채널을 구독 중인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1449966564,\"]",
                value: "answer.blogSub"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 블로그 콘텐츠 중 가장 기억에 남는 건 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[543010416,\"]",
                value: "answer.blogImportant",
                optional: true
              },
              {
                selector: "[data-params*=\"[1642767053,\"]",
                value: "answer.blogWant",
                optional: true
              },
              {
                selector: "[data-params*=\"[224408203,\"]",
                value: "answer.blogMemory",
                optional: true
              },
              {
                selector: "[data-params*=\"[1925583981,\"]",
                value: "answer.blogSat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 블로그에 대해 어떤 점이 불만족스럽나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1151952964,\"]",
                value: "answer.blogUnsat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 페이스북 채널을 구독 중인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[709696860,\"]",
                value: "answer.fbSub"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 페이스북 콘텐츠 중 가장 기억에 남는 건 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1291744360,\"]",
                value: "answer.fbLike",
                optional: true
              },
              {
                selector: "[data-params*=\"[934122044,\"]",
                value: "answer.fbMemory",
                optional: true
              },
              {
                selector: "[data-params*=\"[452660428,\"]",
                value: "answer.fbWant",
                optional: true
              },
              {
                selector: "[data-params*=\"[1816485014,\"]",
                value: "answer.fbSat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 페이스북에 대해 어떤 점이 불만족스럽나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1899855850,\"]",
                value: "answer.fbUnsat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 인스타그램 채널을 구독 중인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1214298268,\"]",
                value: "answer.igSub"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 인스타그램 콘텐츠 중 가장 기억에 남는 건 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2111625408,\"]",
                value: "answer.igLike",
                optional: true
              },
              {
                selector: "[data-params*=\"[1587063330,\"]",
                value: "answer.igMemory",
                optional: true
              },
              {
                selector: "[data-params*=\"[315022489,\"]",
                value: "answer.igWant",
                optional: true
              },
              {
                selector: "[data-params*=\"[1366461713,\"]",
                value: "answer.igSat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 인스타그램에 대해 어떤 점이 불만족스럽나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[2031907976,\"]",
                value: "answer.igUnsat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 유튜브 채널을 구독 중인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[120989474,\"]",
                value: "answer.ytSub"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 유튜브 콘텐츠 중 가장 기억에 남는 건 무엇인가요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[820899958,\"]",
                value: "answer.ytLike",
                optional: true
              },
              {
                selector: "[data-params*=\"[1401977489,\"]",
                value: "answer.ytMemory",
                optional: true
              },
              {
                selector: "[data-params*=\"[1331399402,\"]",
                value: "answer.ytWant",
                optional: true
              },
              {
                selector: "[data-params*=\"[70990757,\"]",
                value: "answer.ytSat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "[role=listitem]",
                text: "공식 유튜브에 대해 어떤 점이 불만족스럽나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[888436600,\"]",
                value: "answer.ytUnsat",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "Q1. 귀하는 어떤 종류의 콘텐츠를 선호하나요?"
          },
          {
            selector: "[role=listitem]",
            text: "더욱 나은 공식 채널을 위한 소중한 의견을 작성 바랍니다."
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1978830897,\"]",
            value: "answer.prefer"
          },
          {
            selector: "[data-params*=\"[240617282,\"]",
            value: "answer.important"
          },
          {
            selector: "[data-params*=\"[943986971,\"]",
            value: "answer.opinion"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 27일(일)까지. 한국수산자원공단 공식 SNS(블로그·페이스북·인스타그램·유튜브) 콘텐츠 만족도 설문에 답하고 이름·연락처를 남기면 30명을 뽑아 커피 쿠폰을 줘요. 구독 중인 채널이 많을수록 질문이 늘어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "gpyouth-2026-online-channel-survey-2",
    title: "2026년도 군포시청소년재단 온라인 소통채널 2차 만족도 조사",
    host: "군포시청소년재단",
    url: "https://www.instagram.com/p/Dg9iZn2zFr5/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdD2wJFjaMRCBYGZ_iV0GRqnH9alv7943j5bpcsoavk7TjopQ/viewform",
    prize: "모바일 온누리상품권 1만 원권, 30명",
    deadline: "2026-12-27",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "설문 폼에서 개인정보 동의 후 설문 작성·제출",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdD2wJFjaMRCBYGZ_iV0GRqnH9alv7943j5bpcsoavk7TjopQ/viewform"
      }
    ],
    note: "12월 27일(일)까지. 청소년·청년·학부모·시민 누구나 참여할 수 있어요. 재단 홈페이지·SNS 만족도 설문(약 20문항)에 답하고 이름·휴대전화번호를 남기면 30명을 뽑아 모바일 온누리상품권 1만 원권을 줘요. 당첨자는 재단 홈페이지와 SNS에서 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kiat-2026-itube-shortform-code-quiz",
    title: "KIAT i-Tube 숏폼 암호 퀴즈 이벤트",
    host: "한국산업기술진흥원(KIAT)",
    url: "https://www.instagram.com/p/DhSMCGxkyok/",
    applyUrl: "https://forms.gle/LviGqS6xvvnCm9N68",
    prize: "투썸플레이스 스초생 케이크 10명, 올리브영 기프트카드 1만 원권 20명",
    deadline: "2026-12-29",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: [
      "instagram"
    ],
    tasks: [
      {
        text: "인스타그램 @kiat.or.kr 팔로우하기",
        url: "https://www.instagram.com/kiat.or.kr/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르기",
        url: "https://www.instagram.com/p/DhSMCGxkyok/"
      },
      {
        text: "구글 로그인 후 구글폼에 들어가 숏폼 세 편 보기",
        url: "https://forms.gle/LviGqS6xvvnCm9N68"
      },
      "Q1 전자현미경으로 확대한 물체는?(① 달 표면 ② 피부 ③ 반도체) Q2 수조 벽을 따라 늘어선 장비 이름은?(① 조류기 ② 조파기 ③ 송풍기) Q3 AI 음성인식 실험에서 세 번째로 나온 목소리는?(① 여학생 ② 아이 ③ 성인남자) 정답 번호를 순서대로 붙여 세 자리 암호 만들기",
      {
        text: "세 자리 암호를 이벤트 게시물 댓글로 남기기",
        url: "https://www.instagram.com/p/DhSMCGxkyok/"
      },
      "내 인스타그램 아이디와 댓글이 함께 보이게 캡처하기",
      {
        text: "구글폼에 캡처·암호·참여자 정보를 넣고 제출하기",
        url: "https://forms.gle/LviGqS6xvvnCm9N68"
      }
    ],
    note: "12월 29일(화)까지. KIAT 인스타그램을 팔로우하고 게시물에 좋아요를 누른 뒤, 구글폼에서 숏폼 세 편을 보고 세 문제의 정답 번호를 이은 세 자리 암호를 댓글로 남겨요. 아이디와 댓글이 보이는 캡처를 암호·연락처와 함께 구글폼에 내면 응모 완료예요. 세 문제를 다 맞힌 사람 중 추첨으로 투썸플레이스 스초생 케이크 10명, 올리브영 1만 원권 20명에게 줘요(경품은 무작위). 당첨자는 12월 30일(수)에 발표해요. 비공개 계정은 참여하기 어렵고, 폼은 구글 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kiat-2026-jeokgi-s3-ep1-quiz",
    title: "적기적소 시즌3 오픈 기념 퀴즈 이벤트",
    host: "한국산업기술진흥원(KIAT)",
    url: "https://www.instagram.com/p/DhSOk74k6Tp/",
    applyUrl: "https://forms.gle/ZdFq2dQR17qmAsXXA",
    prize: "신세계 상품권 5만 원권 3명, 배스킨라빈스 쿼터 아이스크림 10명, 배달의민족 상품권 1만 원권 20명",
    deadline: "2026-12-29",
    announceDate: "2026-12-30",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "KIAT 유튜브 채널 구독하기",
        url: "https://www.youtube.com/@KIAT"
      },
      {
        text: "적기적소 시즌3 1화에 좋아요 누르기",
        url: "https://youtu.be/OW5zsexfeDg"
      },
      {
        text: "1화 영상에 퀴즈 정답과 응원 댓글 남기기",
        url: "https://youtu.be/OW5zsexfeDg"
      },
      {
        text: "구글 로그인 후 구글폼으로 응모하기",
        url: "https://forms.gle/ZdFq2dQR17qmAsXXA"
      }
    ],
    answers: [
      {
        label: "퀴즈 정답 (전북 '5극3특' 성장엔진 – 라이드플럭스를 도운 산업부·KIAT 사업)",
        text: "① 첨단로봇파운드리 – 자동차산업기술개발사업"
      }
    ],
    note: "12월 29일(화)까지. KIAT 유튜브를 구독하고 적기적소 시즌3 1화에 좋아요를 누른 뒤, 영상에 퀴즈 정답과 응원 댓글을 남기고 구글폼으로 응모해요. 맞힌 사람 중 추첨으로 신세계 상품권 5만 원권 3명, 배스킨라빈스 쿼터 10명, 배달의민족 1만 원권 20명에게 줘요. 당첨자는 12월 30일(수)에 발표해요. 폼은 구글 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kopo-2026-christmas-sock-poly",
    title: "크리스마스 EVENT! 양말 속에 숨은 폴리를 찾아라!",
    host: "한국폴리텍대학",
    url: "https://www.instagram.com/p/DhOxWYJDxLX/",
    applyUrl: "https://naver.me/FuNdmIQA",
    prize: "메가MGC커피 5,000원 기프티콘 40명",
    deadline: "2026-12-29",
    announceDate: "",
    method: "quiz",
    fields: [
      "instagram"
    ],
    tasks: [
      {
        text: "인스타그램 @korea_polytechnics 팔로우하기",
        url: "https://www.instagram.com/korea_polytechnics/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르기",
        url: "https://www.instagram.com/p/DhOxWYJDxLX/"
      },
      {
        text: "영상을 보고 폴리가 숨은 양말 번호를 댓글로 남기기",
        url: "https://www.instagram.com/p/DhOxWYJDxLX/"
      },
      "댓글 참여 화면 캡처하기",
      {
        text: "네이버 로그인 후 네이버폼에 캡처를 올리고 제출하기",
        url: "https://naver.me/FuNdmIQA"
      }
    ],
    note: "12월 29일(화)까지. 한국폴리텍대학 인스타그램을 팔로우하고 게시물에 좋아요를 누른 뒤, 영상 속 뒤섞이는 양말 중 폴리가 숨은 양말 번호를 댓글로 남기고 그 캡처를 네이버폼에 내요. 맞힌 사람 중 40명에게 메가MGC커피 5,000원 기프티콘을 줘요. 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "korad-2026-winter-kakao-friend",
    title: "청정누리 겨울맞이 미리친구 이벤트",
    host: "한국원자력환경공단(KORAD)",
    url: "https://www.instagram.com/p/DhPQBOgCcf3/",
    applyUrl: "https://naver.me/xy7mAXuW",
    prize: "투썸플레이스 아이스 아메리카노(R) 기프티콘 40명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "signup",
    fields: [],
    tasks: [
      "카카오톡에서 '한국원자력환경공단' 채널을 찾아 채널 추가하기",
      "채널 추가 때 온 웰컴 메시지를 날짜가 보이게 캡처하기",
      {
        text: "네이버 로그인 후 네이버폼에 캡처를 올리고 제출하기",
        url: "https://naver.me/xy7mAXuW"
      }
    ],
    note: "12월 28일(월)까지. 한국원자력환경공단 카카오톡 채널을 새로 추가하고, 날짜가 보이는 웰컴 메시지 캡처를 네이버폼에 올리면 추첨으로 40명에게 투썸플레이스 아이스 아메리카노(R)를 줘요. 12월에 새로 추가한 친구만 인정되고, 이미 친구인 사람은 참여할 수 없어요. 당첨자 발표 없이 웹진 겨울호가 나온 뒤 기프티콘을 개별로 보내요. 그때 채널을 차단해 두면 당첨에서 빠져요. 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "koreahana-2026-youtube-subscriber-survey",
    title: "남북하나재단 '친절한 하나씨' 유튜브 구독자 만족도 조사 이벤트",
    host: "남북하나재단",
    url: "https://www.instagram.com/p/DhPQG5dBJrU/",
    applyUrl: "https://form.naver.com/response/9salijqHqxh",
    prize: "한국금거래소 골드바 1.875g 1명, 네이버페이 포인트 5천 원 100명",
    deadline: "2026-12-27",
    announceDate: "2026-12-31",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "유튜브 '친절한 하나씨(남북하나재단)' 채널 구독",
        url: "https://www.youtube.com/@NKRF2013"
      },
      {
        text: "'구독중' 표시가 보이는 화면 캡처",
        url: "https://www.youtube.com/@NKRF2013"
      },
      {
        text: "네이버 로그인 후 설문 폼에 캡처를 첨부하고 설문 제출",
        url: "https://form.naver.com/response/9salijqHqxh"
      }
    ],
    note: "12월 27일(일)까지. 유튜브 '친절한 하나씨' 채널을 구독하고, '구독중'이 보이는 화면을 캡처해 네이버 폼 설문에 첨부해 내면 101명을 뽑아요. 골드바 1.875g 1명, 네이버페이 포인트 5천 원 100명이에요. 폼은 네이버 로그인이 필요해요. 발표일(12월 31일(목))까지 구독을 유지해야 당첨돼요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "koroad-2026-traffic-safety-brag-comment",
    title: "한국도로교통공단 [교통안전 자화자찬] 댓글 이벤트",
    host: "한국도로교통공단",
    url: "https://www.instagram.com/p/DhO0pkOFtYG/",
    prize: "모바일 편의점 상품권 1만 원권, 40명(무작위 추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-29",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @koroad_official 팔로우(안 하면 응모로 인정되지 않아요)",
        url: "https://www.instagram.com/koroad_official/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르고 게시물 공유하기",
        url: "https://www.instagram.com/p/DhO0pkOFtYG/"
      },
      {
        text: "댓글에 올해 스스로 잘 지킨 교통안전 수칙을 자랑하고 지인 2명 이상 태그하기(예: 안전띠 한 번도 안 빼먹고 착용했어! @지인1 @지인2)",
        url: "https://www.instagram.com/p/DhO0pkOFtYG/"
      }
    ],
    note: "12월 27일(일)까지. 한국도로교통공단 인스타그램을 팔로우하고, 게시물에 좋아요·공유를 한 뒤 올해 잘 지킨 교통안전 수칙을 댓글로 자랑하며 지인 2명 이상을 태그하면 40명을 뽑아 모바일 편의점 상품권 1만 원권을 줘요. 당첨자 발표는 12월 29일(화)이에요. 팔로우하지 않으면 응모로 인정되지 않아요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "kosin-2026-christmas-mock-exam-quiz",
    title: "고신대학교 크리스마스 모의고사 퀴즈 이벤트",
    host: "고신대학교 입학관리팀",
    url: "https://www.instagram.com/p/DhSpAznu6C8/",
    applyUrl: "https://kosin-xmas-quiz-2026.vibrantforge64.chatgpt.site/",
    prize: "치킨 기프티콘 10명(4문제 모두 맞힌 사람 중 추첨)",
    deadline: "2026-12-30",
    deadlineTime: "23:59",
    announceDate: "2026-12-31",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    target: {
      minAge: 14
    },
    tasks: [
      {
        text: "(선택) 응모 뒤 나오는 '추가 응모권 확인 코드'를 히든 영상 댓글 끝에 붙여 남기고 좋아요 누르기(영상마다 응모권 1장, 최대 5장)",
        url: "https://kosin-xmas-quiz-2026.vibrantforge64.chatgpt.site/"
      }
    ],
    auto: {
      questions: [
        {
          id: "region",
          label: "사는 곳(시·군·구까지)",
          hint: "예) 부산광역시 영도구. 도로명·번지 같은 상세 주소는 적지 않아요. 한글로 쓰고 시·군·구로 끝나야 해요.",
          maxLength: 25,
          personal: true
        },
        {
          id: "years",
          label: "만 나이(선택)",
          hint: "비워 두세요. 적으면 연령 통계 동의를 따로 체크해야 해서 자동 응모가 막혀요.",
          maxLength: 3,
          optional: true
        }
      ],
      consents: [
        {
          label: "퀴즈 답을 ① 100만 원 ② 1학기 ③ 문화예술교육사 2급 ④ 장기려 박사로 골라 응모해요",
          detail: "고신대 입학처 블로그(신입학 우수 장학금 1인당 학업장려금 100만 원), 2027년 1학기 전과 공고(1개 학기 이상 이수), 음악콘텐츠학과 관련 자격증(문화예술교육사 2급)에서 확인한 답이에요. 청십자의료보험조합은 장기려 박사가 세웠어요."
        },
        {
          label: "만 14세 이상이에요",
          detail: "만 14세 이상만 참여할 수 있어요. 휴대폰 번호당 한 번만 응모돼요."
        },
        {
          label: "고신대학교 입학관리팀의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 휴대폰 번호, 답안과 점수, 접수 일시, 연령 확인·동의 내역. 목적: 중복 참여 확인, 채점·추첨, 당첨 안내와 경품 발송. 보관: 2027년 1월 31일까지."
        },
        {
          label: "지역별 참여 통계를 위한 주소(시·군·구) 수집·이용에 동의해요",
          detail: "만점자는 필수예요. 만점이 아니면 주소는 저장하지 않아요."
        }
      ],
      recipe: {
        url: "https://kosin-xmas-quiz-2026.vibrantforge64.chatgpt.site/",
        pages: [
          {
            form: "body",
            expect: [
              {
                selector: "body:has(#panel:not([open])) #startLabel",
                text: "퀴즈 시작하기"
              }
            ],
            fields: [],
            checks: [],
            next: "#start"
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "신입학우수장학금으로 받을 수 있는 1인당 학업장려금은 얼마일까요?"
              },
              {
                selector: "button.choice[aria-pressed=true]",
                text: "100만 원"
              }
            ],
            fields: [],
            checks: [],
            next: "#next"
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "신입학우수장학금으로 받을 수 있는 1인당 학업장려금은 얼마일까요?"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "button.choice",
              text: "3100만 원"
            }
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "고신대 신입생은 최소 몇 학기를 마치면 전과를 신청할 수 있을까요?"
              },
              {
                selector: "button.choice[aria-pressed=true]",
                text: "1학기"
              }
            ],
            fields: [],
            checks: [],
            next: "#next"
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "고신대 신입생은 최소 몇 학기를 마치면 전과를 신청할 수 있을까요?"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "button.choice",
              text: "11학기"
            }
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "음악콘텐츠학과 영상에서 소개한 국가자격은 무엇일까요?"
              },
              {
                selector: "button.choice[aria-pressed=true]",
                text: "문화예술교육사 2급"
              }
            ],
            fields: [],
            checks: [],
            next: "#next"
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "음악콘텐츠학과 영상에서 소개한 국가자격은 무엇일까요?"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "button.choice",
              text: "2문화예술교육사 2급"
            }
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "청십자의료보험조합을 세워 국민건강보험의 초석을 놓은 인물로 소개한 분은 누구일까요?"
              },
              {
                selector: "button.choice[aria-pressed=true]",
                text: "장기려 박사"
              }
            ],
            fields: [],
            checks: [],
            next: "#next"
          },
          {
            form: "#box",
            expect: [
              {
                selector: "#box h2",
                text: "청십자의료보험조합을 세워 국민건강보험의 초석을 놓은 인물로 소개한 분은 누구일까요?"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "button.choice",
              text: "4장기려 박사"
            }
          }
        ],
        form: "#entry",
        expect: [
          {
            selector: "#entry h3",
            text: "응모 정보"
          },
          {
            selector: "#entry",
            text: "만 14세 이상입니다. (필수)"
          },
          {
            selector: "#entry",
            text: "개인정보 수집·이용에 동의합니다. (필수)"
          }
        ],
        fields: [
          {
            selector: "#who",
            value: "profile.name"
          },
          {
            selector: "#phone",
            value: "profile.phone"
          },
          {
            selector: "#region",
            value: "answer.region"
          },
          {
            selector: "#years",
            value: "answer.years",
            optional: true
          }
        ],
        checks: [
          {
            selector: "#regionConsent"
          },
          {
            selector: "#age"
          },
          {
            selector: "#agree"
          }
        ],
        submit: "#submit",
        done: {
          selector: "#box",
          text: "치킨 기프티콘 추첨 대상이에요"
        }
      }
    },
    note: "12월 30일(수) 밤 12시까지. 고신대 홍보 영상 4편에 나온 내용을 묻는 4문제를 모두 맞히면 추첨으로 10명에게 치킨 기프티콘을 줘요. 당첨자는 12월 31일(목)에 개별 연락해요. 만 14세 이상, 휴대폰 번호당 한 번만 응모할 수 있고, 만점자는 사는 곳을 시·군·구까지 적어야 해요. 응모 뒤 받은 코드를 히든 영상 댓글에 남기면 응모권이 늘어나요(선택).",
    verifiedAt: "2026-12-25"
  },
  {
    id: "manjun-2026-pairing-product-quiz",
    title: "만전김 사진 속 만전김 제품 맞추기 퀴즈",
    host: "만전김",
    url: "https://www.instagram.com/p/DhRZcZ3CNUt/",
    prize: "슈퍼초이스 만전재래김 도시락김 16봉 1개 + 2027 만전김 달력 1개, 3명",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @manjun_seaweed_korea 팔로우",
        url: "https://www.instagram.com/manjun_seaweed_korea/"
      },
      {
        text: "게시물 사진을 보고 레몬 칵테일과 함께 놓인 주황색 봉지 김(이름이 '?'로 가려진 제품)의 이름을 댓글로 남기기",
        url: "https://www.instagram.com/p/DhRZcZ3CNUt/"
      }
    ],
    note: "12월 27일(일)까지. 만전김 인스타그램을 팔로우하고 사진 속 홈술 페어링에 쓰인 만전김 제품 이름을 댓글로 맞히면 3명을 뽑아 도시락김 16봉과 2027 만전김 달력을 줘요. 당첨자는 12월 28일(월)에 이 게시물 댓글로 발표해요. 당첨되면 경품 후기를 인스타그램 피드나 스토리에 1개 올려야 해요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "mofa-2026-sns-content-survey",
    title: "외교부 SNS 콘텐츠 만족도 조사 설문 이벤트",
    host: "외교부",
    url: "https://www.instagram.com/p/DhPXjVJEhRi/",
    applyUrl: "https://form.naver.com/response/7oxwQciehvj",
    prize: "애플워치 SE 3 40mm 1명, 올리브영 5만 원권 25명, 네이버페이 1만 원권 30명(추첨)",
    deadline: "2026-12-30",
    announceDate: "2027-01-04",
    method: "survey",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @mofa_kr 팔로우(팔로워만 경품 응모 가능)",
        url: "https://www.instagram.com/mofa_kr/"
      },
      {
        text: "네이버 로그인 후 'SNS 콘텐츠 만족도 조사' 설문 제출",
        url: "https://form.naver.com/response/7oxwQciehvj"
      },
      {
        text: "설문 제출 후 이벤트 게시물에 '참여 완료' 댓글 달기",
        url: "https://www.instagram.com/p/DhPXjVJEhRi/"
      }
    ],
    answers: [
      {
        label: "게시물 댓글",
        text: "참여 완료",
        url: "https://www.instagram.com/p/DhPXjVJEhRi/"
      }
    ],
    note: "12월 30일(수)까지. 외교부 SNS 콘텐츠 만족도 설문에 답하고 이벤트 게시물에 '참여 완료' 댓글을 달면 추첨으로 애플워치 SE 3(1명), 올리브영 5만 원권(25명), 네이버페이 1만 원권(30명)을 줘요. 외교부 인스타그램(@mofa_kr)을 팔로우해야 응모돼요. 당첨자는 2027년 1월 4일(월)에 게시물 댓글로 알려요. 설문 폼은 네이버 로그인이 필요해요. 중복 참여는 당첨이 취소될 수 있어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "ncrc-2026-childrens-day-blank-quiz",
    title: "국가아동권리보장원 '오늘도 내일도, □□□일 아동의 날' 빈칸 퀴즈 이벤트",
    host: "국가아동권리보장원",
    url: "https://www.instagram.com/p/DhPktQCHm1C/",
    prize: "메가MGC커피 카페라떼 + 소금빵 세트, 40명",
    deadline: "2026-12-31",
    announceDate: "2027-01-07",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @ncrc_kr 팔로우",
        url: "https://www.instagram.com/ncrc_kr/"
      },
      {
        text: "이벤트 게시물에 좋아요 누르기",
        url: "https://www.instagram.com/p/DhPktQCHm1C/"
      },
      {
        text: "빈칸에 들어갈 숫자를 댓글로 남기기",
        url: "https://www.instagram.com/p/DhPktQCHm1C/"
      }
    ],
    answers: [
      {
        label: "빈칸에 들어갈 숫자 (아동의 권리가 1년 □□□일 내내 존중받는 사회)",
        text: "365",
        url: "https://www.instagram.com/p/DhPktQCHm1C/"
      }
    ],
    note: "12월 31일(목)까지. 국가아동권리보장원 인스타그램을 팔로우하고 게시물에 좋아요를 누른 뒤 '오늘도 내일도, □□□일 아동의 날'의 빈칸 숫자를 댓글로 맞히면 40명을 뽑아 메가MGC커피 카페라떼와 소금빵 세트를 줘요. 당첨자 발표는 2027년 1월 7일(목)이에요. 같은 이벤트를 페이스북에서도 하고 있어요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "seoul-sports-2026-portal-survey",
    title: "핫둘핫둘서울 생활체육포털 만족도조사 이벤트",
    host: "서울특별시(체육진흥과)",
    url: "https://sports.seoul.go.kr/main/board/1/8419/board_view.do",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfYkNrrDTJfk4k3NPvZwKqwoJXp8dGNM7oL4_r1IFeWKcbKDQ/viewform",
    prize: "모바일 커피 쿠폰, 50명",
    deadline: "2026-12-28",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [
      {
        text: "핫둘핫둘서울 생활체육포털 둘러보기",
        url: "https://sports.seoul.go.kr"
      },
      {
        text: "구글 폼에서 만족도 설문에 답하고 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfYkNrrDTJfk4k3NPvZwKqwoJXp8dGNM7oL4_r1IFeWKcbKDQ/viewform"
      }
    ],
    note: "12월 28일(월)까지. 핫둘핫둘서울 생활체육포털을 둘러본 뒤 홈페이지 만족도 설문에 답하고 이름·휴대전화번호·이메일을 남기면 50명을 뽑아 모바일 커피 쿠폰을 줘요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "spc-culinary-2026-year-end-quiz",
    title: "SPC 컬리너리 아카데미 2026 연말 퀴즈 이벤트",
    host: "SPC 컬리너리 아카데미 (유튜브 채널)",
    url: "https://www.youtube.com/watch?v=T7x2AP3rX1U",
    prize: "해피콘 모바일 금액권 5,000원, 50명(유튜브 25명, 인스타그램 25명)",
    deadline: "2026-12-31",
    announceDate: "2027-01-04",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "유튜브 'SPC 컬리너리 아카데미' 채널 구독",
        url: "https://www.youtube.com/@spcculinaryacademy"
      },
      {
        text: "인스타그램 @spc_culinaryacademy 팔로우",
        url: "https://www.instagram.com/spc_culinaryacademy/"
      },
      {
        text: "이벤트 영상에 좋아요 누르고 4개 퀴즈 정답을 댓글로 남기기",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U"
      }
    ],
    answers: [
      {
        label: "댓글에 붙여 넣을 4개 정답",
        text: "1. 2일 / 2. 인텐시브 / 3. ① / 4. O",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U"
      },
      {
        label: "질문1: 파티세리 베이직·블랑제리 베이직은 주 ○일 과정",
        text: "2일",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U"
      },
      {
        label: "질문2: 제과 중급 과정명 '파티세리 □□□□'",
        text: "인텐시브",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U"
      },
      {
        label: "질문3: INBP 제빵 클래스 수업 일정",
        text: "① 주 5일 수업, (월) 이론 / (화~금) 실습",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U",
        choice: true
      },
      {
        label: "질문4: 르노뜨르 제과 과정 2027년 상반기는 1월 21일(목) 수강신청 마감, 2월 15일(월) 개강",
        text: "O",
        url: "https://www.youtube.com/watch?v=T7x2AP3rX1U",
        choice: true
      }
    ],
    note: "12월 31일(목)까지. SPC 컬리너리 아카데미 유튜브를 구독하고 인스타그램을 팔로우한 뒤, 이벤트 영상에 좋아요를 누르고 영상 속 퀴즈 4개의 정답을 댓글로 남기면 유튜브·인스타그램 참여자 중 각 25명을 뽑아 해피콘 5,000원권을 줘요. 당첨자는 2027년 1월 4일(월)에 유튜브는 댓글로, 인스타그램은 DM으로 알려 줘요. 인스타그램 이벤트 게시물에도 참여하면 당첨 확률이 올라가요.",
    verifiedAt: "2026-12-25"
  },
  {
    id: "basicsociety-2026-small-cinema-comment",
    title: "기본사회위원회 '작은영화관' 인스타툰 댓글 이벤트",
    host: "대통령직속 기본사회위원회",
    url: "https://www.instagram.com/p/DhRb-uoG1Lh/",
    prize: "메가MGC커피 아메리카노 모바일 쿠폰, 20명(추첨)",
    deadline: "2026-12-29",
    announceDate: "2027-01-05",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @basicsocietykr 팔로우(필수)",
        url: "https://www.instagram.com/basicsocietykr/"
      },
      {
        text: "이벤트 게시물 좋아요 누르기",
        url: "https://www.instagram.com/p/DhRb-uoG1Lh/"
      },
      {
        text: "우리 지역에 새로 생겼으면 하는 문화시설과 그 이유를 댓글로 남기기",
        url: "https://www.instagram.com/p/DhRb-uoG1Lh/"
      }
    ],
    note: "12월 29일(화)까지. 기본사회위원회 인스타그램을 팔로우하고 이벤트 게시물에 좋아요를 누른 뒤, 우리 지역에 새로 생겼으면 하는 문화시설과 그 이유를 댓글로 남기면 돼요. 추첨으로 20명에게 메가MGC커피 아메리카노 쿠폰을 줘요. 당첨자 발표는 1월 5일(화)이에요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "bcc-2026-customer-survey-film",
    title: "2026 영화의전당 고객만족도조사(영화)",
    host: "(재)영화의전당",
    url: "https://www.instagram.com/p/Dg_9mrqMsrX/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdMjzmL66Z3vO3APTSeDnKCiEl3rDqbVsMhW_eD1CnYf5o5SQ/viewform",
    prize: "영화의전당 영화 관람권 1인 2매, 10명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "영화 분야 설문에 답하고 마지막 화면에서 개인정보 활용 '네'를 고른 뒤 이름·연락처 입력",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdMjzmL66Z3vO3APTSeDnKCiEl3rDqbVsMhW_eD1CnYf5o5SQ/viewform"
      }
    ],
    note: "마감일은 따로 알리지 않았으니 12월 31일(목)까지 참여하는 걸 권해요. 영화의전당 영화 프로그램 만족도 설문이에요. 이용해 본 적이 없으면 '경험없음'을 고르면 바로 응답자 정보 화면으로 넘어가요. 마지막 화면에서 개인정보 활용에 '네'를 고르고 이름·연락처(숫자 11자리)를 적어야 추첨 대상이 되고, 10명에게 영화 관람권 2매를 줘요. 공연 분야 설문과 따로 참여할 수 있어요. 당첨자는 2027년 1~2월 중 개별로 연락해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "bcc-2026-customer-survey-performance",
    title: "2026 영화의전당 고객만족도조사(공연)",
    host: "(재)영화의전당",
    url: "https://www.instagram.com/p/Dg_9mrqMsrX/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdgcLGkQFIB6QqM_PeHbMbJ-g0GcEgwdug7zZ8LlI04kPlBEg/viewform",
    prize: "영화의전당 영화 관람권 1인 2매, 10명",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "공연 분야 설문(7개 화면)에 답하고 마지막 화면에서 개인정보 활용 '네'를 고른 뒤 이름·연락처 입력",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdgcLGkQFIB6QqM_PeHbMbJ-g0GcEgwdug7zZ8LlI04kPlBEg/viewform"
      }
    ],
    note: "마감일은 따로 알리지 않았으니 12월 31일(목)까지 참여하는 걸 권해요. 영화의전당 공연 프로그램 만족도 설문이에요. 이용해 본 적이 없으면 '경험없음'을 골라도 돼요. 마지막 화면에서 개인정보 활용에 '네'를 고르고 이름·연락처(숫자 11자리)를 적어야 추첨 대상이 되고, 10명에게 영화 관람권 2매를 줘요. 영화 분야 설문과 따로 참여할 수 있어요. 당첨자는 2027년 1~2월 중 개별로 연락해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "bjfez-2026-1trillion-treasure-hunt",
    title: "BJFEZ 외국인투자유치 역대 최대 실적 기념 「1조 원을 찾아라!」",
    host: "부산진해경제자유구역청(BJFEZ)",
    url: "https://www.bjfez.go.kr/kor/01410/01494.web?amode=view&idx=65278&gcode=1032",
    prize: "BBQ 황금올리브치킨+콜라 1.25L, 40명",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "BJFEZ 홈페이지에서 숨은 '1조 원' 보물 팝업을 찾아 누르고, 열리는 폼에 이름·연락처를 적어 제출하기",
        url: "https://www.bjfez.go.kr/"
      }
    ],
    note: "12월 27일(일)까지(폼은 28일 0시에 닫혀요). BJFEZ 홈페이지 곳곳에 숨겨진 '1조 원' 보물 팝업을 찾아 누르면 나오는 참여 폼에 이름과 연락처를 남기면, 40명을 추첨해 BBQ 황금올리브치킨과 콜라 1.25L를 줘요. 당첨자는 12월 28일(월) BJFEZ 홈페이지에서 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "bucheon-2026-carbon-neutral-news-vote",
    title: "2026년 부천시 탄소중립을 빛낸 뉴스 시민투표",
    host: "부천시 기후에너지과",
    url: "https://www.bucheon.go.kr/site/program/board/basicboard/view?menuid=148002001001&pagesize=20&boardtypeid=26736&encid=vwr/3Js4s7+l5lTTVKGcmw==",
    applyUrl: "https://form.naver.com/response/21n108KCN4j",
    prize: "작은 에코백, 100명",
    deadline: "2026-12-28",
    deadlineTime: "23:30",
    announceDate: "2026-12-31",
    method: "vote",
    fields: [
      "name",
      "phone",
      "address"
    ],
    target: {
      regions: [
        "경기 부천",
        "경기도 부천"
      ]
    },
    tasks: [
      "폼의 '주소검색'으로 주소를 넣고 제출하기"
    ],
    auto: {
      questions: [
        {
          id: "news1",
          label: "부천시 탄소중립을 빛낸 뉴스(첫 번째)",
          hint: "폼에서 꼭 2개를 골라야 해요.",
          maxLength: 60,
          options: [
            "2026년 탄소중립포인트(자동차) 모집 안내",
            "공공부문 에너지 절감 선도...민감 참여 확대 유도",
            "초미세먼지 농도 역대 최저...계절관리제 효과 입증"
          ]
        },
        {
          id: "news2",
          label: "부천시 탄소중립을 빛낸 뉴스(두 번째)",
          hint: "첫 번째와 다른 것으로 골라 주세요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 60,
          options: [
            "탄소중립 실천 111만 건 기록...시민·공동체 참여 확산",
            "캠퍼스 컵 숏폼 공모전 시상식 개최",
            "춘의 수소충전소 운영시간 확대"
          ]
        },
        {
          id: "reason",
          label: "그 뉴스를 고른 이유",
          hint: "",
          maxLength: 60,
          options: [
            "탄소중립 정책 방향을 명확히 제시했다고 생각해서",
            "시민 참여 및 공감대 형성에 도움이 되었다고 생각해서",
            "생활 속 변화(대기질 개선, 에너지 절약 등)를 체감할 수 있어서",
            "다른 사업 및 정책과의 연계성이 높다고 생각해서",
            "부천시의 기후 위기 대응 역량이 향상되었다고 생각해서"
          ]
        },
        {
          id: "winter",
          label: "겨울철 탄소중립 실천에서 가장 필요한 것",
          hint: "",
          maxLength: 60,
          options: [
            "가정에서의 난방 절약 실천",
            "일상 속 자원 절약(분리배출, 쓰레기 배출 감량 등)",
            "교통 부문의 탄소 배출 감소",
            "지자체의 홍보 및 정보 제공 강화"
          ]
        }
      ],
      consents: [
        {
          label: "부천시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1주일. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/21n108KCN4j",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "26년 부천시를 빛낸 탄소중립 뉴스를 뽑아주세요"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "참여자 정보(주소)"
          }
        ],
        fields: [
          {
            question: "부천시를 빛낸 탄소중립 뉴스를 뽑아주세요",
            value: "answer.news1"
          },
          {
            question: "부천시를 빛낸 탄소중립 뉴스를 뽑아주세요",
            value: "answer.news2"
          },
          {
            question: "해당 뉴스를 선택한 이유를 알려주세요",
            value: "answer.reason"
          },
          {
            question: "동절기 탄소중립 실천에서 가장 필요하다고",
            value: "answer.winter"
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input:not([disabled])",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-8-0"
          }
        ],
        stopBeforeSubmit: true,
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 28일(월) 밤 11시 30분까지. 부천시에 사는 시민 대상(1인 1회)이에요. 올해 부천시 탄소중립 뉴스 6개 중 2개를 고르고 짧은 설문에 답한 뒤 이름·연락처·주소를 남기면, 100명을 추첨해 작은 에코백을 보내 줘요. 당첨자는 12월 31일(목)에 발표해요. 주소는 폼의 '주소검색'으로만 넣을 수 있어서, 자동 입력은 나머지 칸을 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "cheonanmuseum-2026-character-naming",
    title: "천안흥타령관 캐릭터 이름 짓기 이벤트",
    host: "천안흥타령관(천안박물관)",
    url: "https://form.naver.com/response/8CLfitHlb5c",
    applyUrl: "https://form.naver.com/response/8CLfitHlb5c",
    prize: "배달상품권 2만 원권 2명, 토스트 상품권 5천 원권 20명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "comment",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "(선택) 천안박물관 인스타그램(@cheonanmuseum) 팔로우하면 당첨 확률이 올라가요",
        url: "https://www.instagram.com/cheonanmuseum/"
      }
    ],
    auto: {
      questions: [
        {
          id: "greenName",
          label: "왼쪽 연두색 캐릭터 이름",
          hint: "호기심과 상상력이 풍부한 친구예요. 개성이 담긴 귀여운 이름을 직접 지어 주세요.",
          maxLength: 50
        },
        {
          id: "orangeName",
          label: "오른쪽 주황색 캐릭터 이름",
          hint: "역사와 문화를 좋아하는 친구예요. 직접 지어 주세요.",
          maxLength: 50
        },
        {
          id: "follow",
          label: "(선택) 천안박물관 인스타그램 팔로우",
          hint: "팔로우했거나 할 거면 골라요. 안 고르면 비워 둬요. 이벤트가 끝나기 전까지 팔로우하면 당첨 확률이 올라가요.",
          maxLength: 40,
          options: [
            "네~ 팔로우 중입니다.^^",
            "네~ 아직 팔로우는 안했는데, 바로 할 예정입니다.^^"
          ],
          optional: true,
          personal: true
        },
        {
          id: "igId",
          label: "(선택) 팔로우한 인스타그램 아이디",
          hint: "팔로우했을 때만 적어요.",
          maxLength: 100,
          optional: true,
          prefill: "{profile.instagram}"
        }
      ],
      consents: [
        {
          label: "(주)스프링업에 연락처를 제공하는 데 동의해요",
          detail: "제공받는 자: (주)스프링업. 목적: 이벤트 진행 및 당첨자 안내. 항목: 연락처. 보유: 당첨자 발표 후 3개월(미당첨자 정보는 1개월 안에 파기). 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/8CLfitHlb5c",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "왼쪽에 있는 연두색 캐릭터 이름을 지어주세요!"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "오른쪽에 있는 주황색 캐릭터 이름을 지어주세요!"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "(주)스프링업"
          }
        ],
        fields: [
          {
            question: "왼쪽에 있는 연두색 캐릭터 이름을",
            value: "answer.greenName"
          },
          {
            question: "오른쪽에 있는 주황색 캐릭터 이름을",
            value: "answer.orangeName"
          },
          {
            question: "인스타그램 피드를 팔로우 해주세요",
            value: "answer.follow",
            optional: true
          },
          {
            question: "팔로우 한 인스타그램 아이디를 알려주세요",
            value: "answer.igId",
            optional: true
          },
          {
            question: "전달 받을 전화번호",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-6-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "이벤트에 참여해주셔서 감사합니다"
        }
      }
    },
    note: "12월 31일(목)까지. 천안흥타령관 새 캐릭터 두 친구(연두색·주황색)의 이름을 지어 내면 추첨으로 배달상품권 2만 원권 2명, 토스트 상품권 5천 원권 20명에게 줘요. 이름은 직접 지어 적어요. 천안박물관 인스타그램을 팔로우하면 당첨 확률이 올라가요(선택).",
    verifiedAt: "2026-12-26"
  },
  {
    id: "chest-webzine-2026-12-emoji-quiz",
    title: "12월 〈사랑의열매〉 웹진 이모지 퀴즈",
    host: "사회복지공동모금회(사랑의열매)",
    url: "https://nanumnews.or.kr/event/event.html",
    prize: "커피 기프티콘 5명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    answers: [
      {
        label: "퀴즈 정답(ㅌㄹ)",
        text: "트리"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 '트리'로 적어 응모해요",
          detail: "이모지가 크리스마스트리·별·선물·종이고 초성이 'ㅌㄹ'이에요. 힌트 코너인 12월호 '나눔학개론'이 파르나스호텔 '희망의 크리스마스트리' 캠페인 이야기예요."
        },
        {
          label: "사랑의열매의 개인정보 수집·이용에 동의해요",
          detail: "항목: 성명, 휴대전화번호. 목적: 이벤트 상품 발송. 보관: 상품 발송 후 14일 이내 파기. 동의하지 않으면 상품을 받을 수 없어요."
        }
      ],
      recipe: {
        url: "https://nanumnews.or.kr/event/event.html",
        form: ".event-container",
        expect: [
          {
            selector: ".event-container",
            text: "이모지 퀴즈"
          },
          {
            selector: ".event-container",
            text: "12. 01(화) ~ 12. 31(목)"
          },
          {
            selector: ".event-container",
            text: "위와 같이 개인정보를 수집·이용하는데 동의하십니까?"
          },
          {
            selector: "#submit-btn",
            text: "응모하기"
          }
        ],
        fields: [
          {
            selector: "#answer",
            value: "text:트리"
          },
          {
            selector: "#name",
            value: "profile.name"
          },
          {
            selector: ".input-group div:has(> #phone-prefix)",
            value: "phone.2"
          },
          {
            selector: "#phone-last",
            value: "phone.3"
          }
        ],
        checks: [
          {
            selector: "#agree"
          }
        ],
        submit: "#submit-btn"
      }
    },
    note: "12월 31일(목)까지. 이모지를 보고 떠오르는 단어(초성 ㅌㄹ, 정답: 트리)를 적고 이름·전화번호를 남기면 추첨으로 5명에게 커피 기프티콘을 줘요. 당첨자는 1월 8일(금)에 발표해요. 전화번호 앞자리는 010으로 들어가요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "chungju-2027-01-puzzle-quiz",
    title: "충주시 월간예성 '상품 실은 퍼즐퀴즈' 2027년 1월호",
    host: "충주시(홍보담당관)",
    url: "https://blog.naver.com/goodchungju/224526422282",
    applyUrl: "https://form.naver.com/response/1TTeccTgivR",
    prize: "충주사랑상품권 3만 원, 정답자 중 20명(추첨)",
    deadline: "2027-01-10",
    deadlineTime: "18:00",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "address"
    ],
    target: {
      regions: [
        "충북 충주",
        "충청북도 충주"
      ]
    },
    tasks: [
      "폼의 '주소검색'으로 주소를 넣고 제출하기",
      {
        text: "문제와 퍼즐판은 월간예성 2027년 1월호 10쪽에서 볼 수 있어요",
        url: "https://www.chungju.go.kr/DATA/download/www/yesung/202701/index.html"
      }
    ],
    answers: [
      {
        label: "가로1",
        text: "남한강"
      },
      {
        label: "가로3",
        text: "여부"
      },
      {
        label: "가로4",
        text: "조정"
      },
      {
        label: "가로6",
        text: "철새"
      },
      {
        label: "가로8",
        text: "소년"
      },
      {
        label: "가로9",
        text: "해파리"
      },
      {
        label: "세로1",
        text: "남부"
      },
      {
        label: "세로2",
        text: "강조"
      },
      {
        label: "세로3",
        text: "여름철"
      },
      {
        label: "세로5",
        text: "정미년"
      },
      {
        label: "세로7",
        text: "새해"
      },
      {
        label: "세로8",
        text: "소리"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "퍼즐 정답 12개를 위 답으로 적어 응모해요",
          detail: "월간예성 1월호 퍼즐판(5×5)의 칸 수와 겹치는 글자가 모두 맞아요. 예: 가로1 남한강의 '강'이 세로2 강조의 첫 글자, 세로5 정미년의 '년'이 가로8 소년의 끝 글자예요."
        },
        {
          label: "충주시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 성함, 주소, 연락처. 목적: 이벤트 진행과 당첨자 발표. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/1TTeccTgivR",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "상품실은 퍼즐퀴즈 2027년 1월호"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "세로8. 물체의 진동에 의하여 생긴 음파가"
          }
        ],
        fields: [
          {
            question: "가로1. 강원도 태백시 금대봉에서 발원하여",
            value: "text:남한강"
          },
          {
            question: "가로3. 그러함과 그러하지 아니함",
            value: "text:여부"
          },
          {
            question: "가로4. 분쟁을 중간에서 화해하게 하거나",
            value: "text:조정"
          },
          {
            question: "가로6. 철을 따라 이리저리 옮겨 다니며 사는 새",
            value: "text:철새"
          },
          {
            question: "가로8. 아직 완전히 성숙하지 아니한 어린 사내아이",
            value: "text:소년"
          },
          {
            question: "가로9. 몸은 한천질이고 삿갓 모양으로",
            value: "text:해파리"
          },
          {
            question: "세로1. 어떤 지역의 남쪽 부분",
            value: "text:남부"
          },
          {
            question: "세로2. 어떤 부분을 특별히 강하게 주장하거나",
            value: "text:강조"
          },
          {
            question: "세로3. 계절이 여름인 때",
            value: "text:여름철"
          },
          {
            question: "세로5. 육십간지의 44번째 해로",
            value: "text:정미년"
          },
          {
            question: "세로7. 새로 시작되는 해",
            value: "text:새해"
          },
          {
            question: "세로8. 물체의 진동에 의하여 생긴 음파가",
            value: "text:소리"
          },
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input:not([disabled])",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [],
        stopBeforeSubmit: true,
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 10일(일) 오후 6시까지. 충주시민만 응모할 수 있어요(1인 1회). 충주시 소식지 월간예성 1월호의 가로세로 퍼즐 12칸을 채워 내면 정답자 중 20명을 추첨해 충주사랑상품권 3만 원을 줘요. 당첨자는 월간예성 2027년 2월호에 실려요. 주소는 폼의 '주소검색'으로만 넣을 수 있어서, 자동 입력은 정답·이름·연락처를 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "chungnam-2026-taegeukgi-nametag",
    title: "충남 마음배송, 당신의 일상에 태극기를 달아보세요",
    host: "충청남도",
    url: "https://www.instagram.com/p/DhMuLTePU3h/",
    applyUrl: "https://form.naver.com/response/3hNQD1ZgMOa",
    prize: "태극기 네임택(추첨, 인원은 공지에 없음)",
    deadline: "2026-12-28",
    announceDate: "",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "게시물에 태극기를 달고 싶은 곳과 이유를 댓글로 남기기",
        url: "https://www.instagram.com/p/DhMuLTePU3h/"
      },
      {
        text: "네이버 로그인 후 참여 신청폼 작성해 제출",
        url: "https://form.naver.com/response/3hNQD1ZgMOa"
      }
    ],
    note: "12월 28일(월)까지. 충남 인스타그램 게시물에 태극기를 달고 싶은 곳과 이유를 댓글로 남기고 참여 신청폼까지 내면 추첨으로 태극기 네임택을 보내 줘요. 댓글과 신청폼을 둘 다 해야 참여로 인정돼요. 신청폼은 네이버 로그인이 필요해요. 당첨 인원과 발표일은 공지에 없어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "cu-2026-eobubaz-cf-launch",
    title: "신협 '우리 일상의 히어로! 신협 어부바즈' CF 론칭 이벤트",
    host: "신협중앙회",
    url: "https://www.youtube.com/watch?v=CPmAo6r5KWg",
    applyUrl: "https://forms.gle/kFjCi3ZTLqkuGzFL6",
    prize: "커피 모바일 쿠폰 100명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "신협 공식 유튜브 채널 구독",
        url: "https://www.youtube.com/@nacufok"
      },
      {
        text: "'신협 어부바즈' 광고(30초 또는 15초)를 보고 좋아요 누르기",
        url: "https://www.youtube.com/watch?v=CPmAo6r5KWg"
      },
      {
        text: "영상에 내 일상 속 '나만의 히어로'를 댓글로 남기기",
        url: "https://www.youtube.com/watch?v=CPmAo6r5KWg"
      },
      "구독 화면과 내가 쓴 댓글 화면 캡처",
      {
        text: "구글 로그인 후 이벤트 폼에 유튜브 닉네임·이름·연락처를 적고 캡처 2장을 첨부해 제출",
        url: "https://forms.gle/kFjCi3ZTLqkuGzFL6"
      }
    ],
    note: "12월 27일(일)까지. 신협 유튜브를 구독하고 '신협 어부바즈' 광고에 좋아요를 누른 뒤, 일상 속 '나만의 히어로'를 댓글로 남기고 구글 폼(구독·댓글 캡처 첨부)까지 내면 추첨으로 100명에게 커피 모바일 쿠폰을 줘요. 폼은 구글 로그인이 필요해요. 같은 댓글을 여러 번 쓰면 당첨이 제한될 수 있어요. 당첨자는 12월 30일(수) 신협 유튜브 커뮤니티에서 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "cufs-2026-12-lottery-scratch",
    title: "사이버한국외대 밀어서 복권 긁기 이벤트",
    host: "사이버한국외국어대학교",
    url: "https://www.instagram.com/p/Dgo61bZEjbB/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf6or4XZ_p4VtubBK3nRzVgsrIsfKaO5UXbZPI7YPciYerFNw/viewform",
    prize: "배달의민족 상품권 3만 원권 5명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-29",
    method: "signup",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "인스타그램 @cufs_official 팔로우",
        url: "https://www.instagram.com/cufs_official/"
      },
      {
        text: "이벤트 게시물의 복권 문구가 보이게 스토리로 공유하고 @cufs_official 태그",
        url: "https://www.instagram.com/p/Dgo61bZEjbB/"
      },
      {
        text: "이벤트 게시물 리포스트(당첨자 발표일까지 유지)",
        url: "https://www.instagram.com/p/Dgo61bZEjbB/"
      }
    ],
    auto: {
      questions: [
        {
          id: "repostUrl",
          label: "인스타그램 리포스트 주소",
          hint: "폼이 'https://www.instagram.com/내아이디/reposts/' 꼴로 적어 달라고 해요. 아이디 부분을 내 인스타그램 아이디로 바꿔 주세요.",
          maxLength: 100,
          prefill: "https://www.instagram.com/{profile.instagram}/reposts/"
        }
      ],
      consents: [
        {
          label: "사이버한국외대의 개인정보 수집·이용과 취급 위탁에 동의해요",
          detail: "폼의 동의 질문에 '예'로 답해요. 항목: 이름, 연락처, 인스타그램 닉네임. 목적: 당첨자 선정과 경품 지급(경품 지급은 파트너사에 위탁). 보관: 경품 지급 후 1개월. 동의하지 않으면 경품을 받을 수 없어요. 중복 응답은 처음 1회만 인정돼요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSf6or4XZ_p4VtubBK3nRzVgsrIsfKaO5UXbZPI7YPciYerFNw/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "[12월 이벤트] 복권 긁기"
          },
          {
            selector: "[role=listitem]",
            text: "인스타그램 닉네임"
          },
          {
            selector: "[role=listitem]",
            text: "개인정보 수집·이용 및 개인정보 취급 위탁 동의"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[713662524,\"]",
            value: "answer.repostUrl"
          },
          {
            selector: "[data-params*=\"[98736982,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[334508035,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[988252060,\"]",
            value: "text:예"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 27일(일)까지. 사이버한국외대 인스타그램을 팔로우하고, 복권 게시물을 스토리로 공유하며 @cufs_official을 태그하고, 게시물을 리포스트한 뒤 구글 폼까지 내면 추첨으로 5명에게 배달의민족 상품권 3만 원권을 줘요. 리포스트는 당첨자 발표일까지 남겨 둬야 해요. 당첨자는 12월 29일(화)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "daedeok-2027-lifelong-learning-demand-survey",
    title: "2027년 대덕구 평생학습관 야간·주말·어린이·청소년 강좌 실수요 조사",
    host: "대전 대덕구 평생학습관",
    url: "https://form.naver.com/response/2WpiSan7Ndj",
    applyUrl: "https://form.naver.com/response/2WpiSan7Ndj",
    prize: "모바일 쿠폰(기프티콘) 100명(추첨)",
    deadline: "2027-01-29",
    deadlineTime: "12:00",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "area",
          label: "사는 곳 또는 생활권",
          hint: "대덕구에 살거나, 대덕구 안 직장·학교에 다니는 사람만 참여할 수 있어요.",
          maxLength: 60,
          options: [
            "• ① 대덕구 거주",
            "• ② 타 지역 거주 (대덕구 내 직장 재직자 또는 학교 재학생)"
          ],
          personal: true
        },
        {
          id: "intent",
          label: "원하는 강좌가 열리면 실제로 수강 신청해 출석할 건가요?",
          hint: "",
          maxLength: 40,
          options: [
            "• ① 반드시 수강 신청하여 참여할 것이다.",
            "• ② 요일과 시간이 맞으면 적극적으로 참여할 것이다."
          ],
          personal: true
        },
        {
          id: "who",
          label: "참여하려는 대상",
          hint: "성인과 자녀 강좌 둘 다라면 더 원하는 쪽 하나를 골라요. 고르지 않은 쪽 질문의 답은 폼에 넣지 않아요.",
          maxLength: 30,
          options: [
            "• 성인 본인 (야간·주말 강좌)",
            "• 어린이·청소년 본인 또는 자녀"
          ],
          personal: true
        },
        {
          id: "adultReason",
          label: "[성인] 평일 낮에 수강하기 어려운 주된 이유",
          hint: "어린이·청소년 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 30,
          options: [
            "• ① 직장 근무(자영업 포함)",
            "• ② 육아 및 가사",
            "• ③ 학업 및 기타 개인 일정"
          ],
          personal: true
        },
        {
          id: "adultTime",
          label: "[성인] 실제 출석할 수 있는 요일·시간대",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 가장 좋은 하나만 골라요. 어린이·청소년 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "• 평일 야간 (18:30 ~ 20:30)",
            "• 토요일 오전 (10:00 ~ 12:00)",
            "• 토요일 오후 (14:00 ~ 16:00)",
            "• 일요일 오전 (10:00 ~ 12:00)",
            "• 일요일 오후 (14:00 ~ 16:00)"
          ],
          personal: true
        },
        {
          id: "adultPeriod",
          label: "[성인] 끝까지 다닐 수 있는 운영 기간",
          hint: "어린이·청소년 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 30,
          options: [
            "• 원데이 특강 (1회성 체험)",
            "• 정규 과정 (12주 / 주 1회)"
          ]
        },
        {
          id: "adultField1",
          label: "[성인] 바로 신청할 강좌 분야 1",
          hint: "폼은 꼭 2개를 골라야 해요. 아래 '분야 2'와 서로 다르게 골라요. 어린이·청소년 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 60,
          options: [
            "• 디지털·AI 실무 (챗GPT·생성형 AI 활용, 엑셀·PPT, 스마트폰·영상편집 등)",
            "• 재테크·생활경제 (부동산, 세무·연말정산, 자산관리, 생활법률 등)",
            "• 자격증·취창업 (바리스타, 정리수납, 공예지도사 등)"
          ]
        },
        {
          id: "adultField2",
          label: "[성인] 바로 신청할 강좌 분야 2",
          hint: "'분야 1'과 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 60,
          options: [
            "• 문화·예술·취미 (악기, 드로잉·캘리그라피, 홈베이킹 등)",
            "• 건강·운동 (요가, 필라테스, 바른자세 교정, 생활체육 등)",
            "• 인문·교양 (독서토론, 글쓰기, 심리상담, 역사·철학 등)"
          ]
        },
        {
          id: "adultCourse",
          label: "[성인] 듣고 싶은 구체적인 강좌명",
          hint: "예: 퇴근 후 통기타, 챗GPT 업무 자동화, 토요일 오전 필라테스. 성실하게 적어야 추첨 대상이 돼요. 어린이·청소년 강좌를 골랐다면 '없음'이라고 적어도 돼요(폼에 넣지 않아요).",
          maxLength: 200
        },
        {
          id: "childAge",
          label: "[어린이·청소년] 참여할 아이의 2027년 기준 연령(학년)",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요. 성인 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 30,
          options: [
            "• 미취학 아동 (6~7세)",
            "• 초등학교 저학년 (1~3학년)",
            "• 초등학교 고학년 (4~6학년)",
            "• 중학생",
            "• 고등학생"
          ],
          personal: true
        },
        {
          id: "childTime",
          label: "[어린이·청소년] 실제 출석할 수 있는 시간대",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 가장 좋은 하나만 골라요. 성인 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 40,
          options: [
            "• 학기 중 평일 방과 후 (16:00 ~ 18:00)",
            "• 학기 중 토요일 오전 (10:00 ~ 12:00)",
            "• 학기 중 토요일 오후 (14:00 ~ 16:00)",
            "• 방학 기간 평일 오전 (10:00 ~ 12:00)",
            "• 방학 기간 평일 오후 (14:00 ~ 16:00)"
          ],
          personal: true
        },
        {
          id: "childField1",
          label: "[어린이·청소년] 실제로 보낼(참여할) 분야 1",
          hint: "폼은 꼭 2개를 골라야 해요. 아래 '분야 2'와 서로 다르게 골라요. 성인 강좌를 골랐다면 아무거나 골라도 돼요(폼에 넣지 않아요).",
          maxLength: 60,
          options: [
            "• AI·코딩·과학 (스크래치·파이썬 코딩, 로봇·드론, 3D펜, 창의과학실험 등)",
            "• 문해력·인문·경제 (독서논술, 글쓰기·스피치, 어린이 경제금융, 역사탐방 등)",
            "• 문화·예술·체육 (웹툰·디지털드로잉, 방송댄스, 악기, 공예·요리 등)"
          ]
        },
        {
          id: "childField2",
          label: "[어린이·청소년] 실제로 보낼(참여할) 분야 2",
          hint: "'분야 1'과 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 60,
          options: [
            "• 진로·학습역량 (자기주도학습법, 진로적성 탐색, 집중력 향상 등)",
            "• 부모-자녀 동반 프로그램 (주말 가족 쿠킹, 부모와 함께하는 보드게임·공예 등)"
          ]
        },
        {
          id: "childCourse",
          label: "[어린이·청소년] 참여하고 싶은 구체적인 강좌명",
          hint: "예: 초등 고학년 주말 파이썬 코딩, 토요일 부모-자녀 베이킹 클래스. 성실하게 적어야 추첨 대상이 돼요. 성인 강좌를 골랐다면 '없음'이라고 적어도 돼요(폼에 넣지 않아요).",
          maxLength: 200
        },
        {
          id: "route",
          label: "이 설문을 알게 된 경로",
          hint: "",
          maxLength: 40,
          options: [
            "• ① 대덕구 평생학습 홈페이지 및 문자 안내",
            "• ② 대덕구청 SNS(인스타그램, 블로그, 카카오톡 채널 등)",
            "• ③ 동 행정복지센터·아파트 게시판·현수막",
            "• ④ 학교 안내문(알림장 등) 및 지인 추천"
          ],
          personal: true
        },
        {
          id: "wish",
          label: "평생학습관 운영(시설, 주차, 시간대, 강좌 방식 등)에 바라는 점",
          hint: "폼에서 꼭 적어야 하는 칸이에요. 한두 문장으로 적어요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "대덕구 평생학습관의 개인정보 수집·이용에 동의해요",
          detail: "항목: 성명, 휴대전화번호. 목적: 설문 참여자 경품(모바일 쿠폰) 추첨 및 발송, 중복 응모 확인. 보관: 경품 발송 완료 후 1개월 이내 파기. 동의하지 않으면 경품 추첨 대상에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/2WpiSan7Ndj",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "대덕구 평생학습관 야간·주말 및 어린이·청소년 강좌 실수요 조사"
              }
            ],
            fields: [],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하의 거주지 또는 생활권은 어디입니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 거주지 또는 생활권은 어디입니까?",
                value: "answer.area"
              },
              {
                question: "실제 수강 신청 후 출석하실 의향이 있으십니까?",
                value: "answer.intent"
              },
              {
                question: "실제 참여를 희망하는 대상은 누구입니까?",
                value: "answer.who"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "성인(직장인 등) 야간·주말 강좌 실수요"
              }
            ],
            fields: [
              {
                question: "평일 낮 시간대 수강이 어려운 주된 이유는",
                value: "answer.adultReason"
              },
              {
                question: "실제 출석이 가능한 요일과 시간대를 모두 선택해 주세요.",
                value: "answer.adultTime"
              },
              {
                question: "중도 포기 없이 완주할 수 있는 적정 운영 기간은",
                value: "answer.adultPeriod"
              },
              {
                question: "'바로 수강 신청할' 의향이 있는 강좌 분야를",
                value: "answer.adultField1"
              },
              {
                question: "'바로 수강 신청할' 의향이 있는 강좌 분야를",
                value: "answer.adultField2"
              },
              {
                question: "실제 참여하고 싶은 구체적인 강좌명을",
                value: "answer.adultCourse"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "어린이·청소년 강좌 실수요"
              }
            ],
            fields: [
              {
                question: "실제 참여할 어린이·청소년의 2027년 기준 연령",
                value: "answer.childAge"
              },
              {
                question: "학교·학원 일정과 겹치지 않고 실제 출석 가능한 시간대를",
                value: "answer.childTime"
              },
              {
                question: "'실제 등록하여 보낼(참여할)' 의향이 있는 분야를",
                value: "answer.childField1"
              },
              {
                question: "'실제 등록하여 보낼(참여할)' 의향이 있는 분야를",
                value: "answer.childField2"
              },
              {
                question: "개설 시 실제 참여를 희망하는 구체적인 강좌명을",
                value: "answer.childCourse"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "본 설문조사를 어떻게 알게 되셨습니까?"
              }
            ],
            fields: [
              {
                question: "본 설문조사를 어떻게 알게 되셨습니까?",
                value: "answer.route"
              },
              {
                question: "평생학습관 운영(시설, 주차, 시간대, 강좌 방식 등)에 바라는 점",
                value: "answer.wish"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "7/8"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "경품 추첨 및 모바일 쿠폰 발송을 위한 개인정보 수집·이용에 동의하십니까?"
              }
            ],
            fields: [
              {
                question: "경품 추첨 및 모바일 쿠폰 발송을 위한 개인정보 수집·이용에 동의하십니까?",
                value: "text:• ① 동의합니다. (→ Q16, Q17 응답)"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "8/8"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "수령하실 분의 '성명'을 입력해 주세요."
          }
        ],
        fields: [
          {
            question: "수령하실 분의 '성명'을 입력해 주세요.",
            value: "profile.name"
          },
          {
            question: "수령하실 '휴대전화번호'를 정확히 입력해 주세요.",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 29일(금) 낮 12시까지. 대덕구에 살거나 대덕구 안 직장·학교에 다니는 사람이 대상이에요. 2027년 평생학습관 야간·주말(성인)이나 어린이·청소년 강좌 중 실제로 들을 강좌를 기준으로 설문에 답하고 이름·휴대전화 번호를 남기면, 성실 응답자 중 100명을 추첨해 모바일 쿠폰을 줘요. 번호를 잘못 적거나 중복 참여, 성의 없는 답(무의미한 단답)은 추첨에서 빠져요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "daegu-2026-homepage-satisfaction-survey",
    title: "2026년 대구광역시 홈페이지 이용자 만족도 조사",
    host: "대구광역시",
    url: "https://www.daegu.go.kr/index.do?bbsId=BBS_00029&menu_id=00000854&menu_link=%2Ficms%2Fbbs%2FselectBoardArticle.do&nttId=836618",
    applyUrl: "https://talk.daegu.go.kr/index.do?menu_id=00000502&menu_link=/front/vote/voteDetailView.do&vote_id=VOTEMID_00005000",
    prize: "모바일 상품권: 아이스크림 케이크 10명, 커피 90명(추첨)",
    deadline: "2026-12-29",
    deadlineTime: "23:00",
    announceDate: "2026-12-31",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "토크대구 설문 화면에서 개인정보 수집·이용 '동의'를 고르고 '참여하기'를 눌러 휴대전화 본인인증하기",
        url: "https://talk.daegu.go.kr/index.do?menu_id=00000502&menu_link=/front/vote/voteDetailView.do&vote_id=VOTEMID_00005000"
      },
      {
        text: "홈페이지 만족도 설문에 답하고 제출하기",
        url: "https://talk.daegu.go.kr/index.do?menu_id=00000502&menu_link=/front/vote/voteDetailView.do&vote_id=VOTEMID_00005000"
      }
    ],
    note: "12월 29일(화) 밤 11시까지. 대구시 대표 홈페이지 만족도 설문에 참여하면 추첨으로 아이스크림 케이크 모바일 상품권 10명, 커피 모바일 상품권 90명에게 줘요. 참여하려면 휴대전화 본인인증이 필요해서 직접 응모해요. 당첨자는 12월 31일(목) 대구시 홈페이지 공지사항과 개별 문자로 알려 줘요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "dokdo-2027-jeongmi-blank-event",
    title: "독도재단 2027년 정미년 맞이 독도 빈칸 채우기 이벤트",
    host: "독도재단",
    url: "https://www.instagram.com/p/DhPQMajgtOi/",
    applyUrl: "https://naver.me/GDQgba3j",
    prize: "배달의민족 모바일 상품권 1만 원권 100명(추첨)",
    deadline: "2027-01-31",
    announceDate: "",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @k_dokdo 팔로우",
        url: "https://www.instagram.com/k_dokdo/"
      },
      {
        text: "이벤트 게시물에 좋아요",
        url: "https://www.instagram.com/p/DhPQMajgtOi/"
      },
      {
        text: "'독도는 [ ]다. 왜냐하면 [ ]기 때문이다.' 빈칸을 채워 댓글로 남기기",
        url: "https://www.instagram.com/p/DhPQMajgtOi/"
      },
      {
        text: "네이버 로그인 후 폼에 같은 빈칸 문장과 경품 받을 정보 제출",
        url: "https://naver.me/GDQgba3j"
      }
    ],
    note: "2027년 1월 31일(일)까지. 독도재단 인스타그램을 팔로우하고 이벤트 게시물에 좋아요를 누른 뒤, '독도는 [ ]다. 왜냐하면 [ ]기 때문이다.'의 빈칸을 채워 댓글로 남기고 네이버 폼에도 내면 추첨으로 100명에게 배달의민족 1만 원권을 줘요. 폼은 네이버 로그인이 필요해요. 당첨자는 2027년 2월 중에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "fips-2026-portal-satisfaction-survey",
    title: "수산정보업무포털 서비스 품질 향상 설문조사",
    host: "해양수산부 수산직불제팀",
    url: "https://ext.fips.go.kr/common/popup/f_questionPopup.jsp",
    prize: "모바일 기프티콘 20명(종류·금액은 공지에 없음)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "purpose",
          label: "수산정보업무포털을 쓰는 주요 목적",
          hint: "",
          maxLength: 20,
          options: [
            "1 : 수산 정책수립 활용",
            "2 : 수산 행정업무 처리",
            "3 : 수산 통계자료 조회"
          ],
          personal: true
        },
        {
          id: "menu",
          label: "주로 쓰는 메뉴",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "1 : 불법어업행정처분",
            "2 : TAC운영",
            "3 : EEZ조업",
            "4 : 자율관리어업",
            "5 : 원양어업",
            "6 : 수산질병관리사",
            "7 : 연근해어업실태",
            "8 : 전자어업허가증",
            "9 : FTA 피해보전직불금",
            "10 : 폐업지원금",
            "11 : 낚시해",
            "12 : GIS기반 어장정보 관리",
            "13 : 수산부산물 재활용",
            "14 : 국내 수산물 동향 모니터링",
            "15 : 어업 경영체",
            "16 : 수산물 수출입 통계",
            "17 : 수산정보 현황"
          ],
          personal: true
        },
        {
          id: "menuClear",
          label: "메뉴가 업무별로 명확히 나뉘어 쓰기 편한가요?",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "terms",
          label: "용어가 이해하기 쉬운가요?",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "design",
          label: "화면 배열과 디자인이 보기 편한가요?",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "speed",
          label: "응답·처리 속도 만족도",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "back",
          label: "이전 메뉴로 돌아가 바꾸거나 취소하는 기능 만족도",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "errors",
          label: "오류가 나면 메시지와 조치 안내가 잘 나오나요?",
          hint: "이 문항은 폼에서 '5 : 다소 불만족'을 고를 수 없게 만들어져 있어 보기에서 뺐어요.",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "useful",
          label: "업무에 도움이 되는 정도",
          hint: "",
          maxLength: 12,
          options: [
            "1 : 매우 만족",
            "2 : 만족",
            "3 : 다소 만족",
            "4 : 보통",
            "5 : 다소 불만족",
            "6 : 불만족",
            "7 : 매우 불만족"
          ]
        },
        {
          id: "opinion",
          label: "그 밖의 개선 의견",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 1000,
          optional: true
        }
      ],
      consents: [
        {
          label: "해양수산부의 개인정보(휴대전화 번호) 수집·이용에 동의해요",
          detail: "항목: 휴대전화 번호. 목적: 경품 발송. 보관: 경품 발송 등 행사가 끝나면 지체 없이 파기. 동의하지 않으면 경품 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://ext.fips.go.kr/common/popup/f_questionPopup.jsp",
        form: "body",
        expect: [
          {
            selector: "dd.date",
            text: "설문기간 : 2026년 12월 21일 ~ 2026년 12월 31일"
          },
          {
            selector: "dt",
            text: "1) [기본정보] 시스템·포털을 사용하는 주요 목적을 선택해주세요."
          },
          {
            selector: ".qsrvtit",
            text: "설문조사 이벤트 참여"
          }
        ],
        fields: [
          {
            selector: "dd:has(input[name=q1])",
            value: "answer.purpose"
          },
          {
            selector: "dd:has(input[name=q2])",
            value: "answer.menu"
          },
          {
            selector: "dd:has(input[name=q3])",
            value: "answer.menuClear"
          },
          {
            selector: "dd:has(input[name=q4])",
            value: "answer.terms"
          },
          {
            selector: "dd:has(input[name=q5])",
            value: "answer.design"
          },
          {
            selector: "dd:has(input[name=q6])",
            value: "answer.speed"
          },
          {
            selector: "dd:has(input[name=q7])",
            value: "answer.back"
          },
          {
            selector: "dd:has(input[name=q8])",
            value: "answer.errors"
          },
          {
            selector: "dd:has(input[name=q9])",
            value: "answer.useful"
          },
          {
            selector: "#txta_q10Txt",
            value: "answer.opinion",
            optional: true
          },
          {
            selector: "#tel",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#yes"
          }
        ],
        submit: "a[onclick*=\"save()\"]"
      }
    },
    note: "12월 31일(목)까지. 해양수산부 수산정보업무포털 이용 만족도 설문(9문항)에 답하고 개인정보 이용에 동의한 뒤 휴대전화 번호를 남기면, 추첨으로 20명에게 모바일 기프티콘을 줘요. 포털을 쓰는 사람을 위한 설문이에요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "gkl-2026-12-blog-casino-opinion",
    title: "GKL 12월 블로그 이벤트 「카지노에 대한 당신의 생각이 궁금합니다!」",
    host: "그랜드코리아레저(GKL)",
    url: "https://m.blog.naver.com/gkl2005/224521689656",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfr9b8ZR1tsdRcVBydWIusSEdGqYN2WI_JKrHTKfR-FZ-zDJQ/viewform",
    prize: "메가MGC커피 모바일금액권 1만 원, 50명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "GKL 공식 블로그 이웃 추가하기(네이버 로그인)",
        url: "https://m.blog.naver.com/gkl2005"
      },
      {
        text: "구글 폼에서 카지노에 대한 생각과 가장 가까운 번호를 고르고 이유, 네이버 아이디·블로그 닉네임, 이름, 전화번호 적기",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfr9b8ZR1tsdRcVBydWIusSEdGqYN2WI_JKrHTKfR-FZ-zDJQ/viewform"
      },
      {
        text: "이벤트 글에 '비밀댓글'로 '참여 완료' 남기기",
        url: "https://m.blog.naver.com/gkl2005/224521689656"
      }
    ],
    answers: [
      {
        label: "비밀댓글",
        text: "참여 완료",
        url: "https://m.blog.naver.com/gkl2005/224521689656"
      }
    ],
    note: "12월 27일(일)까지. GKL 블로그를 이웃 추가하고, 구글 폼에서 카지노에 대한 내 생각과 가장 가까운 번호를 골라 이유를 적은 뒤, 이벤트 글에 비밀댓글로 '참여 완료'를 남기면 돼요. 추첨으로 50명에게 메가MGC커피 1만 원 금액권을 줘요. 일반 댓글이나 이웃 추가를 안 하면 당첨이 취소될 수 있어요. 당첨자는 12월 30일(수)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "gkl-2026-12-chibion-santa-gift-quiz",
    title: "GKL 12월 2회차 퀴즈 「산타 치비언이 떨어뜨리는 선물은 총 몇 개일까요?」",
    host: "그랜드코리아레저(GKL)",
    url: "https://www.instagram.com/gkl.chibion/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScx8VUbTiWMvOjI2GuXGlhJVfUJu6d2Xa0NC5L_sKEjMz7svQ/viewform",
    prize: "메가MGC커피 모바일금액권 5천 원, 50명(추첨)",
    deadline: "2026-12-27",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "GKL 인스타그램(@gkl.chibion)의 산타 치비언 영상을 보고 떨어뜨리는 선물 개수 세기",
        url: "https://www.instagram.com/gkl.chibion/"
      }
    ],
    auto: {
      questions: [
        {
          id: "count",
          label: "산타 치비언이 떨어뜨리는 선물은 총 몇 개일까요?",
          hint: "GKL 인스타그램 영상을 보고 센 개수를 적어요. 정답은 확인하지 못해서 비워 뒀어요.",
          maxLength: 20
        }
      ],
      consents: [
        {
          label: "GKL의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의'로 답해요. 항목: 인스타그램 아이디, 성함, 휴대폰 번호. 목적: 응모 확인, 당첨자 선정, 경품 지급, 민원 대응, 부정 참여 확인. 보관: 경품 지급 뒤 5일 안에 파기. 동의하지 않으면 경품을 받을 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScx8VUbTiWMvOjI2GuXGlhJVfUJu6d2Xa0NC5L_sKEjMz7svQ/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "2026년 12월 22일(화) ~ 12월 27일(일)"
          },
          {
            selector: "[role=listitem]",
            text: "산타 치비언이 떨어뜨리는 선물은 총 몇 개일까요?"
          },
          {
            selector: "[role=listitem]",
            text: "인스타그램 아이디를 입력해주세요."
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[522637502,\"]",
            value: "answer.count"
          },
          {
            selector: "[data-params*=\"[474544476,\"]",
            value: "profile.instagram"
          },
          {
            selector: "[data-params*=\"[2021179574,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1974600808,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1865760976,\"]",
            value: "text:동의"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 27일(일)까지. GKL 인스타그램의 산타 치비언 영상을 보고, 떨어뜨리는 선물이 모두 몇 개인지 폼에 적으면 돼요. 추첨으로 50명에게 메가MGC커피 5천 원 금액권을 줘요. 인스타그램 아이디도 적어야 해요. 경품은 12월 31일(목)에 보내요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "gm-2026-public-bike-satisfaction-survey",
    title: "광명시 공공자전거 '광명이' 이용실태·시민 만족도 조사",
    host: "광명시",
    url: "https://m.blog.naver.com/gmcityhall/224529213971",
    applyUrl: "https://form.naver.com/response/CYkx3TaltTQ",
    prize: "모바일 커피 쿠폰, 50명",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "area",
          label: "사는 곳",
          hint: "",
          maxLength: 15,
          options: [
            "광명동",
            "철산동",
            "하안동",
            "소하동",
            "일직동",
            "학온동",
            "광명시 외 지역"
          ],
          personal: true
        },
        {
          id: "used",
          label: "광명이를 타 본 적이 있나요?",
          hint: "타 본 적이 없어도 참여할 수 있어요. 그럼 아래 이용 문항은 생각하는 쪽으로 골라요.",
          maxLength: 30,
          options: [
            "현재 정기적으로 이용하고 있다.",
            "과거 이용한 경험이 있다.",
            "1~2회 이용한 경험이 있다.",
            "이용 경험이 없다."
          ],
          personal: true
        },
        {
          id: "purpose",
          label: "광명이를 주로 타는 목적",
          hint: "",
          maxLength: 20,
          options: [
            "출퇴근 및 통학",
            "지하철·버스 환승",
            "운동 및 건강관리",
            "장보기 및 생활편의",
            "여가 및 레저활동",
            "기타"
          ],
          personal: true
        },
        {
          id: "freq",
          label: "이용 빈도",
          hint: "",
          maxLength: 20,
          options: [
            "매일",
            "주 3~4회",
            "주 1~2회",
            "월 1~3회",
            "거의 이용하지 않음"
          ],
          personal: true
        },
        {
          id: "hour1",
          label: "주로 타는 시간대(첫 번째)",
          hint: "폼에서 꼭 2개를 골라야 해요.",
          maxLength: 20,
          options: [
            "출근시간(06~09시)",
            "오전(09~12시)",
            "오후(12~18시)"
          ],
          personal: true
        },
        {
          id: "hour2",
          label: "주로 타는 시간대(두 번째)",
          hint: "첫 번째와 다른 것으로 골라 주세요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 20,
          options: [
            "퇴근시간(18~21시)",
            "야간(21시 이후)"
          ],
          personal: true
        },
        {
          id: "duration",
          label: "1회 평균 이용 시간",
          hint: "",
          maxLength: 15,
          options: [
            "30분 미만",
            "30분~1시간",
            "1시간~2시간",
            "2시간~4시간",
            "4시간 이상"
          ],
          personal: true
        },
        {
          id: "sat",
          label: "광명이 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "rent",
          label: "대여·반납 편리성",
          hint: "",
          maxLength: 10,
          options: [
            "매우 편리",
            "편리",
            "보통",
            "불편",
            "매우 불편"
          ]
        },
        {
          id: "repair",
          label: "자전거 상태·정비 수준 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "만족",
            "보통",
            "불만족",
            "매우 불만족"
          ]
        },
        {
          id: "station",
          label: "대여소 위치·접근성",
          hint: "",
          maxLength: 10,
          options: [
            "매우 적절",
            "적절",
            "보통",
            "부적절",
            "매우 부적절"
          ]
        },
        {
          id: "fee",
          label: "이용요금이 적정한가요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 저렴하다.",
            "적정하다.",
            "다소 비싸다.",
            "매우 비싸다."
          ]
        },
        {
          id: "fix",
          label: "가장 먼저 개선해야 할 점",
          hint: "보기에 없으면 폼에서 '기타'에 적어야 해서 직접 응모해 주세요.",
          maxLength: 20,
          options: [
            "자전거 수량 확대",
            "대여소 확대",
            "자전거 정비 강화",
            "대여 및 반납 시스템 개선",
            "이용요금 개선"
          ]
        },
        {
          id: "expand",
          label: "광명이 확대가 필요한가요?",
          hint: "",
          maxLength: 10,
          options: [
            "매우 필요",
            "필요",
            "보통",
            "불필요",
            "매우 불필요"
          ]
        },
        {
          id: "will",
          label: "앞으로도 광명이를 이용할 생각",
          hint: "",
          maxLength: 10,
          options: [
            "매우 그렇다",
            "그렇다",
            "보통",
            "그렇지 않다",
            "전혀 그렇지 않다"
          ]
        },
        {
          id: "place",
          label: "대여소가 더 생겼으면 하는 곳",
          hint: "필수 칸이에요. 없으면 '없음'이라고 적어요.",
          maxLength: 200
        },
        {
          id: "suggest",
          label: "건의사항",
          hint: "필수 칸이에요. 없으면 '없음'이라고 적어요.",
          maxLength: 200
        }
      ],
      consents: [
        {
          label: "광명시의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 휴대전화번호. 목적: 이벤트 참여 확인과 경품 발송. 보관: 2027년 1월 31일까지(경품 발송 후 바로 파기). 동의하지 않으면 이벤트 참여와 경품 발송이 제한돼요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/CYkx3TaltTQ",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하는 광명이를 이용한 경험이 있습니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "귀하의 성별은 어떻게 되십니까?",
                value: "answer.gender"
              },
              {
                question: "귀하의 거주지는 어디십니까?",
                value: "answer.area"
              },
              {
                question: "귀하는 광명이를 이용한 경험이 있습니까?",
                value: "answer.used"
              },
              {
                question: "광명이를 주로 이용하는 목적은",
                value: "answer.purpose"
              },
              {
                question: "광명이를 얼마나 자주 이용하십니까?",
                value: "answer.freq"
              },
              {
                question: "광명이를 주로 이용하는 시간대는",
                value: "answer.hour1"
              },
              {
                question: "광명이를 주로 이용하는 시간대는",
                value: "answer.hour2"
              },
              {
                question: "1회 이용할 때 평균 이용 시간은",
                value: "answer.duration"
              },
              {
                question: "광명이의 전반적인 이용 만족도는",
                value: "answer.sat"
              },
              {
                question: "광명이 대여 및 반납은 편리하다고",
                value: "answer.rent"
              },
              {
                question: "자전거 상태 및 정비 수준에 만족하십니까?",
                value: "answer.repair"
              },
              {
                question: "대여소의 위치 및 접근성에 대해",
                value: "answer.station"
              },
              {
                question: "광명이 이용요금은 적정하다고",
                value: "answer.fee"
              },
              {
                question: "가장 우선적으로 개선해야 할 사항은",
                value: "answer.fix"
              },
              {
                question: "향후 광명이 확대가 필요하다고",
                value: "answer.expand"
              },
              {
                question: "앞으로도 광명이를 이용할 의향이",
                value: "answer.will"
              },
              {
                question: "대여소가 추가로 설치되었으면 하는 지역이나 장소가",
                value: "answer.place"
              },
              {
                question: "건의사항이 있으시다면 자유롭게 작성해주세요",
                value: "answer.suggest"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "본인의 이름을 적어주세요."
          }
        ],
        fields: [
          {
            question: "개인정보를 수집·이용하고자 합니다",
            value: "text:동의합니다."
          },
          {
            question: "본인의 이름을 적어주세요.",
            value: "profile.name"
          },
          {
            question: "연락처를 적어주세요.",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 광명시 공공자전거 '광명이' 이용실태·만족도 설문(21문항)에 답하고 이름·연락처를 남기면 50명을 추첨해 모바일 커피 쿠폰을 줘요. 누구나 참여할 수 있고, 광명이를 타 본 적이 없어도 돼요. 발표일은 안내에 없어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "goheung-2026-best-content-vote",
    title: "2026 연말결산 올해의 고흥 콘텐츠 투표",
    host: "고흥군",
    url: "https://www.instagram.com/p/DhPq23vvNcP/",
    applyUrl: "https://naver.me/FgE7kvS1",
    prize: "정답상 투썸플레이스 스초생(R) 5명, 참여상 올리브영 모바일상품권 5천 원 50명(추첨)",
    deadline: "2026-12-28",
    announceDate: "2026-12-30",
    method: "vote",
    fields: [
      "phone"
    ],
    tasks: [
      {
        text: "고흥군 공식 SNS 중 1개 팔로우(인스타그램 등)",
        url: "https://www.instagram.com/love_goheung/"
      },
      {
        text: "게시물 카드뉴스에서 부문별 후보 확인",
        url: "https://www.instagram.com/p/DhPq23vvNcP/"
      },
      {
        text: "네이버 로그인 후 네이버폼에서 4개 부문별로 1개씩 투표하고 연락처 입력",
        url: "https://naver.me/FgE7kvS1"
      }
    ],
    note: "12월 28일(월)까지. 고흥군 SNS를 하나 팔로우하고, 네이버폼에서 올해의 고흥 콘텐츠를 4개 부문별로 하나씩 투표한 뒤 연락처를 남기면 참여 완료예요. 참여자 중 50명에게 올리브영 모바일상품권 5천 원을 주고, 4개 부문 1위를 모두 맞힌 사람 중 5명에게 투썸플레이스 스초생(R) 케이크를 줘요. 당첨자는 12월 30일(수)에 카드뉴스로 발표하고, 경품은 폼에 적은 연락처로 보내요. 1인 1회만 참여할 수 있고, 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "haitai-2027-butterring-sabre-story",
    title: "오후가 되면 떠오르는 버터링&사브레 사연공모 이벤트",
    host: "해태제과",
    url: "https://form.naver.com/response/3ZsjIwArV5r",
    prize: "매달 사브레 1박스 10명, 버터링 1박스 10명",
    deadline: "2027-02-14",
    deadlineTime: "23:59",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone",
      "address"
    ],
    tasks: [
      "폼의 '주소검색'으로 경품 받을 주소를 넣고 제출하기"
    ],
    auto: {
      questions: [
        {
          id: "story",
          label: "소중한 사람에게 특별한 오후를 선물하고 싶은 사연",
          hint: "직접 써 주세요. 예) 육아에 지친 내 절친에게 사브레와 함께 달콤한 휴식을 선물하고 싶어요!",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "해태제과 이벤트의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소. 목적: 당첨자 확인과 경품 배송. 보관: 경품 배송 후 3개월. 동의하지 않으면 경품을 받을 수 없어요."
        },
        {
          label: "해태제과식품에 개인정보를 제공하는 데 동의해요",
          detail: "제공 항목: 이름, 연락처, 주소. 목적: 경품 배송. 보관: 경품 배송 후 3개월."
        },
        {
          label: "주의 사항을 확인했어요",
          detail: "쓴 사연은 해태제과 SNS 콘텐츠로 쓰일 수 있어요. 여러 번 응모할 수 있지만 당첨은 1인 1회예요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/3ZsjIwArV5r",
        stopBeforeSubmit: true,
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: "form.nsv_survey_reply",
                text: "버터링&사브레"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "개인정보 제 3자 제공 동의"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              }
            ],
            fields: [
              {
                question: "개인정보 수집 및 이용 동의",
                value: "text:개인정보 수집 및 이용에 동의합니다."
              },
              {
                question: "개인정보 제 3자 제공 동의",
                value: "text:개인정보 제 3자 제공에 동의합니다."
              },
              {
                selector: "input[type=text][placeholder^='이름']",
                value: "profile.name"
              },
              {
                selector: "input[type=tel].nsv_survey_question_respondent_input",
                value: "profile.phone"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "form.nsv_survey_reply",
            text: "사연 작성하기"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "아래 주의 사항을 꼭 확인해 주세요"
          }
        ],
        fields: [
          {
            question: "소중한 사람에게 특별한 오후를 선물하고 싶은 사연",
            value: "answer.story"
          },
          {
            question: "아래 주의 사항을 꼭 확인해 주세요",
            value: "text:확인했습니다."
          }
        ],
        checks: [],
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 2월 14일(일)까지, 여러 번 응모할 수 있어요. 소중한 사람에게 버터링·사브레로 특별한 오후를 선물하고 싶은 사연을 쓰면 매달 20명(사브레 1박스 10명, 버터링 1박스 10명)을 뽑아요. 12월 응모분은 1월 초, 1월~2월 14일 응모분은 2월 말에 해태제과 홈페이지 당첨자 발표 게시판에 발표해요. 주소는 폼의 '주소검색'으로만 넣을 수 있어서, 자동 입력은 나머지 칸을 채운 뒤 멈춰요. 주소를 넣고 제출을 눌러 주세요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "hug-2027-vision-awareness-survey",
    title: "HUG 대국민 비전·전략 인지도 설문조사 이벤트",
    host: "주택도시보증공사(HUG)",
    url: "https://www.instagram.com/p/DhUxPJBvYf_/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScgSVZiAuQOa5H44zxdcx5tj3K1AKP8kQZYl67k1FlW9zwoCQ/viewform",
    prize: "스타벅스 아메리카노 Tall 기프티콘, 50명",
    deadline: "2027-01-08",
    announceDate: "",
    method: "survey",
    fields: [
      "instagram"
    ],
    tasks: [
      {
        text: "구글 로그인 후 설문 14문항에 답하고 인스타그램 아이디를 적어 제출",
        url: "https://docs.google.com/forms/d/e/1FAIpQLScgSVZiAuQOa5H44zxdcx5tj3K1AKP8kQZYl67k1FlW9zwoCQ/viewform"
      }
    ],
    note: "2027년 1월 8일(금)까지. HUG의 새 비전·핵심가치·전략에 대한 설문(14문항)에 답하고 인스타그램 아이디를 적으면 50명을 뽑아 스타벅스 아메리카노 Tall 기프티콘을 줘요(게시물은 1잔, 설문 폼은 2잔으로 안내). 폼은 구글 로그인이 필요하고, 공고에 매크로 참여를 막는다고 적혀 있어 직접 응모해요. 비공개 계정이면 당첨에서 빠져요. 당첨자는 2027년 1월 중 HUG 인스타그램 댓글과 DM으로 알려요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "incheon-2028-g20-cardnews-share",
    title: "G20 인천 유치 카드뉴스 소문내기(Daum 공익캠페인 이벤트 02)",
    host: "인천광역시",
    url: "https://campaign.daum-kg.net/2028g20incheon/",
    prize: "BHC 뿌링클+뿌링치즈볼+콜라 1.25L 20명, 컴포즈커피 아메리카노 200명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "캠페인 페이지 '이벤트 02'에서 소문낼 카드뉴스 하나 고르기",
        url: "https://campaign.daum-kg.net/2028g20incheon/"
      },
      "소문낼 SNS(카카오톡·페이스북·X·밴드·블로그·주소 복사) 골라 공유하고, 공유한 화면 캡처하기",
      "'이벤트 참여하기'를 눌러 이름·연락처를 적고 캡처 이미지(JPG·PNG·WEBP, 10MB 이하)를 첨부한 뒤 두 동의에 체크하고 '참여하기'"
    ],
    note: "12월 31일(목)까지. 다음(Daum) 공익캠페인 페이지에서 G20 인천 유치 카드뉴스를 블로그·카페·SNS에 공유하고, 공유한 화면 캡처를 첨부해 응모하면 추첨으로 BHC 뿌링클 세트 20명, 컴포즈커피 아메리카노 200명에게 줘요. 당첨자는 2027년 1월 8일(금) 오전 11시 캠페인 페이지에서 발표해요. 캡처 첨부가 필요해 직접 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "incheon-2028-g20-cheer-campaign",
    title: "2028 G20 정상회의 인천 유치 응원하기(Daum 공익캠페인 이벤트 01)",
    host: "인천광역시",
    url: "https://campaign.daum-kg.net/2028g20incheon/",
    prize: "신세계백화점·이마트 상품권 3만 원권 20명, 메가MGC커피 아메리카노 200명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "cheer",
          label: "G20 인천 유치 응원 메시지",
          hint: "30자 안으로 적어요(예: G20 인천유치 응원 합니다!).",
          maxLength: 30
        }
      ],
      consents: [
        {
          label: "DK비즈니스센터의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 캠페인 지원 및 민원처리. 동의하지 않으면 당첨돼도 경품을 받지 못할 수 있어요."
        },
        {
          label: "DK비즈니스센터에 개인정보 처리를 위탁하는 데 동의해요",
          detail: "수탁자: DK비즈니스센터. 목적: 캠페인 지원 및 민원처리."
        }
      ],
      recipe: {
        url: "https://campaign.daum-kg.net/2028g20incheon/",
        pages: [
          {
            form: "#event1",
            expect: [
              {
                selector: "body:not(:has(#event-entry[open])) #event1",
                text: "당신의 응원이 인천의 위대한 역사가 됩니다"
              },
              {
                selector: "#event1",
                text: "2026. 11. 16. (월) ~ 12. 31. (목)"
              }
            ],
            fields: [
              {
                selector: "#cheerMemo",
                value: "answer.cheer"
              }
            ],
            checks: [],
            next: "#btnCheerCampaign"
          }
        ],
        form: "#event-entry",
        expect: [
          {
            selector: "#event-entry[open]",
            text: "이벤트 참여자 정보"
          },
          {
            selector: "#event-entry",
            text: "개인정보 취급에 대한 동의"
          },
          {
            selector: "#event-entry",
            text: "개인정보 위탁에 대한 동의"
          },
          {
            selector: "#entry-items",
            text: "이름, 연락처"
          }
        ],
        fields: [
          {
            selector: "#entry-name",
            value: "profile.name"
          },
          {
            selector: "#entry-phone",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#entry-agree"
          },
          {
            selector: "#entry-privacy"
          },
          {
            selector: "#entry-all"
          }
        ],
        submit: ".entry-submit",
        confirm: "참여 하시겠습니까?",
        done: {
          selector: "#event-entry-confirm",
          text: "이벤트에 참여해 주셔서 감사합니다"
        }
      }
    },
    note: "12월 31일(목)까지. 다음(Daum) 공익캠페인 페이지에서 2028 G20 정상회의 인천 유치 응원 메시지를 적고 이름·연락처를 남기면, 추첨으로 신세계백화점·이마트 상품권 3만 원권 20명, 메가MGC커피 아메리카노 200명에게 줘요. 당첨자는 2027년 1월 8일(금) 오전 11시 캠페인 페이지에서 발표해요. 같은 페이지의 '카드뉴스 소문내기'(이벤트 02)는 따로 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "jihaksa-2026-santa-wish-comment",
    title: "지학사 '산타 지단이에게 소원을 말해봐!' 댓글 이벤트",
    host: "지학사",
    url: "https://www.instagram.com/p/Dgy0gBLs_g7/",
    prize: "네이버페이 5,000원권, 10명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-30",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "인스타그램 @jihaksa_official 팔로우",
        url: "https://www.instagram.com/jihaksa_official/"
      },
      {
        text: "이벤트 게시물에 2027년에 이루고 싶은 소원 댓글 남기기",
        url: "https://www.instagram.com/p/Dgy0gBLs_g7/"
      }
    ],
    note: "12월 27일(일)까지. 지학사 인스타그램을 팔로우하고 이벤트 게시물에 2027년에 이루고 싶은 소원을 댓글로 남기면 돼요. 추첨으로 10명에게 네이버페이 5,000원권을 줘요. 댓글에 친구를 태그하면 당첨 확률이 올라간대요. 당첨자는 12월 30일(수)에 개별 연락해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kbch-2026-biosafety-27-6-quiz",
    title: "웹진 <바이오세이프티> 27권 6호 바이오 퀴즈 이벤트",
    host: "한국바이오안전성정보센터(KBCH)",
    url: "https://kbchwebzine.or.kr/272",
    applyUrl: "https://form.naver.com/response/LKLgrxNgNZs",
    prize: "아메리카노 Tall 교환권, 30명(추첨)",
    deadline: "2027-01-31",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    answers: [
      {
        label: "생물 종·유전자·생태계의 다양성을 아우르는 말",
        text: "생물다양성"
      },
      {
        label: "LMO의 안전한 국가 간 이동·취급을 위한 국제 의정서",
        text: "카르타헤나의정서"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답을 '생물다양성', '카르타헤나의정서'로 적어 응모해요",
          detail: "27권 6호 '제27차 생물다양성협약 과학기술자문부속기구회의 현장 스케치' 기사에 나와요. 두 번째 문제는 LMO 위해성 평가를 다루는 카르타헤나의정서예요(나고야의정서는 이익공유를 다루는 다른 의정서예요)."
        },
        {
          label: "웹진 <바이오세이프티> 구독 신청에 동의해요",
          detail: "폼에 적은 이메일로 웹진 구독이 자동 신청돼요. 구독을 원하지 않으면 이벤트에 참여할 수 없어요."
        },
        {
          label: "한국바이오안전성정보센터의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 참여자 확인과 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)우아커뮤니케이션즈(이벤트 운영국). 항목: 이름, 연락처. 목적: 당첨자 경품 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/LKLgrxNgNZs",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "지구상에 존재하는 생명체의 다양성을 의미하며"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "유전자변형생물체의 안전한 국가 간 이동과 취급"
              }
            ],
            fields: [
              {
                question: "지구상에 존재하는 생명체의 다양성을 의미하며",
                value: "text:생물다양성"
              },
              {
                question: "유전자변형생물체의 안전한 국가 간 이동과 취급",
                value: "text:카르타헤나의정서"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "이벤트 참여를 위한 정보 입력"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            question: "개인정보 제 3자 제공 동의",
            value: "text:개인정보 제 3자 제공에 동의합니다."
          },
          {
            selector: "input[type=email].nsv_survey_question_respondent_input",
            value: "profile.email"
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 31일(일)까지. 웹진 <바이오세이프티> 27권 6호 기사에서 답을 찾는 퀴즈 2문제(정답: 생물다양성, 카르타헤나의정서)를 맞히고 이메일·이름·연락처를 남기면, 추첨으로 30명에게 아메리카노 Tall 교환권을 문자로 보내 줘요. 응모하면 그 이메일로 웹진 구독이 자동 신청돼요(구독자가 아니어도 응모하면서 구독하면 돼요). 당첨자는 2027년 2월 중 웹진 28권 1호에서 발표해요. 1인 1개만 받을 수 있어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kdemocracy-2026-sns-satisfaction-survey",
    title: "민주화운동기념관 SNS 이용 및 만족도 조사",
    host: "민주화운동기념관(민주화운동기념사업회)",
    url: "https://www.instagram.com/p/Dg_RBCwmZrz/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSex_h6fNLzxv4ZfnWXiv0Qr0eePZKA3y1cXkwRFf87que0tlg/viewform",
    prize: "네이버페이 포인트 5,000원, 50명(추첨)",
    deadline: "2026-12-30",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "인스타그램 @museum.of.korean.democracy 팔로우(비공개 계정은 추첨 제외)",
        url: "https://www.instagram.com/museum.of.korean.democracy/"
      },
      {
        text: "설문을 낸 뒤 이벤트 게시물에 '참여완료' 댓글 남기기",
        url: "https://www.instagram.com/p/Dg_RBCwmZrz/"
      },
      {
        text: "구글 폼에서 만족도 설문에 답하고 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSex_h6fNLzxv4ZfnWXiv0Qr0eePZKA3y1cXkwRFf87que0tlg/viewform"
      }
    ],
    answers: [
      {
        label: "게시물 댓글",
        text: "참여완료",
        url: "https://www.instagram.com/p/Dg_RBCwmZrz/"
      }
    ],
    note: "12월 30일(수)까지. 민주화운동기념관 인스타그램을 팔로우하고 SNS 만족도 설문에 답한 뒤, 이벤트 게시물에 '참여완료' 댓글을 남기면 돼요. 추첨으로 50명에게 네이버페이 포인트 5,000원을 줘요. 비공개 계정은 추첨에서 빠지고, 발표 때 팔로우를 취소했으면 당첨이 취소될 수 있어요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kocca-2026-ggit-vol79-survey",
    title: "글로벌 게임산업 트렌드 Vol.79 만족도 조사",
    host: "한국콘텐츠진흥원",
    url: "https://www.kocca.kr/global/2026_9%2B10/index.html",
    applyUrl: "https://www.kocca.kr/global/2026_9%2B10/survey.html",
    prize: "배달의민족 2만 원권 20명, KOCCA LED 키캡 키링 10명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "route",
          label: "〈글로벌 게임산업 트렌드〉를 접한 경로",
          hint: "",
          maxLength: 20,
          options: [
            "한국콘텐츠진흥원 홈페이지",
            "한국콘텐츠진흥원 SNS 플랫폼",
            "뉴스레터·이메일",
            "지인 추천",
            "검색",
            "기타"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "job",
          label: "직업",
          hint: "",
          maxLength: 20,
          options: [
            "학생",
            "게임업계 종사자",
            "기타 업계 종사자",
            "공공기관·연구기관",
            "기타"
          ],
          personal: true
        },
        {
          id: "timely",
          label: "시의성(최신 정보 제공) 만족도",
          hint: "10이 매우 만족, 1이 매우 불만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "usefulness",
          label: "유용성(다양한 정보 제공) 만족도",
          hint: "10이 매우 만족, 1이 매우 불만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "utility",
          label: "활용성(다양한 목적으로 활용) 만족도",
          hint: "10이 매우 만족, 1이 매우 불만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "access",
          label: "접근성 만족도",
          hint: "10이 매우 만족, 1이 매우 불만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "overall",
          label: "전반적인 만족도",
          hint: "10이 매우 만족, 1이 매우 불만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "articleSat",
          label: "기사별 만족도(12개 기사 모두 같은 점수)",
          hint: "폼은 기사마다 따로 고르게 되어 있어요. 여기서 고른 점수를 12개 기사 모두에 넣어요. 10이 매우 만족이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "articleInt",
          label: "기사별 관심도(12개 기사 모두 같은 점수)",
          hint: "여기서 고른 점수를 12개 기사 모두에 넣어요. 10이 매우 관심 있음, 1이 전혀 관심 없음이에요.",
          maxLength: 2,
          options: [
            "10",
            "9",
            "8",
            "7",
            "6",
            "5",
            "4",
            "3",
            "2",
            "1"
          ]
        },
        {
          id: "purpose",
          label: "Vol.79의 주 활용 목적",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "시장 동향 파악",
            "업무·사업 참고",
            "연구·학업",
            "개인적 관심/취미",
            "기타"
          ],
          personal: true
        },
        {
          id: "visit",
          label: "〈글로벌 게임산업 트렌드〉 방문 주기",
          hint: "",
          maxLength: 20,
          options: [
            "주 1회 이상",
            "월 1~3회",
            "격월(발간 시)",
            "거의 방문하지 않음"
          ],
          personal: true
        },
        {
          id: "wish",
          label: "〈글로벌 게임산업 트렌드〉에 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국콘텐츠진흥원의 이벤트 개인정보(휴대전화 번호) 수집에 동의해요",
          detail: "항목: 휴대전화 번호. 목적: 경품 추첨과 당첨 안내. 보관: 추첨과 경품 발송을 마치면 즉시 파기. 동의해야 경품 추첨에 들어가요. 키캡 키링 당첨자는 배송지 입력 링크를 문자로 따로 받아요."
        }
      ],
      recipe: {
        url: "https://www.kocca.kr/global/2026_9%2B10/survey.html",
        form: "#f",
        expect: [
          {
            selector: "header.hero h1",
            text: "글로벌 게임산업 트렌드 Vol.79"
          },
          {
            selector: "#evSec",
            text: "이벤트 참여 목적의 개인정보 수집에 동의하십니까?"
          },
          {
            selector: "#arts",
            text: "스팀 × 레딧 차트 분석 (2026년 8월·9월 신작 분석)"
          }
        ],
        fields: [
          {
            selector: ".q[data-k=\"q11\"]",
            value: "answer.route"
          },
          {
            selector: ".q[data-k=\"q12\"]",
            value: "answer.gender"
          },
          {
            selector: ".q[data-k=\"q13\"]",
            value: "answer.age"
          },
          {
            selector: ".q[data-k=\"q14\"]",
            value: "answer.job"
          },
          {
            selector: ".q[data-k=\"q21\"]",
            value: "answer.timely"
          },
          {
            selector: ".q[data-k=\"q22\"]",
            value: "answer.usefulness"
          },
          {
            selector: ".q[data-k=\"q23\"]",
            value: "answer.utility"
          },
          {
            selector: ".q[data-k=\"q24\"]",
            value: "answer.access"
          },
          {
            selector: ".q[data-k=\"q25\"]",
            value: "answer.overall"
          },
          {
            selector: ".art[data-i=\"0\"] .scale:has(input[name=sat0])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"0\"] .scale:has(input[name=int0])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"1\"] .scale:has(input[name=sat1])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"1\"] .scale:has(input[name=int1])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"2\"] .scale:has(input[name=sat2])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"2\"] .scale:has(input[name=int2])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"3\"] .scale:has(input[name=sat3])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"3\"] .scale:has(input[name=int3])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"4\"] .scale:has(input[name=sat4])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"4\"] .scale:has(input[name=int4])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"5\"] .scale:has(input[name=sat5])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"5\"] .scale:has(input[name=int5])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"6\"] .scale:has(input[name=sat6])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"6\"] .scale:has(input[name=int6])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"7\"] .scale:has(input[name=sat7])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"7\"] .scale:has(input[name=int7])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"8\"] .scale:has(input[name=sat8])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"8\"] .scale:has(input[name=int8])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"9\"] .scale:has(input[name=sat9])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"9\"] .scale:has(input[name=int9])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"10\"] .scale:has(input[name=sat10])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"10\"] .scale:has(input[name=int10])",
            value: "answer.articleInt"
          },
          {
            selector: ".art[data-i=\"11\"] .scale:has(input[name=sat11])",
            value: "answer.articleSat"
          },
          {
            selector: ".art[data-i=\"11\"] .scale:has(input[name=int11])",
            value: "answer.articleInt"
          },
          {
            selector: ".q[data-k=\"q51\"]",
            value: "answer.purpose"
          },
          {
            selector: ".q[data-k=\"q52\"]",
            value: "answer.visit"
          },
          {
            selector: "textarea[name=q61]",
            value: "answer.wish",
            optional: true
          },
          {
            selector: ".q[data-k=\"agree\"]",
            value: "text:동의합니다"
          },
          {
            selector: "input[name=phone]",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: "button.submit",
        done: {
          selector: "#doneMsg",
          text: "경품 추첨에 응모되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 「글로벌 게임산업 트렌드」 Vol.79 만족도 조사에 답하고 개인정보 수집에 동의한 뒤 휴대전화 번호를 남기면, 추첨으로 배달의민족 2만 원권 20명, KOCCA LED 키캡 키링 10명에게 줘요. 한 사람당 한 번만 응모할 수 있어요. 발표일은 따로 안내되지 않았고, 당첨되면 문자로 알려 줘요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kogas-2026-gas-quiz",
    title: "한국가스공사 '가스는 ○○다' 퀴즈 이벤트",
    host: "한국가스공사(KOGAS)",
    url: "https://www.instagram.com/p/DhVC8oKFvEv/",
    applyUrl: "https://form.naver.com/response/7ugj2OXSfoV",
    prize: "모바일 배달앱 상품권 1만 원권 120명(추첨)",
    deadline: "2026-12-31",
    deadlineTime: "18:00",
    announceDate: "",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "네이버에 로그인한 뒤 응모 폼에서 정답을 골라 제출",
        url: "https://form.naver.com/response/7ugj2OXSfoV"
      }
    ],
    note: "12월 31일(목) 오후 6시까지. '가스는 ○○다'에서 ○○에 어울리지 않는 말(① 온수 ② 난방 ③ 전기 ④ 없음)을 골라 네이버 폼으로 내면 추첨으로 120명에게 배달앱 상품권 1만 원권을 줘요. 네이버 로그인이 필요해 직접 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "koipa-2026-counterfeit-prevention-event",
    title: "위조상품 예방 이벤트(위조상품 감정 게임·쇼핑 습관 유형 테스트)",
    host: "지식재산처·한국지식재산보호원",
    url: "https://www.miricheck.app/",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLScxu1foz7vngWo5Lnc8kBQPL3QYOeDzvyoKMpp3FMWzRPANog/viewform",
    prize: "투썸플레이스 5,000원권(추첨, 인스타그램 경로는 100명)",
    deadline: "2026-12-27",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    target: {
      minAge: 14
    },
    tasks: [
      {
        text: "위조상품 감정 게임(정품·가품 그림에서 다른 곳 찾기) 해 보기",
        url: "https://www.miricheck.app/"
      },
      {
        text: "또는 쇼핑 습관 유형 테스트(나는 어떤 탐정?) 해 보기",
        url: "https://www.fakegood-escape.app/"
      }
    ],
    auto: {
      questions: [
        {
          id: "source",
          label: "어디에서 이벤트를 알게 되셨나요?",
          hint: "어느 쪽을 골라도 같은 응모 칸으로 이어져요.",
          maxLength: 60,
          options: [
            "지식재산처 인스타그램 (12/21(월) 오전 9시부터 참여 가능)",
            "크리에이터의 릴스·인스타툰"
          ]
        },
        {
          id: "review",
          label: "참여 소감 (20자 이상)",
          hint: "게임이나 유형 테스트에서 인상 깊었던 점, 새로 알게 된 점을 직접 적어 주세요. 20자보다 짧으면 폼이 받지 않고, 같은 내용의 반복 응모는 경품 대상에서 빠져요.",
          multiline: true,
          maxLength: 1000
        }
      ],
      consents: [
        {
          label: "만 14세 이상이에요",
          detail: "폼의 '귀하는 만 14세 이상인가요?'에 '네'로 답해요. 만 14세 이상만 응모할 수 있어요."
        },
        {
          label: "한국지식재산보호원의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의합니다.'로 답해요. 항목: 휴대폰 번호, 참여 소감. 목적: 응모 접수, 중복 응모 확인, 경품 지급 대상 확인과 발송(발송은 운영사 플락). 보관: 경품 발송이 끝날 때까지. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLScxu1foz7vngWo5Lnc8kBQPL3QYOeDzvyoKMpp3FMWzRPANog/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "[한국지식재산보호원] 위조상품 예방 이벤트"
              },
              {
                selector: "[role=listitem]",
                text: "어디에서 이벤트를 알게 되셨나요?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1940186173,\"]",
                value: "answer.source"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "추첨을 통해 100분께 투썸플레이스 5,000원권을 드립니다."
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "응모를 계속하려면 아래"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "이벤트 응모 정보 입력"
          },
          {
            selector: "[role=listitem]",
            text: "참여 소감"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1587174122,\"]",
            value: "text:네"
          },
          {
            selector: "[data-params*=\"[1547421200,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1948622640,\"]",
            value: "answer.review"
          },
          {
            selector: "[data-params*=\"[858996230,\"]",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응모가 완료되었습니다"
        }
      }
    },
    note: "12월 27일(일)까지. 지식재산처의 위조상품 감정 게임이나 쇼핑 습관 유형 테스트 중 하나를 해 보고, 인상 깊었던 점을 20자 이상 적어 응모하면 추첨으로 투썸플레이스 5,000원권을 줘요(지식재산처 인스타그램 이벤트는 100명). 만 14세 이상, 휴대폰 번호 기준 1인 1회만 응모할 수 있어요. 경품은 이벤트가 끝나고 2주 안에 보내요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "koipa-2026-sns-satisfaction-survey",
    title: "한국지식재산보호원 SNS 만족도 조사 이벤트",
    host: "한국지식재산보호원",
    url: "https://blog.naver.com/koipa_ip/224521286596",
    applyUrl: "https://naver.me/FYrZ3iEG",
    prize: "아이스 아메리카노(L) 모바일 상품권 100명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2027-01-04",
    method: "survey",
    fields: [],
    tasks: [
      {
        text: "한국지식재산보호원 공식 SNS 팔로우(인스타그램·블로그·유튜브 중)",
        url: "https://www.instagram.com/koipa_ip/"
      },
      {
        text: "네이버 로그인 후 만족도 조사 폼 작성해 제출",
        url: "https://naver.me/FYrZ3iEG"
      }
    ],
    note: "12월 27일(일)까지. 한국지식재산보호원 공식 SNS를 팔로우하고 SNS 만족도 조사 폼을 내면 추첨으로 100명에게 아이스 아메리카노(L) 모바일 상품권을 줘요. 당첨자는 2027년 1월 4일(월)에 SNS 게시물로 발표해요. 폼은 네이버 로그인이 필요해요. 여러 번 내도 한 번만 추첨에 들어가요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "korail-2026-korailtv-hype-event",
    title: "코레일TV 구독자 하이프 이벤트",
    host: "한국철도공사(코레일)",
    url: "https://www.instagram.com/p/Dg67nFOBfr_/",
    applyUrl: "https://naver.me/5ulp9ZHl",
    prize: "GS25 모바일 상품권 5천 원권 100명(추첨)",
    deadline: "2026-12-29",
    announceDate: "2026-12-30",
    method: "signup",
    fields: [],
    tasks: [
      {
        text: "유튜브 '코레일TV' 채널 구독",
        url: "https://www.youtube.com/@korail_official"
      },
      {
        text: "코레일TV 영상을 보고 아무 영상에나 '하이프' 누르기",
        url: "https://www.youtube.com/@korail_official"
      },
      "하이프를 누른 화면 캡처",
      {
        text: "네이버 로그인 후 참여 폼에 캡처를 첨부해 제출",
        url: "https://naver.me/5ulp9ZHl"
      }
    ],
    note: "12월 29일(화)까지. 코레일TV 영상을 보고 아무 영상에나 '하이프'를 누른 뒤, 그 화면을 캡처해 네이버 폼에 내면 추첨으로 100명에게 GS25 모바일 상품권 5천 원권을 줘요. 코레일TV 구독자 대상 이벤트예요. 폼은 네이버 로그인이 필요해요. 당첨자는 12월 30일(수)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "korailretail-2026-100days-thanks-event",
    title: "스토리웨이와 함께한 추억! 코레일유통 통합 100일 고객감사 이벤트",
    host: "코레일유통(스토리웨이)",
    url: "https://blog.naver.com/korailretail/224499473600",
    applyUrl: "https://form.naver.com/response/5NtdiPctgTo",
    prize: "스토리웨이플러스 포인트 총 500만P, 221명(30만P 1명, 10만P 5명, 5만P 30명, 2만P 85명, 1만P 100명)",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "코레일유통 공식 SNS 팔로우(인스타그램 @korailretail_official, 페이스북, 네이버 블로그 중 하나)",
        url: "https://www.instagram.com/korailretail_official/"
      },
      {
        text: "이벤트 게시물에 스토리웨이 이용 추억이나 통합 100일 응원 메시지를 댓글로 남기기",
        url: "https://blog.naver.com/korailretail/224499473600"
      },
      "포인트를 받으려면 2027년 1월 5일(화)까지 스토리웨이플러스 앱 가입하기"
    ],
    auto: {
      questions: [
        {
          id: "channel",
          label: "팔로우한 코레일유통 SNS 채널",
          hint: "",
          maxLength: 10,
          options: [
            "인스타그램",
            "페이스북",
            "네이버블로그"
          ],
          personal: true
        },
        {
          id: "account",
          label: "팔로우한 계정 ID",
          hint: "팔로우 확인용이에요. 위에서 고른 채널의 아이디를 적어요.",
          maxLength: 100,
          prefill: "{profile.instagram}"
        }
      ],
      consents: [
        {
          label: "이벤트 게시물에 댓글을 남겼어요",
          detail: "폼의 '이벤트 댓글 작성했나요' 질문에 O로 답해요. 댓글을 먼저 남겨 주세요."
        },
        {
          label: "코레일유통의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 포인트 지급 완료 때까지. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/5NtdiPctgTo",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "이벤트 댓글 작성했나요 OX 택1"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "계정 ID를 알려주세요"
          }
        ],
        fields: [
          {
            question: "이벤트 댓글 작성했나요",
            value: "text:O"
          },
          {
            question: "팔로우한 채널을 선택해주세요",
            value: "answer.channel"
          },
          {
            question: "계정 ID를 알려주세요",
            value: "answer.account"
          },
          {
            question: "이름을 입력해 주세요",
            value: "profile.name"
          },
          {
            question: "연락처를 입력해 주세요",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-49-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 코레일유통 공식 SNS(인스타그램·페이스북·네이버 블로그 중 하나)를 팔로우하고, 이벤트 게시물에 스토리웨이 이용 추억이나 통합 100일 응원 메시지를 댓글로 남긴 뒤 신청서를 내면 돼요. 221명에게 스토리웨이플러스 포인트(30만P 1명, 10만P 5명, 5만P 30명, 2만P 85명, 1만P 100명)를 줘요. 포인트는 2027년 1월 15일(금)에 주고, 스토리웨이플러스 앱 가입자만 받을 수 있어서 1월 5일(화)까지 앱에 가입해야 해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kotsa-ts-magazine-2026-h2-satisfaction-survey",
    title: "<TS매거진> 2026년 하반기 만족도 조사",
    host: "한국교통안전공단",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSesO5I65gNsFNRFlwjDeIJex6XRyUXTjP3SfHuaXVx3AmhFxA/viewform",
    prize: "커피 교환권, 50명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "email"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "better",
          label: "지금의 TS매거진이 이전보다 좋아졌다고 생각하나요?",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "대체로 그렇다",
            "그렇지 않다",
            "매우 그렇지 않다",
            "잘 모르겠다"
          ]
        },
        {
          id: "content",
          label: "콘텐츠(내용) 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "대체로 만족",
            "보통",
            "약간 불만족",
            "매우 불만족"
          ]
        },
        {
          id: "design",
          label: "디자인 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "대체로 만족",
            "보통",
            "약간 불만족",
            "매우 불만족"
          ]
        },
        {
          id: "event",
          label: "독자 이벤트 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "대체로 만족",
            "보통",
            "약간 불만족",
            "매우 불만족"
          ]
        },
        {
          id: "understand",
          label: "TS매거진을 읽고 공단 사업에 대한 이해도가 높아졌나요?",
          hint: "",
          maxLength: 20,
          options: [
            "매우 그렇다",
            "대체로 그렇다",
            "그렇지 않다",
            "매우 그렇지 않다",
            "잘 모르겠다"
          ]
        },
        {
          id: "webzine",
          label: "TS매거진 웹진에 대한 생각",
          hint: "",
          maxLength: 10,
          options: [
            "매우 만족",
            "대체로 만족",
            "보통",
            "약간 불만족",
            "매우 불만족"
          ]
        },
        {
          id: "topic",
          label: "더 자세히 다뤘으면 하는 콘텐츠",
          hint: "폼은 여러 개를 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "도로교통안전 사업",
            "철도안전 사업",
            "항공안전 사업",
            "모빌리티 사업",
            "자동차검사 사업",
            "자동차안전 연구",
            "교통안전 연구",
            "기타"
          ]
        },
        {
          id: "opinion",
          label: "개선되면 좋을 점 등 자유 의견",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 1000,
          optional: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "20대 이하",
            "30대 이하",
            "40대 이하",
            "50대 이하",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "email",
          label: "경품 받을 이메일 주소 (gmail 안 됨)",
          hint: "구글 정책상 gmail 주소로는 응모할 수 없대요. 네이버·다음 같은 다른 메일 주소를 직접 적어 주세요. 경품이 이메일로 와요.",
          maxLength: 100,
          personal: true
        }
      ],
      consents: [
        {
          label: "한국교통안전공단의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '예'로 답해요. 수집·이용하는 곳: 한국교통안전공단, 경성미디어그룹. 항목: 성별, 연령대, 이름, 이메일 주소. 목적: 만족도 조사 경품 발송. 보관: 경품 제공일까지. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSesO5I65gNsFNRFlwjDeIJex6XRyUXTjP3SfHuaXVx3AmhFxA/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "<TS매거진> 2026년 하반기 만족도 조사"
          },
          {
            selector: "#mG61Hd",
            text: "참여 선물_ 커피 교환권(50명)"
          },
          {
            selector: "[role=listitem]",
            text: "12. 귀하의 이메일 주소를 남겨주세요"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1736659185,\"]",
            value: "text:예"
          },
          {
            selector: "[data-params*=\"[1536650862,\"]",
            value: "answer.better"
          },
          {
            selector: "[data-params*=\"[1157895818,\"]",
            value: "answer.content"
          },
          {
            selector: "[data-params*=\"[1185376143,\"]",
            value: "answer.design"
          },
          {
            selector: "[data-params*=\"[437019305,\"]",
            value: "answer.event"
          },
          {
            selector: "[data-params*=\"[886053014,\"]",
            value: "answer.understand"
          },
          {
            selector: "[data-params*=\"[2077224296,\"]",
            value: "answer.webzine"
          },
          {
            selector: "[data-params*=\"[1952417525,\"]",
            value: "answer.topic"
          },
          {
            selector: "[data-params*=\"[120414639,\"]",
            value: "answer.opinion",
            optional: true
          },
          {
            selector: "[data-params*=\"[1749174610,\"]",
            value: "answer.gender"
          },
          {
            selector: "[data-params*=\"[774601879,\"]",
            value: "answer.age"
          },
          {
            selector: "[data-params*=\"[47946007,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1101016955,\"]",
            value: "answer.email"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 31일(목)까지. 한국교통안전공단 <TS매거진> 가을호·겨울호에 대한 만족도 설문(12문항)에 답하면 추첨으로 50명에게 커피 교환권을 줘요. 경품은 이메일로 보내는데, gmail 주소로는 응모할 수 없어서 다른 메일 주소를 직접 적어야 해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kribb-2026-dna-in-bio-live-preregister",
    title: "2026 과학문화 강연 「DNA in BIO」 유튜브 생중계 사전참석자 모집 이벤트",
    host: "한국생명공학연구원(KRIBB)",
    url: "https://events.kr/event.php?id=391",
    applyUrl: "https://form.naver.com/response/Kj0zCsQAc2g",
    prize: "네이버페이 5,000원권 50명(추첨)",
    deadline: "2026-12-28",
    deadlineTime: "09:00",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone",
      "youtube"
    ],
    tasks: [
      {
        text: "12월 28일(월) 낮 12시 30분 유튜브 생중계를 보며 신청한 닉네임으로 질문·댓글 남기기(링크는 생중계 직전 문자로 와요)",
        url: "https://www.youtube.com/@kribbadmin"
      }
    ],
    auto: {
      questions: [],
      consents: [
        {
          label: "개인정보 수집 및 이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 이벤트 참여자 확인과 당첨자 안내. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여가 제한될 수 있어요."
        },
        {
          label: "한국생명공학연구원에 개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: 한국생명공학연구원 KRIBB. 목적: 이벤트 당첨자 안내. 항목: 이름, 연락처. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/Kj0zCsQAc2g",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "성명을 입력해 주세요."
              },
              {
                selector: "form.nsv_survey_reply",
                text: "유튜브 닉네임을 입력해 주세요."
              }
            ],
            fields: [
              {
                question: "성명을 입력해 주세요.",
                value: "profile.name"
              },
              {
                question: "휴대전화 번호를 입력해 주세요.",
                value: "profile.phone"
              },
              {
                question: "유튜브 닉네임을 입력해 주세요.",
                value: "profile.youtube"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:동의합니다"
          },
          {
            question: "개인정보 제 3자 제공 동의",
            value: "text:동의합니다"
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "이벤트에 참여해주셔서 감사합니다"
        }
      }
    },
    note: "12월 28일(월) 아침 9시까지 사전 신청해요. 이름·연락처·유튜브 닉네임으로 신청한 뒤, 12월 28일(월) 낮 12시 30분 유튜브 생중계를 보며 질문이나 댓글을 남겨야 응모돼요. 신청 정보와 댓글 목록을 대조해 추첨으로 50명에게 네이버페이 5,000원권을 줘요. 당첨자는 생중계 뒤 7일 안에 발표해요. 내 정보의 유튜브 채널명은 생중계 때 댓글을 달 계정의 닉네임(또는 @핸들)으로 적어 두세요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "kspo-2026-olympic-park-venue-awareness-survey",
    title: "2026년 올림픽공원 공연장 인지도 조사",
    host: "한국체육산업개발(KSPO&CO)",
    url: "https://www.ksponco.or.kr/gallery.es?act=view&bid=0028&list_no=8124&mid=a10201020000",
    applyUrl: "https://form.naver.com/response/7hjqyk9l8hE",
    prize: "커피 쿠폰 100명(추첨)",
    deadline: "2026-12-28",
    deadlineTime: "15:00",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "region",
          label: "사는 곳",
          hint: "",
          maxLength: 10,
          options: [
            "수도권",
            "강원",
            "충청",
            "경상",
            "전라",
            "제주"
          ],
          personal: true
        },
        {
          id: "awareness",
          label: "올림픽공원 공연장을 얼마나 아나요?",
          hint: "KSPO DOME, 티켓링크라이브아레나, 올림픽홀, 우리금융아트홀 네 곳 모두 같은 답으로 넣어요.",
          maxLength: 20,
          options: [
            "들어본 적 없음",
            "이름만 들어봄",
            "위치·용도 알고 있음",
            "방문 경험 있음"
          ],
          personal: true
        },
        {
          id: "visited",
          label: "올림픽공원 공연장에 가 본 적이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "예",
            "아니오"
          ],
          personal: true
        },
        {
          id: "whyNot",
          label: "가 보지 않은 이유",
          hint: "위에서 '아니오'를 고르면 이 답을 써요. 폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "공연 정보 접할 기회 부족",
            "관심 있는 공연 부족",
            "접근성·교통 불편",
            "시설에 대한 정보 부족"
          ],
          optional: true
        },
        {
          id: "route",
          label: "올림픽공원 공연장을 알게 된 경로",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "공연 기획사 및 티켓 예매처",
            "한국체육산업개발(주) 홈페이지 및 SNS",
            "타 SNS(블로그, 유튜브 등)",
            "올림픽공원 검색 및 방문"
          ],
          personal: true
        },
        {
          id: "channel",
          label: "공연장 정보를 알리기에 가장 좋은 방법",
          hint: "",
          maxLength: 30,
          options: [
            "포털 검색",
            "SNS(인스타그램, 유튜브 등)",
            "공연 기획사 및 티켓 예매처",
            "오프라인 홍보물(현수막, 안내판 등)"
          ]
        },
        {
          id: "opinion",
          label: "공연장 환경·운영 개선 의견",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "한국체육산업개발의 개인정보 수집·활용에 동의해요",
          detail: "항목: 연락처. 목적: 경품 추첨과 발송. 동의하지 않아도 설문은 낼 수 있지만 경품 추첨에서 빠져요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/7hjqyk9l8hE",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "경품 추첨 대상 제외"
              }
            ],
            fields: [
              {
                question: "개인정보 수집 및 활용 동의",
                value: "text:동의"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "2/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "귀하의 거주지는 어떻게 되십니까?"
              }
            ],
            fields: [
              {
                question: "귀하의 연령대는 어떻게 되십니까?",
                value: "answer.age"
              },
              {
                question: "귀하의 성별은 무엇입니까?",
                value: "answer.gender"
              },
              {
                question: "귀하의 거주지는 어떻게 되십니까?",
                value: "answer.region"
              },
              {
                question: "연락처 기재",
                value: "profile.phone"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "3/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "공연장에 대해 어느정도 알고 계십니까?"
              }
            ],
            fields: [
              {
                question: "공연장에 대해 어느정도 알고 계십니까?",
                value: "answer.awareness",
                grid: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "4/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "공연장을 방문한 경험이 있으십니까?"
              }
            ],
            fields: [
              {
                question: "공연장을 방문한 경험이 있으십니까?",
                value: "answer.visited"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "5/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "방문하지 않은 이유는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "방문하지 않은 이유는 무엇입니까?",
                value: "answer.whyNot",
                optional: true
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          },
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "6/7"
              },
              {
                selector: "#nsv_page_control_next",
                text: "다음"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "공연장을 알게 된 경로는 무엇입니까?"
              }
            ],
            fields: [
              {
                question: "공연장을 알게 된 경로는 무엇입니까?",
                value: "answer.route"
              },
              {
                question: "가장 효과적일 것 같은 방법은 무엇입니까?",
                value: "answer.channel"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "7/7"
          },
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "공연장 환경 및 운영 개선에 대한 의견이 있으시면"
          }
        ],
        fields: [
          {
            question: "공연장 환경 및 운영 개선에 대한 의견이 있으시면",
            value: "answer.opinion",
            optional: true
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "더 나은 올림픽공원과 공연장을 만들기 위해"
        }
      }
    },
    note: "12월 28일(월) 오후 3시까지. 올림픽공원 공연장(KSPO DOME, 올림픽홀 등)을 얼마나 아는지 묻는 10문항 설문에 답하고 연락처를 남기면 추첨으로 100명에게 커피 쿠폰을 줘요. 공지는 공연장 방문객 대상이라고 했지만, 가 본 적 없어도 답할 수 있는 설문이에요. 개인정보 수집에 동의해야 경품 추첨에 들어가요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "logitech-2026-lift-penguin-gift",
    title: "어쩌다 펭귄 로지텍 LIFT 선물받기 이벤트",
    host: "로지텍 코리아",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdEwKFGSXiJyXzd8LtNxQbs9AMxVdlVvJldF2MKD3a02LbhGQ/viewform",
    prize: "로지텍 버티컬 마우스 LIFT, 30명",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      "구글 계정으로 로그인한 뒤 채워진 내용을 확인하고 제출하기",
      {
        text: "구글 폼에서 갖고 싶은 이유를 쓰고 제출하기(구글 로그인 필요)",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdEwKFGSXiJyXzd8LtNxQbs9AMxVdlVvJldF2MKD3a02LbhGQ/viewform"
      }
    ],
    note: "12월 31일(목)까지. 이름·연락처와 LIFT 마우스를 갖고 싶은 이유를 적어 응모하면 30명을 뽑아 로지텍 버티컬 마우스 LIFT를 줘요. 당첨자는 2027년 1월 8일(금)에 문자로 따로 알려요. 구글 로그인을 해야 응답할 수 있는 폼이라 직접 참여해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "miraeasset-2026-12-webzine-finance-quiz",
    title: "미래에셋증권 웹진 12월호 '선물 주는 금융 퀴즈'",
    host: "미래에셋증권",
    url: "https://webzine.securities.miraeasset.com/webzine2612/vol2612_event.php",
    applyUrl: "https://form.naver.com/response/HSGkut819au",
    prize: "고체탈취제 10명(정답자 중 추첨)",
    deadline: "2026-12-31",
    deadlineTime: "13:00",
    announceDate: "2027-01-04",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "address"
    ],
    tasks: [
      "네이버 폼 마지막 화면에서 '주소 검색'으로 배송지를 넣고 제출"
    ],
    answers: [
      {
        label: "'○○○○' 전략 (초성 ㅁㅅㅇㅇ)",
        text: "맥스아웃"
      }
    ],
    auto: {
      questions: [
        {
          id: "staff",
          label: "미래에셋 임직원이면 소속부서/사번",
          hint: "임직원이 아니면 비워 둬요.",
          maxLength: 100,
          optional: true,
          personal: true
        }
      ],
      consents: [
        {
          label: "미래에셋증권의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 주소(임직원은 소속부서·사번). 목적: 참여자 확인, 당첨 안내와 경품 배송. 보관: 미당첨자는 발표 후, 당첨자는 발송 후 즉시 파기. 처리 위탁: 웹진 운영대행사 디자인씨지. 퀴즈 정답 '맥스아웃'은 자동으로 넣어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/HSGkut819au",
        pages: [
          {
            form: "form.nsv_survey_reply",
            expect: [
              {
                selector: ".nsv_survey_reply_progress_bar_text",
                text: "1/2"
              },
              {
                selector: "form.nsv_survey_reply",
                text: "에 들어갈 말은 무엇일까요?"
              }
            ],
            fields: [
              {
                question: "에 들어갈 말은 무엇일까요?",
                value: "text:맥스아웃"
              }
            ],
            checks: [],
            next: "#nsv_page_control_next"
          }
        ],
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: ".nsv_survey_reply_progress_bar_text",
            text: "2/2"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "당첨 시 상품을 수령하실 '주소'를 입력해 주세요!"
          }
        ],
        fields: [
          {
            question: "개인정보 수집 및 이용 동의",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            question: "4. 이름",
            value: "profile.name"
          },
          {
            question: "연락처 (휴대 전화 번호)",
            value: "profile.phone"
          },
          {
            question: "임직원일 경우 '소속부서/사번'도",
            value: "answer.staff",
            optional: true
          }
        ],
        checks: [],
        stopBeforeSubmit: true,
        done: {
          selector: "body",
          text: "참여해주셔서 감사합니다"
        }
      }
    },
    note: "12월 31일(목) 오후 1시까지. 웹진 칼럼 <평안한 노후를 위해 그와 그녀가 사는 법>에 나온 '○○○○' 전략을 맞히는 퀴즈예요(정답: 맥스아웃). 정답자 중 10명을 추첨해 고체탈취제를 보내 줘요. 주소는 폼의 '주소 검색'으로만 넣을 수 있어서, 자동 입력은 나머지를 채운 뒤 멈춰요. 주소를 넣고 제출해 주세요. 당첨자는 2027년 1월 4일(월)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "moe-2026-shineyouth-campaign",
    title: "교육부 '청년의 오늘이 더 빛날 수 있도록' 캠페인 이벤트",
    host: "교육부·카카오(다음)",
    url: "https://campaign.daum-kg.net/shineyouth/",
    prize: "투썸플레이스 아메리카노, 100명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-31",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "개인정보 취급(수집·이용)에 동의해요 [필수]",
          detail: "수집 기관: DK비즈니스센터. 항목: 이름, 연락처. 목적: 이벤트 참여자 확인, 당첨자 선정, 모바일 기프티콘 발송. 미당첨자는 당첨자 선정 뒤, 당첨자는 기프티콘 발송 뒤 바로 파기해요."
        },
        {
          label: "개인정보 위탁에 동의해요 [필수]",
          detail: "수탁자: DK비즈니스센터. 목적: 당첨자 모바일 기프티콘 발송과 발송 관련 업무."
        }
      ],
      recipe: {
        url: "https://campaign.daum-kg.net/shineyouth/",
        pages: [
          {
            form: ".lamps",
            expect: [
              {
                selector: "body:not(.modal-open) #readStatus",
                text: "관심 있는 청년정책을 먼저 확인해 주세요."
              },
              {
                selector: "#eventPanel",
                text: "청년의 오늘을"
              }
            ],
            fields: [],
            checks: [],
            next: "button.lamp1[data-page=fund]"
          },
          {
            form: "#modalBody",
            expect: [
              {
                selector: "body.modal-open #readStatus",
                text: "관심 있는 청년정책을 먼저 확인해 주세요."
              },
              {
                selector: "#modalTitle",
                text: "장학금"
              }
            ],
            fields: [],
            checks: [],
            next: "[data-page=scholar]"
          },
          {
            form: ".modal",
            expect: [
              {
                selector: "body.modal-open #readStatus",
                text: "청년정책을 확인했어요"
              }
            ],
            fields: [],
            checks: [],
            next: "#closeModal"
          },
          {
            form: "#eventPanel",
            expect: [
              {
                selector: "body:not(.modal-open) #eventPanel:not([hidden]) #readStatus",
                text: "청년정책을 확인했어요"
              },
              {
                selector: "#eventPanel",
                text: "2026. 11. 30. ~ 12. 27."
              }
            ],
            fields: [],
            checks: [],
            next: "#participate"
          }
        ],
        form: "#youth-entry",
        expect: [
          {
            selector: "#youth-entry[open]",
            text: "참여기간: 2026. 11. 30. ~ 12. 27. / 당첨자 발표: 12. 31."
          },
          {
            selector: "#youth-entry",
            text: "개인정보 위탁에 대한 동의"
          }
        ],
        fields: [
          {
            selector: "#entry-name",
            value: "profile.name"
          },
          {
            selector: "#entry-phone",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#entry-all"
          },
          {
            selector: "#entry-agree"
          },
          {
            selector: "#entry-privacy"
          }
        ],
        submit: ".entry-submit"
      }
    },
    note: "12월 27일(일)까지. 청년정책 1가지 이상을 확인하고 이름·연락처를 남기면 추첨으로 100명에게 투썸플레이스 아메리카노를 줘요. 당첨자 발표는 12월 31일(목)이에요. 자동 응모가 정책 안내(국가장학금)를 열어 본 뒤 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "mois-2026-local-innovation-best-vote",
    title: "2026년 지방자치단체 혁신 우수사례 국민심사 투표",
    host: "행정안전부",
    url: "https://modu.go.kr/fron/jdgmn/jdgmnView.do?menu_id=393&qustnr_id=a7461c3cb5404153a79dc5da60a20b8b",
    prize: "기계식 키보드 4명, 치킨 교환권 50명, 커피 교환권 400명(참여자 중 추첨)",
    deadline: "2027-01-10",
    announceDate: "",
    method: "vote",
    fields: [],
    tasks: [
      {
        text: "모두의 광장(소통24)에 로그인하고 '투표하기'를 눌러요",
        url: "https://modu.go.kr/fron/jdgmn/jdgmnView.do?menu_id=393&qustnr_id=a7461c3cb5404153a79dc5da60a20b8b"
      },
      "50개 지자체 대표 혁신사례 중 생활에 도움이 된 사례 7건(광역 1건, 시·군·구 각 2건)을 골라 투표해요"
    ],
    note: "2027년 1월 10일(일)까지. 국민 누구나 참여할 수 있어요. 모두의 광장(소통24)에 로그인한 뒤 지자체 혁신사례 50개 중 7건(광역 1건, 시·군·구 각 2건)을 골라 투표하면 추첨으로 기계식 키보드 4명, 치킨 교환권 50명, 커피 교환권 400명에게 줘요. 로그인이 필요해 직접 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "moleg-2026-easy-legislative-notice-survey",
    title: "2026년 알기 쉬운 입법예고 만족도 조사",
    host: "법제처",
    url: "https://blog.naver.com/molegin/224526815142",
    applyUrl: "https://docs.google.com/forms/d/e/1FAIpQLSccPDL1PzMDJzkNRHQfZ01r7cyCkC8oDC97LMxNY1AkNpKQVA/viewform",
    prize: "커피 기프티콘 10명(추첨)",
    deadline: "2026-12-29",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "sat",
          label: "'알기 쉬운 입법예고' 사업에 만족하나요?",
          hint: "",
          maxLength: 10,
          options: [
            "① 매우 만족",
            "② 만족",
            "③ 보통",
            "④ 불만족",
            "⑤ 매우 불만족"
          ]
        },
        {
          id: "helpful",
          label: "매월 주요 법령안 입법예고 홍보가 일상생활에 도움이 되나요?",
          hint: "",
          maxLength: 20,
          options: [
            "① 매우 도움이 됨",
            "② 도움이 됨",
            "③ 보통",
            "④ 도움이 되지 않음",
            "⑤ 전혀 도움이 되지 않음"
          ]
        },
        {
          id: "unhelpful",
          label: "도움이 되지 않는다고 생각한 부분",
          hint: "위에서 ④나 ⑤를 골랐을 때만 써요. 비워 둬도 돼요.",
          multiline: true,
          maxLength: 1000,
          optional: true
        },
        {
          id: "criteria",
          label: "홍보할 법령안을 고를 때 가장 먼저 고려할 점",
          hint: "폼은 2개까지 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 40,
          options: [
            "제·개정 법령안의 국민 관심 정도",
            "제·개정 법령안의 사회적 파급 효과",
            "제·개정 시 국민 생활에 직접 미치는 영향",
            "제·개정의 범위(법령이 얼마나 제․개정 되는지)"
          ]
        },
        {
          id: "content",
          label: "먼저 홍보해야 할 법령안 내용",
          hint: "",
          maxLength: 40,
          options: [
            "지원 관련 내용(예: 보조금, 각종 복지제도 등)",
            "규제 관련 내용(예: 과태료 부과 등)",
            "절차 관련 내용(예: 각종 인·허가 절차 등)"
          ]
        },
        {
          id: "newName",
          label: "'알기 쉬운 입법예고'의 새 이름 제안",
          hint: "비워 둬도 돼요.",
          maxLength: 50,
          optional: true
        },
        {
          id: "opinion",
          label: "그 밖의 의견이나 개선사항",
          hint: "비워 둬도 돼요. 이름·연락처 같은 개인정보는 적지 말아 주세요.",
          multiline: true,
          maxLength: 1000,
          optional: true
        }
      ],
      consents: [
        {
          label: "법제처의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '예'로 답해요. 목적: 이벤트 참여 확인과 당첨 상품 발송. 항목: 이름, 휴대전화 번호. 보관: 경품 발송 완료 때까지. 동의하지 않으면 경품 응모가 안 돼요. 경품 응모 정보는 설문 결과와 따로 관리해요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSccPDL1PzMDJzkNRHQfZ01r7cyCkC8oDC97LMxNY1AkNpKQVA/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "2026년 알기 쉬운 입법예고 설문 조사"
              },
              {
                selector: "[role=listitem]",
                text: "귀하께서는 ‘알기 쉬운 입법예고’ 사업에 대하여 만족하십니까?"
              },
              {
                selector: "[role=listitem]",
                text: "귀하께서는 어떤 내용의 법령안이 우선적으로 홍보되어야 한다고 생각하십니까?"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[739784170,\"]",
                value: "answer.sat"
              },
              {
                selector: "[data-params*=\"[1038787315,\"]",
                value: "answer.helpful"
              },
              {
                selector: "[data-params*=\"[514456866,\"]",
                value: "answer.unhelpful",
                optional: true
              },
              {
                selector: "[data-params*=\"[342686835,\"]",
                value: "answer.criteria"
              },
              {
                selector: "[data-params*=\"[1585386411,\"]",
                value: "answer.content"
              },
              {
                selector: "[data-params*=\"[897125263,\"]",
                value: "answer.newName",
                optional: true
              },
              {
                selector: "[data-params*=\"[929527947,\"]",
                value: "answer.opinion",
                optional: true
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "이벤트 참여자 정보 수집"
          },
          {
            selector: "[role=listitem]",
            text: "휴대전화 번호를 입력해주세요"
          },
          {
            selector: "[role=listitem]",
            text: "[개인정보 수집 동의]"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[351742963,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[1105366186,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[476745270,\"]",
            value: "text:예"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 29일(화)까지. '알기 쉬운 입법예고' 만족도 설문(7문항)에 답하고 이름·휴대전화 번호를 적어 경품에 응모하면 추첨으로 10명에게 커피 기프티콘을 줘요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "mpm-2027-wepick-site-detective",
    title: "국민추천제 개편 누리집 탐정단(오류·불편 제보 이벤트)",
    host: "인사혁신처",
    url: "https://www.mpm.go.kr/mpm/comm/noti/newsNoitice/?boardId=bbs_0000000000000020&mode=view&cntId=1932",
    prize: "1만 원 상당 커피 쿠폰, 100명(추첨)",
    deadline: "2027-01-31",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "새 국민추천제 누리집을 써 보며 오류·불편한 점·개선 아이디어 찾기",
        url: "https://www.hrdb.go.kr/wepick/"
      },
      {
        text: "공지 맨 위 첨부파일 '[붙임] 국민추천제 누리집 오류찾기 이벤트 참여 서식(hwpx)' 내려받기",
        url: "https://www.mpm.go.kr/mpm/comm/noti/newsNoitice/?boardId=bbs_0000000000000020&mode=view&cntId=1932"
      },
      "서식에 제보 유형(작동 오류·이용 불편·개선 제안), 해당 화면·주소, 문제 상황, 개선 희망사항, PC·모바일, 이름·연락처, 개인정보 동의를 적기",
      "작성한 서식을 stj1999@korea.kr 로 이메일 보내기"
    ],
    note: "2027년 1월 31일(일)까지. 새로 바뀐 국민추천제 누리집(hrdb.go.kr/wepick)에서 찾은 오류나 불편한 점, 개선 의견을 공지의 첨부 서식에 적어 stj1999@korea.kr 로 이메일 보내면, 참여자 중 100명을 추첨해 1만 원 상당 커피 쿠폰을 줘요. 결과는 2027년 2월 초 국민추천제 누리집 공지로 발표해요(일정은 바뀔 수 있어요). 같은 내용을 여러 번 보내도 추첨 기회는 늘지 않고, 제보에 비밀번호·주민등록번호 같은 개인정보는 넣지 마세요. 이메일로 내는 방식이라 직접 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "newsmin-2026-awards-good-article-vote",
    title: "제11회 뉴스민 어워즈 2026 '올해의 좋은 기사' 투표",
    host: "뉴스민",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSeSlLE-1vvtmiibKz3KdaGo_nnvn5nK6UT7SMPJJo0XHsz3kw/viewform",
    prize: "커피 쿠폰 30명(추첨), 그중 10명에게 도서 「2026 KINN 리포트」 추가",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "vote",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q1a",
          label: "올해의 좋은 기사 1분기(1~3월) 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "대구 남구청, 동성커플 혼인신고 불수리···\"우리의 혼인신고는 투쟁\" ('26.3.31)",
            "TK민주노총 \"대구경북통합법안, 과로사·저임금 특례시 만들 것\" ('26.2.3)",
            "장동혁, 명절 앞두고 서문시장 찾았지만···분위기는 ‘썰렁’ ('26.2.11)",
            "[인터뷰] 대구지하철참사 23주기···백발 아버지는 ‘참사 이후’를 계속 쫓는다 ('26.2.17)",
            "[씬로이, 뚜안] ⑥ 뚜안과 함께 나아가기 ('26.2.18)"
          ]
        },
        {
          id: "q1b",
          label: "올해의 좋은 기사 1분기(1~3월) 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "[기후로운 농촌쓰레기] ④ 사람과 공간··· 물걸2리가 만든 농촌 쓰레기 해법 ('26.2.3)",
            "원동매화축제 3월 7일부터 이틀 동안 열려 ('26.2.26)",
            "한국이 미워서, 19년 만에 떠납니다 ('26.2.13)",
            "잠실구장보다 관중은 절반 수준인데 쓰레기 70% 더 많은 라이온즈파크, 왜? ('26.2.12)"
          ]
        },
        {
          id: "q2a",
          label: "올해의 좋은 기사 2분기(4~6월) 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "역대 최초 민주당 성주군의원 이강태 당선인, \"새로운 시작, 주민과 함께 의정활동 할 것\" ('26.6.4)",
            "[TK기후민심] ② 익숙한 원전, 여전히 먼 재생에너지···에너지 전환의 간극 ('26.6.16)",
            "대구시장 개표율 34.11%···김부겸 51.49%·추경호 47.46% ('26.6.4)",
            "[전국조례대잔치] ⑧ ‘좋은 조례’ 정책 제안 김부겸 포함 14명 응답···국민의힘은 회신 없어 ('26.5.27)"
          ]
        },
        {
          id: "q2b",
          label: "올해의 좋은 기사 2분기(4~6월) 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "사내 화장실서 숨진 경북행복재단 연구원···유족·동료들, \"대표 괴롭힘 때문\" ('26.6.23)",
            "김부겸엔 \"허공의 숫자\" 비판했지만···추경호 본인도 \"GRDP 200조\" 공약 ('26.5.22)",
            "역대 최초 녹색당 기초의원 당선 확실 허승규, \"지속가능한 녹색도시 안동 열 것\" ('26.6.4)"
          ]
        },
        {
          id: "q3a",
          label: "올해의 좋은 기사 3분기(7~9월) 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "[구룡포 해녀들] ① 집 앞 바다를 잃고, 남의 바다로 출근하는 날들 ('26.7.28)",
            "상신브레이크 희망퇴직 실시···직원들 \"취업규칙 동의 절차 문제\" ('26.9.10)",
            "\"김부겸이 누군데?\"에서 ‘우리의 김부겸’까지 ('26.9.27)",
            "[기본소득이 온 영양] ① 조금 덜 아끼게 됐다 ('26.9.24)",
            "2차 공공기관 이전 유치 경쟁 막올라···1차 이전이 지역에 남긴 것은? ('26.7.29)"
          ]
        },
        {
          id: "q3b",
          label: "올해의 좋은 기사 3분기(7~9월) 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "신경주대 등록금 미반환, 수술비 필요한 학생도 피해 호소···시위나서 ('26.7.27)",
            "대구시, 산하 12개 공공기관 채용 통합한다···내년 9월 첫 시험 ('26.9.22)",
            "두 번 바뀐 자격, 세 번 겹친 기관장···대구신보 ‘맞춤형’ 채용 의혹 ('26.7.20)",
            "대구백화점에 돈키호테 입점 추진? 일본 본사 \"검토 사실 없다\" ('26.8.5)"
          ]
        },
        {
          id: "q4a",
          label: "올해의 좋은 기사 4분기(10~12월) 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "[잠금해제, 10월항쟁] ③ 꽃상여 지나간 자리에, 시민들이 다시 부르는 10월항쟁 ('26.10.26)",
            "‘동성 결혼’ 배번호 달고 마라톤···평등을 향해 달리는 사람들 ('26.10.4)",
            "금속노조, 발레오전장 생산품 부품 무단 교체 의혹 제기··· \"안전 우려\" ('26.11.12)",
            "대구백화점 본점 매각 또 난항···기한 연장에도 중도금 15억 원 미납 ('26.11.6)"
          ]
        },
        {
          id: "q4b",
          label: "올해의 좋은 기사 4분기(10~12월) 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "대구시, 내년 생활임금 1만 2,479원···구·군은 도입 ‘0곳’ ('26.11.20)",
            "청도소싸움 입소검사 불합격 후 싸움소 두고 떠난 주인···나흘째 방치 ('26.10.19)",
            "상신브레이크, 일부 사무직에 4주 ‘능률향상교육’ 추진···구조조정 사전작업? ('26.10.23)"
          ]
        },
        {
          id: "cola",
          label: "올해의 좋은 칼럼 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "[결혼일기] ⑯ 그냥 너랑 사랑할래 ('26.8.12)",
            "[#053/054] 폭력의 시대에 주식 투자한다는 건 ('26.3.9)",
            "[진행형 인간] 허승규의 당선까지 ('26.6.4)",
            "[결혼일기] ② 내 여자친구는 결미새 ('26.1.28)",
            "[결혼일기] ③ 부모님은 뭐라하시든? ('26.2.11)"
          ]
        },
        {
          id: "colb",
          label: "올해의 좋은 칼럼 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "[무비053] 댐 공사로 사라질 운명의 마을은 무엇을 남길 것인가 ('26.1.26)",
            "[무비053] 2003년 대구 지하철 참사의 기록(들) ('26.2.23)",
            "[결혼일기] ① 우리, 동성결혼할 거다 ('26.1.14)",
            "[결혼일기] ⑥ 엄마, 아빠에게 쓰는 편지 ('26.3.25)",
            "[진행형 인간] 90년생 TK남 ('26.2.5)"
          ]
        },
        {
          id: "vida",
          label: "올해의 좋은 영상 1",
          hint: "후보 중 서로 다른 2개를 골라요. 폼은 정확히 2개를 골라야 받아요.",
          maxLength: 120,
          options: [
            "우리 혼인신고했어요 ('26.3.31)",
            "[180초로 보는 10월항쟁] 3부 | 항쟁, 시민에게서 이름을 얻다 ('26.10.21)",
            "[다큐민] 나의 살던 바당은 | 구룡포 해녀들, 집 앞 바다를 잃고 남의 바다로 출근하는 날들 ('26.8.4)",
            "대구경북에 진심인 사람들 : 허승규, 김성년, 황순규 ('26.5.30)",
            "비어가는 매대에 ‘메이크업’하는 홈플러스 노동자의 불안 ('26.6.25)"
          ]
        },
        {
          id: "vidb",
          label: "올해의 좋은 영상 2",
          hint: "위와 다른 것을 골라요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 120,
          options: [
            "나에게는 '최중증' 발달장애 아들이 있습니다 ('26.8.14)",
            "10년차 코웨이 방문점검원의 하루 | \"코디 없이 코웨이가 이 정도로 성장할 수 있었을까요?\" ('26.11.03)",
            "나는 '김부겸 앓이' 하는 대구 시민입니다 ('26.9.24)",
            "포항시, 성매매집결지 종사자 자활 지원 나서...\"지속적 지원 체계 필요\" ('26.11.30)"
          ]
        }
      ],
      consents: [
        {
          label: "뉴스민의 연락처 수집에 동의해요",
          detail: "폼 마지막 화면에 휴대전화 번호를 남겨요. 추첨(30명) 경품 안내에 쓰이고, 추첨과 동시에 폐기한대요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSeSlLE-1vvtmiibKz3KdaGo_nnvn5nK6UT7SMPJJo0XHsz3kw/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "제11회 뉴스민 어워즈 2026"
              },
              {
                selector: "#mG61Hd",
                text: "투표 기간: 2026. 12. 13.(일) ~ 12. 27.(일)"
              }
            ],
            fields: [],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 기사 1분기"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1973115323,\"]",
                value: "answer.q1a"
              },
              {
                selector: "[data-params*=\"[1973115323,\"]",
                value: "answer.q1b"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 기사 2분기"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[529680262,\"]",
                value: "answer.q2a"
              },
              {
                selector: "[data-params*=\"[529680262,\"]",
                value: "answer.q2b"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 기사 3분기"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[98414042,\"]",
                value: "answer.q3a"
              },
              {
                selector: "[data-params*=\"[98414042,\"]",
                value: "answer.q3b"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 기사 4분기"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[301672513,\"]",
                value: "answer.q4a"
              },
              {
                selector: "[data-params*=\"[301672513,\"]",
                value: "answer.q4b"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 칼럼"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[1319442731,\"]",
                value: "answer.cola"
              },
              {
                selector: "[data-params*=\"[1319442731,\"]",
                value: "answer.colb"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          },
          {
            form: "#mG61Hd",
            expect: [
              {
                selector: "#mG61Hd",
                text: "올해의 좋은 영상 컨텐츠"
              }
            ],
            fields: [
              {
                selector: "[data-params*=\"[911680370,\"]",
                value: "answer.vida"
              },
              {
                selector: "[data-params*=\"[911680370,\"]",
                value: "answer.vidb"
              }
            ],
            checks: [],
            next: {
              selector: "[role=button]",
              text: "다음"
            }
          }
        ],
        form: "#mG61Hd",
        expect: [
          {
            selector: "[role=listitem]",
            text: "연락처를 남겨주세요. (휴대전화)"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[2044635536,\"]",
            value: "profile.phone"
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    note: "12월 27일(일)까지. 대구·경북 지역 언론 뉴스민의 올해 기사(분기별 2개씩), 칼럼 2개, 영상 2개를 골라 투표하고 휴대전화 번호를 남기면 돼요. 추첨으로 30명에게 커피 쿠폰을 주고, 그중 10명에게는 도서 「2026 KINN 리포트」도 줘요. 결과는 12월 28일(월)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "nipa-2026-ai4all-praise-king",
    title: "'모두의 AI' 칭찬왕: 좋은 점·활용 사례 공모",
    host: "과학기술정보통신부·정보통신산업진흥원(NIPA)",
    url: "https://ai4all.go.kr/page/press/experience/praise",
    applyUrl: "https://form.naver.com/response/6Fgizf0uFa7",
    prize: "3만 원 상품권, 서비스별 50건씩 총 150건(내용 심사로 선정)",
    deadline: "2026-12-30",
    deadlineTime: "23:59",
    announceDate: "",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "'모두의 AI' 서비스(A.LL·이음큐브·톡톡박사) 중 하나를 써 보고, 물어본 질문과 AI 답변을 남겨 두기",
        url: "https://ai4all.go.kr/page/press/experience/praise"
      }
    ],
    auto: {
      questions: [
        {
          id: "service",
          label: "써 본 AI 서비스",
          hint: "서비스마다 1건씩 따로 응모할 수 있어요.",
          maxLength: 20,
          options: [
            "A.LL (SKT)",
            "이음큐브 (KT)",
            "톡톡박사 (카카오)"
          ],
          personal: true
        },
        {
          id: "point",
          label: "칭찬 포인트",
          hint: "",
          maxLength: 20,
          options: [
            "우리말 이해력",
            "한국적 맥락 이해",
            "답변 품질",
            "일상 활용"
          ]
        },
        {
          id: "prompt",
          label: "AI에게 물어본 질문(프롬프트)",
          hint: "실제로 물어본 글을 그대로 붙여 넣어요. 예) 우리 동네 노인 일자리 지원 사업을 알려줘",
          multiline: true,
          maxLength: 3000
        },
        {
          id: "answer",
          label: "AI의 답변",
          hint: "AI가 실제로 한 답을 붙여 넣어요.",
          multiline: true,
          maxLength: 5000
        },
        {
          id: "praise",
          label: "칭찬 사례",
          hint: "다른 AI와 비교해 좋았던 점, 일상에서 도움이 된 점을 직접 써 주세요. 남의 사례를 옮기면 선정에서 빠져요.",
          multiline: true,
          maxLength: 3000
        }
      ],
      consents: [
        {
          label: "개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 휴대전화번호, 응모 내용. 목적: 국민체험단 응모 접수, 우수 사례 선정, 경품 발송 안내. 보관: 운영 종료와 경품 발송 후 1개월 안에 파기."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "성명·휴대전화번호 등을 감정사·칭찬왕 운영·관리 기관에 제공해요. 동의하지 않으면 신청·선정 결과 확인이 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/6Fgizf0uFa7",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "form.nsv_survey_reply",
            text: "모두의AI 칭찬왕"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "AI에게 물어본 프롬프트"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "칭찬 사례"
          }
        ],
        fields: [
          {
            selector: "input[type=text][placeholder^='이름']",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            question: "개인정보 제3자 제공 동의",
            value: "text:동의합니다"
          },
          {
            question: "대상 AI 서비스",
            value: "answer.service"
          },
          {
            question: "칭찬포인트",
            value: "answer.point"
          },
          {
            question: "AI에게 물어본 프롬프트",
            value: "answer.prompt"
          },
          {
            question: "AI의 답변",
            value: "answer.answer"
          },
          {
            question: "칭찬 사례",
            value: "answer.praise"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-4-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 30일(수)까지. '모두의 AI'의 A.LL(SKT)·이음큐브(KT)·톡톡박사(카카오) 중 하나를 써 보고, 물어본 질문과 AI 답변, 좋았던 점을 적어 내요. 서비스마다 50건씩 총 150건을 골라 3만 원 상품권을 줘요. 서비스별로 1건씩 따로 응모할 수 있고, 사실과 다르거나 남의 사례를 옮기면 선정에서 빠져요. 선정되면 문자로 따로 알려요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "openfiscal-2027-modu-jaejeong-video-quiz",
    title: "모두의 재정! 나라살림 알려줘! 홍보 영상 시청인증 퀴즈",
    host: "기획예산처·한국재정정보원(모두의 재정)",
    url: "https://www.openfiscaldata.go.kr/op/ko/pc/UOPKOPCA03?ofdBrdId=NOTICE&ofdBrdiSeq=51627",
    applyUrl: "https://naver.me/51uVNl2w",
    prize: "5천 원 상당 경품 100명(정답자 중 추첨)",
    deadline: "2027-01-20",
    announceDate: "2027-02-03",
    method: "quiz",
    fields: [],
    tasks: [
      {
        text: "'모두의 재정' 홍보 영상 보기",
        url: "https://youtu.be/C0PoS3Oxmcg"
      },
      {
        text: "네이버 로그인 후 폼에서 영상 퀴즈 2문제에 답하고 연락처 입력",
        url: "https://naver.me/51uVNl2w"
      }
    ],
    note: "2027년 1월 20일(수)까지. 재정정보공개시스템 '모두의 재정' 홍보 영상을 보고 네이버 폼의 퀴즈 2문제를 모두 맞히면, 정답자 중 100명을 추첨해 5천 원 상당 경품을 줘요. 대한민국 국민 누구나 참여할 수 있어요. 폼은 네이버 로그인이 필요해요. 당첨자는 2월 3일(수)에 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "poscoenc-2026-remodeling-video-review",
    title: "포스코이앤씨TV 리모델링 영상 감상평 구독자 이벤트",
    host: "포스코이앤씨",
    url: "https://www.youtube.com/watch?v=VxX0Cb2WvAM",
    applyUrl: "https://forms.gle/ugxbi4ywmPFRKK4J9",
    prize: "투썸플레이스 스트로베리 초콜릿 생크림 케이크 3명, 투썸플레이스 아메리카노(R) 50명(추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-06",
    method: "comment",
    fields: [],
    tasks: [
      {
        text: "유튜브 '포스코이앤씨TV' 구독(이미 구독 중이어도 참여 가능)",
        url: "https://www.youtube.com/@helloposcoenc"
      },
      "유튜브 설정 → 공개 범위에서 '내 구독정보 모두 비공개' 체크 해제",
      {
        text: "리모델링 영상을 보고 리모델링 사업에 대해 느낀 점을 댓글로 남기기",
        url: "https://www.youtube.com/watch?v=VxX0Cb2WvAM"
      },
      "내가 남긴 댓글 화면 캡처",
      {
        text: "구글 로그인 후 응모 폼에 유튜브 닉네임·이름·전화번호를 적고 댓글 캡처를 첨부해 제출",
        url: "https://forms.gle/ugxbi4ywmPFRKK4J9"
      }
    ],
    note: "12월 31일(목)까지. 포스코이앤씨TV를 구독하고 리모델링 영상에 감상평 댓글을 남긴 뒤, 구글 폼(댓글 캡처 첨부)까지 내면 추첨으로 투썸플레이스 스초생 케이크 3명, 아메리카노(R) 50명에게 줘요. 구독정보를 공개로 바꿔야 하고, 경품을 받을 때까지 구독과 유튜브 닉네임을 유지해야 해요. 폼은 구글 로그인이 필요해요. 당첨자는 1월 6일(수) 영상 댓글 공지와 개별 연락으로 알려요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "scnu-2026-youth-culture-space-survey",
    title: "국립순천대 청년 문화공간(대학본부 앞 녹지공간) 이용 만족도 조사",
    host: "국립순천대학교 글로컬대학사업단",
    url: "https://www.scnu.ac.kr/SCNU/na/ntt/selectNttInfo.do?mi=1131&nttSn=281334194",
    applyUrl: "https://form.naver.com/response/D25PZOD6WD3",
    prize: "커피 쿠폰, 40명",
    deadline: "2026-12-31",
    deadlineTime: "23:30",
    announceDate: "",
    method: "survey",
    fields: [
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "role",
          label: "소속(구분)",
          hint: "보기에 없으면 폼에서 '기타'에 적어야 해서 직접 응모해 주세요.",
          maxLength: 20,
          options: [
            "본교 재학생/휴학생",
            "본교 교직원",
            "지역 주민",
            "일반 방문객"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "만 18세 이하",
            "만 19~29세",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "freq",
          label: "대학본부 앞 녹지공간을 접하는 빈도",
          hint: "",
          maxLength: 15,
          options: [
            "거의 매일",
            "주 2~3회",
            "주 1회",
            "월 1~2회",
            "거의 접하지 않음"
          ],
          personal: true
        },
        {
          id: "use",
          label: "이 공간을 주로 어떻게 이용하나요?",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "휴식",
            "만남·대화",
            "산책",
            "모임·동아리 등 문화활동",
            "지나가는 통로로만 이용",
            "이용한 적 없음"
          ],
          personal: true
        },
        {
          id: "q1",
          label: "주변 건물·캠퍼스 경관과 잘 어울린다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q2",
          label: "공간이 청결하게 잘 관리되고 있다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q3",
          label: "앉아서 쉴 수 있는 시설이 편안하다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q4",
          label: "보행 동선이 편리하다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q5",
          label: "누구나 부담 없이 이용할 수 있는 열린 공간이다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q6",
          label: "잠시 머물러 휴식하고 싶은 분위기이다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q7",
          label: "이용자 간 만남과 소통이 이루어지기 좋다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q8",
          label: "소규모 모임이나 문화활동을 즐기기에 적합하다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q9",
          label: "개선된 공간에 전반적으로 만족한다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "q10",
          label: "다른 사람에게 이 공간을 추천하고 싶다",
          hint: "1은 '전혀 그렇지 않다', 5는 '매우 그렇다'예요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "activity",
          label: "이 공간에서 열렸으면 하는 문화활동",
          hint: "비워 둬도 돼요. 예: 소규모 버스킹, 작품 전시, 플리마켓",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "improve",
          label: "더 개선됐으면 하는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        }
      ],
      consents: [
        {
          label: "국립순천대 글로컬대학사업단의 개인정보 수집·이용에 동의해요",
          detail: "항목: 연락처. 목적: 이벤트 당첨자 안내. 보관: 당첨자 발표 후 2주. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/D25PZOD6WD3",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "귀하의 소속(구분)은 어떻게 되십니까?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "쿠폰 수령을 위한 연락처 기입"
          }
        ],
        fields: [
          {
            question: "귀하의 소속(구분)은",
            value: "answer.role"
          },
          {
            question: "귀하의 연령대는",
            value: "answer.age"
          },
          {
            question: "대학본부 앞 녹지공간을 얼마나 자주",
            value: "answer.freq"
          },
          {
            question: "이 공간을 주로 어떻게 이용하십니까?",
            value: "answer.use"
          },
          {
            question: "주변 건물 및 캠퍼스 경관과 잘 어울린다.",
            value: "answer.q1"
          },
          {
            question: "공간이 청결하게 잘 관리되고 있다.",
            value: "answer.q2"
          },
          {
            question: "앉아서 쉴 수 있는 시설이 이용하기에 편안하다.",
            value: "answer.q3"
          },
          {
            question: "보행 동선이 편리하다.",
            value: "answer.q4"
          },
          {
            question: "누구나 부담 없이 이용할 수 있는 열린 공간이다.",
            value: "answer.q5"
          },
          {
            question: "잠시 머물러 휴식하고 싶은 분위기이다.",
            value: "answer.q6"
          },
          {
            question: "이용자 간 만남과 소통이 이루어지기 좋다.",
            value: "answer.q7"
          },
          {
            question: "소규모 모임이나 문화활동을 즐기기에 적합하다.",
            value: "answer.q8"
          },
          {
            question: "개선된 공간에 전반적으로 만족한다.",
            value: "answer.q9"
          },
          {
            question: "다른 사람에게 이 공간을 추천하고 싶다.",
            value: "answer.q10"
          },
          {
            question: "이 공간에서 열렸으면 하는 문화활동이",
            value: "answer.activity",
            optional: true
          },
          {
            question: "추가로 개선되었으면 하는 점이 있다면",
            value: "answer.improve",
            optional: true
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-19-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 밤 11시 30분까지. 국립순천대 대학본부 앞 녹지공간(청년 문화공간) 이용 만족도 설문에 답하고 연락처를 남기면 40명을 추첨해 커피 쿠폰을 줘요. 재학생·교직원뿐 아니라 지역 주민과 방문객도 참여할 수 있지만, 그 공간에 대한 평가 문항이라 가 본 적이 있어야 답하기 좋아요. 발표일은 안내에 없어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "sctc-2026-eoulling-satisfaction-survey",
    title: "2026년 세종시 공영자전거 어울링 이용만족도 조사",
    host: "세종도시교통공사",
    url: "https://m.blog.naver.com/sctc170105/224526724804",
    applyUrl: "https://form.naver.com/response/7crgoVNlsDM",
    prize: "투썸플레이스 기프티콘 5천 원, 300명",
    deadline: "2026-12-31",
    deadlineTime: "18:00",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "area",
          label: "사는 곳",
          hint: "",
          maxLength: 5,
          options: [
            "세종",
            "대전",
            "청주",
            "천안",
            "공주",
            "기타"
          ],
          personal: true
        },
        {
          id: "member",
          label: "어울링 회원 유형",
          hint: "",
          maxLength: 20,
          options: [
            "정기권(7일권 이상)",
            "일일권",
            "이응패스 회원"
          ],
          personal: true
        },
        {
          id: "freq",
          label: "어울링 이용 빈도",
          hint: "보기에 없으면 폼에서 '기타'에 적어야 해서 직접 응모해 주세요.",
          maxLength: 20,
          options: [
            "주 1~2회",
            "주 3~4회",
            "주 5회 이상",
            "주말, 공휴일만 이용"
          ],
          personal: true
        },
        {
          id: "time",
          label: "1회 이용 시간",
          hint: "",
          maxLength: 10,
          options: [
            "10분 미만",
            "20분 이내",
            "30분 이내",
            "1시간 이내",
            "1시간 이상"
          ],
          personal: true
        },
        {
          id: "purpose",
          label: "어울링을 타는 주된 목적",
          hint: "",
          maxLength: 30,
          options: [
            "통근",
            "통학(학교, 학원)",
            "생활편의",
            "취미, 운동",
            "대중교통 연계수단(버스정류장 이동용)",
            "기타(여행, 레저 등)"
          ],
          personal: true
        },
        {
          id: "sat",
          label: "어울링 전반 만족도",
          hint: "",
          maxLength: 10,
          options: [
            "매우만족",
            "만족",
            "보통",
            "불만족",
            "매우불만족"
          ]
        },
        {
          id: "kids",
          label: "꼬마어울링을 알거나 타 본 적이 있나요?",
          hint: "",
          maxLength: 30,
          options: [
            "알고 있으며, 이용한 경험이 있다.",
            "알고 있으나, 이용해본적 없다.",
            "이번 설문을 통해 처음 알았다."
          ],
          personal: true
        },
        {
          id: "kidsWill",
          label: "앞으로 꼬마어울링을 이용할 생각",
          hint: "",
          maxLength: 20,
          options: [
            "있다",
            "없다.",
            "잘모르겠다.",
            "상황에 따라 이용하겠다."
          ]
        },
        {
          id: "kidsNeed",
          label: "꼬마어울링 활성화에 가장 필요한 것",
          hint: "",
          maxLength: 30,
          options: [
            "배치 장소 및 수량 조정",
            "꼬마어울링의 특징 및 이용 대상 안내 강화",
            "이용권 구매 및 이용방식 개선",
            "자전거 크기, 무게, 조작 편의성 개선",
            "잘 모르겠다."
          ]
        },
        {
          id: "pain",
          label: "어울링을 타며 겪은 가장 큰 불편",
          hint: "보기에 없으면 폼에서 '기타'에 적어야 해서 직접 응모해 주세요.",
          maxLength: 40,
          options: [
            "출·퇴근 시간 집 앞 대여소에 어울링 수량 부족",
            "이용하려고 하는 대여소에 어울링 수량 부족(시간 무관)",
            "오류로 인한 대여·반납의 어려움",
            "자전거 정비·관리 상태",
            "이용요금이 비쌈"
          ]
        },
        {
          id: "app",
          label: "어울링 앱에서 개선이 필요한 점",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 30,
          options: [
            "회원가입방식",
            "로그인 방식",
            "앱(App) 디자인",
            "앱(App)메뉴 구성 및 배열",
            "접속속도",
            "앱(App) 접속 장애",
            "블루투스 오류로 인한 대여 반납 장애"
          ]
        },
        {
          id: "bike",
          label: "어울링 자전거에서 개선이 필요한 점",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 10,
          options: [
            "잠금장치",
            "안장",
            "페달",
            "타이어",
            "전조등",
            "벨",
            "바구니"
          ]
        },
        {
          id: "why",
          label: "고른 항목을 개선해야 하는 이유나 다른 개선 의견",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "free",
          label: "어울링에 대한 자유 의견",
          hint: "비워 둬도 돼요.",
          maxLength: 200,
          optional: true
        }
      ],
      consents: [
        {
          label: "세종도시교통공사의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처. 목적: 참여자 중 추첨으로 당첨자를 뽑고 커피쿠폰 발송. 보관: 당첨자 발표 후 1개월."
        },
        {
          label: "개인정보 제3자 제공에 동의해요",
          detail: "받는 곳: (주)엠투넷. 항목: 이름, 연락처. 목적: 추첨으로 당첨자를 뽑고 커피쿠폰 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 설문에 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/7crgoVNlsDM",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "귀하의 어울링 회원 유형은 무엇입니까?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 제 3자 제공 동의"
          }
        ],
        fields: [
          {
            question: "커피쿠폰 제공이 어려운 점 안내드립니다",
            value: "text:개인정보 수집 및 이용에 동의합니다."
          },
          {
            question: "개인정보 제 3자 제공 동의",
            value: "text:개인정보 제 3자 제공에 동의합니다."
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            question: "귀하의 성별은 무엇입니까?",
            value: "answer.gender"
          },
          {
            question: "귀하의 연령대는 어떻게 되시나요?",
            value: "answer.age"
          },
          {
            question: "귀하의 주소는 어디신가요?",
            value: "answer.area"
          },
          {
            question: "귀하의 어울링 회원 유형은 무엇입니까?",
            value: "answer.member"
          },
          {
            question: "어울링을 얼마나 자주 이용하시나요?",
            value: "answer.freq"
          },
          {
            question: "어울링을 1회 이용 시, 이용시간은",
            value: "answer.time"
          },
          {
            question: "어울링 이용의 주된 목적은 무엇인가요?",
            value: "answer.purpose"
          },
          {
            question: "어울링 서비스 이용에 전반적으로 만족하시나요?",
            value: "answer.sat"
          },
          {
            question: "꼬마어울링을 알고 있거나 이용한 경험이",
            value: "answer.kids"
          },
          {
            question: "앞으로 꼬마어울링을 이용할 의향이",
            value: "answer.kidsWill"
          },
          {
            question: "꼬마어울링 이용 활성화를 위해 가장 필요한",
            value: "answer.kidsNeed"
          },
          {
            question: "겪은 불편 중 가장 큰 불편은 무엇인가요?",
            value: "answer.pain"
          },
          {
            question: "어울링 앱 개선이 필요하다고 생각하는 점은",
            value: "answer.app"
          },
          {
            question: "어울링 자전거에 개선이 필요하다고 생각하시는 점은",
            value: "answer.bike"
          },
          {
            question: "18번에서 선택한 항목의 개선이 필요하다고",
            value: "answer.why",
            optional: true
          },
          {
            question: "어울링과 관련하여 자유롭게 의견을 적어주세요",
            value: "answer.free",
            optional: true
          }
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 오후 6시까지. 세종시 공영자전거 어울링 이용자 대상이에요(회원 유형·이용 빈도를 묻는 문항이 있어 타 본 적이 없으면 답하기 어려워요). 이용만족도 설문에 답하고 이름·연락처를 남기면 300명을 추첨해 투썸플레이스 기프티콘 5천 원을 줘요. 발표일은 안내에 없어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "sen-2026-edu4all-campaign",
    title: "「서울, 모두를 위한 기본교육」 공익캠페인 이벤트 3종",
    host: "서울특별시교육청",
    url: "https://campaign.daum-kg.net/edu4all/",
    prize: "BHC 후라이드콤보·도미노피자·뚜레쥬르 케이크 각 15명, 메가MGC·이디야·투썸 커피 각 150명(이벤트별 추첨)",
    deadline: "2026-12-31",
    announceDate: "2027-01-08",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "이벤트 01 서울교육비전 집중탐사: 빈칸 정답 키워드를 끌어다 놓고 이름·연락처 입력",
        url: "https://campaign.daum-kg.net/edu4all/"
      },
      "이벤트 02 서울교육지표 관측, 짝꿍 대공개!: 알맞은 짝꿍을 끌어다 놓거나 눌러 맞추고 이름·연락처 입력",
      "이벤트 03 5대 정책방향으로 변화, 용기있는 점프!: 궁금한 정책방향을 눌러 확인하고 이름·연락처 입력"
    ],
    note: "12월 31일(목)까지. 다음(Daum) 공익캠페인 페이지의 게임 세 가지를 각각 끝내고 이름·연락처를 남기면 이벤트마다 추첨해요. 01은 BHC 후라이드콤보+콜라 15명·메가MGC커피 세트 150명, 02는 뚜레쥬르 케이크 15명·이디야 아메리카노 150명, 03은 도미노피자+콜라 15명·투썸플레이스 아메리카노 150명이에요. 경품은 재고에 따라 바뀔 수 있어요. 당첨자는 2027년 1월 8일(금) 오전 11시 캠페인 페이지에서 발표해요. 끌어다 놓는 게임이라 직접 응모해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "snfs-2026-disability-awareness-crossword",
    title: "행복을 잇는 장애인식개선 낱말퀴즈 이벤트",
    host: "성남시장애인가족지원센터",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdnoqc7TwcwXpf78XLDqXPotdSK96dKq-gMUcMcea4jn-yl4w/viewform",
    prize: "다이소 모바일상품권 5,000원, 정답자 선착순 200명",
    deadline: "2026-12-27",
    deadlineTime: "23:59",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "q3",
          label: "낱말퀴즈 3번 정답",
          hint: "3. 대한민국 국적을 가진 사람은? 가로 3칸이고, 끝 글자가 4번(인권)의 첫 글자 '인'과 겹쳐요. 사전 풀이대로라면 '한국인'이에요.",
          maxLength: 10
        }
      ],
      consents: [
        {
          label: "낱말퀴즈 정답을 '휠체어, 수어, (3번), 인권, 권리'로 적어 응모해요",
          detail: "공고 그림의 가로세로 퀴즈를 풀어 넣어요. 1(가로 3칸) 바퀴 달린 의자 → 휠체어, 2(세로 2칸) 손짓·표정 언어 → 수어(휠체어의 '어'와 겹침), 4(세로 2칸) 누구나 누려야 할 기본 권리 → 인권, 5(가로 2칸) 정당하게 요구할 수 있는 힘·자격 → 권리(인권의 '권'과 겹침). 정답은 주최 측이 따로 공개하지 않았어요. 오답이면 선정에서 빠져요."
        },
        {
          label: "성남시장애인가족지원센터의 개인정보 수집·이용에 동의해요",
          detail: "폼의 동의 질문에 '동의합니다.'로 답해요. 항목: 성명, 휴대전화 번호. 목적: 참여 확인, 당첨자 선정, 상품권 발송. 보관: 이벤트 관련 업무가 끝날 때까지. 동의하지 않으면 참여할 수 없어요."
        }
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdnoqc7TwcwXpf78XLDqXPotdSK96dKq-gMUcMcea4jn-yl4w/viewform",
        form: "#mG61Hd",
        expect: [
          {
            selector: "#mG61Hd",
            text: "행복을 잇는 장애인식개선 낱말퀴즈 이벤트"
          },
          {
            selector: "#mG61Hd",
            text: "참여기간: 2026. 12. 21.(월) 10:00 ~ 12. 27.(일) 24:00"
          },
          {
            selector: "[role=listitem]",
            text: "3. 낱말퀴즈 1번 정답"
          },
          {
            selector: "[role=listitem]",
            text: "7. 낱말퀴즈 5번 정답"
          }
        ],
        fields: [
          {
            selector: "[data-params*=\"[1301420338,\"]",
            value: "profile.name"
          },
          {
            selector: "[data-params*=\"[336711873,\"]",
            value: "profile.phone"
          },
          {
            selector: "[data-params*=\"[1754831843,\"]",
            value: "text:휠체어"
          },
          {
            selector: "[data-params*=\"[1781059542,\"]",
            value: "text:수어"
          },
          {
            selector: "[data-params*=\"[1013492343,\"]",
            value: "answer.q3"
          },
          {
            selector: "[data-params*=\"[860704542,\"]",
            value: "text:인권"
          },
          {
            selector: "[data-params*=\"[368155826,\"]",
            value: "text:권리"
          },
          {
            selector: "[data-params*=\"[759227750,\"]",
            value: "text:동의합니다."
          }
        ],
        checks: [],
        submit: {
          selector: "[role=button]",
          text: "제출"
        },
        done: {
          selector: "body",
          text: "응답이 기록되었습니다"
        }
      }
    },
    answers: [
      {
        label: "1. 바퀴 달린 의자",
        text: "휠체어"
      },
      {
        label: "2. 손의 움직임과 표정으로 의사소통하는 언어",
        text: "수어"
      },
      {
        label: "3. 대한민국 국적을 가진 사람",
        text: "한국인"
      },
      {
        label: "4. 모든 사람이 누려야 하는 기본적인 권리",
        text: "인권"
      },
      {
        label: "5. 정당하게 요구할 수 있는 힘이나 자격",
        text: "권리"
      }
    ],
    note: "12월 27일(일) 밤 12시까지. 장애인식개선 가로세로 낱말퀴즈 5문제를 모두 맞히면 선착순 200명에게 다이소 모바일상품권 5,000원권을 줘요. 선착순이라 일찍 끝났을 수 있어요. 1인 1회만 참여할 수 있고, 상품권은 12월 29일(화)에 보내요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "songpa-2026-sns-user-survey",
    title: "2026 송파구청 SNS 이용자 설문조사",
    host: "송파구청",
    url: "https://blog.naver.com/happysongpa/224512610049",
    applyUrl: "https://forms.gle/ce5M8gvWyJwiTbZH6",
    prize: "문화상품권 1만 원권 100명, 메가커피 5천 원권 100명(추첨)",
    deadline: "2026-12-27",
    announceDate: "2026-12-28",
    method: "survey",
    fields: [],
    tasks: [
      {
        text: "송파구청 SNS 7곳(인스타그램, 유튜브, 블로그, 카카오톡 채널, 당근, 페이스북, X) 중 한 곳 이상 팔로우·구독하기",
        url: "https://blog.naver.com/happysongpa"
      },
      "팔로우·구독 중인 화면 캡처",
      {
        text: "구글 로그인 후 설문에 답하고 캡처를 첨부해 제출",
        url: "https://forms.gle/ce5M8gvWyJwiTbZH6"
      }
    ],
    note: "12월 27일(일)까지. 송파구청 SNS 한 곳 이상을 팔로우하고, 구글 폼 설문(이용 채널·만족도 등 12문항)에 답하며 팔로우 화면 캡처를 첨부하면 추첨으로 문화상품권 1만 원권 100명, 메가커피 5천 원권 100명에게 줘요. 송파구청 SNS를 즐겨 보는 누구나 참여할 수 있어요. 폼은 구글 로그인이 필요해요. 당첨자는 12월 28일(월) 송파구청 블로그에서 발표해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "soudal-korea-2027-multi-spray-quiz",
    title: "수달코리아 신제품 '멀티 스프레이' 출시 기념 퀴즈",
    host: "㈜수달코리아",
    url: "https://soudalkorea.com/",
    applyUrl: "https://form.naver.com/response/APdqZKtiNhC",
    prize: "스타벅스 모바일 상품권, 멀티 스프레이 등 108명(추첨)",
    deadline: "2027-01-08",
    deadlineTime: "23:30",
    announceDate: "",
    method: "quiz",
    fields: [
      "name",
      "phone",
      "email"
    ],
    tasks: [],
    answers: [
      {
        label: "퀴즈 정답",
        text: "멀티 스프레이"
      }
    ],
    auto: {
      questions: [
        {
          id: "usage",
          label: "멀티 스프레이를 어디에 쓸 건가요?",
          hint: "한두 문장이면 돼요(예: 자전거 체인 윤활, 녹슨 공구 손질). 적어 주면 당첨 확률이 올라간대요.",
          multiline: true,
          maxLength: 2000
        }
      ],
      consents: [
        {
          label: "정답을 '멀티 스프레이'로 적어 응모해요",
          detail: "문제의 힌트가 'OO OOOO(ㅁㅌ ㅅㅍㄹㅇ)'이고, 정답이 두 번째 질문 속에 있다고 했어요. 두 번째 질문에 '멀티 스프레이'가 나와요."
        },
        {
          label: "㈜수달코리아의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 이메일. 목적: 이벤트 진행과 당첨자 안내. 보관: 당첨자 발표 후 1년 보관 뒤 폐기. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/APdqZKtiNhC",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "수달의 신제품 이름은?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "멀티 스프레이를 어디에 사용할 예정인지"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "개인정보 수집 및 이용 동의"
          }
        ],
        fields: [
          {
            question: "수달의 신제품 이름은?",
            value: "text:멀티 스프레이"
          },
          {
            question: "멀티 스프레이를 어디에 사용할 예정인지",
            value: "answer.usage"
          },
          {
            selector: "input[type=text].nsv_survey_question_respondent_input",
            value: "profile.name"
          },
          {
            selector: "input[type=tel].nsv_survey_question_respondent_input",
            value: "profile.phone"
          },
          {
            selector: "input[type=email].nsv_survey_question_respondent_input",
            value: "profile.email"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-7-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "2027년 1월 8일(금) 밤 11시 30분까지. 신제품 이름 퀴즈(정답: 멀티 스프레이)를 맞히고 어디에 쓸지 적어 내면, 정답자 중 108명을 추첨해 스타벅스 모바일 상품권과 멀티 스프레이 등을 줘요. 사용처를 적으면 당첨 확률이 올라가요. 지난번 홈페이지 리뉴얼 퀴즈와는 다른 이벤트예요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "visitjngj-2026-sns-satisfaction-survey",
    title: "2026년 비짓전남광주 SNS 이용 만족도 조사",
    host: "광주관광공사(비짓전남광주)",
    url: "https://form.naver.com/response/4IyIhfQp9cF",
    prize: "신세계 상품권 5만 원 5명, 배달의민족 3만 원 8명, 메가커피 아이스 아메리카노 120명",
    deadline: "2026-12-31",
    deadlineTime: "10:00",
    announceDate: "",
    method: "survey",
    fields: [
      "name",
      "phone",
      "instagram"
    ],
    tasks: [
      {
        text: "비짓전남광주 인스타그램(@gwangju_city) 팔로우하고 당첨자 발표 때까지 유지하기",
        url: "https://www.instagram.com/gwangju_city/"
      }
    ],
    auto: {
      questions: [
        {
          id: "seen",
          label: "비짓전남광주 SNS 콘텐츠를 본 적이 있나요?",
          hint: "",
          maxLength: 5,
          options: [
            "예",
            "아니요"
          ],
          personal: true
        },
        {
          id: "channel",
          label: "주로 이용하는 비짓전남광주 SNS 채널",
          hint: "",
          maxLength: 10,
          options: [
            "인스타그램",
            "네이버 블로그",
            "유튜브",
            "페이스북"
          ],
          personal: true
        },
        {
          id: "freq",
          label: "비짓전남광주 SNS 콘텐츠를 확인하는 빈도",
          hint: "",
          maxLength: 15,
          options: [
            "거의 매일",
            "주 2~3회",
            "주 1회 정도",
            "월 1~3회",
            "거의 확인하지 않음"
          ],
          personal: true
        },
        {
          id: "purpose",
          label: "비짓전남광주 SNS를 주로 이용하는 목적",
          hint: "",
          maxLength: 20,
          options: [
            "관광지·여행 정보 확인",
            "맛집·카페 탐색",
            "축제·행사 정보 확인",
            "문화·예술 정보 확인",
            "여행코스 탐색",
            "SNS 이벤트 참여"
          ]
        },
        {
          id: "sat",
          label: "SNS 콘텐츠 전반 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "design",
          label: "이미지·릴스·카드뉴스 디자인 품질 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "readable",
          label: "콘텐츠 가독성과 정보 전달력 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "comm",
          label: "댓글·스토리·이벤트 등 소통 방식 만족도",
          hint: "1은 '매우 불만족', 5는 '매우 만족'이에요.",
          maxLength: 1,
          options: [
            "1",
            "2",
            "3",
            "4",
            "5"
          ]
        },
        {
          id: "interest",
          label: "가장 관심 있게 보는 콘텐츠",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "관광명소·여행지",
            "맛집·카페",
            "축제·행사",
            "전시·공연·문화예술",
            "SNS 이벤트"
          ]
        },
        {
          id: "format",
          label: "가장 선호하는 SNS 콘텐츠 형식",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "카드뉴스",
            "사진 게시물",
            "숏폼 영상 (릴스·쇼츠)",
            "롱폼 영상",
            "블로그 포스팅"
          ]
        },
        {
          id: "memory1",
          label: "가장 기억에 남는 콘텐츠(첫 번째)",
          hint: "폼에서 꼭 2개를 골라야 해요.",
          maxLength: 40,
          options: [
            "[카드뉴스] 월별 행사 한눈에 보기",
            "[카드뉴스] 축제 안내",
            "[카드뉴스] 맛집·카페",
            "[카드뉴스] 스팟·명소"
          ]
        },
        {
          id: "memory2",
          label: "가장 기억에 남는 콘텐츠(두 번째)",
          hint: "첫 번째와 다른 것으로 골라 주세요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 40,
          options: [
            "[영상] 광주상인추천 - 광상추 시리즈",
            "[영상] 광주행 시리즈",
            "[영상] AI 애니메이션으로 만나는 전남광주의 숨은 이야기",
            "[블로그] 비짓전남광주 SNS 기자단 취재 기사"
          ]
        },
        {
          id: "action",
          label: "콘텐츠를 본 뒤 해 본 행동",
          hint: "폼은 여러 개 고를 수 있어요. 여기서는 하나만 골라요.",
          maxLength: 20,
          options: [
            "소개된 장소 방문",
            "여행 일정 계획",
            "콘텐츠 저장·공유",
            "관련 정보 추가 검색",
            "특별한 행동 없음"
          ],
          personal: true
        },
        {
          id: "wish1",
          label: "더 많이 보고 싶은 콘텐츠(첫 번째)",
          hint: "폼에서 꼭 2개를 골라야 해요.",
          maxLength: 20,
          options: [
            "숨은 관광명소",
            "로컬 맛집·카페",
            "계절별 여행지"
          ]
        },
        {
          id: "wish2",
          label: "더 많이 보고 싶은 콘텐츠(두 번째)",
          hint: "첫 번째와 다른 것으로 골라 주세요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 20,
          options: [
            "체험형 관광 콘텐츠",
            "참여형 이벤트"
          ]
        },
        {
          id: "improve1",
          label: "가장 개선됐으면 하는 부분(첫 번째)",
          hint: "폼에서 꼭 2개를 골라야 해요.",
          maxLength: 20,
          options: [
            "콘텐츠 주제 다양화",
            "상세한 관광정보 제공",
            "최신 정보의 신속한 안내",
            "사진·영상·디자인 개선"
          ]
        },
        {
          id: "improve2",
          label: "가장 개선됐으면 하는 부분(두 번째)",
          hint: "첫 번째와 다른 것으로 골라 주세요. 두 칸이 겹치지 않게 보기를 반씩 나눠 뒀어요.",
          maxLength: 20,
          options: [
            "콘텐츠 업로드 확대",
            "이용자 소통 활성화",
            "현재 운영에 만족함"
          ]
        },
        {
          id: "suggest",
          label: "비짓전남광주 SNS에 바라는 점",
          hint: "비워 둬도 돼요.",
          multiline: true,
          maxLength: 2000,
          optional: true
        },
        {
          id: "region",
          label: "사는 지역",
          hint: "보기에 없는 곳(해외 등)이면 폼에서 '기타'에 적어야 해서 직접 응모해 주세요.",
          maxLength: 30,
          options: [
            "전남광주",
            "전남",
            "전북",
            "수도권 (서울·경기·인천)",
            "충청권 (대전·세종·충북·충남)",
            "영남권(부산·대구·울산·경북·경남)",
            "강원·제주"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 5,
          options: [
            "남성",
            "여성"
          ],
          personal: true
        },
        {
          id: "phoneText",
          label: "연락처",
          hint: "폼 예시처럼 010-0000-0000 꼴로 적어요.",
          maxLength: 20,
          prefill: "{phone.1}-{phone.2}-{phone.3}"
        },
        {
          id: "follow",
          label: "팔로우한 비짓전남광주 SNS 계정 정보",
          hint: "'채널 / 내 아이디' 꼴로 적어요(예: 인스타그램 / 내아이디). 발표일까지 팔로우를 유지해야 해요.",
          maxLength: 100,
          prefill: "인스타그램 / {profile.instagram}"
        }
      ],
      consents: [
        {
          label: "비짓전남광주의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 연락처, 성별, 연령, 거주지. 목적: 이벤트 진행과 당첨자 안내, 경품 발송. 보관: 당첨자 발표 후 1개월. 동의하지 않으면 참여가 제한될 수 있어요."
        }
      ],
      recipe: {
        url: "https://form.naver.com/response/4IyIhfQp9cF",
        form: "form.nsv_survey_reply",
        expect: [
          {
            selector: "#nsv_page_control_submit",
            text: "제출"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "비짓전남광주 SNS 콘텐츠를 접해보신 경험이 있으신가요?"
          },
          {
            selector: "form.nsv_survey_reply",
            text: "비짓전남광주 채널 SNS 팔로우 한 계정 정보를 입력해주세요."
          }
        ],
        fields: [
          {
            question: "SNS 콘텐츠를 접해보신 경험이 있으신가요?",
            value: "answer.seen"
          },
          {
            question: "주로 이용하시는 비짓전남광주 SNS 채널은",
            value: "answer.channel"
          },
          {
            question: "SNS 콘텐츠를 얼마나 자주 확인하시나요?",
            value: "answer.freq"
          },
          {
            question: "SNS를 주로 어떤 목적으로 이용하시나요?",
            value: "answer.purpose"
          },
          {
            question: "SNS 콘텐츠에 전반적으로 얼마나 만족하시나요?",
            value: "answer.sat"
          },
          {
            question: "카드뉴스 등의 디자인 품질에 만족하시나요?",
            value: "answer.design"
          },
          {
            question: "가독성과 정보 전달력에 대한 만족도는",
            value: "answer.readable"
          },
          {
            question: "이용자 소통 방식에 만족하시나요?",
            value: "answer.comm"
          },
          {
            question: "가장 관심 있게 보시는 콘텐츠는",
            value: "answer.interest"
          },
          {
            question: "가장 선호하는 SNS 콘텐츠 형식은",
            value: "answer.format"
          },
          {
            question: "가장 기억에 남는 콘텐츠가 있다면",
            value: "answer.memory1"
          },
          {
            question: "가장 기억에 남는 콘텐츠가 있다면",
            value: "answer.memory2"
          },
          {
            question: "어떤 행동을 하신 경험이 있으신가요?",
            value: "answer.action"
          },
          {
            question: "더 많이 보고 싶은 콘텐츠는",
            value: "answer.wish1"
          },
          {
            question: "더 많이 보고 싶은 콘텐츠는",
            value: "answer.wish2"
          },
          {
            question: "가장 개선되었으면 하는 부분은",
            value: "answer.improve1"
          },
          {
            question: "가장 개선되었으면 하는 부분은",
            value: "answer.improve2"
          },
          {
            question: "바라는 점이나 건의사항을 자유롭게",
            value: "answer.suggest",
            optional: true
          },
          {
            question: "현재 거주하고 계신 지역은",
            value: "answer.region"
          },
          {
            question: "귀하의 연령대는",
            value: "answer.age"
          },
          {
            question: "귀하의 성별은",
            value: "answer.gender"
          },
          {
            question: "귀하의 성함을 입력해주세요",
            value: "profile.name"
          },
          {
            question: "경품 발송을 위해 연락처를 입력해 주세요",
            value: "answer.phoneText"
          },
          {
            question: "SNS 팔로우 한 계정 정보를 입력해주세요",
            value: "answer.follow"
          }
        ],
        checks: [
          {
            selector: "#nsv-survey-question-personal-info-agree-v2-23-0"
          }
        ],
        submit: "#nsv_page_control_submit",
        done: {
          selector: "body",
          text: "답변이 제출되었습니다"
        }
      }
    },
    note: "12월 31일(목) 오전 10시까지. 비짓전남광주 SNS를 팔로우하고 이용 만족도 조사(22문항)에 답하면 추첨으로 신세계 상품권 5만 원(5명), 배달의민족 상품권 3만 원(8명), 메가커피 아이스 아메리카노(120명)를 줘요. 당첨자 발표일 기준으로 팔로우를 확인하니 그때까지 유지해 주세요. 발표일은 안내에 없어요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "womanbiz-2026-sheo-review-note",
    title: "한국여성경제인협회 S.H.E.O 감상노트 이벤트",
    host: "한국여성경제인협회",
    url: "https://www.youtube.com/@womanbiz/posts",
    applyUrl: "https://naver.me/FBMttuaj",
    prize: "네이버페이 5,000원 상품권 20명(추첨)",
    deadline: "2026-12-28",
    deadlineTime: "12:00",
    announceDate: "2026-12-29",
    method: "comment",
    fields: [
      "name",
      "phone"
    ],
    tasks: [
      {
        text: "한국여성경제인협회 유튜브 구독하고 '구독중' 화면 캡처",
        url: "https://www.youtube.com/@womanbiz"
      },
      {
        text: "「S.H.E.O 성공스토리」나 「현장스케치」 영상 하나에 감상평 댓글을 달고 캡처",
        url: "https://www.youtube.com/@womanbiz/videos"
      },
      {
        text: "네이버 로그인 후 설문폼에 캡처를 첨부해 제출",
        url: "https://naver.me/FBMttuaj"
      }
    ],
    note: "12월 28일(월) 낮 12시까지. 한국여성경제인협회 유튜브를 구독하고, 「S.H.E.O 성공스토리」나 「현장스케치」 영상 중 하나에 감상평 댓글을 단 뒤, 구독·댓글 캡처를 설문폼에 내면 추첨으로 20명에게 네이버페이 5,000원 상품권을 줘요. 당첨자는 12월 29일(화)에 유튜브 커뮤니티 게시물로 발표하고, 떨어진 사람에게는 따로 알리지 않아요. 1인 1회만 참여할 수 있고, 폼은 네이버 로그인이 필요해요.",
    verifiedAt: "2026-12-26"
  },
  {
    id: "samsung-2027-salefesta-alarm",
    title: "2027 삼성전자 세일 페스타 알림신청: 투썸 아메리카노 추첨",
    host: "삼성전자",
    url: "https://www.samsung.com/sec/event/2027-samsungsale/alarm/",
    prize: "투썸플레이스 아메리카노 R 모바일 상품권, 1,000명(추첨)",
    deadline: "2026-12-31",
    deadlineTime: "17:00",
    announceDate: "",
    method: "signup",
    fields: [],
    target: { minAge: 14 },
    tasks: [
      { text: "삼성닷컴에 삼성 계정으로 로그인(회원이 아니면 가입)", url: "https://www.samsung.com/sec/event/2027-samsungsale/alarm/" },
      "'알림 신청하기'를 누르고 관심 품목을 고른 뒤 동의 항목을 모두 체크하고 신청",
    ],
    note: "12월 31일(목) 오후 5시까지 삼성닷컴에서 '삼성전자 세일 페스타' 알림을 신청하면, 추첨으로 1,000명에게 투썸플레이스 아메리카노 R 모바일 상품권을 줘요. 구매하지 않아도 돼요. 당첨자 발표는 따로 없고 2027년 2월 18일(목)부터 순차로 보내요. 삼성닷컴 회원만 참여할 수 있고(만 14세 이상), 개인정보 수집·이용, 마케팅 활용, 광고성 정보 수신에 모두 동의해야 경품 대상이 돼요. 신청하면 세일 기간 동안 광고 알림톡이 와요. 알림 신청 뒤 1월에 300만 원 이상 사면 올리브영 상품권을 주는 선착순 혜택도 따로 있어요.",
    verifiedAt: "2026-12-28",
  },
  {
    id: "bravo-2027-yojeummal-quiz-1",
    title: "브라보 마이 라이프 '요즘말 능력고사 1탄, 나는 몇 점?'",
    host: "브라보 마이 라이프(이투데이피엔씨)",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdiSTxQnnhkIXU3uq_OpbLplxnTb5DFetv1thHoOKIOplbnXQ/viewform",
    prize: "커피 쿠폰(응모자 중 추첨)",
    deadline: "2027-01-15",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone", "email"],
    tasks: [],
    auto: {
      questions: [
        { id: "age", label: "연령대", hint: "답하지 않아도 돼요.", maxLength: 10, options: ["50대 이하", "60대", "70대", "80대 이상"], personal: true, optional: true },
      ],
      consents: [
        {
          label: "신조어 퀴즈 15문제를 정답으로 골라 응모해요",
          detail: "만반잘부, 갓생, 별다줄, 아보하, 꾸안꾸, 막나귀, 쌉가능, 젬민이, 헬시플레저, 국룰, 슬세권, 유대인, 세이브케이션, 파라소셜, 야르바이트의 뜻이에요. 점수와 상관없이 응모자 중에서 뽑아요.",
        },
        {
          label: "선물 이벤트에 응모하고 브라보 마이 라이프의 개인정보 수집·이용에 동의해요",
          detail: "항목: 성명, 휴대전화 번호, 이메일. 당첨자 선정과 모바일 경품 발송에 쓰고, 발송이 끝나면 30일 안에 파기해요. 마케팅 정보 수신은 '동의하지 않습니다'로 답해요(거부해도 응모돼요).",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSdiSTxQnnhkIXU3uq_OpbLplxnTb5DFetv1thHoOKIOplbnXQ/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "만반잘부" }],
            fields: [
              { selector: '[data-params*="[1242591388,"]', value: "answer.age", optional: true },
              { selector: '[data-params*="[1824337099,"]', value: "text:만나서 반갑고 잘 부탁한다" },
              { selector: '[data-params*="[441103819,"]', value: "text:계획을 세우고 부지런하게 생활한다" },
              { selector: '[data-params*="[70263815,"]', value: "text:별것을 다 줄인다" },
              { selector: '[data-params*="[1265347940,"]', value: "text:아주 보통의 하루" },
              { selector: '[data-params*="[1019384822,"]', value: "text:편안해 보이지만 은근히 신경 쓴 옷차림" },
              { selector: '[data-params*="[560338248,"]', value: "text:막나귀" },
              { selector: '[data-params*="[339540106,"]', value: "text:충분히 가능하다" },
              { selector: '[data-params*="[238205165,"]', value: "text:젬민이" },
              { selector: '[data-params*="[1361099019,"]', value: "text:헬시플레저" },
              { selector: '[data-params*="[1972052904,"]', value: "text:많은 사람이 당연하게 여기는 방식" },
              { selector: '[data-params*="[30161825,"]', value: "text:집 근처에 병원·마트·공원 등이 모여 있어 편하게 다닐 수 있는 동네" },
              { selector: '[data-params*="[1952469856,"]', value: "text:유튜브에서 영화의 줄거리와 결말을 요약한 영상만 찾아보는 사람" },
              { selector: '[data-params*="[942337575,"]', value: "text:성수기를 피해 가까운 지역으로 떠나고, 할인 숙박권을 이용해 여행비를 줄였다." },
              { selector: '[data-params*="[1797145769,"]', value: "text:좋아하는 가수의 방송과 영상을 꾸준히 보며 그를 가족처럼 친근하게 느낀다." },
              { selector: '[data-params*="[1897019637,"]', value: "text:야르바이트" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "선물 이벤트에 응모하시겠습니까?" }],
            fields: [{ selector: '[data-params*="[557970877,"]', value: "text:네, 응모하겠습니다." }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "개인정보 수집·이용에 동의하십니까?" }],
            fields: [{ selector: '[data-params*="[902620084,"]', value: "text:동의합니다." }],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "[role=listitem]", text: "마케팅 목적의 개인정보 수집" }],
        fields: [
          { selector: '[data-params*="[2037510121,"]', value: "text:동의하지 않습니다." },
          { selector: '[data-params*="[1519442147,"]', value: "profile.name" },
          { selector: '[data-params*="[1042878455,"]', value: "profile.phone" },
          { selector: '[data-params*="[1590573724,"]', value: "profile.email" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "참여해주셔서 감사합니다" },
      },
    },
    note: "2027년 1월 15일(금)까지 신조어 퀴즈 15문제를 풀고 선물 이벤트에 응모하면, 점수와 상관없이 응모자 중 추첨으로 커피 쿠폰을 줘요(인원은 공개하지 않았어요). 당첨자는 이벤트가 끝난 뒤 개별로 연락해요. 응모는 구글 폼에서 하고 로그인은 필요 없어요. 폼에는 마감이 '1월 15일(화)'로 적혀 있지만 1월 15일은 금요일이에요.",
    verifiedAt: "2026-12-29",
  },
  {
    id: "daegu-weekly-quiz-385",
    title: "대구광역시 금주의 퀴즈 제385회",
    host: "대구광역시",
    url: "https://www.daegu.go.kr/front/quiz/responseQuiz.do?round=385",
    prize: "모바일 상품권, 10명 (지난 회 당첨자 수 기준)",
    deadline: "2027-01-03",
    announceDate: "2027-01-04",
    method: "quiz",
    fields: [
      "name",
      "phone"
    ],
    tasks: [],
    auto: {
      questions: [
        {
          id: "gender",
          label: "성별",
          hint: "",
          maxLength: 2,
          options: [
            "남",
            "여"
          ],
          personal: true
        },
        {
          id: "age",
          label: "연령대",
          hint: "",
          maxLength: 10,
          options: [
            "10대",
            "20대",
            "30대",
            "40대",
            "50대",
            "60대 이상"
          ],
          personal: true
        },
        {
          id: "area",
          label: "사는 지역",
          hint: "대구가 아니면 '기타'를 골라 주세요.",
          maxLength: 10,
          options: [
            "중구",
            "동구",
            "서구",
            "남구",
            "북구",
            "수성구",
            "달서구",
            "달성군",
            "군위군",
            "기타"
          ],
          personal: true
        }
      ],
      consents: [
        {
          label: "정답 '패스'로 응모해요",
          detail: "힌트로 걸린 대구시 뉴스룸 기사 제목이 「교통비 부담은 더 낮추고 이용 편의는 높이고… 대구형 대중교통요금 할인제 'D-패스', 2027년 3월 시행」이에요."
        },
        {
          label: "대구광역시의 개인정보 수집·이용에 동의해요",
          detail: "목적: 서비스 제고, 당첨자 상품권 발송. 항목: 성명, 성별, 연령, 휴대폰번호, 거주지역. 보관: 글 등록일로부터 2년. 동의하지 않으면 응모할 수 없어요."
        }
      ],
      recipe: {
        form: "#daeguQuizRespVO",
        expect: [
          {
            selector: ".quiz_area .title",
            text: "제385회"
          },
          {
            selector: ".quiz_area .title",
            text: "D-○○"
          },
          {
            selector: "#daeguQuizRespVO",
            text: "개인정보 수집·이용 동의서"
          }
        ],
        fields: [
          {
            selector: "#answer",
            value: "text:패스"
          },
          {
            selector: "#respName",
            value: "profile.name"
          },
          {
            selector: ".form_group:has(#respGender1)",
            value: "answer.gender"
          },
          {
            selector: ".form_group:has(#respAges1)",
            value: "answer.age"
          },
          {
            selector: "#respMobile1",
            value: "phone.1"
          },
          {
            selector: "#respMobile2",
            value: "phone.2"
          },
          {
            selector: "#respMobile3",
            value: "phone.3"
          },
          {
            selector: ".form_group:has(#respAddress1)",
            value: "answer.area"
          }
        ],
        checks: [
          {
            selector: "#agree_y"
          }
        ],
        submit: "button.btn_quiz"
      }
    },
    answers: [
      {
        label: "D-○○",
        text: "패스"
      }
    ],
    note: "2027년 1월 3일(일)까지. 정답자 중 추첨으로 모바일 상품권을 줘요(지난 회는 10명). 당첨자는 1월 4일(월) 이 페이지에 올리고 문자로 알려 줘요. 한 해에 3번까지만 당첨될 수 있어요.",
    verifiedAt: "2026-12-29"
  },
  {
    id: "seoulspc-2026-top10-news-vote",
    title: "2026 서울시자살예방센터 10대 뉴스 | 올해의 사업 투표",
    host: "서울시자살예방센터",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSfIR2Hm-96_bVvwb2W-jGJmISWN6AexELEpkPXLco07bxhaMw/viewform",
    prize: "5,000원 상당 기프티콘, 100명(추첨)",
    deadline: "2026-12-31",
    announceDate: "",
    method: "vote",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [
        { id: "yeongyeol", label: "1. 연결상: 도움이 필요한 시민을 상담·치료·전문기관으로 빠르게 이어 준 사업", hint: "", maxLength: 80, options: ["[AI 챗봇 '마음이'] 24시간 언제든 마음 이야기를 나누고 상담기관을 안내받는 AI 챗봇", "[청년층 치료비 지원사업] 위기를 겪은 청년이 치료와 회복을 이어가도록 치료비를 지원"] },
        { id: "baeum", label: "2. 배움상: 위기의 신호를 놓치지 않도록 교육과 지침으로 현장의 대응력을 키운 사업", hint: "", maxLength: 80, options: ["[청소년 생명지킴이 지역안전망 구축] 위기 청소년을 빠르게 도움으로 잇는 체계와 위기 개입 가이드라인 발간", "[자치구 실무자 교육지원사업] 현장 실무자 80명이 함께한 심화교육 3개 과정"] },
        { id: "gyeot", label: "3. 곁상: 자살유족이 글과 노래로 마음을 나누며 회복해 갈 수 있도록 함께한 사업", hint: "", maxLength: 80, options: ["[자작나무 글쓰기 모임 발간집] 유족 작가 10명이 글로 마음을 나눈 문집 『자작나무숲 이야기』", "[합창곡 인식개선] 유족 합창단이 직접 가사를 쓴 노래 「괜찮아」 발표와 공연"] },
        { id: "hyeomnyeok", label: "4. 협력상: 의료·경제·복지 기관과 손잡고 지역의 생명안전망을 넓힌 사업", hint: "", maxLength: 80, options: ["[1차 의료기관 협력 생명이음청진기] 동네 병·의원에서 마음건강을 살피고 지역 전문기관과 연결", "[생명존중안심마을] 경제·금융·복지·고용 분야 6개 기관과 손잡고 마음건강까지 살핀 협력"] },
        { id: "donghaeng", label: "5. 동행상: 시민이 직접 참여해 이웃과 또래의 마음을 함께 살핀 사업", hint: "", maxLength: 80, options: ["[시민상담사 기반 실시간 채팅상담 '이음톡'] 교육받은 시민상담사가 카카오톡으로 고민을 들은 채팅상담", "[청년 자살예방 사업] 청년 서포터즈가 모니터링단·홍보단·마음리스너단으로 함께한 자살예방 활동"] },
      ],
      consents: [
        {
          label: "서울시자살예방센터의 개인정보 수집·이용에 동의해요",
          detail: "목적: 투표 이벤트 경품 추첨과 기프티콘 발송. 항목: 이름, 휴대전화번호. 기프티콘 발송이 끝나고 10일 뒤 파기해요.",
        },
      ],
      recipe: {
        url: "https://docs.google.com/forms/d/e/1FAIpQLSfIR2Hm-96_bVvwb2W-jGJmISWN6AexELEpkPXLco07bxhaMw/viewform",
        pages: [
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "이벤트 안내 포스터" }],
            fields: [],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
          {
            form: "#mG61Hd",
            expect: [{ selector: "[role=listitem]", text: "1. 연결상" }],
            fields: [
              { selector: '[data-params*="[1317902486,"]', value: "answer.yeongyeol" },
              { selector: '[data-params*="[1596492418,"]', value: "answer.baeum" },
              { selector: '[data-params*="[1177318025,"]', value: "answer.gyeot" },
              { selector: '[data-params*="[1308154573,"]', value: "answer.hyeomnyeok" },
              { selector: '[data-params*="[246279184,"]', value: "answer.donghaeng" },
            ],
            checks: [],
            next: { selector: "[role=button]", text: "다음" },
          },
        ],
        form: "#mG61Hd",
        expect: [{ selector: "[role=listitem]", text: "개인정보 수집·이용 동의" }],
        fields: [
          { selector: '[data-params*="[3394028,"]', value: "text:동의합니다" },
          { selector: '[data-params*="[1356969223,"]', value: "profile.name" },
          { selector: '[data-params*="[1473952213,"]', value: "profile.phone" },
        ],
        checks: [],
        submit: { selector: "[role=button]", text: "제출" },
        done: { selector: "body", text: "소중한 한 표, 잘 받았습니다" },
      },
    },
    note: "12월 31일(목)까지 5개 부문마다 가장 의미 있는 자살예방 사업에 한 표씩 보내면, 참여자 중 추첨으로 100명에게 5,000원 상당 기프티콘을 줘요. 결과는 웹진 SIGNAL 1월호에 싣고, 당첨자에게는 1월 중 문자로 알려요. 정답은 없고 1분쯤 걸려요. 1인 1회만 응모할 수 있어요.",
    verifiedAt: "2026-12-29",
  },
  {
    id: "kca-media-issue-trend-77-quiz",
    title: "《미디어 이슈&트렌드》 77호 독자 퀴즈 이벤트",
    host: "한국방송통신전파진흥원",
    url: "https://www.kca.kr/Media_Issue_Trend/vol77/event.html",
    applyUrl: "https://form.naver.com/response/6WbAiHeF2vl",
    prize: "메가MGC커피 아메리카노 모바일쿠폰, 100명(정답자 중 추첨)",
    deadline: "2027-01-31",
    announceDate: "",
    method: "quiz",
    fields: ["name", "phone"],
    tasks: [],
    auto: {
      questions: [],
      consents: [
        {
          label: "정답 'NAB'로 응모해요",
          detail: "77호 현장리포트 「NAB쇼 뉴욕 2026 참관기」에 '전미방송협회(NAB)가 주최한 NAB쇼 뉴욕 2026이 10월 21~22일 뉴욕 재비츠센터에서 열렸다'라고 나와요.",
        },
        {
          label: "한국방송통신전파진흥원의 개인정보 수집·이용에 동의해요",
          detail: "항목: 이름, 이메일, 연락처. 목적: 웹진 이벤트 상품 지급. 당첨자 발표 후 1개월 보관하고 폐기해요. 폼의 동의 칸은 직접 체크하고 제출해 주세요.",
        },
      ],
      recipe: {
        url: "https://form.naver.com/response/6WbAiHeF2vl",
        stopBeforeSubmit: true,
        form: "form.nsv_survey_reply",
        expect: [
          { selector: "#nsv_page_control_submit", text: "제출" },
          { selector: "form.nsv_survey_reply", text: "퀴즈 이벤트의 정답을 적어주세요" },
          { selector: "form.nsv_survey_reply", text: "개인정보 수집 및 이용 동의" },
        ],
        fields: [
          { question: "퀴즈 이벤트의 정답을 적어주세요", value: "text:NAB" },
          { selector: "input[type=text].nsv_survey_question_respondent_input", value: "profile.name" },
          { selector: "input[type=tel].nsv_survey_question_respondent_input", value: "profile.phone" },
        ],
        checks: [],
        submit: "#nsv_page_control_submit",
        done: { selector: "body", text: "답변이 제출되었습니다" },
      },
    },
    answers: [{ label: "■■■쇼 뉴욕 2026", text: "NAB" }],
    note: "2027년 1월 31일(일)까지. 웹진 77호 현장리포트에서 낸 빈칸 퀴즈를 맞히면 정답자 중 추첨으로 100명에게 메가MGC커피 아메리카노 쿠폰을 줘요. 당첨자는 78호 웹진에 발표해요. 응모는 네이버 폼에서 하고 로그인은 필요 없어요. 앱이 정답과 내 정보를 채우면, 개인정보 동의를 체크하고 제출만 하면 돼요(폼 질문에는 '76호'라고 잘못 적혀 있지만 77호 이벤트예요).",
    verifiedAt: "2026-12-29",
  },
  {
    id: "lge-gram-pro-ai-2027-quiz",
    title: "LG gram Pro AI 2027 사전 퀴즈 이벤트",
    host: "LG전자",
    url: "https://www.lge.co.kr/benefits/exhibitions/detail-PE01070001",
    prize: "투썸플레이스 아메리카노 R, 100명(추첨)",
    deadline: "2027-01-04",
    announceDate: "2027-01-31",
    method: "quiz",
    fields: [],
    target: { minAge: 14 },
    tasks: [
      { text: "LGE.COM에 로그인(회원이 아니면 가입)", url: "https://www.lge.co.kr/benefits/exhibitions/detail-PE01070001" },
      "페이지 아래 'LG gram Pro AI 2027 사전 퀴즈 이벤트'에 정답 990을 적고 '정답 제출하기'를 누른 뒤 개인정보 수집·이용에 동의하고 참여",
    ],
    answers: [{ label: "국내 최초 16형 ??? g", text: "990" }],
    note: "2027년 1월 4일(월)까지. 국내 최초 16형 LG gram Pro AI 2027의 무게를 맞히면 추첨으로 100명에게 투썸플레이스 아메리카노 R을 줘요. 정답은 페이지 위 배너에 나온 '16형 990g'의 990이에요. 당첨자는 1월 31일(일) LGE.COM 당첨자 발표에 올리고 한 달 안에 보내요. LGE.COM 회원만 참여할 수 있고(만 14세 이상), 회원 정보의 휴대전화번호로 응모돼요. 1인 1회이고 카카오톡으로 공유하면 최대 5번 더 응모할 수 있어요.",
    verifiedAt: "2026-12-29",
  },
];
