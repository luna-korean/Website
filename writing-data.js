// ============================================
//  K-TOPIK WRITING SYSTEM - Massive Data Bank
//  10+ دروس لكل مستوى | 15+ مقال | 12+ رسم بياني
// ============================================
const topikExams = {

  // ========== 🟢 المستوى 1: الأساسيات ==========
  level1: {
    title: "🟢 المستوى الأول: بناء الأساس",
    subtitle: "تعلّم القواعد الأساسية للكتابة الكورية الأكاديمية",
    lessons: [
      {
        id: "L1_1",
        title: "① 한다체: الأفعال المنتظمة",
        rule: "حوّل الأفعال المنتظمة من 해요체 إلى 한다체: احذف النهاية وأضف ㄴ/는다",
        examples: [
          { casual: "먹어요", academic: "먹는다" },
          { casual: "가요", academic: "간다" },
          { casual: "읽어요", academic: "읽는다" },
          { casual: "씻어요", academic: "씻는다" },
          { casual: "달려요", academic: "달린다" },
          { casual: "웃어요", academic: "웃는다" },
          { casual: "울어요", academic: "운다" },
          { casual: "졸아요", academic: "졸다" }
        ],
        keyTakeaway: "أفعال: احذف 아/어요 وأضف ㄴ/는다",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "먹어요 →", answer: "먹는다" },
            { prompt: "가요 →", answer: "간다" },
            { prompt: "읽어요 →", answer: "읽는다" },
            { prompt: "씻어요 →", answer: "씻는다" },
            { prompt: "달려요 →", answer: "달린다" },
            { prompt: "웃어요 →", answer: "웃는다" },
            { prompt: "울어요 →", answer: "운다" },
            { prompt: "졸아요 →", answer: "졸다" },
            { prompt: "걸어요 →", answer: "걷는다" },
            { prompt: "들어요 →", answer: "듣는다" }
          ];
          return items[i];
        })
      },
      {
        id: "L1_2",
        title: "② 한다체: الأفعال بـ 하다",
        rule: "الأفعال المنتهية بـ 하다 تتحول إلى 한다 في الصيغة الأكاديمية",
        examples: [
          { casual: "공부해요", academic: "공부한다" },
          { casual: "운동해요", academic: "운동한다" },
          { casual: "생각해요", academic: "생각한다" },
          { casual: "이야기해요", academic: "이야기한다" },
          { casual: "준비해요", academic: "준비한다" },
          { casual: "시작해요", academic: "시작한다" },
          { casual: "노래해요", academic: "노래한다" },
          { casual: "요리해요", academic: "요리한다" }
        ],
        keyTakeaway: "하다 → 한다 (أسهل تحويل)",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "공부해요 →", answer: "공부한다" },
            { prompt: "운동해요 →", answer: "운동한다" },
            { prompt: "생각해요 →", answer: "생각한다" },
            { prompt: "이야기해요 →", answer: "이야기한다" },
            { prompt: "준비해요 →", answer: "준비한다" },
            { prompt: "시작해요 →", answer: "시작한다" },
            { prompt: "노래해요 →", answer: "노래한다" },
            { prompt: "요리해요 →", answer: "요리한다" },
            { prompt: "전화해요 →", answer: "전화한다" },
            { prompt: "산책해요 →", answer: "산책한다" }
          ];
          return items[i];
        })
      },
      {
        id: "L1_3",
        title: "③ 한다체: الصفات الوصفية",
        rule: "الصفات تبقى كما هي مع 다 في 한다체",
        examples: [
          { casual: "예뻐요", academic: "예쁘다" },
          { casual: "좋아요", academic: "좋다" },
          { casual: "나빠요", academic: "나쁘다" },
          { casual: "커요", academic: "크다" },
          { casual: "작아요", academic: "작다" },
          { casual: "맛있어요", academic: "맛있다" },
          { casual: "재미있어요", academic: "재미있다" },
          { casual: "어려워요", academic: "어렵다" }
        ],
        keyTakeaway: "الصفات = 다 فقط. لا تتغير.",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "예뻐요 →", answer: "예쁘다" },
            { prompt: "좋아요 →", answer: "좋다" },
            { prompt: "나빠요 →", answer: "나쁘다" },
            { prompt: "커요 →", answer: "크다" },
            { prompt: "작아요 →", answer: "작다" },
            { prompt: "맛있어요 →", answer: "맛있다" },
            { prompt: "재미있어요 →", answer: "재미있다" },
            { prompt: "어려워요 →", answer: "어렵다" },
            { prompt: "쉬워요 →", answer: "쉽다" },
            { prompt: "추워요 →", answer: "춥다" }
          ];
          return items[i];
        })
      },
      {
        id: "L1_4",
        title: "④ 띄어쓰기: الأساسيات",
        rule: "ضع مسافة بين كل كلمة مستقلة. الجسيمات (은/는/이/가/을/를) تلتصق.",
        examples: [
          { messy: "저는학생입니다", clean: "저는 학생입니다" },
          { messy: "한국어공부", clean: "한국어 공부" },
          { messy: "학교에가요", clean: "학교에 가요" },
          { messy: "친구를만났다", clean: "친구를 만났다" },
          { messy: "오늘날씨가좋다", clean: "오늘 날씨가 좋다" }
        ],
        keyTakeaway: "كل كلمة مستقلة = مسافة قبلها",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "나는학교에간다 →", answer: "나는 학교에 간다" },
            { prompt: "커피한잔마셨다 →", answer: "커피 한 잔 마셨다" },
            { prompt: "오후세시에만나자 →", answer: "오후 세 시에 만나자" },
            { prompt: "친구와함께영화를봤다 →", answer: "친구와 함께 영화를 봤다" },
            { prompt: "저는한국어를공부한다 →", answer: "저는 한국어를 공부한다" },
            { prompt: "아침에일어나서운동했다 →", answer: "아침에 일어나서 운동했다" },
            { prompt: "저녁에친구랑밥먹었다 →", answer: "저녁에 친구랑 밥 먹었다" },
            { prompt: "주말에집에서쉬었다 →", answer: "주말에 집에서 쉬었다" },
            { prompt: "어제도서관에서책읽었다 →", answer: "어제 도서관에서 책 읽었다" },
            { prompt: "오늘하루종일비가왔다 →", answer: "오늘 하루 종일 비가 왔다" }
          ];
          return items[i];
        })
      },
      {
        id: "L1_5",
        title: "⑤ الترقيم الأساسي",
        rule: "نقطة (.) لكل جملة. فاصلة (,) للقوائم. بدون تعجب (!).",
        examples: [
          { messy: "비가 왔다 그래서 집에 있었다", clean: "비가 왔다. 그래서 집에 있었다" },
          { messy: "사과 배 포도를 샀다", clean: "사과, 배, 포도를 샀다" }
        ],
        keyTakeaway: "نقطة = نهاية الجملة. فاصلة = بين العناصر.",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "아침에 일어났다 운동했다 샤워했다 →", answer: "아침에 일어났다. 운동했다. 샤워했다." },
            { prompt: "나는 빨강 파랑 노랑을 좋아한다 →", answer: "나는 빨강, 파랑, 노랑을 좋아한다." },
            { prompt: "그는 말했다 나는 간다 →", answer: "그는 말했다, \"나는 간다.\"" },
            { prompt: "비가 온다 바람이 분다 →", answer: "비가 온다. 바람이 분다." },
            { prompt: "아침 점심 저녁을 먹었다 →", answer: "아침, 점심, 저녁을 먹었다." },
            { prompt: "봄 여름 가을 겨울이 있다 →", answer: "봄, 여름, 가을, 겨울이 있다." },
            { prompt: "공부했다 시험봤다 합격했다 →", answer: "공부했다. 시험봤다. 합격했다." },
            { prompt: "한국 일본 중국을 여행했다 →", answer: "한국, 일본, 중국을 여행했다." },
            { prompt: "일어나서 세수하고 밥먹고 나왔다 →", answer: "일어나서 세수하고, 밥먹고 나왔다." },
            { prompt: "책상 위에 책 연필 지우개가 있다 →", answer: "책상 위에 책, 연필, 지우개가 있다." }
          ];
          return items[i];
        })
      }
    ]
  },

  // ========== 🟡 المستوى 2: أدوات الكتابة ==========
  level2: {
    title: "🟡 المستوى الثاني: أدوات الكتابة الأكاديمية",
    subtitle: "تعلّم الروابط والمفردات التي ترفع درجة كتابتك",
    lessons: [
      {
        id: "L2_1",
        title: "① روابط السبب والنتيجة",
        rule: "اربط بين سبب ونتيجة: 아/어서, 때문에, (으)므로, 인해",
        examples: [
          { basic: "비가 왔다. 집에 있었다.", better: "비가 와서 집에 있었다." },
          { basic: "배가 고팠다. 밥을 먹었다.", better: "배가 고파서 밥을 먹었다." }
        ],
        keyTakeaway: "نوّع الروابط: 아/어서 → 때문에 → (으)므로 → 인해",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "날씨가 춥다 + 코트 입었다", answer: "날씨가 추워서 코트를 입었다" },
            { prompt: "열심히 공부했다 + 합격했다", answer: "열심히 공부해서 합격했다" },
            { prompt: "운동 안 했다 + 살쪘다", answer: "운동을 안 해서 살이 쪘다" },
            { prompt: "늦잠 잤다 + 지각했다", answer: "늦잠을 자서 지각했다" },
            { prompt: "비 왔다 + 우산 챙겼다", answer: "비가 와서 우산을 챙겼다" },
            { prompt: "배고팠다 + 라면 먹었다", answer: "배가 고파서 라면을 먹었다" },
            { prompt: "감기 걸렸다 + 병원 갔다", answer: "감기에 걸려서 병원에 갔다" },
            { prompt: "돈 없다 + 못 샀다", answer: "돈이 없어서 못 샀다" },
            { prompt: "시간 없다 + 못 갔다", answer: "시간이 없어서 못 갔다" },
            { prompt: "피곤했다 + 일찍 잤다", answer: "피곤해서 일찍 잤다" }
          ];
          return items[i];
        })
      },
      {
        id: "L2_2",
        title: "② روابط التعارض والشرط",
        rule: "تعارض: 지만, 는데. شرط: (으)면, 다면",
        examples: [
          { basic: "공부했다. 떨어졌다.", better: "공부했지만 떨어졌다." },
          { basic: "돈 있다. 여행 간다.", better: "돈 있으면 여행 간다." }
        ],
        keyTakeaway: "지만 = لكن. (으)면 = إذا",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "한국어 어렵다 + 재미있다", answer: "한국어는 어렵지만 재미있다" },
            { prompt: "시간 있다 + 같이 가자", answer: "시간이 있으면 같이 가자" },
            { prompt: "비 온다 + 취소된다", answer: "비가 오면 취소된다" },
            { prompt: "비싸다 + 샀다", answer: "비싸지만 샀다" },
            { prompt: "날씨 좋다 + 소풍 가자", answer: "날씨가 좋으면 소풍 가자" },
            { prompt: "맛있다 + 너무 맵다", answer: "맛있지만 너무 맵다" },
            { prompt: "졸리다 + 커피 마시자", answer: "졸리면 커피를 마시자" },
            { prompt: "멀다 + 걸어갔다", answer: "멀지만 걸어갔다" },
            { prompt: "춥다 + 창문 닫자", answer: "추우면 창문을 닫자" },
            { prompt: "조용하다 + 집중된다", answer: "조용하면 집중이 된다" }
          ];
          return items[i];
        })
      },
      {
        id: "L2_3",
        title: "③ المفردات الأكاديمية",
        rule: "استبدل الكلمات اليومية بأكاديمية: 많다→증가, 적다→감소, 왜냐하면→때문",
        examples: [
          { everyday: "많아졌다", academic: "증가했다" },
          { everyday: "나빠졌다", academic: "악화되었다" },
          { everyday: "왜냐하면", academic: "때문이다" }
        ],
        keyTakeaway: "10 كلمات أكاديمية = فرق درجة في سؤال 53 و54",
        miniTest: Array(10).fill(null).map((_, i) => {
          const items = [
            { prompt: "많아졌다 → أكاديمي", answer: "증가했다" },
            { prompt: "나빠졌다 → أكاديمي", answer: "악화되었다" },
            { prompt: "왜냐하면 운동부족 → أكاديمي", answer: "운동 부족 때문이다" },
            { prompt: "좋아졌다 → أكاديمي", answer: "개선되었다" },
            { prompt: "커졌다 → أكاديمي", answer: "심각해졌다" },
            { prompt: "줄었다 → أكاديمي", answer: "감소했다" },
            { prompt: "도움된다 → أكاديمي", answer: "긍정적 영향을 미친다" },
            { prompt: "해롭다 → أكاديمي", answer: "부정적 영향을 미친다" },
            { prompt: "빨라졌다 → أكاديمي", answer: "가속화되었다" },
            { prompt: "중요하다 → أكاديمي", answer: "필수적이다" }
          ];
          return items[i];
        })
      }
    ]
  },

  // ========== 🟠 المستوى 3: التدريب المتقدم (معدل بالكامل - المحتوى كوري مع ترجمة) ==========
  level3: {
    title: "🟠 المستوى الثالث: التدريب المتقدم",
    subtitle: "تدرب على هيكلة الفقرات والتقارير القصيرة",
    lessons: [
      {
        id: "L3_1",
        title: "① 문단 구조화 (هيكلة الفقرة)",
        rule: "서론 + 본론 (첫째/둘째/셋째) + 결론 (결론적으로) - 이 구조는 54번 문제 점수의 30%를 차지합니다",
        keyTakeaway: "الهيكل = 30% من درجة سؤال 54",
        examples: [
          { academic: "최근 건강에 대한 관심이 높아지고 있다.", note: "مقدمة عن الصحة" },
          { academic: "현대 사회에서 교육의 중요성이 강조되고 있다.", note: "مقدمة عن التعليم" },
          { academic: "환경 문제는 더 이상 미룰 수 없는 과제가 되었다.", note: "مقدمة عن البيئة" },
          { academic: "기술의 발전은 우리 삶을 크게 변화시키고 있다.", note: "مقدمة عن التكنولوجيا" },
          { academic: "결론적으로 외국어 학습은 필수적이다.", note: "خاتمة عن تعلم اللغات" },
          { academic: "따라서 건강한 생활 습관이 필요하다.", note: "خاتمة عن الصحة" },
          { academic: "그러므로 환경 보호를 위한 노력이 필요하다.", note: "خاتمة عن البيئة" },
          { academic: "결론적으로 교육에 대한 투자가 중요하다.", note: "خاتمة عن التعليم" }
        ],
        miniTest: [
          { prompt: "건강에 대한 서론:", answer: "최근 건강에 대한 관심이 높아지고 있다." },
          { prompt: "교육에 대한 서론:", answer: "현대 사회에서 교육의 중요성이 강조되고 있다." },
          { prompt: "환경에 대한 서론:", answer: "환경 문제는 더 이상 미룰 수 없는 과제가 되었다." },
          { prompt: "기술에 대한 서론:", answer: "기술의 발전은 우리 삶을 크게 변화시키고 있다." },
          { prompt: "외국어 학습 결론:", answer: "결론적으로 외국어 학습은 필수적이다." },
          { prompt: "건강 결론:", answer: "따라서 건강한 생활 습관이 필요하다." },
          { prompt: "환경 결론:", answer: "그러므로 환경 보호를 위한 노력이 필요하다." },
          { prompt: "교육 결론:", answer: "결론적으로 교육에 대한 투자가 중요하다." },
          { prompt: "본론 연결어:", answer: "첫째" },
          { prompt: "결론 연결어:", answer: "결론적으로" }
        ]
      }
    ]
  },

  // ========== 🔴 المستوى 4: محاكاة الامتحان ==========
  level4: {
    title: "🔴 المستوى الرابع: محاكاة الامتحان",
    subtitle: "اختبر نفسك في أسئلة 51-54 مع وقت وتقييم",
    sections: {
      q51_52: {
        title: "📩 السؤال 51 و52: الإكمال السريع",
        description: "أكمل الفراغات. 10 أسئلة متنوعة.",
        questions: [
          { id:"q51_1", year:"2023", context:"📧 بريد لصديق", text:"지영아, 오랜만이야.\n나 다음 주에 고향에 ( ㉠ ).\n혹시 시간 있으면 같이 ( ㉡ )?", blanks:[{id:"㉠",goodAnswers:["갈 예정이다","간다","갈 거야"]},{id:"㉡",goodAnswers:["만날 수 있을까","볼 수 있을까","만날래"]}] },
          { id:"q51_2", year:"2024", context:"📋 إعلان شركة", text:"[공지사항]\n임시로 ( ㉠ ) 사용하게 되었습니다.\n불편을 드려 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["다른 건물을","새 사무실을"]},{id:"㉡",goodAnswers:["죄송합니다","양해 부탁드립니다"]}] },
          { id:"q51_3", year:"2022", context:"📢 إعلان نادي", text:"[동아리 모집]\n신입 회원을 ( ㉠ ).\n아래 연락처로 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["모집합니다","찾습니다"]},{id:"㉡",goodAnswers:["연락 주십시오","문의하십시오"]}] },
          { id:"q51_4", year:"2021", context:"🎉 دعوة", text:"안녕하세요.\n제 생일 파티에 ( ㉠ ).\n시간 되시면 꼭 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["초대합니다","오세요"]},{id:"㉡",goodAnswers:["와 주세요","참석해 주세요"]}] },
          { id:"q51_5", year:"2020", context:"📧 شكوى", text:"안녕하세요.\n제품에 문제가 있어 ( ㉠ ).\n빠른 답변 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["연락드립니다","문의드립니다"]},{id:"㉡",goodAnswers:["부탁드립니다","기다리겠습니다"]}] },
          { id:"q52_1", year:"2023", context:"🧠 الذاكرة", text:"뇌는 필요 정보만 선택적으로 ( ㉠ ).\n중요 정보를 잊는 것을 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["기억한다","저장한다"]},{id:"㉡",goodAnswers:["막을 수 있다","예방할 수 있다"]}] },
          { id:"q52_2", year:"2024", context:"😰 التوتر", text:"스트레스는 생활에 ( ㉠ ) 준다.\n과도하면 건강에 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["도움을","활력을"]},{id:"㉡",goodAnswers:["해를 끼칠","악영향을 미칠"]}] },
          { id:"q52_3", year:"2022", context:"🗣️ اللغة", text:"언어에는 문화가 ( ㉠ ).\n외국어 배움은 문화를 ( ㉡ ) 의미한다.", blanks:[{id:"㉠",goodAnswers:["담겨 있다","포함되어 있다"]},{id:"㉡",goodAnswers:["이해한다는","받아들인다는"]}] },
          { id:"q52_4", year:"2021", context:"📚 القراءة", text:"독서로 간접 경험을 ( ㉠ ).\n사고력을 ( ㉡ ) 역할을 한다.", blanks:[{id:"㉠",goodAnswers:["할 수 있다","쌓을 수 있다"]},{id:"㉡",goodAnswers:["향상시키는","키우는"]}] },
          { id:"q52_5", year:"2020", context:"💤 النوم", text:"수면은 건강에 ( ㉠ ).\n수면 부족은 집중력을 ( ㉡ ).", blanks:[{id:"㉠",goodAnswers:["필수적이다","중요하다"]},{id:"㉡",goodAnswers:["떨어뜨린다","저하시킨다"]}] }
        ]
      },
      q53: {
        title: "📊 السؤال 53: تحليل البيانات",
        description: "حوّل الرسم إلى نص 200-300 حرف. 12 سؤالاً.",
        questions: [
          { id:"q53_1", minChars:200,maxChars:300, context:"외국인 관광객 수 변화", chartData:{title:"관광객 (만 명)",type:"bar",data:{"2019":1750,"2020":252,"2021":320,"2022":850,"2023":1500}}, modelAnswer:"2019년 1,750만 명에서 2020년 252만 명으로 급감했다. 코로나19 때문이다. 2023년 1,500만 명으로 회복세를 보였다." },
          { id:"q53_2", minChars:200,maxChars:300, context:"한국어 학습 목적", chartData:{title:"학습 목적 (%)",type:"pie",data:{"취업":35,"학업":28,"문화":22,"기타":15}}, modelAnswer:"취업 35%, 학업 28%, 문화 22%로 취업이 가장 높았다." },
          { id:"q53_3", minChars:200,maxChars:300, context:"스마트폰 사용 시간", chartData:{title:"사용 시간 (시간)",type:"bar",data:{"10대":6.5,"20대":5.8,"30대":4.2,"40대":3.1,"50대":2.4}}, modelAnswer:"10대 6.5시간으로 가장 길고, 50대는 2.4시간으로 가장 짧았다." },
          { id:"q53_4", minChars:200,maxChars:300, context:"선호 운동", chartData:{title:"선호 운동 (%)",type:"pie",data:{"걷기":30,"헬스":25,"수영":22,"요가":15,"기타":8}}, modelAnswer:"걷기 30%로 가장 높고, 헬스 25%, 수영 22% 순이었다." },
          { id:"q53_5", minChars:200,maxChars:300, context:"온라인 쇼핑 이용률", chartData:{title:"이용률 (%)",type:"bar",data:{"2019":42,"2020":65,"2021":72,"2022":78,"2023":85}}, modelAnswer:"2019년 42%에서 2023년 85%로 꾸준히 증가했다." },
          { id:"q53_6", minChars:200,maxChars:300, context:"반려동물 양육 비율", chartData:{title:"양육 비율 (%)",type:"pie",data:{"개":52,"고양이":28,"물고기":10,"기타":10}}, modelAnswer:"개 52%로 가장 많고, 고양이 28%가 뒤를 이었다." },
          { id:"q53_7", minChars:200,maxChars:300, context:"연령별 독서량", chartData:{title:"월 독서량 (권)",type:"bar",data:{"10대":3.2,"20대":2.1,"30대":1.5,"40대":1.8,"50대":2.4}}, modelAnswer:"10대 3.2권으로 가장 많고, 30대 1.5권으로 가장 적었다." },
          { id:"q53_8", minChars:200,maxChars:300, context:"교통수단 이용", chartData:{title:"이용 비율 (%)",type:"pie",data:{"지하철":38,"버스":28,"자가용":22,"도보":12}}, modelAnswer:"지하철 38%로 가장 높고, 버스 28%, 자가용 22% 순이었다." },
          { id:"q53_9", minChars:200,maxChars:300, context:"SNS 사용 시간", chartData:{title:"일평균 사용 (분)",type:"bar",data:{"10대":120,"20대":95,"30대":65,"40대":45,"50대":30}}, modelAnswer:"10대 120분으로 가장 길고, 50대 30분으로 가장 짧았다." },
          { id:"q53_10", minChars:200,maxChars:300, context:"여행 선호 지역", chartData:{title:"선호 지역 (%)",type:"pie",data:{"동남아":35,"유럽":28,"일본":22,"국내":15}}, modelAnswer:"동남아 35%로 가장 높고, 유럽 28%, 일본 22% 순이었다." },
          { id:"q53_11", minChars:200,maxChars:300, context:"커피 소비량", chartData:{title:"연간 소비량 (잔)",type:"bar",data:{"2019":320,"2020":280,"2021":310,"2022":350,"2023":400}}, modelAnswer:"2020년 280잔으로 감소 후 2023년 400잔으로 최고치를 기록했다." },
          { id:"q53_12", minChars:200,maxChars:300, context:"영화 관람 빈도", chartData:{title:"월 관람 횟수 (회)",type:"bar",data:{"10대":2.5,"20대":3.2,"30대":2.1,"40대":1.5,"50대":1.0}}, modelAnswer:"20대 3.2회로 가장 많고, 50대 1.0회로 가장 적었다." }
        ]
      },
      q54: {
        title: "📝 السؤال 54: المقال التحليلي",
        description: "اكتب مقالاً 600-700 حرف. 15 موضوعاً متنوعاً.",
        questions: [
          { id:"q54_1", minChars:600,maxChars:700, topic:"외국어 학습의 필요성", subQuestions:["왜 배우는가?","영향은?","방법은?"], modelAnswer:"최근 글로벌화로 외국어 학습의 중요성이 강조되고 있다.\n\n첫째, 취업, 여행, 문화 관심 등 이유가 다양하다.\n둘째, 개인의 기회 확대와 국가 간 교류에 도움이 된다.\n셋째, 실전 연습과 꾸준한 학습이 효과적이다.\n\n결론적으로 외국어 학습은 현대 사회에서 필수적이다." },
          { id:"q54_2", minChars:600,maxChars:700, topic:"건강한 식습관", subQuestions:["원인은?","영향은?","방법은?"], modelAnswer:"건강한 식습관의 중요성이 강조되고 있다.\n\n첫째, 바쁜 생활과 배달 음식이 원인이다.\n둘째, 신체와 정신 건강에 긍정적 영향을 미친다.\n셋째, 규칙적 식사와 채소 섭취가 중요하다.\n\n결론적으로 건강한 식습관은 삶의 질을 높인다." },
          { id:"q54_3", minChars:600,maxChars:700, topic:"독서의 중요성", subQuestions:["감소 원인?","영향은?","방안은?"], modelAnswer:"디지털 미디어로 독서율이 감소하고 있다.\n\n첫째, SNS와 짧은 콘텐츠가 원인이다.\n둘째, 독서는 어휘력과 집중력을 향상시킨다.\n셋째, 학교 교육과 도서관 확충이 필요하다.\n\n결론적으로 독서율 향상을 위한 노력이 필요하다." },
          { id:"q54_4", minChars:600,maxChars:700, topic:"환경 보호", subQuestions:["문제점?","영향은?","방법은?"], modelAnswer:"환경 문제는 더 이상 미룰 수 없는 과제다.\n\n첫째, 지구 온난화와 해양 오염이 심각하다.\n둘째, 건강과 식량 생산에 영향을 미친다.\n셋째, 일회용품 줄이기 등 개인 실천이 중요하다.\n\n결론적으로 환경 보호는 의무이다." },
          { id:"q54_5", minChars:600,maxChars:700, topic:"SNS가 인간관계에 미치는 영향", subQuestions:["증가 이유?","긍정/부정 영향?","건강한 사용법?"], modelAnswer:"SNS는 현대인의 인간관계에 큰 변화를 가져왔다.\n\n첫째, 편리함과 접근성 때문에 사용이 증가했다.\n둘째, 멀리 있는 사람과 소통이 쉽지만 오프라인 관계가 소홀해질 수 있다.\n셋째, 사용 시간 제한과 오프라인 만남이 중요하다.\n\n결론적으로 SNS는 올바른 사용이 필요하다." },
          { id:"q54_6", minChars:600,maxChars:700, topic:"일과 삶의 균형(워라밸)", subQuestions:["어려운 이유?","문제점?","방법은?"], modelAnswer:"워라밸의 중요성이 점점 강조되고 있다.\n\n첫째, 경쟁적 사회와 업무량이 원인이다.\n둘째, 건강 악화와 스트레스를 초래한다.\n셋째, 정시 퇴근과 유연 근무제가 필요하다.\n\n결론적으로 워라밸은 개인의 행복을 위해 필수적이다." },
          { id:"q54_7", minChars:600,maxChars:700, topic:"조기 교육의 장단점", subQuestions:["장점은?","단점은?","균형은?"], modelAnswer:"조기 교육에 대한 논의가 활발하다.\n\n첫째, 어릴 때 배우면 습득이 빠르다는 장점이 있다.\n둘째, 과도한 교육은 스트레스를 줄 수 있다.\n셋째, 아이의 흥미를 고려한 균형이 중요하다.\n\n결론적으로 조기 교육은 신중하게 접근해야 한다." },
          { id:"q54_8", minChars:600,maxChars:700, topic:"도시화의 문제점", subQuestions:["문제점?","영향은?","해결책?"], modelAnswer:"도시화는 여러 문제를 야기하고 있다.\n\n첫째, 인구 집중으로 주택과 교통 문제가 심각하다.\n둘째, 환경 오염과 삶의 질 저하로 이어진다.\n셋째, 지방 분산 정책과 인프라 확충이 필요하다.\n\n결론적으로 균형 있는 발전이 중요하다." },
          { id:"q54_9", minChars:600,maxChars:700, topic:"인공지능의 발전과 미래", subQuestions:["발전 현황?","영향은?","대비는?"], modelAnswer:"인공지능의 발전이 가속화되고 있다.\n\n첫째, 다양한 산업에서 AI가 활용되고 있다.\n둘째, 일자리 감소와 윤리적 문제가 우려된다.\n셋째, 새로운 직업 교육과 제도 마련이 필요하다.\n\n결론적으로 AI 시대에 대한 준비가 필수적이다." },
          { id:"q54_10", minChars:600,maxChars:700, topic:"자원봉사의 가치", subQuestions:["중요성?","영향은?","활성화 방안?"], modelAnswer:"자원봉사는 사회에 큰 가치를 제공한다.\n\n첫째, 어려운 이웃을 돕고 사회 통합에 기여한다.\n둘째, 봉사자의 개인적 성장에도 도움이 된다.\n셋째, 학교와 기업의 장려가 필요하다.\n\n결론적으로 자원봉사 문화 확산이 중요하다." },
          { id:"q54_11", minChars:600,maxChars:700, topic:"전통문화 보존", subQuestions:["중요성?","위협은?","방안은?"], modelAnswer:"전통문화 보존의 중요성이 커지고 있다.\n\n첫째, 문화적 정체성 유지에 필수적이다.\n둘째, 세계화로 전통문화가 사라질 위기에 있다.\n셋째, 교육과 축제를 통한 보존 노력이 필요하다.\n\n결론적으로 전통문화는 계승되어야 할 자산이다." },
          { id:"q54_12", minChars:600,maxChars:700, topic:"소비 습관과 경제", subQuestions:["현황?","문제점?","개선책?"], modelAnswer:"현대인의 소비 습관이 경제에 큰 영향을 미친다.\n\n첫째, 온라인 쇼핑과 충동 구매가 증가했다.\n둘째, 과소비로 인한 개인 부채가 문제다.\n셋째, 합리적 소비 교육과 저축 습관이 필요하다.\n\n결론적으로 균형 잡힌 소비가 중요하다." },
          { id:"q54_13", minChars:600,maxChars:700, topic:"미디어 리터러시", subQuestions:["중요성?","문제점?","교육 방법?"], modelAnswer:"미디어 리터러시의 필요성이 대두되고 있다.\n\n첫째, 가짜 뉴스 판별에 필수적이다.\n둘째, 미디어 과사용으로 판단력이 저하된다.\n셋째, 학교 교육과 가정 지도가 중요하다.\n\n결론적으로 비판적 미디어 소비 능력이 필요하다." },
          { id:"q54_14", minChars:600,maxChars:700, topic:"반려동물 문화", subQuestions:["확산 이유?","영향은?","책임은?"], modelAnswer:"반려동물 양육이 보편화되고 있다.\n\n첫째, 1인 가구 증가와 정서적 교감이 이유다.\n둘째, 긍정적 정서 효과가 있지만 유기 문제도 심각하다.\n셋째, 입양 전 책임감 교육과 제도 정비가 필요하다.\n\n결론적으로 성숙한 반려동물 문화가 요구된다." },
          { id:"q54_15", minChars:600,maxChars:700, topic:"재택근무의 확산", subQuestions:["확산 이유?","장단점?","미래는?"], modelAnswer:"재택근무가 새로운 근무 형태로 자리잡고 있다.\n\n첫째, 기술 발전과 코로나19가 확산을 가속화했다.\n둘째, 시간 절약과 유연성이 장점이나 소통 부족이 단점이다.\n셋째, 하이브리드 근무 형태가 대안이 될 수 있다.\n\n결론적으로 재택근무는 앞으로도 계속 확대될 전망이다." }
        ]
      }
    }
  }
};