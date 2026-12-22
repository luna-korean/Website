// ============ listening-engine.js ============
// المحرك الكامل لقسم الاستماع - جميع الأزرار متصلة وتعمل

var currentQuestions = [];
var currentIndex = 0;
var correctAnswers = 0;
var totalAnswered = 0;
var userAnswers = [];
var progressInterval = null;
var audioEndedTimeout = null;
var repeatCount = 0;

// ============ التنقل ============
function goToHome() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (progressInterval) clearInterval(progressInterval);
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    window.location.href = 'index.html';
}

function goBackToMain() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    if (progressInterval) clearInterval(progressInterval);
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    document.getElementById('practiceScreen').classList.remove('active');
    document.getElementById('completionScreen').style.display = 'none';
    document.getElementById('mainScreen').style.display = 'flex';
    document.getElementById('playBtn').classList.remove('playing');
    document.getElementById('playBtn').innerHTML = '▶️';
    document.getElementById('audioProgress').style.width = '0%';
}

// ============ النطق ============
function speakText(text) {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.72;
    u.pitch = 1.0;
    u.volume = 1.0;
    var voices = window.speechSynthesis.getVoices();
    var kv = voices.find(function(v) { return v.lang.indexOf('ko') === 0; });
    if (kv) u.voice = kv;
    window.speechSynthesis.speak(u);
    return true;
}

function toggleAudio() {
    if (!currentQuestions.length) return;
    var q = currentQuestions[currentIndex];
    var btn = document.getElementById('playBtn');
    
    if (btn.classList.contains('playing')) {
        // إيقاف مؤقت
        window.speechSynthesis.cancel();
        if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
        if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
        btn.classList.remove('playing');
        btn.innerHTML = '▶️';
        if (progressInterval) clearInterval(progressInterval);
        if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
        return;
    }
    
    // بدء التشغيل
    btn.classList.add('playing');
    btn.innerHTML = '⏸';
    speakText(q.script);
    
    var bar = document.getElementById('audioProgress');
    bar.style.width = '0%';
    var estimatedTime = (typeof LISTEN_OFF!=='undefined'&&LISTEN_OFF[q.script]) ? LISTEN_OFF[q.script][1]*1000 : Math.max(3000, q.script.length * 45);
    var startTime = Date.now();
    var pausedTime = 0;
    
    if (progressInterval) clearInterval(progressInterval);
    progressInterval = setInterval(function() {
        var elapsed = Date.now() - startTime - pausedTime;
        var percent = Math.min(100, (elapsed / estimatedTime) * 100);
        bar.style.width = percent + '%';
        
        if (!window.speechSynthesis.speaking && percent < 90) {
            pausedTime += 100;
        }
    }, 100);
    
    // عند انتهاء الصوت
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    audioEndedTimeout = setTimeout(function() {
        btn.classList.remove('playing');
        btn.innerHTML = '▶️';
        bar.style.width = '100%';
        if (progressInterval) clearInterval(progressInterval);
        setTimeout(function() { bar.style.width = '0%'; }, 800);
    }, estimatedTime + 2000);
}

function repeatAudio() {
    if (!currentQuestions.length) return;
    if (repeatCount >= 2) {
        showToast('⚠️ يمكنك إعادة الاستماع مرتين فقط كما في الامتحان الحقيقي');
        return;
    }
    repeatCount++;
    window.speechSynthesis.cancel();
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    document.getElementById('audioProgress').style.width = '0%';
    document.getElementById('playBtn').classList.remove('playing');
    document.getElementById('playBtn').innerHTML = '▶️';
    if (progressInterval) clearInterval(progressInterval);
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    toggleAudio();
    showToast('🔄 جارٍ إعادة الاستماع (' + repeatCount + '/2)');
}

// ============ إدارة الأسئلة ============
function startPractice(category) {
    currentQuestions = listeningData[category].questions;
    currentIndex = 0;
    correctAnswers = 0;
    totalAnswered = 0;
    repeatCount = 0;
    userAnswers = new Array(currentQuestions.length).fill(-1);
    
    document.getElementById('mainScreen').style.display = 'none';
    document.getElementById('practiceScreen').classList.add('active');
    document.getElementById('completionScreen').style.display = 'none';
    document.getElementById('completionScreen').classList.remove('active');
    
    renderQuestion();
}

function getQuestionType(q) {
    // تحديد نوع السؤال لعرض تلميح مناسب
    var t = q.question;
    if (t.indexOf('장소') !== -1 || t.indexOf('곳') !== -1 || t.indexOf('장면') !== -1) return '📍 هذا السؤال عن <strong>المكان أو الموقف</strong> - ركز على أسماء الأماكن والكلمات الدالة على الموقع';
    if (t.indexOf('주제') !== -1 || t.indexOf('내용') !== -1) return '📌 هذا السؤال عن <strong>الموضوع الرئيسي</strong> - استمع للفكرة العامة وليس التفاصيل الصغيرة';
    if (t.indexOf('행동') !== -1 || t.indexOf('하려는') !== -1) return '🏃 هذا السؤال عن <strong>الإجراء أو التصرف</strong> - ركز على أفعال الحركة والنوايا';
    if (t.indexOf('그래프') !== -1) return '📊 هذا السؤال عن <strong>الرسم البياني</strong> - استمع للأرقام والنسب المئوية والاتجاهات (증가/감소)';
    if (t.indexOf('주장') !== -1 || t.indexOf('의견') !== -1) return '💬 هذا السؤال عن <strong>الرأي أو الموقف</strong> - ركز على جمل الرأي مثل ~해야 한다, ~것 같다';
    if (t.indexOf('이유') !== -1 || t.indexOf('원인') !== -1) return '🔍 هذا السؤال عن <strong>السبب</strong> - استمع لكلمات مثل 때문에, ~아서/어서, ~(으)니까';
    return '✅ <strong>اختيار من متعدد</strong> - اقرأ الخيارات قبل الاستماع وركز على الكلمات المتشابهة';
}

function renderQuestion() {
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    if (currentIndex >= currentQuestions.length) {
        showCompletion();
        return;
    }
    
    var q = currentQuestions[currentIndex];
    document.getElementById('questionCounter').textContent = (currentIndex + 1) + '/' + currentQuestions.length;
    document.getElementById('questionText').textContent = q.question;
    document.getElementById('correctCount').textContent = correctAnswers;
    document.getElementById('totalAnswered').textContent = totalAnswered;
    document.getElementById('explanationBox').classList.remove('show');
    document.getElementById('explanationBox').textContent = '';
    
    // عرض تلميح نوع السؤال
    var tipEl = document.getElementById('questionTypeTip');
    tipEl.innerHTML = '💡 ' + getQuestionType(q);
    tipEl.style.display = 'block';
    
    var optsHtml = '';
    q.options.forEach(function(opt, i) {
        var cls = 'option-btn';
        if (userAnswers[currentIndex] === i) cls += ' selected locked';
        if (userAnswers[currentIndex] !== -1 && i === q.answer) cls += ' correct locked';
        if (userAnswers[currentIndex] !== -1 && i !== q.answer && userAnswers[currentIndex] === i) cls += ' wrong locked';
        optsHtml += '<div class="' + cls + '" onclick="selectAnswer(' + i + ')">' + opt + '</div>';
    });
    document.getElementById('optionsGrid').innerHTML = optsHtml;
    
    document.getElementById('prevBtn').style.display = currentIndex > 0 ? 'inline-flex' : 'none';
    document.getElementById('nextBtn').textContent = currentIndex >= currentQuestions.length - 1 ? '✅ إنهاء' : 'التالي ➡️';
    document.getElementById('showAnswerBtn').style.display = userAnswers[currentIndex] !== -1 ? 'inline-flex' : 'none';
    
    // إعادة ضبط شريط الصوت
    document.getElementById('audioProgress').style.width = '0%';
    document.getElementById('playBtn').classList.remove('playing');
    document.getElementById('playBtn').innerHTML = '▶️';
    if (progressInterval) clearInterval(progressInterval);
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    repeatCount = 0;
    
    // تشغيل الصوت تلقائياً بعد تأخير قصير
    setTimeout(function() { toggleAudio(); }, 500);
}

function selectAnswer(index) {
    if (userAnswers[currentIndex] !== -1) return;
    var q = currentQuestions[currentIndex];
    userAnswers[currentIndex] = index;
    totalAnswered++;
    
    if (index === q.answer) {
        correctAnswers++;
        showToast('✅ إجابة صحيحة! أحسنت');
    } else {
        showToast('❌ الإجابة الصحيحة: ' + q.options[q.answer]);
    }
    
    document.getElementById('correctCount').textContent = correctAnswers;
    document.getElementById('totalAnswered').textContent = totalAnswered;
    document.getElementById('showAnswerBtn').style.display = 'inline-flex';
    renderQuestion();
}

function showAnswer() {
    var q = currentQuestions[currentIndex];
    var box = document.getElementById('explanationBox');
    box.innerHTML = '<strong>🔑 الإجابة الصحيحة:</strong> ' + q.options[q.answer] +
                    '<br><strong>📝 الشرح:</strong> ' + (q.explanation || 'لا يوجد شرح إضافي') +
                    '<br><strong>📖 النص الكامل:</strong><br><span style="font-family:\'Noto Sans KR\';direction:ltr;display:inline-block;text-align:left;">' + q.script.replace(/\n/g, '<br>') + '</span>';
    box.classList.add('show');
}

function nextQuestion() {
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    
    if (currentIndex < currentQuestions.length - 1) {
        currentIndex++;
        renderQuestion();
    } else {
        showCompletion();
    }
}

function prevQuestion() {
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    
    if (currentIndex > 0) {
        currentIndex--;
        renderQuestion();
    }
}

function showCompletion() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (typeof _listenTimer !== 'undefined' && _listenTimer) clearTimeout(_listenTimer);
    if (typeof _listenAu !== 'undefined' && _listenAu) _listenAu.pause();
    if (progressInterval) clearInterval(progressInterval);
    if (audioEndedTimeout) clearTimeout(audioEndedTimeout);
    
    document.getElementById('completionScreen').style.display = 'block';
    document.getElementById('completionScreen').classList.add('active');
    document.getElementById('completionScore').textContent = correctAnswers + ' / ' + currentQuestions.length;
    
    var percent = Math.round((correctAnswers / currentQuestions.length) * 100);
    var emoji = percent >= 90 ? '🌟' : percent >= 70 ? '🎉' : percent >= 50 ? '💪' : '📚';
    document.getElementById('completionEmoji').textContent = emoji;
    
    document.getElementById('questionTypeTip').style.display = 'none';

    /* ── حفظ إحصائية الاستماع في التقدم الرئيسي ── */
    try {
        var ach = JSON.parse(localStorage.getItem('korean_app_achievements') || '{}');
        if (typeof ach.listeningCompleted !== 'number') ach.listeningCompleted = 0;
        ach.listeningCompleted += 1;
        if (typeof ach.xp !== 'number') ach.xp = 0;
        ach.xp += 10;
        localStorage.setItem('korean_app_achievements', JSON.stringify(ach));
    } catch(e) {}
}

function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function() { t.classList.remove('show'); }, 2500);
}
// ===== صوت الفتاة لقسم الاستماع =====
var LISTEN_OFF={"남: 오늘 날씨가 아주 좋지요?\n여: 네, 날씨가 참 따뜻해요.": [0, 4.6], "여: 이름이 무엇입니까?\n남: 저는 김민수입니다.": [4.6, 3.44], "남: 주말에 보통 뭐 해요?\n여: 집 근처 공원에서 운동해요.": [8.04, 4.32], "여: 이 구두는 얼마예요?\n남: 오만 원입니다.": [12.36, 3.28], "남: 이 수박은 얼마예요?\n여: 한 통에 만 원입니다. 아주 달고 맛있어요.": [15.64, 4.84], "여: 한국어 책은 몇 층에 있어요?\n남: 3층 유학생 코너로 가시면 됩니다.": [20.48, 4.88], "남: 민수 씨는 몇 살이에요?\n여: 저는 스물두 살이에요.": [25.36, 4.16], "여: 오늘은 무슨 요일이에요?\n남: 수요일이에요. 내일은 시험이 있어요.": [29.52, 4.92], "남: 동생은 뭐 해요?\n여: 동생은 대학교에서 간호학을 공부하고 있어요.": [34.44, 5.68], "여: 방이 좀 덥네요. 창문을 좀 열까요?\n남: 네, 열어 주세요. 바람이 시원해요.": [40.12, 5.92], "남: 커피 여기 있습니다. 맛있게 드세요.\n여: 감사합니다. 얼마지요?": [46.04, 4.52], "여: 민수 씨, 이 책을 좀 책장에 넣어 주세요.\n남: 네, 어디에 넣을까요?": [50.56, 5.0], "남: 비가 많이 오네요. 우산이 없는데 어떡하죠?\n여: 제 우산이 커요. 같이 쓰고 가요.": [55.56, 5.92], "여: 실례지만 지하철역으로 가려면 어디로 가야 해요?\n남: 이 길로 똑바로 가다가 오른쪽으로 가세요.": [61.48, 6.88], "남: 저는 매일 아침 일곱 시에 일어납니다. 그리고 회사에 가기 전에 공원에서 운동을 합니다.": [68.36, 6.96], "여: 어제 친구하고 한국 식당에 갔습니다. 저는 떡볶이를 먹었고 친구는 라면을 먹었습니다.": [75.32, 6.96], "남: 제 취미는 한국 드라마를 보는 것입니다. 드라마를 보면서 한국어 공부도 할 수 있어서 아주 좋습니다.": [82.28, 7.48], "여: 다음 달에 한국어 능력 시험이 있습니다. 그래서 이번 주부터 도서관에서 열심히 공부하려고 합니다.": [89.76, 6.72], "남: 우리 집 앞에는 큰 마트가 있습니다. 그 마트는 물건이 많고 가격도 싸서 사람들이 항상 많습니다.": [96.48, 7.96], "여: 저는 피부가 민감해서 화장품을 고를 때 조심합니다. 요즘은 순한 성분의 제품을 사용합니다.": [104.44, 6.92], "남: 주말에 아내와 함께 요리를 했습니다. 아내는 만두를 만들고 저는 떡볶이를 만들었습니다.": [111.36, 6.64], "여: 제주도는 바다가 아주 아름다운 섬입니다. 작년 여름에 가족들과 같이 갔습니다.": [118.0, 6.24], "남: 내일 친구 생일 파티가 있어서 선물을 사야 합니다. 친구가 책을 좋아하니까 서점에 갈 겁니다.": [124.24, 6.8], "여: 저는 컴퓨터로 웹사이트를 디자인하는 일을 배우고 있습니다. 나중에 홈페이지를 만드는 것이 꿈입니다.": [131.04, 6.96], "남: 어제 새로 산 신발이 너무 꽉 끼어서 불편합니다. 오늘 백화점에 가서 더 큰 사이즈로 교환할 겁니다.": [138.0, 7.28], "여: 요즘 눈이 자꾸 침침하고 피곤해서 걱정입니다. 오늘은 컴퓨터를 멀리하고 눈을 쉬게 하려고 합니다.": [145.28, 7.8], "남: 이번 방학에는 운전면허를 따고 싶습니다. 면허를 따면 주말마다 드라이브를 갈 수 있습니다.": [153.08, 7.16], "여: 한국의 겨울은 많이 춥고 눈이 자주 내립니다. 하지만 따뜻한 어묵 국물과 호빵은 겨울을 즐겁게 만듭니다.": [160.24, 8.52], "남: 저는 주말마다 외국인 학생들에게 한국어를 가르치는 봉사활동을 합니다. 학생들이 이해할 때 가장 보람을 느낍니다.": [168.76, 7.92], "여: 우리 회사는 매달 마지막 주 금요일에 직원들이 함께 문화 활동을 합니다. 영화를 보거나 전시회에 갑니다.": [176.68, 7.44], "남: 고객님, 대출 상담을 원하시면 이쪽 의자에 앉으십시오. 필요한 서류는 가져오셨습니까?\n여: 네, 여기에 신분증과 소득 증명서가 있습니다.": [184.12, 10.52], "여: 청소기 소리가 왜 이렇게 크지? 고장이 난 것 같아.\n남: 잠깐만, 내가 한 번 봐줄게. 아, 여기에 먼지가 너무 많이 쌓였네.": [194.64, 8.72], "남: 통계청 자료에서 1인 가구 비율이 매년 급격히 증가하고 있습니다. 2010년 20%에서 올해 35%를 넘어섰습니다.": [203.36, 9.08], "여: 민수 씨, 컴퓨터 자격증 시험이 다음 주인데 준비는 잘 돼요?\n남: 기출문제를 풀어보고 있는데 생각보다 합격 기준이 높아서 걱정이에요.": [212.44, 9.8], "남: 이번 기획서 양식이 바뀌었는데 새 양식 어디서 다운로드 받는지 아세요?\n여: 사내 인트라넷 게시판 공지사항에 파일이 올라와 있어요.": [222.24, 9.24], "여: 아이가 밤마다 스마트폰을 보느라고 잠을 안 자는데 어떻게 해야 할지 모르겠어요.\n남: 자기 전에는 스마트폰을 거실에 두고 자는 규칙을 만들어 보세요.": [231.48, 9.96], "남: 부장님, 이번 신제품 홍보 영상 제작 업체를 최종 선정해야 하는데 보고서를 보시겠습니까?\n여: 그래요? 테이블 위에 올려두세요. 지금 하던 일만 끝내고 바로 검토할게요.": [241.44, 11.88], "여: 마라톤 대회에 참가하고 싶은데 평소에 운동을 안 해서 완주할 수 있을지 자신감이 없어요.\n남: 처음부터 풀코스에 도전하지 말고 5km 단거리부터 단계별로 연습해 보세요.": [253.32, 12.44], "남: 수미 씨, 회의실 빔프로젝터 연결 케이블이 어디 있는지 아세요?\n여: 제가 어제 비품실 첫 번째 서랍에 넣어 두었어요. 지금 가서 가져다 드릴게요.": [265.76, 10.12], "여: 팀장님, 상반기 시장조사 설문지 문항 작성을 완료했습니다. 검토해 주시겠습니까?\n남: 이메일로 파일을 보내 주면 퇴근 전에 확인해서 피드백을 줄게요.": [275.88, 10.44], "여: 배송 조회를 해 보니까 냉장고가 오늘 오후에 도착한다고 하네요.\n남: 무거울 텐데 경비실에 맡겨 달라고 전화를 해 두는 게 좋지 않을까요?": [286.32, 9.56], "여: 교수님, 학술 세미나 자료집 인쇄본에 오타가 두 군데 발견되었습니다.\n남: 수정 내용을 적은 정오표를 만들어 책 뒤에 붙이는 게 좋겠습니다.": [295.88, 9.56], "남: 어제 국립중앙박물관에서 열린 특별 전시회에 다녀왔습니다. 평일인데도 관람객이 아주 많았습니다. 특히 외국인 관광객들의 호평이 이어졌습니다.": [305.44, 11.08], "여: 직장인 대상 설문조사 결과, 스트레스를 가장 많이 받는 요일은 수요일로 나타났습니다. 업무 피로 누적과 주말이 아직 멀었다는 심리적 요인 때문입니다.": [316.52, 11.2], "남: 소방청은 최근 건조한 날씨가 지속됨에 따라 산불 예방 경보를 최고 단계로 격상했습니다. 산불의 80%가 등산객의 부주의로 발생합니다.": [327.72, 10.72], "여: 친환경 소비 트렌드가 확산되면서 대형마트에서 플라스틱 포장재를 쓰지 않는 '리필 스테이션'이 인기를 끌고 있습니다. 포장재 비용이 들지 않아 20~30% 저렴합니다.": [338.44, 12.16], "남: 청소년들이 하루 4시간 이상 숏폼 동영상을 시청합니다. 짧고 자극적인 영상에 노출되면 문해력이 저하될 수 있습니다. 학교와 가정에서 독서 습관을 지도해야 합니다.": [350.6, 12.2], "여: 기업들이 재택근무를 폐지하려는 움직임을 보이고 있습니다. 유연한 재택근무 제도는 직원 만족도를 높이고 우수 인재를 유치하는 강력한 무기입니다.": [362.8, 10.6], "남: 많은 사람들이 면역력을 높이기 위해 영양제를 복용합니다. 하지만 합성 영양제는 과다 복용 시 간이나 신장에 부담을 줍니다. 신선한 채소와 과일로 천연 영양소를 섭취하는 것이 가장 안전합니다.": [373.4, 15.24], "여: 도시 재생 사업을 할 때 낡은 건물을 모두 허물고 고층 빌딩을 짓는 것만이 답은 아닙니다. 지역의 역사와 주민의 추억이 담긴 공간을 보존하면서 시설을 개조해야 합니다.": [388.64, 11.72]};
var _listenAu=null,_listenTimer=null;
var _origSpeakText=speakText;
speakText=function(text){var o=LISTEN_OFF[text];if(o){try{if(!_listenAu)_listenAu=new Audio('listening-audio.mp3');_listenAu.pause();_listenAu.currentTime=o[0];clearTimeout(_listenTimer);_listenAu.onplaying=function(){clearTimeout(_listenTimer);_listenTimer=setTimeout(function(){_listenAu.pause()},o[1]*1000+80);};_listenAu.play().catch(function(){});return true}catch(e){}}return _origSpeakText(text);};
