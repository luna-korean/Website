// ============ إعدادات الصوت والقراءة ============
let audioPlayer = new Audio(), isAudioMode = false, timestampCheckTimer = null, lastHighlightedSentence = -1;
let storySpeech = null, currentUtterance = null, activeStoryId = -1, currentSentenceIdx = 0, isPlaying = false, wordTimer = null;
let storyPausePosition = {};
let currentTab = 0;

// ===== تفعيل TTS عند أول نقرة =====
document.addEventListener('click', function initTTS() {
    if ('speechSynthesis' in window) {
        const dummy = new SpeechSynthesisUtterance('');
        dummy.volume = 0;
        speechSynthesis.speak(dummy);
    }
}, { once: true });

function loadVoices(){if('speechSynthesis' in window){storySpeech=window.speechSynthesis;storySpeech.getVoices();return true}return false}
function speakSentence(text,callback){if(!storySpeech)loadVoices();if(!storySpeech){if(callback)callback();return};storySpeech.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=0.75;u.pitch=1.0;u.volume=1.0;const voices=storySpeech.getVoices();const kv=voices.find(v=>v.lang.includes('ko'));if(kv)u.voice=kv;var ended=false;u.onend=function(){if(!ended){ended=true;if(callback)callback()}};u.onerror=function(){if(!ended){ended=true;if(callback)callback()}};setTimeout(function(){if(!ended){ended=true;if(callback)callback()}},20000);currentUtterance=u;storySpeech.speak(u)}

function toggleAudio(storyIdx){
    if(storyAudioFiles[storyIdx]){
        if(isPlaying && activeStoryId === storyIdx && isAudioMode){
            audioPlayer.pause();
            storyPausePosition[storyIdx] = audioPlayer.currentTime;
            isPlaying = false;
            stopTimestampCheck();
            setPausedUI(storyIdx);
            showStoryToast('⏸ تم الإيقاف المؤقت - سيتم الاستئناف من نفس المكان');
            return;
        }
        if(storyPausePosition[storyIdx] && activeStoryId === storyIdx){
            audioPlayer.currentTime = storyPausePosition[storyIdx];
        }
        if(isPlaying){
            stopAllAudio();
            if(activeStoryId !== storyIdx) resetBtnUI(activeStoryId);
        }
        activeStoryId = storyIdx;
        isPlaying = true;
        isAudioMode = true;
        lastHighlightedSentence = -1;
        currentSentenceIdx = 0;
        setPlayingUI(storyIdx);
        if(!audioPlayer.src || audioPlayer.src !== storyAudioFiles[storyIdx]){
            audioPlayer.src = storyAudioFiles[storyIdx];
            if(storyPausePosition[storyIdx]){
                audioPlayer.currentTime = storyPausePosition[storyIdx];
            }
        }
        audioPlayer.play();
        if(storyTimestamps[storyIdx]) startTimestampCheck(storyIdx);
        audioPlayer.onended = function(){
            stopAllAudio();
            stopTimestampCheck();
            resetBtnUI(storyIdx);
            delete storyPausePosition[storyIdx];
            showStoryToast('✅ انتهت القصة!');
        };
        audioPlayer.onerror = function(){
            stopAllAudio();
            stopTimestampCheck();
            resetBtnUI(storyIdx);
            showStoryToast('⚠️ خطأ في تحميل الصوت');
        };
        return;
    }
    // ===== وضع TTS =====
    if (!('speechSynthesis' in window)) {
        showToast('⚠️ المتصفح لا يدعم النطق الصوتي');
        return;
    }
    if(isPlaying && activeStoryId === storyIdx && !isAudioMode){
        stopAudio();
        setPausedUI(storyIdx);
        showStoryToast('⏸ تم الإيقاف المؤقت');
        return;
    }
    if(isPlaying && activeStoryId !== storyIdx){
        stopAudio();
        resetBtnUI(activeStoryId);
    }
    isPlaying = true;
    activeStoryId = storyIdx;
    isAudioMode = false;
    currentSentenceIdx = storyPausePosition[storyIdx] || 0;
    setPlayingUI(storyIdx);
    playNext();
}

function startTimestampCheck(storyIdx){
    stopTimestampCheck();
    lastHighlightedSentence = -1;
    timestampCheckTimer = setInterval(function(){
        if(!isPlaying || !isAudioMode) return;
        const ct = audioPlayer.currentTime;
        const ts = storyTimestamps[storyIdx];
        if(!ts) return;
        let found = -1;
        for(let i = 0; i < ts.length; i++){
            if(ct >= ts[i].start && ct <= ts[i].end){
                found = i;
                break;
            }
        }
        if(found !== -1 && found !== lastHighlightedSentence){
            lastHighlightedSentence = found;
            currentSentenceIdx = found;
            highlightSentencePurple(storyIdx, found);
        }
    }, 150);
}

function stopTimestampCheck(){
    if(timestampCheckTimer){
        clearInterval(timestampCheckTimer);
        timestampCheckTimer = null;
    }
    lastHighlightedSentence = -1;
}

function highlightSentencePurple(storyIdx, sentIdx){
    const containers = document.querySelectorAll('#storyText' + storyIdx);
    let container = null;
    containers.forEach(function(c){ if(c.offsetParent !== null) container = c; });
    if(!container) container = containers[containers.length-1];
    if(!container) return;
    const allKr = container.querySelectorAll('.kr-block');
    const allAr = container.querySelectorAll('.ar-block');
    allKr.forEach(kr => { kr.style.background = 'transparent'; kr.style.borderRadius = '0'; kr.style.padding = '0'; kr.style.outline='none'; });
    allAr.forEach(ar => { ar.style.opacity = '0.4'; ar.style.fontWeight = '500'; });
    if(allKr[sentIdx]){
        allKr[sentIdx].style.background = 'rgba(214,51,132,0.28)';allKr[sentIdx].style.outline='2px solid rgba(214,51,132,0.55)';
        allKr[sentIdx].style.borderRadius = '10px';
        allKr[sentIdx].style.padding = '6px 10px';
    }
    if(allAr[sentIdx]){
        allAr[sentIdx].style.opacity = '1';
        allAr[sentIdx].style.fontWeight = '900';
        allAr[sentIdx].scrollIntoView({behavior:'smooth', block:'center'});
    }
}

function stopAllAudio(){
    isPlaying = false;
    isAudioMode = false;
    stopTimestampCheck();
    if(audioPlayer){
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
    }
    if(storySpeech) try{ storySpeech.cancel(); } catch(e){}
    if(wordTimer !== null){
        clearInterval(wordTimer);
        wordTimer = null;
    }
}

function playNext(){
    if(!isPlaying) return;
    if(wordTimer !== null){ clearInterval(wordTimer); wordTimer = null; }
    const data = allStories[activeStoryId];
    if(!data || currentSentenceIdx >= data.length){
        stopAudio();
        resetBtnUI(activeStoryId);
        return;
    }
    const container = document.getElementById('storyText' + activeStoryId);
    if(container) container.querySelectorAll('.word').forEach(w => w.classList.remove('active-word'));
    
    // ✅ تمييز الجملة الحالية تماماً مثل القصص الصوتية
    highlightSentencePurple(activeStoryId, currentSentenceIdx);
    
    // نطق الجملة ثم الانتقال للتالية
    speakSentence(data[currentSentenceIdx].kr, function(){
        if(container) container.querySelectorAll('.word').forEach(w => w.classList.remove('active-word'));
        currentSentenceIdx++;
        if(isPlaying && currentSentenceIdx < data.length) setTimeout(function(){ playNext(); }, 400);
        else if(currentSentenceIdx >= data.length){ stopAudio(); resetBtnUI(activeStoryId); }
    });
}

function trackWords(storyIdx, sentIdx, text){
    // لم تعد مستخدمة، لكن نحتفظ بها لتجنب الأخطاء
}

function highlightCurrentSentence(storyIdx, sentIdx){
    const container = document.getElementById('storyText' + storyIdx);
    if(!container) return;
    const arBlocks = container.querySelectorAll('.ar-block');
    if(arBlocks[sentIdx]) arBlocks[sentIdx].scrollIntoView({behavior:'smooth', block:'center'});
}

function stopAudio(){
    isPlaying = false;
    isAudioMode = false;
    stopTimestampCheck();
    if(wordTimer !== null){
        clearInterval(wordTimer);
        wordTimer = null;
    }
    if(audioPlayer){
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
    }
    if(storySpeech) try{ storySpeech.cancel(); } catch(e){}
    currentUtterance = null;
}

function resetBtnUI(idx){
    const btn = document.getElementById('btnContent' + idx);
    const status = document.getElementById('ttsStatus' + idx);
    if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>تشغيل الصوت</span>';
    if(status) status.innerText = '';
}

function setPlayingUI(idx){
    const btn = document.getElementById('btnContent' + idx);
    const status = document.getElementById('ttsStatus' + idx);
    if(btn) btn.innerHTML = '<div class="wave-bars"><span></span><span></span><span></span><span></span><span></span></div><span>إيقاف مؤقت</span>';
    if(status) status.innerText = '🎵 جارٍ التشغيل...';
}

function setPausedUI(idx){
    const btn = document.getElementById('btnContent' + idx);
    const status = document.getElementById('ttsStatus' + idx);
    if(btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> <span>متابعة التشغيل</span>';
    if(status) status.innerText = '⏸ متوقف مؤقتاً';
}

function cancelTTS(){ stopAudio(); }

// ============ دوال التنقل ============
// ملاحظة: showScreen / switchToMainScreen / switchToStoriesList / openStoryDetails /
// switchToStoriesScreen / openReading / openListening / openWriting / goToChatWithDelay
// معرّفة في web-adapter.js وتعمل بشكل صحيح مع هيكل الصفحة الحالي (page-screen / nav-item).
// تمت إزالة النسخ القديمة من هنا لأنها كانت مكتوبة لهيكل HTML قديم مختلف
// (تستخدم كلاسات .app-screen / .navigation-tab وعنصر #bottomNav غير الموجودين في هذه الصفحة)
// وكانت تُحمَّل بعد web-adapter.js فتستبدل النسخة الصحيحة بنسخة معطوبة، مما كان يمنع
// تبديل الشاشات (وبالتالي يمنع التمرير التلقائي عند الضغط على "حسابي"/"تعلم"/إلخ)
// ويكسر فتح وتشغيل القصص.

// ============ المحتوى التعليمي ============
const tips=["حاول أن تتعلم 5 كلمات جديدة يوميًا واستخدمها في جمل.","شاهد مسلسلات كورية بترجمة كورية لتحسين مهاراتك.","استخدم تطبيق المذكرات لكتابة يومياتك باللغة الكورية.","كرر الكلمات بصوت عالٍ لتثبيت النطق الصحيح.","خصص 10 دقائق يوميًا لمراجعة المفردات القديمة.","حاول التفكير باللغة الكورية بدلاً من الترجمة الحرفية.","اقرأ قصص الأطفال بالكورية، فمفرداتها بسيطة ومفيدة.","استمع إلى الأغاني الكورية وحاول كتابة الكلمات التي تسمعها.","شارك في مجموعات تعلم اللغة الكورية على الإنترنت للممارسة.","لا تخف من الأخطاء، فكل خطأ هو خطوة نحو الإتقان.","ضع أهدافًا أسبوعية صغيرة، مثل حفظ 30 كلمة جديدة.","حاول أن تقرأ مقالاً إخباريًا بالكورية مرة في الأسبوع.","اكتب منشورات قصيرة بالكورية على وسائل التواصل الاجتماعي.","شاهد مقاطع يوتيوب تعليمية عن القواعد الكورية.","استخدم خاصية الترجمة في هاتفك لممارسة النطق.","حاول التحدث مع متحدثين أصليين عبر تطبيقات التبادل اللغوي.","خصص دفترًا للمفردات الصعبة وراجعها بانتظام.","تعلم جملة كورية كاملة بدلاً من كلمة واحدة في كل مرة.","استمع إلى البودكاست الكوري أثناء المشي أو القيادة.","جرب كتابة تعليقات بالكورية على منشورات أصدقائك الكوريين."];
const topikFacts=["امتحان TOPIK I يتكون من 30 سؤال استماع و 30 سؤال قراءة، ومدة الاختبار 100 دقيقة.","امتحان TOPIK II يتكون من 50 سؤال استماع، 4 أسئلة كتابة، و 50 سؤال قراءة. مدته 180 دقيقة.","للحصول على المستوى 3 في TOPIK II، يجب أن تحصل على 120 نقطة على الأقل من 300.","المستوى 6 (الأعلى) يتطلب 230 نقطة في TOPIK II.","تقام امتحانات TOPIK 6 مرات في السنة داخل كوريا، و 4 مرات خارجها.","نتائج الامتحان تبقى صالحة لمدة سنتين من تاريخ الإعلان.","يمكنك استخدام قاموس ورقي في قسم الكتابة فقط (TOPIK II).","السرعة مهمة جدًا في قسم القراءة؛ حاول أن لا تتجاوز دقيقة واحدة لكل سؤال.","الأسئلة 51-52 في الكتابة هي أسئلة إكمال فراغات، وهي أسهل جزء للحصول على نقاط.","الأسئلة 53-54 في الكتابة تتطلب كتابة نصوص طويلة (رسم بياني + مقال)، فتدرب عليها كثيرًا.","TOPIK I يمنح مستويين فقط: المستوى 1 (80 نقطة) والمستوى 2 (140 نقطة).","القسم الأصعب في TOPIK II هو الاستماع المتقدم (الأسئلة 21-50) حيث المحادثات طويلة ومعقدة.","يمكن استخدام اللغة الإنجليزية أو الكورية فقط في التعليمات داخل قاعة الامتحان.","يُسمح بدخول الامتحان بقلم رصاص فقط، ولا يُسمح بالأقلام الجافة أو الحبر.","نتيجة الامتحان تُعلن عادة بعد حوالي شهر من تاريخ الاختبار.","لا يوجد نجاح أو رسوب في TOPIK، بل تحصل على مستوى حسب درجتك.","في كوريا، يستخدم TOPIK للقبول الجامعي والتوظيف وطلب الإقامة الدائمة.","هناك كتب تحضيرية رسمية من المعهد الكوري للتعليم (NIIED) يمكنك تحميلها مجانًا.","الاستماع في TOPIK II يحتوي على مقاطع من نشرات الأخبار والبرامج الحوارية.","سؤال الكتابة 53 يعرض رسمًا بيانيًا ويطلب منك وصفه في 200-300 كلمة كورية."];
const motivations=["كل حرف تتعلمه يقرّبك من حلمك. لا تتوقف!","أنت اليوم أفضل من الأمس، وغدًا ستكون أفضل.","تذكر دائمًا لماذا بدأت، ولتكن هذه قوتك.","لا تقارن رحلتك برحلة الآخرين، فلكلٍ طريقه الخاص.","النجاح ليس نهاية، والفشل ليس قاتلًا، الشجاعة للاستمرار هي ما يهم.","الأشياء العظيمة تستغرق وقتًا، كن صبورًا مع نفسك.","كل دقيقة تقضيها في التعلم هي استثمار في مستقبلك.","أنت تتعلم واحدة من أصعب اللغات في العالم، وهذا إنجاز بحد ذاته!","تخيل نفسك تتحدث الكورية بطلاقة، هذا الحلم قريب جدًا.","العقبة الوحيدة بينك وبين هدفك هي القصة التي ترويها لنفسك.","لا تيأس، كل متحدث طليق بدأ من الصفر مثلك تمامًا.","فخور بك لأنك مستمر رغم الصعوبات.","قوة الإرادة تصنع المستحيل. ثق بنفسك.","ما تتعلمه اليوم سيصبح سلاحك غدًا.","رحلة تعلم اللغة ممتعة بقدر ما هي مفيدة، استمتع بها!","أنت لست وحدك، ملايين يتعلمون الكورية حول العالم.","لا يوجد وقت متأخر للبدء، كل لحظة هي فرصة جديدة.","ضع صورة لهدفك أمامك دائمًا لتذكرك لماذا تتعلم.","كلما شعرت بالإحباط، تذكر كم قطعت من طريق.","الاستسلام هو الهزيمة الوحيدة، أما التأخر في التقدم فهو طبيعي."];
function getNonRepeatingItem(arr, storageKey) { let used = JSON.parse(localStorage.getItem(storageKey) || '[]'); let available = arr.filter((_, i) => !used.includes(i)); if (available.length === 0) { used = []; available = [...arr]; } const randomAvailableIndex = Math.floor(Math.random() * available.length); const selectedItem = available[randomAvailableIndex]; const originalIndex = arr.indexOf(selectedItem); used.push(originalIndex); localStorage.setItem(storageKey, JSON.stringify(used)); return selectedItem; }
function refreshTip() { document.getElementById('tipText').textContent = getNonRepeatingItem(tips, 'used_tips'); }
function refreshTopik() { document.getElementById('topikText').textContent = getNonRepeatingItem(topikFacts, 'used_topik'); }
function refreshMotivation() { document.getElementById('motivationText').textContent = getNonRepeatingItem(motivations, 'used_motivations'); }
function loadLearnContent() { refreshTip(); refreshTopik(); refreshMotivation(); }

// ============ الإنجازات ============
function getAchievements() {
    const stored = localStorage.getItem('korean_app_achievements');
    return stored ? JSON.parse(stored) : { storiesCompleted:0, listeningCompleted:0, writingCompleted:0, xp:0, badges:[] };
}
function saveAchievements(data) { localStorage.setItem('korean_app_achievements', JSON.stringify(data)); }
function loadAchievements() {
    const data = getAchievements();
    const total = 40;
    const completed = Math.min(data.storiesCompleted, total);
    const percent = (completed / total) * 100;
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressCharacter').style.left = percent + '%';
    document.getElementById('progressText').textContent = completed + ' / ' + total;
    document.getElementById('statStories').textContent = data.storiesCompleted;
    document.getElementById('statXP').textContent = data.xp;
    document.getElementById('statListening').textContent = data.listeningCompleted || 0;
    document.getElementById('statWriting').textContent = data.writingCompleted || 0;
    const starsRow = document.getElementById('starsRow');
    starsRow.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
        const threshold = (i / 10) * total;
        const earned = completed >= threshold;
        starsRow.innerHTML += `<span class="star-icon" style="opacity:${earned ? 1 : 0.3};">⭐</span>`;
    }
    const allBadges = [
        { id: 'first-story', icon: '📖', name: 'قارئ مبتدئ' },
        { id: 'five-stories', icon: '🌟', name: 'قارئ نشط' },
        { id: 'all-stories', icon: '👑', name: 'ملك القصص' },
        { id: 'first-listen', icon: '🎧', name: 'مستمع' },
        { id: 'first-write', icon: '✍️', name: 'كاتب' }
    ];
    document.getElementById('badgesGrid').innerHTML = allBadges.map(b => {
        const unlocked = data.badges.includes(b.id);
        return `<div class="badge-item ${unlocked ? 'unlocked' : 'locked'}"><span class="badge-icon">${b.icon}</span><span class="badge-name">${b.name}</span></div>`;
    }).join('');
    const msgs = ["🐰 كل قصة تقرّبك من القمة!", "🌸 أنت تتقدم بثبات.. استمر!", "🍰 كل صفحة تزيدك قوة!", "🎀 الأرنب فخور بك!", "🌟 أنت تصنع المعجزات يومًا بعد يوم!", "🍭 تعلمك جميل مثل الحلوى!", "💖 الكورية تحبك وأنت تحبها!"];
    document.getElementById('encouragementMsg').textContent = msgs[Math.floor(Math.random() * msgs.length)];
}

// ============ القصص ============
const emojis = {
    0: '💨', 1: '🐢', 2: '🐦', 3: '🐯', 4: '💧',
    5: '🍉', 6: '🧂', 7: '⚖️', 8: '🐓', 9: '🐭',
    10: '👁️', 11: '🛏️', 12: '📞', 13: '👂', 14: '📄',
    15: '🛗', 16: '🧱', 17: '📻', 18: '⚖️', 19: '🖼️'
};

// ملاحظة: getStoryTitle / initStories / showTab / إنشاء كروت القصص وتفصيلها
// معرّفة في web-adapter.js (getStoryTitle, window.initStories, window.showTab,
// renderStoriesGrid, buildStoryHTML, ensureStoryScreen). تمت إزالة النسخ المكررة هنا.

// ============ الملف الشخصي ============
// ملاحظة: نظام الملف الشخصي (الاسم/الصورة الرمزية/الستريك) موحّد في web-adapter.js
// ويستخدم نفس مفتاح التخزين 'korean_app_achievements' المستخدم في باقي الصفحة (الإحصائيات
// في الصفحة الرئيسية وشاشة الإنجازات). تمت إزالة نظام قديم منفصل كان يخزن البيانات
// تحت مفاتيح مختلفة (user_profile/user_streak) فيتسبب بعدم تطابق البيانات بين الشاشات.

// ============ أحداث الصفحة ============
// استخدام تفويض الأحداث لزر "تم" ليشمل الأزرار المضافة ديناميكياً
document.addEventListener('click', function(e) {
    if (e.target.closest('.action-button-done')) {
        completeStoryAndGoBack();
    }
});

function checkBadges(data) {
    if (data.storiesCompleted >= 1 && !data.badges.includes('first-story')) {
        data.badges.push('first-story');
        showToast('🏅 شارة جديدة: قارئ مبتدئ!');
    }
    if (data.storiesCompleted >= 5 && !data.badges.includes('five-stories')) {
        data.badges.push('five-stories');
        showToast('🌟 شارة جديدة: قارئ نشط!');
    }
    if (data.storiesCompleted >= 10 && !data.badges.includes('all-stories')) {
        data.badges.push('all-stories');
        showToast('👑 شارة جديدة: ملك القصص!');
    }
}

function showToast(message) {
    const existingToast = document.querySelector('.custom-toast');
    if(existingToast) existingToast.remove();
    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.textContent = message;
    toast.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#d63384,#c2185b);color:white;padding:10px 20px;border-radius:20px;font-weight:900;z-index:1000;animation:xpPop 0.5s ease, xpFadeOut 0.5s 2.5s forwards;box-shadow:0 4px 15px rgba(200,50,80,0.4);font-size:14px;font-family:\'Tajawal\',sans-serif;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
function showStoryToast(msg) {
    const existing = document.querySelector('.story-toast');
    if(existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'story-toast';
    toast.textContent = msg;
    toast.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#4a1528;color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:700;z-index:1000;font-family:Tajawal,sans-serif;animation:xpPop 0.5s ease;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

window.addEventListener('load', function() {
    // ============ دمج بيانات القصص الإضافية (data2/data3/data4.js) ============
    // كل ملف بيانات معرّف أصلاً بمعرّفات (id) ثابتة لا تتغير:
    //   data.js  -> قصص الأطفال:   0-9
    //   data2.js -> قصص الرعب:     10-19  (مطابقة لشاشات story-screen-10..19 الموجودة في index.html)
    //   data3.js -> القصص العاطفية: 20-29
    //   data4.js -> القصص الممتعة:  30-39
    // لذلك يكفي الدمج المباشر بدون إعادة ترقيم؛ إعادة الترقيم القديمة هنا كانت
    // تحذف شاشات الرعب الجاهزة (10-19) وتعيد بناءها بقالب مختلف لا يطابق التنسيق (CSS)،
    // كما كانت تزيح أرقام قصص الرعب فتتعارض مع البطاقات المعروضة في الصفحة الرئيسية.

    if (typeof allStories3 !== 'undefined') { // قصص الرعب 10-19
        allStories3.forEach((story, i) => { allStories[10 + i] = story; });
        if (typeof storyTimestamps3 !== 'undefined') Object.assign(storyTimestamps, storyTimestamps3);
        if (typeof storyAudioFiles3 !== 'undefined') Object.assign(storyAudioFiles, storyAudioFiles3);
        if (typeof stories3 !== 'undefined') stories[3] = stories3;
    }

    if (typeof allStories2_emotional !== 'undefined') { // القصص العاطفية 20-29
        allStories2_emotional.forEach((story, i) => { allStories[20 + i] = story; });
        if (typeof storyTimestamps2_emotional !== 'undefined') Object.assign(storyTimestamps, storyTimestamps2_emotional);
        if (typeof storyAudioFiles2_emotional !== 'undefined') Object.assign(storyAudioFiles, storyAudioFiles2_emotional);
        if (typeof emotionalEmojis !== 'undefined') Object.assign(emojis, emotionalEmojis);
        if (typeof stories2_emotional !== 'undefined') stories[2] = stories2_emotional;
    }

    if (typeof allStories1_fun !== 'undefined') { // القصص الممتعة 30-39
        allStories1_fun.forEach((story, i) => { allStories[30 + i] = story; });
        if (typeof storyTimestamps1_fun !== 'undefined') Object.assign(storyTimestamps, storyTimestamps1_fun);
        if (typeof storyAudioFiles1_fun !== 'undefined') Object.assign(storyAudioFiles, storyAudioFiles1_fun);
        if (typeof funEmojis !== 'undefined') Object.assign(emojis, funEmojis);
        if (typeof stories1_fun !== 'undefined') stories[1] = stories1_fun;
    }

    // يملأ نصوص أي شاشة قصة موجودة (0-19) وتترك بناء شاشات 20-39 إلى ensureStoryScreen
    // في web-adapter.js عند فتحها لأول مرة (بالقالب والتنسيق الصحيحين).
    initStories();
    loadVoices();

    // الانتقال التلقائي لشاشة القصص القادم من زر "القصص" في reading-menu.html
    if (sessionStorage.getItem('openStories') === 'true') {
        sessionStorage.removeItem('openStories');
        switchToStoriesScreen();
    } else if (window.location.search.includes('go=stories')) {
        history.replaceState(null, '', window.location.pathname);
        switchToStoriesScreen();
    }

    console.log('✅ التطبيق جاهز');
});
// ===== صوت الفتاة للقصص التي كانت TTS (10-39) مع تتبع متزامن =====
var GIRL_TS={"10": [{"start": 0, "end": 7.96}, {"start": 7.96, "end": 16.4}, {"start": 16.4, "end": 20.6}, {"start": 20.6, "end": 25.44}, {"start": 25.44, "end": 32.16}, {"start": 32.16, "end": 37.04}, {"start": 37.04, "end": 40.52}, {"start": 40.52, "end": 46.76}, {"start": 46.76, "end": 50.44}, {"start": 50.44, "end": 55.84}, {"start": 55.84, "end": 61.32}, {"start": 61.32, "end": 70.72}, {"start": 70.72, "end": 75.8}, {"start": 75.8, "end": 79.4}, {"start": 79.4, "end": 84.2}, {"start": 84.2, "end": 89.48}, {"start": 89.48, "end": 96.12}, {"start": 96.12, "end": 104.64}, {"start": 104.64, "end": 112.6}, {"start": 112.6, "end": 119.76}, {"start": 119.76, "end": 123.4}, {"start": 123.4, "end": 128.2}, {"start": 128.2, "end": 131.64}, {"start": 131.64, "end": 140.08}, {"start": 140.08, "end": 147.08}, {"start": 147.08, "end": 153.68}, {"start": 153.68, "end": 161.92}, {"start": 161.92, "end": 168.76}, {"start": 168.76, "end": 172.32}, {"start": 172.32, "end": 179.36}, {"start": 179.36, "end": 186.0}, {"start": 186.0, "end": 190.84}, {"start": 190.84, "end": 197.08}, {"start": 197.08, "end": 207.72}, {"start": 207.72, "end": 213.96}, {"start": 213.96, "end": 216.84}, {"start": 216.84, "end": 226.44}], "11": [{"start": 226.44, "end": 232.52}, {"start": 232.52, "end": 240.24}, {"start": 240.24, "end": 248.64}, {"start": 248.64, "end": 253.8}, {"start": 253.8, "end": 259.44}, {"start": 259.44, "end": 267.32}, {"start": 267.32, "end": 276.72}, {"start": 276.72, "end": 288.48}, {"start": 288.48, "end": 291.72}, {"start": 291.72, "end": 297.88}, {"start": 297.88, "end": 302.52}, {"start": 302.52, "end": 307.36}, {"start": 307.36, "end": 311.56}, {"start": 311.56, "end": 320.0}, {"start": 320.0, "end": 322.44}, {"start": 322.44, "end": 330.12}, {"start": 330.12, "end": 338.36}, {"start": 338.36, "end": 344.44}, {"start": 344.44, "end": 346.24}, {"start": 346.24, "end": 354.4}, {"start": 354.4, "end": 360.56}, {"start": 360.56, "end": 365.04}, {"start": 365.04, "end": 379.24}, {"start": 379.24, "end": 382.6}, {"start": 382.6, "end": 396.52}, {"start": 396.52, "end": 407.56}, {"start": 407.56, "end": 410.92}, {"start": 410.92, "end": 420.68}, {"start": 420.68, "end": 432.08}], "12": [{"start": 432.08, "end": 436.92}, {"start": 436.92, "end": 442.48}, {"start": 442.48, "end": 451.04}, {"start": 451.04, "end": 456.04}, {"start": 456.04, "end": 463.44}, {"start": 463.44, "end": 472.64}, {"start": 472.64, "end": 480.12}, {"start": 480.12, "end": 485.96}, {"start": 485.96, "end": 492.52}, {"start": 492.52, "end": 498.72}, {"start": 498.72, "end": 507.44}, {"start": 507.44, "end": 510.4}, {"start": 510.4, "end": 521.6}, {"start": 521.6, "end": 526.36}], "13": [{"start": 526.36, "end": 530.44}, {"start": 530.44, "end": 535.4}, {"start": 535.4, "end": 542.64}, {"start": 542.64, "end": 551.4}, {"start": 551.4, "end": 558.92}, {"start": 558.92, "end": 565.16}, {"start": 565.16, "end": 570.16}, {"start": 570.16, "end": 578.36}, {"start": 578.36, "end": 585.56}, {"start": 585.56, "end": 587.92}, {"start": 587.92, "end": 597.56}], "14": [{"start": 597.56, "end": 605.68}, {"start": 605.68, "end": 612.52}, {"start": 612.52, "end": 616.28}, {"start": 616.28, "end": 625.2}, {"start": 625.2, "end": 631.44}, {"start": 631.44, "end": 638.76}, {"start": 638.76, "end": 645.68}, {"start": 645.68, "end": 650.92}, {"start": 650.92, "end": 657.96}, {"start": 657.96, "end": 670.36}, {"start": 670.36, "end": 681.64}, {"start": 681.64, "end": 692.72}, {"start": 692.72, "end": 696.16}, {"start": 696.16, "end": 704.24}, {"start": 704.24, "end": 708.92}, {"start": 708.92, "end": 720.0}, {"start": 720.0, "end": 723.36}, {"start": 723.36, "end": 737.16}], "15": [{"start": 737.16, "end": 743.84}, {"start": 743.84, "end": 750.08}, {"start": 750.08, "end": 755.16}, {"start": 755.16, "end": 764.52}, {"start": 764.52, "end": 769.72}, {"start": 769.72, "end": 773.2}, {"start": 773.2, "end": 779.44}, {"start": 779.44, "end": 790.44}, {"start": 790.44, "end": 800.64}, {"start": 800.64, "end": 805.68}, {"start": 805.68, "end": 815.24}, {"start": 815.24, "end": 822.6}, {"start": 822.6, "end": 830.16}, {"start": 830.16, "end": 835.04}, {"start": 835.04, "end": 841.16}, {"start": 841.16, "end": 851.76}, {"start": 851.76, "end": 859.76}], "16": [{"start": 859.76, "end": 868.6}, {"start": 868.6, "end": 873.72}, {"start": 873.72, "end": 883.72}, {"start": 883.72, "end": 888.28}, {"start": 888.28, "end": 890.92}, {"start": 890.92, "end": 896.72}, {"start": 896.72, "end": 903.8}, {"start": 903.8, "end": 907.44}, {"start": 907.44, "end": 911.96}, {"start": 911.96, "end": 924.4}, {"start": 924.4, "end": 927.84}, {"start": 927.84, "end": 930.24}, {"start": 930.24, "end": 934.88}, {"start": 934.88, "end": 938.4}, {"start": 938.4, "end": 942.92}, {"start": 942.92, "end": 949.36}, {"start": 949.36, "end": 957.44}, {"start": 957.44, "end": 963.64}, {"start": 963.64, "end": 968.8}, {"start": 968.8, "end": 973.4}, {"start": 973.4, "end": 976.84}, {"start": 976.84, "end": 981.8}, {"start": 981.8, "end": 989.2}, {"start": 989.2, "end": 996.84}, {"start": 996.84, "end": 1001.68}, {"start": 1001.68, "end": 1009.96}, {"start": 1009.96, "end": 1021.44}, {"start": 1021.44, "end": 1036.52}], "17": [{"start": 1036.52, "end": 1042.36}, {"start": 1042.36, "end": 1048.0}, {"start": 1048.0, "end": 1059.0}, {"start": 1059.0, "end": 1062.92}, {"start": 1062.92, "end": 1068.72}, {"start": 1068.72, "end": 1080.92}, {"start": 1080.92, "end": 1086.56}, {"start": 1086.56, "end": 1097.88}], "18": [{"start": 1097.88, "end": 1105.04}, {"start": 1105.04, "end": 1111.48}, {"start": 1111.48, "end": 1115.0}, {"start": 1115.0, "end": 1118.4}, {"start": 1118.4, "end": 1124.08}, {"start": 1124.08, "end": 1134.48}, {"start": 1134.48, "end": 1144.4}, {"start": 1144.4, "end": 1149.28}, {"start": 1149.28, "end": 1158.32}, {"start": 1158.32, "end": 1161.56}, {"start": 1161.56, "end": 1166.8}, {"start": 1166.8, "end": 1172.92}, {"start": 1172.92, "end": 1176.44}, {"start": 1176.44, "end": 1191.32}, {"start": 1191.32, "end": 1194.8}, {"start": 1194.8, "end": 1202.0}, {"start": 1202.0, "end": 1208.04}, {"start": 1208.04, "end": 1218.0}, {"start": 1218.0, "end": 1222.56}, {"start": 1222.56, "end": 1227.52}, {"start": 1227.52, "end": 1234.72}, {"start": 1234.72, "end": 1244.76}, {"start": 1244.76, "end": 1258.88}, {"start": 1258.88, "end": 1261.6}, {"start": 1261.6, "end": 1274.24}, {"start": 1274.24, "end": 1284.04}, {"start": 1284.04, "end": 1292.68}, {"start": 1292.68, "end": 1298.08}], "19": [{"start": 1298.08, "end": 1301.28}, {"start": 1301.28, "end": 1305.28}, {"start": 1305.28, "end": 1311.6}, {"start": 1311.6, "end": 1316.4}, {"start": 1316.4, "end": 1321.72}, {"start": 1321.72, "end": 1327.76}, {"start": 1327.76, "end": 1332.64}, {"start": 1332.64, "end": 1336.28}, {"start": 1336.28, "end": 1342.72}, {"start": 1342.72, "end": 1348.28}, {"start": 1348.28, "end": 1350.84}, {"start": 1350.84, "end": 1355.76}, {"start": 1355.76, "end": 1360.44}, {"start": 1360.44, "end": 1365.88}, {"start": 1365.88, "end": 1368.96}, {"start": 1368.96, "end": 1373.16}, {"start": 1373.16, "end": 1380.88}, {"start": 1380.88, "end": 1385.36}], "20": [{"start": 1385.36, "end": 1391.6}, {"start": 1391.6, "end": 1396.8}, {"start": 1396.8, "end": 1401.68}, {"start": 1401.68, "end": 1408.76}, {"start": 1408.76, "end": 1414.8}, {"start": 1414.8, "end": 1421.0}, {"start": 1421.0, "end": 1425.96}, {"start": 1425.96, "end": 1431.68}, {"start": 1431.68, "end": 1440.44}, {"start": 1440.44, "end": 1445.24}, {"start": 1445.24, "end": 1452.24}, {"start": 1452.24, "end": 1457.4}, {"start": 1457.4, "end": 1462.28}, {"start": 1462.28, "end": 1466.52}, {"start": 1466.52, "end": 1474.08}, {"start": 1474.08, "end": 1481.76}, {"start": 1481.76, "end": 1487.68}, {"start": 1487.68, "end": 1492.4}, {"start": 1492.4, "end": 1496.16}, {"start": 1496.16, "end": 1502.44}, {"start": 1502.44, "end": 1507.44}, {"start": 1507.44, "end": 1513.4}, {"start": 1513.4, "end": 1518.0}, {"start": 1518.0, "end": 1524.92}, {"start": 1524.92, "end": 1529.68}, {"start": 1529.68, "end": 1534.2}, {"start": 1534.2, "end": 1538.72}, {"start": 1538.72, "end": 1545.2}, {"start": 1545.2, "end": 1551.32}, {"start": 1551.32, "end": 1558.92}, {"start": 1558.92, "end": 1564.72}, {"start": 1564.72, "end": 1569.76}, {"start": 1569.76, "end": 1575.16}, {"start": 1575.16, "end": 1579.76}, {"start": 1579.76, "end": 1585.56}], "21": [{"start": 1585.56, "end": 1591.28}, {"start": 1591.28, "end": 1597.16}, {"start": 1597.16, "end": 1604.28}, {"start": 1604.28, "end": 1613.88}, {"start": 1613.88, "end": 1618.52}, {"start": 1618.52, "end": 1621.52}, {"start": 1621.52, "end": 1626.24}, {"start": 1626.24, "end": 1632.8}, {"start": 1632.8, "end": 1640.12}, {"start": 1640.12, "end": 1646.08}, {"start": 1646.08, "end": 1652.48}, {"start": 1652.48, "end": 1658.76}, {"start": 1658.76, "end": 1663.92}, {"start": 1663.92, "end": 1670.36}, {"start": 1670.36, "end": 1677.36}, {"start": 1677.36, "end": 1683.12}, {"start": 1683.12, "end": 1686.52}, {"start": 1686.52, "end": 1691.4}, {"start": 1691.4, "end": 1699.6}, {"start": 1699.6, "end": 1705.64}, {"start": 1705.64, "end": 1710.8}, {"start": 1710.8, "end": 1715.6}, {"start": 1715.6, "end": 1718.76}, {"start": 1718.76, "end": 1725.68}, {"start": 1725.68, "end": 1732.68}, {"start": 1732.68, "end": 1739.12}, {"start": 1739.12, "end": 1745.88}, {"start": 1745.88, "end": 1750.48}, {"start": 1750.48, "end": 1754.96}, {"start": 1754.96, "end": 1763.04}, {"start": 1763.04, "end": 1767.36}, {"start": 1767.36, "end": 1771.96}, {"start": 1771.96, "end": 1777.0}], "22": [{"start": 1777.0, "end": 1783.04}, {"start": 1783.04, "end": 1795.4}, {"start": 1795.4, "end": 1800.56}, {"start": 1800.56, "end": 1806.28}, {"start": 1806.28, "end": 1812.76}, {"start": 1812.76, "end": 1819.48}, {"start": 1819.48, "end": 1825.72}, {"start": 1825.72, "end": 1832.64}, {"start": 1832.64, "end": 1839.04}, {"start": 1839.04, "end": 1845.96}, {"start": 1845.96, "end": 1850.36}, {"start": 1850.36, "end": 1855.56}, {"start": 1855.56, "end": 1862.4}, {"start": 1862.4, "end": 1865.2}, {"start": 1865.2, "end": 1870.0}, {"start": 1870.0, "end": 1879.84}, {"start": 1879.84, "end": 1885.08}, {"start": 1885.08, "end": 1888.84}, {"start": 1888.84, "end": 1893.16}, {"start": 1893.16, "end": 1900.72}, {"start": 1900.72, "end": 1906.64}, {"start": 1906.64, "end": 1912.76}, {"start": 1912.76, "end": 1917.32}, {"start": 1917.32, "end": 1921.64}, {"start": 1921.64, "end": 1926.72}, {"start": 1926.72, "end": 1935.36}, {"start": 1935.36, "end": 1938.8}, {"start": 1938.8, "end": 1945.68}, {"start": 1945.68, "end": 1952.12}, {"start": 1952.12, "end": 1958.8}, {"start": 1958.8, "end": 1963.88}], "23": [{"start": 1963.88, "end": 1972.64}, {"start": 1972.64, "end": 1977.8}, {"start": 1977.8, "end": 1984.0}, {"start": 1984.0, "end": 1990.04}, {"start": 1990.04, "end": 1994.96}, {"start": 1994.96, "end": 1999.92}, {"start": 1999.92, "end": 2003.48}, {"start": 2003.48, "end": 2008.28}, {"start": 2008.28, "end": 2012.52}, {"start": 2012.52, "end": 2018.24}, {"start": 2018.24, "end": 2022.76}, {"start": 2022.76, "end": 2027.28}, {"start": 2027.28, "end": 2034.12}, {"start": 2034.12, "end": 2040.6}, {"start": 2040.6, "end": 2048.08}, {"start": 2048.08, "end": 2055.04}, {"start": 2055.04, "end": 2059.4}, {"start": 2059.4, "end": 2064.08}, {"start": 2064.08, "end": 2069.72}, {"start": 2069.72, "end": 2078.2}, {"start": 2078.2, "end": 2084.16}, {"start": 2084.16, "end": 2089.92}, {"start": 2089.92, "end": 2094.76}, {"start": 2094.76, "end": 2099.4}, {"start": 2099.4, "end": 2104.6}, {"start": 2104.6, "end": 2112.28}, {"start": 2112.28, "end": 2119.52}, {"start": 2119.52, "end": 2124.68}, {"start": 2124.68, "end": 2130.4}, {"start": 2130.4, "end": 2134.92}, {"start": 2134.92, "end": 2140.92}, {"start": 2140.92, "end": 2147.52}, {"start": 2147.52, "end": 2153.4}, {"start": 2153.4, "end": 2159.36}], "24": [{"start": 2159.36, "end": 2167.8}, {"start": 2167.8, "end": 2172.64}, {"start": 2172.64, "end": 2179.32}, {"start": 2179.32, "end": 2185.88}, {"start": 2185.88, "end": 2192.08}, {"start": 2192.08, "end": 2197.72}, {"start": 2197.72, "end": 2202.48}, {"start": 2202.48, "end": 2209.4}, {"start": 2209.4, "end": 2212.24}, {"start": 2212.24, "end": 2217.28}, {"start": 2217.28, "end": 2223.56}, {"start": 2223.56, "end": 2226.4}, {"start": 2226.4, "end": 2232.2}, {"start": 2232.2, "end": 2238.16}, {"start": 2238.16, "end": 2242.84}, {"start": 2242.84, "end": 2249.04}, {"start": 2249.04, "end": 2253.36}, {"start": 2253.36, "end": 2260.8}, {"start": 2260.8, "end": 2268.72}, {"start": 2268.72, "end": 2273.44}, {"start": 2273.44, "end": 2278.08}, {"start": 2278.08, "end": 2282.52}, {"start": 2282.52, "end": 2288.2}, {"start": 2288.2, "end": 2292.88}, {"start": 2292.88, "end": 2298.04}, {"start": 2298.04, "end": 2304.72}, {"start": 2304.72, "end": 2311.08}], "25": [{"start": 2311.08, "end": 2315.88}, {"start": 2315.88, "end": 2322.28}, {"start": 2322.28, "end": 2327.0}, {"start": 2327.0, "end": 2331.76}, {"start": 2331.76, "end": 2336.24}, {"start": 2336.24, "end": 2343.72}, {"start": 2343.72, "end": 2348.76}, {"start": 2348.76, "end": 2353.4}, {"start": 2353.4, "end": 2357.76}, {"start": 2357.76, "end": 2361.88}, {"start": 2361.88, "end": 2368.04}, {"start": 2368.04, "end": 2372.0}, {"start": 2372.0, "end": 2375.44}, {"start": 2375.44, "end": 2382.56}, {"start": 2382.56, "end": 2387.44}, {"start": 2387.44, "end": 2394.36}, {"start": 2394.36, "end": 2398.6}, {"start": 2398.6, "end": 2404.2}, {"start": 2404.2, "end": 2409.12}, {"start": 2409.12, "end": 2416.08}, {"start": 2416.08, "end": 2422.4}, {"start": 2422.4, "end": 2428.6}, {"start": 2428.6, "end": 2434.24}, {"start": 2434.24, "end": 2439.2}, {"start": 2439.2, "end": 2443.72}, {"start": 2443.72, "end": 2448.84}, {"start": 2448.84, "end": 2453.32}, {"start": 2453.32, "end": 2459.8}, {"start": 2459.8, "end": 2465.2}, {"start": 2465.2, "end": 2469.8}, {"start": 2469.8, "end": 2475.64}, {"start": 2475.64, "end": 2479.04}, {"start": 2479.04, "end": 2484.04}, {"start": 2484.04, "end": 2488.4}], "26": [{"start": 2488.4, "end": 2495.4}, {"start": 2495.4, "end": 2500.28}, {"start": 2500.28, "end": 2504.8}, {"start": 2504.8, "end": 2511.12}, {"start": 2511.12, "end": 2516.48}, {"start": 2516.48, "end": 2521.72}, {"start": 2521.72, "end": 2526.56}, {"start": 2526.56, "end": 2532.72}, {"start": 2532.72, "end": 2540.32}, {"start": 2540.32, "end": 2545.52}, {"start": 2545.52, "end": 2552.04}, {"start": 2552.04, "end": 2558.32}, {"start": 2558.32, "end": 2562.28}, {"start": 2562.28, "end": 2567.0}, {"start": 2567.0, "end": 2572.28}, {"start": 2572.28, "end": 2578.4}, {"start": 2578.4, "end": 2583.16}, {"start": 2583.16, "end": 2587.96}, {"start": 2587.96, "end": 2594.96}, {"start": 2594.96, "end": 2600.4}, {"start": 2600.4, "end": 2605.44}, {"start": 2605.44, "end": 2609.92}, {"start": 2609.92, "end": 2613.72}, {"start": 2613.72, "end": 2621.08}, {"start": 2621.08, "end": 2626.72}, {"start": 2626.72, "end": 2633.28}, {"start": 2633.28, "end": 2640.4}, {"start": 2640.4, "end": 2644.84}, {"start": 2644.84, "end": 2651.64}, {"start": 2651.64, "end": 2657.6}, {"start": 2657.6, "end": 2660.72}], "27": [{"start": 2660.72, "end": 2665.76}, {"start": 2665.76, "end": 2671.6}, {"start": 2671.6, "end": 2676.52}, {"start": 2676.52, "end": 2680.76}, {"start": 2680.76, "end": 2686.68}, {"start": 2686.68, "end": 2691.12}, {"start": 2691.12, "end": 2697.4}, {"start": 2697.4, "end": 2703.08}, {"start": 2703.08, "end": 2709.2}, {"start": 2709.2, "end": 2716.32}, {"start": 2716.32, "end": 2719.72}, {"start": 2719.72, "end": 2724.24}, {"start": 2724.24, "end": 2729.88}, {"start": 2729.88, "end": 2735.84}, {"start": 2735.84, "end": 2741.96}, {"start": 2741.96, "end": 2747.0}, {"start": 2747.0, "end": 2753.52}, {"start": 2753.52, "end": 2758.28}, {"start": 2758.28, "end": 2763.24}, {"start": 2763.24, "end": 2770.0}, {"start": 2770.0, "end": 2774.44}, {"start": 2774.44, "end": 2779.2}, {"start": 2779.2, "end": 2783.72}, {"start": 2783.72, "end": 2789.32}, {"start": 2789.32, "end": 2793.8}, {"start": 2793.8, "end": 2798.08}, {"start": 2798.08, "end": 2803.36}, {"start": 2803.36, "end": 2808.56}, {"start": 2808.56, "end": 2812.8}, {"start": 2812.8, "end": 2817.64}, {"start": 2817.64, "end": 2822.44}, {"start": 2822.44, "end": 2828.32}, {"start": 2828.32, "end": 2834.36}], "28": [{"start": 2834.36, "end": 2841.96}, {"start": 2841.96, "end": 2846.8}, {"start": 2846.8, "end": 2854.56}, {"start": 2854.56, "end": 2861.08}, {"start": 2861.08, "end": 2866.16}, {"start": 2866.16, "end": 2871.36}, {"start": 2871.36, "end": 2874.88}, {"start": 2874.88, "end": 2879.92}, {"start": 2879.92, "end": 2885.64}, {"start": 2885.64, "end": 2892.44}, {"start": 2892.44, "end": 2900.76}, {"start": 2900.76, "end": 2906.28}, {"start": 2906.28, "end": 2911.92}, {"start": 2911.92, "end": 2915.72}, {"start": 2915.72, "end": 2920.8}, {"start": 2920.8, "end": 2925.6}, {"start": 2925.6, "end": 2930.48}, {"start": 2930.48, "end": 2936.2}, {"start": 2936.2, "end": 2939.96}, {"start": 2939.96, "end": 2943.24}, {"start": 2943.24, "end": 2948.12}, {"start": 2948.12, "end": 2951.48}, {"start": 2951.48, "end": 2955.84}, {"start": 2955.84, "end": 2964.12}, {"start": 2964.12, "end": 2970.6}, {"start": 2970.6, "end": 2976.84}], "29": [{"start": 2976.84, "end": 2981.56}, {"start": 2981.56, "end": 2988.2}, {"start": 2988.2, "end": 2993.84}, {"start": 2993.84, "end": 3000.36}, {"start": 3000.36, "end": 3006.2}, {"start": 3006.2, "end": 3010.48}, {"start": 3010.48, "end": 3015.8}, {"start": 3015.8, "end": 3020.44}, {"start": 3020.44, "end": 3024.96}, {"start": 3024.96, "end": 3031.4}, {"start": 3031.4, "end": 3035.84}, {"start": 3035.84, "end": 3041.84}, {"start": 3041.84, "end": 3046.68}, {"start": 3046.68, "end": 3052.6}, {"start": 3052.6, "end": 3058.88}, {"start": 3058.88, "end": 3065.72}, {"start": 3065.72, "end": 3070.24}, {"start": 3070.24, "end": 3076.56}, {"start": 3076.56, "end": 3081.68}, {"start": 3081.68, "end": 3087.44}, {"start": 3087.44, "end": 3092.84}, {"start": 3092.84, "end": 3097.92}, {"start": 3097.92, "end": 3101.24}, {"start": 3101.24, "end": 3105.88}, {"start": 3105.88, "end": 3110.12}, {"start": 3110.12, "end": 3114.84}, {"start": 3114.84, "end": 3119.12}, {"start": 3119.12, "end": 3125.36}, {"start": 3125.36, "end": 3129.96}, {"start": 3129.96, "end": 3135.72}, {"start": 3135.72, "end": 3142.28}, {"start": 3142.28, "end": 3149.08}], "30": [{"start": 3149.08, "end": 3154.76}, {"start": 3154.76, "end": 3162.0}, {"start": 3162.0, "end": 3167.08}, {"start": 3167.08, "end": 3171.4}, {"start": 3171.4, "end": 3177.08}, {"start": 3177.08, "end": 3184.08}, {"start": 3184.08, "end": 3188.96}, {"start": 3188.96, "end": 3194.0}, {"start": 3194.0, "end": 3201.0}, {"start": 3201.0, "end": 3205.68}, {"start": 3205.68, "end": 3211.8}, {"start": 3211.8, "end": 3216.68}, {"start": 3216.68, "end": 3223.52}, {"start": 3223.52, "end": 3231.68}, {"start": 3231.68, "end": 3234.64}, {"start": 3234.64, "end": 3241.88}, {"start": 3241.88, "end": 3246.88}, {"start": 3246.88, "end": 3254.32}, {"start": 3254.32, "end": 3258.76}, {"start": 3258.76, "end": 3263.6}, {"start": 3263.6, "end": 3269.64}, {"start": 3269.64, "end": 3273.28}, {"start": 3273.28, "end": 3279.12}, {"start": 3279.12, "end": 3284.08}, {"start": 3284.08, "end": 3291.56}, {"start": 3291.56, "end": 3298.0}, {"start": 3298.0, "end": 3304.36}, {"start": 3304.36, "end": 3309.32}, {"start": 3309.32, "end": 3312.64}], "31": [{"start": 3312.64, "end": 3318.64}, {"start": 3318.64, "end": 3326.2}, {"start": 3326.2, "end": 3330.72}, {"start": 3330.72, "end": 3335.48}, {"start": 3335.48, "end": 3340.28}, {"start": 3340.28, "end": 3346.2}, {"start": 3346.2, "end": 3350.36}, {"start": 3350.36, "end": 3353.64}, {"start": 3353.64, "end": 3359.2}, {"start": 3359.2, "end": 3365.48}, {"start": 3365.48, "end": 3370.36}, {"start": 3370.36, "end": 3374.68}, {"start": 3374.68, "end": 3382.28}, {"start": 3382.28, "end": 3385.88}, {"start": 3385.88, "end": 3393.84}, {"start": 3393.84, "end": 3398.2}, {"start": 3398.2, "end": 3404.36}, {"start": 3404.36, "end": 3411.56}, {"start": 3411.56, "end": 3416.76}, {"start": 3416.76, "end": 3420.2}, {"start": 3420.2, "end": 3426.04}, {"start": 3426.04, "end": 3432.84}, {"start": 3432.84, "end": 3436.36}, {"start": 3436.36, "end": 3441.92}, {"start": 3441.92, "end": 3448.0}, {"start": 3448.0, "end": 3453.68}, {"start": 3453.68, "end": 3457.24}, {"start": 3457.24, "end": 3461.44}, {"start": 3461.44, "end": 3466.4}], "32": [{"start": 3466.4, "end": 3471.12}, {"start": 3471.12, "end": 3477.36}, {"start": 3477.36, "end": 3483.28}, {"start": 3483.28, "end": 3489.08}, {"start": 3489.08, "end": 3494.2}, {"start": 3494.2, "end": 3499.96}, {"start": 3499.96, "end": 3505.24}, {"start": 3505.24, "end": 3514.72}, {"start": 3514.72, "end": 3517.88}, {"start": 3517.88, "end": 3523.76}, {"start": 3523.76, "end": 3528.72}, {"start": 3528.72, "end": 3534.52}, {"start": 3534.52, "end": 3538.8}, {"start": 3538.8, "end": 3542.68}, {"start": 3542.68, "end": 3549.84}, {"start": 3549.84, "end": 3554.28}, {"start": 3554.28, "end": 3557.92}, {"start": 3557.92, "end": 3563.56}, {"start": 3563.56, "end": 3567.96}, {"start": 3567.96, "end": 3573.76}, {"start": 3573.76, "end": 3580.84}, {"start": 3580.84, "end": 3584.04}, {"start": 3584.04, "end": 3589.92}, {"start": 3589.92, "end": 3593.56}, {"start": 3593.56, "end": 3598.0}, {"start": 3598.0, "end": 3601.24}, {"start": 3601.24, "end": 3607.64}, {"start": 3607.64, "end": 3613.08}, {"start": 3613.08, "end": 3620.08}], "33": [{"start": 3620.08, "end": 3624.88}, {"start": 3624.88, "end": 3631.56}, {"start": 3631.56, "end": 3637.72}, {"start": 3637.72, "end": 3642.8}, {"start": 3642.8, "end": 3649.04}, {"start": 3649.04, "end": 3653.32}, {"start": 3653.32, "end": 3660.4}, {"start": 3660.4, "end": 3666.44}, {"start": 3666.44, "end": 3671.44}, {"start": 3671.44, "end": 3674.84}, {"start": 3674.84, "end": 3680.72}, {"start": 3680.72, "end": 3690.92}, {"start": 3690.92, "end": 3696.88}, {"start": 3696.88, "end": 3704.0}, {"start": 3704.0, "end": 3710.0}, {"start": 3710.0, "end": 3716.72}, {"start": 3716.72, "end": 3721.64}], "34": [{"start": 3721.64, "end": 3727.16}, {"start": 3727.16, "end": 3733.76}, {"start": 3733.76, "end": 3738.88}, {"start": 3738.88, "end": 3743.12}, {"start": 3743.12, "end": 3747.96}, {"start": 3747.96, "end": 3752.56}, {"start": 3752.56, "end": 3755.48}, {"start": 3755.48, "end": 3762.44}, {"start": 3762.44, "end": 3766.76}, {"start": 3766.76, "end": 3771.64}, {"start": 3771.64, "end": 3775.96}, {"start": 3775.96, "end": 3780.92}, {"start": 3780.92, "end": 3786.36}, {"start": 3786.36, "end": 3794.72}, {"start": 3794.72, "end": 3801.28}, {"start": 3801.28, "end": 3805.16}, {"start": 3805.16, "end": 3812.44}, {"start": 3812.44, "end": 3817.48}, {"start": 3817.48, "end": 3823.08}, {"start": 3823.08, "end": 3832.04}, {"start": 3832.04, "end": 3838.52}], "35": [{"start": 3838.52, "end": 3844.04}, {"start": 3844.04, "end": 3851.12}, {"start": 3851.12, "end": 3856.2}, {"start": 3856.2, "end": 3861.16}, {"start": 3861.16, "end": 3867.36}, {"start": 3867.36, "end": 3872.28}, {"start": 3872.28, "end": 3879.24}, {"start": 3879.24, "end": 3885.28}, {"start": 3885.28, "end": 3889.64}, {"start": 3889.64, "end": 3895.24}, {"start": 3895.24, "end": 3899.8}, {"start": 3899.8, "end": 3904.92}, {"start": 3904.92, "end": 3909.44}, {"start": 3909.44, "end": 3916.32}, {"start": 3916.32, "end": 3924.76}, {"start": 3924.76, "end": 3931.12}, {"start": 3931.12, "end": 3939.8}, {"start": 3939.8, "end": 3944.32}, {"start": 3944.32, "end": 3950.64}, {"start": 3950.64, "end": 3955.16}], "36": [{"start": 3955.16, "end": 3960.64}, {"start": 3960.64, "end": 3967.4}, {"start": 3967.4, "end": 3970.8}, {"start": 3970.8, "end": 3980.84}, {"start": 3980.84, "end": 3984.52}, {"start": 3984.52, "end": 3991.24}, {"start": 3991.24, "end": 3996.2}, {"start": 3996.2, "end": 4003.36}, {"start": 4003.36, "end": 4012.96}, {"start": 4012.96, "end": 4018.2}, {"start": 4018.2, "end": 4026.32}, {"start": 4026.32, "end": 4031.52}, {"start": 4031.52, "end": 4035.04}, {"start": 4035.04, "end": 4044.0}, {"start": 4044.0, "end": 4050.84}, {"start": 4050.84, "end": 4055.08}, {"start": 4055.08, "end": 4059.04}, {"start": 4059.04, "end": 4063.16}, {"start": 4063.16, "end": 4067.96}, {"start": 4067.96, "end": 4072.52}], "37": [{"start": 4072.52, "end": 4079.44}, {"start": 4079.44, "end": 4085.64}, {"start": 4085.64, "end": 4091.04}, {"start": 4091.04, "end": 4097.0}, {"start": 4097.0, "end": 4101.68}, {"start": 4101.68, "end": 4105.8}, {"start": 4105.8, "end": 4110.96}, {"start": 4110.96, "end": 4117.56}, {"start": 4117.56, "end": 4124.72}, {"start": 4124.72, "end": 4130.4}, {"start": 4130.4, "end": 4134.68}, {"start": 4134.68, "end": 4138.24}, {"start": 4138.24, "end": 4145.24}, {"start": 4145.24, "end": 4151.84}, {"start": 4151.84, "end": 4157.68}, {"start": 4157.68, "end": 4163.2}, {"start": 4163.2, "end": 4168.84}, {"start": 4168.84, "end": 4174.52}], "38": [{"start": 4174.52, "end": 4180.12}, {"start": 4180.12, "end": 4185.92}, {"start": 4185.92, "end": 4190.72}, {"start": 4190.72, "end": 4196.44}, {"start": 4196.44, "end": 4201.8}, {"start": 4201.8, "end": 4207.24}, {"start": 4207.24, "end": 4211.12}, {"start": 4211.12, "end": 4215.56}, {"start": 4215.56, "end": 4220.2}, {"start": 4220.2, "end": 4225.56}, {"start": 4225.56, "end": 4230.88}, {"start": 4230.88, "end": 4235.8}, {"start": 4235.8, "end": 4240.84}, {"start": 4240.84, "end": 4246.92}, {"start": 4246.92, "end": 4252.0}, {"start": 4252.0, "end": 4256.68}, {"start": 4256.68, "end": 4262.8}, {"start": 4262.8, "end": 4270.24}, {"start": 4270.24, "end": 4278.84}, {"start": 4278.84, "end": 4285.28}], "39": [{"start": 4285.28, "end": 4291.68}, {"start": 4291.68, "end": 4299.24}, {"start": 4299.24, "end": 4306.4}, {"start": 4306.4, "end": 4315.28}, {"start": 4315.28, "end": 4319.72}, {"start": 4319.72, "end": 4325.28}, {"start": 4325.28, "end": 4328.6}, {"start": 4328.6, "end": 4333.52}, {"start": 4333.52, "end": 4342.2}, {"start": 4342.2, "end": 4345.36}, {"start": 4345.36, "end": 4353.6}, {"start": 4353.6, "end": 4356.6}, {"start": 4356.6, "end": 4361.04}, {"start": 4361.04, "end": 4364.2}, {"start": 4364.2, "end": 4369.36}, {"start": 4369.36, "end": 4374.36}, {"start": 4374.36, "end": 4380.2}, {"start": 4380.2, "end": 4382.8}, {"start": 4382.8, "end": 4387.96}, {"start": 4387.96, "end": 4395.44}, {"start": 4395.44, "end": 4405.56}, {"start": 4405.56, "end": 4410.68}, {"start": 4410.68, "end": 4417.36}]};
function applyGirlStoryAudio(){for(var i=10;i<=39;i++){storyAudioFiles[i]='story-audio/story'+i+'.mp3';storyTimestamps[i]=GIRL_TS[String(i)];}}
applyGirlStoryAudio();
window.addEventListener('load',applyGirlStoryAudio);
var _origToggleAudio=toggleAudio;
var _girlTrackTimer=null;
toggleAudio=function(idx){applyGirlStoryAudio();var r=_origToggleAudio(idx);
 clearInterval(_girlTrackTimer);
 if(idx>=10&&idx<=39){_girlTrackTimer=setInterval(function(){if(!isPlaying||activeStoryId!==idx)return;var ct=audioPlayer.currentTime;var ts=GIRL_TS[String(idx)];if(!ts)return;for(var i=0;i<ts.length;i++){if(ct>=ts[i].start&&ct<ts[i].end){highlightSentencePurple(idx,i);break;}}},200);}
 return r;};
