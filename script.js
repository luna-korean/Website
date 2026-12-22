// ============ إعدادات الصوت والقراءة ============
let audioPlayer = new Audio(), isAudioMode = false, timestampCheckTimer = null, lastHighlightedSentence = -1;
let storySpeech = null, currentUtterance = null, activeStoryId = -1, currentSentenceIdx = 0, isPlaying = false, wordTimer = null;
let storyPausePosition = {};
let currentTab = 0;

// ===== تفعيل TTS عند أول نقرة =====
// Story 0 uses girl voice file story-audio/story0.mp3

function loadVoices(){if('speechSynthesis' in window){storySpeech=window.speechSynthesis;storySpeech.getVoices();return true}return false}
function speakSentence(text,callback){if(!storySpeech)loadVoices();if(!storySpeech){if(callback)callback();return};try{storySpeech.cancel();}catch(e){}const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=0.75;u.pitch=1.0;u.volume=1.0;const voices=storySpeech.getVoices();const kv=voices.find(v=>v.lang.includes('ko'));if(kv)u.voice=kv;var ended=false;u.onend=function(){if(!ended){ended=true;if(callback)callback()}};u.onerror=function(){if(!ended){ended=true;if(callback)callback()}};setTimeout(function(){if(!ended){ended=true;if(callback)callback()}},20000);currentUtterance=u;setTimeout(function(){try{storySpeech.resume();}catch(e){}storySpeech.speak(u)},60)}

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
        audioPlayer.preload='auto';
        var _playPromise=audioPlayer.play();
        if(_playPromise&&_playPromise.catch){_playPromise.catch(function(){try{audioPlayer.load();audioPlayer.play();}catch(e){}});}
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
    // لا رجوع للصوت الآلي في القصص: كل قصة لها ملف صوت الفتاة/الأطفال
    applyGirlStoryAudio(); if(storyAudioFiles[storyIdx]){ return toggleAudio(storyIdx); }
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
var GIRL_TS={"0": [{"start": 0, "end": 4.96}, {"start": 4.96, "end": 10.36}, {"start": 10.36, "end": 15.52}, {"start": 15.52, "end": 21.0}, {"start": 21.0, "end": 26.44}, {"start": 26.44, "end": 33.4}, {"start": 33.4, "end": 40.16}, {"start": 40.16, "end": 46.6}, {"start": 46.6, "end": 52.0}, {"start": 52.0, "end": 55.88}, {"start": 55.88, "end": 60.76}, {"start": 60.76, "end": 66.72}, {"start": 66.72, "end": 70.48}, {"start": 70.48, "end": 74.6}, {"start": 74.6, "end": 79.2}, {"start": 79.2, "end": 83.44}, {"start": 83.44, "end": 88.4}, {"start": 88.4, "end": 95.44}, {"start": 95.44, "end": 101.16}], "10": [{"start": 0, "end": 7.96}, {"start": 7.96, "end": 16.4}, {"start": 16.4, "end": 20.6}, {"start": 20.6, "end": 25.44}, {"start": 25.44, "end": 32.16}, {"start": 32.16, "end": 37.04}, {"start": 37.04, "end": 40.52}, {"start": 40.52, "end": 46.76}, {"start": 46.76, "end": 50.44}, {"start": 50.44, "end": 55.84}, {"start": 55.84, "end": 61.32}, {"start": 61.32, "end": 70.72}, {"start": 70.72, "end": 75.8}, {"start": 75.8, "end": 79.4}, {"start": 79.4, "end": 84.2}, {"start": 84.2, "end": 89.48}, {"start": 89.48, "end": 96.12}, {"start": 96.12, "end": 104.64}, {"start": 104.64, "end": 112.6}, {"start": 112.6, "end": 119.76}, {"start": 119.76, "end": 123.4}, {"start": 123.4, "end": 128.2}, {"start": 128.2, "end": 131.64}, {"start": 131.64, "end": 140.08}, {"start": 140.08, "end": 147.08}, {"start": 147.08, "end": 153.68}, {"start": 153.68, "end": 161.92}, {"start": 161.92, "end": 168.76}, {"start": 168.76, "end": 172.32}, {"start": 172.32, "end": 179.36}, {"start": 179.36, "end": 186.0}, {"start": 186.0, "end": 190.84}, {"start": 190.84, "end": 197.08}, {"start": 197.08, "end": 207.72}, {"start": 207.72, "end": 213.96}, {"start": 213.96, "end": 216.84}, {"start": 216.84, "end": 226.44}], "11": [{"start": 0.0, "end": 6.08}, {"start": 6.08, "end": 13.8}, {"start": 13.8, "end": 22.2}, {"start": 22.2, "end": 27.36}, {"start": 27.36, "end": 33.0}, {"start": 33.0, "end": 40.88}, {"start": 40.88, "end": 50.28}, {"start": 50.28, "end": 62.04}, {"start": 62.04, "end": 65.28}, {"start": 65.28, "end": 71.44}, {"start": 71.44, "end": 76.08}, {"start": 76.08, "end": 80.92}, {"start": 80.92, "end": 85.12}, {"start": 85.12, "end": 93.56}, {"start": 93.56, "end": 96.0}, {"start": 96.0, "end": 103.68}, {"start": 103.68, "end": 111.92}, {"start": 111.92, "end": 118.0}, {"start": 118.0, "end": 119.8}, {"start": 119.8, "end": 127.96}, {"start": 127.96, "end": 134.12}, {"start": 134.12, "end": 138.6}, {"start": 138.6, "end": 152.8}, {"start": 152.8, "end": 156.16}, {"start": 156.16, "end": 170.08}, {"start": 170.08, "end": 181.12}, {"start": 181.12, "end": 184.48}, {"start": 184.48, "end": 194.24}, {"start": 194.24, "end": 205.64}], "12": [{"start": 0.0, "end": 4.84}, {"start": 4.84, "end": 10.4}, {"start": 10.4, "end": 18.96}, {"start": 18.96, "end": 23.96}, {"start": 23.96, "end": 31.36}, {"start": 31.36, "end": 40.56}, {"start": 40.56, "end": 48.04}, {"start": 48.04, "end": 53.88}, {"start": 53.88, "end": 60.44}, {"start": 60.44, "end": 66.64}, {"start": 66.64, "end": 75.36}, {"start": 75.36, "end": 78.32}, {"start": 78.32, "end": 89.52}, {"start": 89.52, "end": 94.28}], "13": [{"start": 0.0, "end": 4.08}, {"start": 4.08, "end": 9.04}, {"start": 9.04, "end": 16.28}, {"start": 16.28, "end": 25.04}, {"start": 25.04, "end": 32.56}, {"start": 32.56, "end": 38.8}, {"start": 38.8, "end": 43.8}, {"start": 43.8, "end": 52.0}, {"start": 52.0, "end": 59.2}, {"start": 59.2, "end": 61.56}, {"start": 61.56, "end": 71.2}], "14": [{"start": 0.0, "end": 8.12}, {"start": 8.12, "end": 14.96}, {"start": 14.96, "end": 18.72}, {"start": 18.72, "end": 27.64}, {"start": 27.64, "end": 33.88}, {"start": 33.88, "end": 41.2}, {"start": 41.2, "end": 48.12}, {"start": 48.12, "end": 53.36}, {"start": 53.36, "end": 60.4}, {"start": 60.4, "end": 72.8}, {"start": 72.8, "end": 84.08}, {"start": 84.08, "end": 95.16}, {"start": 95.16, "end": 98.6}, {"start": 98.6, "end": 106.68}, {"start": 106.68, "end": 111.36}, {"start": 111.36, "end": 122.44}, {"start": 122.44, "end": 125.8}, {"start": 125.8, "end": 139.6}], "15": [{"start": 0.0, "end": 6.68}, {"start": 6.68, "end": 12.92}, {"start": 12.92, "end": 18.0}, {"start": 18.0, "end": 27.36}, {"start": 27.36, "end": 32.56}, {"start": 32.56, "end": 36.04}, {"start": 36.04, "end": 42.28}, {"start": 42.28, "end": 53.28}, {"start": 53.28, "end": 63.48}, {"start": 63.48, "end": 68.52}, {"start": 68.52, "end": 78.08}, {"start": 78.08, "end": 85.44}, {"start": 85.44, "end": 93.0}, {"start": 93.0, "end": 97.88}, {"start": 97.88, "end": 104.0}, {"start": 104.0, "end": 114.6}, {"start": 114.6, "end": 122.6}], "16": [{"start": 0.0, "end": 8.84}, {"start": 8.84, "end": 13.96}, {"start": 13.96, "end": 23.96}, {"start": 23.96, "end": 28.52}, {"start": 28.52, "end": 31.16}, {"start": 31.16, "end": 36.96}, {"start": 36.96, "end": 44.04}, {"start": 44.04, "end": 47.68}, {"start": 47.68, "end": 52.2}, {"start": 52.2, "end": 64.64}, {"start": 64.64, "end": 68.08}, {"start": 68.08, "end": 70.48}, {"start": 70.48, "end": 75.12}, {"start": 75.12, "end": 78.64}, {"start": 78.64, "end": 83.16}, {"start": 83.16, "end": 89.6}, {"start": 89.6, "end": 97.68}, {"start": 97.68, "end": 103.88}, {"start": 103.88, "end": 109.04}, {"start": 109.04, "end": 113.64}, {"start": 113.64, "end": 117.08}, {"start": 117.08, "end": 122.04}, {"start": 122.04, "end": 129.44}, {"start": 129.44, "end": 137.08}, {"start": 137.08, "end": 141.92}, {"start": 141.92, "end": 150.2}, {"start": 150.2, "end": 161.68}, {"start": 161.68, "end": 176.76}], "17": [{"start": 0.0, "end": 5.84}, {"start": 5.84, "end": 11.48}, {"start": 11.48, "end": 22.48}, {"start": 22.48, "end": 26.4}, {"start": 26.4, "end": 32.2}, {"start": 32.2, "end": 44.4}, {"start": 44.4, "end": 50.04}, {"start": 50.04, "end": 61.36}], "18": [{"start": 0.0, "end": 7.16}, {"start": 7.16, "end": 13.6}, {"start": 13.6, "end": 17.12}, {"start": 17.12, "end": 20.52}, {"start": 20.52, "end": 26.2}, {"start": 26.2, "end": 36.6}, {"start": 36.6, "end": 46.52}, {"start": 46.52, "end": 51.4}, {"start": 51.4, "end": 60.44}, {"start": 60.44, "end": 63.68}, {"start": 63.68, "end": 68.92}, {"start": 68.92, "end": 75.04}, {"start": 75.04, "end": 78.56}, {"start": 78.56, "end": 93.44}, {"start": 93.44, "end": 96.92}, {"start": 96.92, "end": 104.12}, {"start": 104.12, "end": 110.16}, {"start": 110.16, "end": 120.12}, {"start": 120.12, "end": 124.68}, {"start": 124.68, "end": 129.64}, {"start": 129.64, "end": 136.84}, {"start": 136.84, "end": 146.88}, {"start": 146.88, "end": 161.0}, {"start": 161.0, "end": 163.72}, {"start": 163.72, "end": 176.36}, {"start": 176.36, "end": 186.16}, {"start": 186.16, "end": 194.8}, {"start": 194.8, "end": 200.2}], "19": [{"start": 0.0, "end": 3.2}, {"start": 3.2, "end": 7.2}, {"start": 7.2, "end": 13.52}, {"start": 13.52, "end": 18.32}, {"start": 18.32, "end": 23.64}, {"start": 23.64, "end": 29.68}, {"start": 29.68, "end": 34.56}, {"start": 34.56, "end": 38.2}, {"start": 38.2, "end": 44.64}, {"start": 44.64, "end": 50.2}, {"start": 50.2, "end": 52.76}, {"start": 52.76, "end": 57.68}, {"start": 57.68, "end": 62.36}, {"start": 62.36, "end": 67.8}, {"start": 67.8, "end": 70.88}, {"start": 70.88, "end": 75.08}, {"start": 75.08, "end": 82.8}, {"start": 82.8, "end": 87.28}], "20": [{"start": 0.0, "end": 6.24}, {"start": 6.24, "end": 11.44}, {"start": 11.44, "end": 16.32}, {"start": 16.32, "end": 23.4}, {"start": 23.4, "end": 29.44}, {"start": 29.44, "end": 35.64}, {"start": 35.64, "end": 40.6}, {"start": 40.6, "end": 46.32}, {"start": 46.32, "end": 55.08}, {"start": 55.08, "end": 59.88}, {"start": 59.88, "end": 66.88}, {"start": 66.88, "end": 72.04}, {"start": 72.04, "end": 76.92}, {"start": 76.92, "end": 81.16}, {"start": 81.16, "end": 88.72}, {"start": 88.72, "end": 96.4}, {"start": 96.4, "end": 102.32}, {"start": 102.32, "end": 107.04}, {"start": 107.04, "end": 110.8}, {"start": 110.8, "end": 117.08}, {"start": 117.08, "end": 122.08}, {"start": 122.08, "end": 128.04}, {"start": 128.04, "end": 132.64}, {"start": 132.64, "end": 139.56}, {"start": 139.56, "end": 144.32}, {"start": 144.32, "end": 148.84}, {"start": 148.84, "end": 153.36}, {"start": 153.36, "end": 159.84}, {"start": 159.84, "end": 165.96}, {"start": 165.96, "end": 173.56}, {"start": 173.56, "end": 179.36}, {"start": 179.36, "end": 184.4}, {"start": 184.4, "end": 189.8}, {"start": 189.8, "end": 194.4}, {"start": 194.4, "end": 200.2}], "21": [{"start": 0.0, "end": 5.72}, {"start": 5.72, "end": 11.6}, {"start": 11.6, "end": 18.72}, {"start": 18.72, "end": 28.32}, {"start": 28.32, "end": 32.96}, {"start": 32.96, "end": 35.96}, {"start": 35.96, "end": 40.68}, {"start": 40.68, "end": 47.24}, {"start": 47.24, "end": 54.56}, {"start": 54.56, "end": 60.52}, {"start": 60.52, "end": 66.92}, {"start": 66.92, "end": 73.2}, {"start": 73.2, "end": 78.36}, {"start": 78.36, "end": 84.8}, {"start": 84.8, "end": 91.8}, {"start": 91.8, "end": 97.56}, {"start": 97.56, "end": 100.96}, {"start": 100.96, "end": 105.84}, {"start": 105.84, "end": 114.04}, {"start": 114.04, "end": 120.08}, {"start": 120.08, "end": 125.24}, {"start": 125.24, "end": 130.04}, {"start": 130.04, "end": 133.2}, {"start": 133.2, "end": 140.12}, {"start": 140.12, "end": 147.12}, {"start": 147.12, "end": 153.56}, {"start": 153.56, "end": 160.32}, {"start": 160.32, "end": 164.92}, {"start": 164.92, "end": 169.4}, {"start": 169.4, "end": 177.48}, {"start": 177.48, "end": 181.8}, {"start": 181.8, "end": 186.4}, {"start": 186.4, "end": 191.44}], "22": [{"start": 0.0, "end": 6.04}, {"start": 6.04, "end": 18.4}, {"start": 18.4, "end": 23.56}, {"start": 23.56, "end": 29.28}, {"start": 29.28, "end": 35.76}, {"start": 35.76, "end": 42.48}, {"start": 42.48, "end": 48.72}, {"start": 48.72, "end": 55.64}, {"start": 55.64, "end": 62.04}, {"start": 62.04, "end": 68.96}, {"start": 68.96, "end": 73.36}, {"start": 73.36, "end": 78.56}, {"start": 78.56, "end": 85.4}, {"start": 85.4, "end": 88.2}, {"start": 88.2, "end": 93.0}, {"start": 93.0, "end": 102.84}, {"start": 102.84, "end": 108.08}, {"start": 108.08, "end": 111.84}, {"start": 111.84, "end": 116.16}, {"start": 116.16, "end": 123.72}, {"start": 123.72, "end": 129.64}, {"start": 129.64, "end": 135.76}, {"start": 135.76, "end": 140.32}, {"start": 140.32, "end": 144.64}, {"start": 144.64, "end": 149.72}, {"start": 149.72, "end": 158.36}, {"start": 158.36, "end": 161.8}, {"start": 161.8, "end": 168.68}, {"start": 168.68, "end": 175.12}, {"start": 175.12, "end": 181.8}, {"start": 181.8, "end": 186.88}], "23": [{"start": 0.0, "end": 8.76}, {"start": 8.76, "end": 13.92}, {"start": 13.92, "end": 20.12}, {"start": 20.12, "end": 26.16}, {"start": 26.16, "end": 31.08}, {"start": 31.08, "end": 36.04}, {"start": 36.04, "end": 39.6}, {"start": 39.6, "end": 44.4}, {"start": 44.4, "end": 48.64}, {"start": 48.64, "end": 54.36}, {"start": 54.36, "end": 58.88}, {"start": 58.88, "end": 63.4}, {"start": 63.4, "end": 70.24}, {"start": 70.24, "end": 76.72}, {"start": 76.72, "end": 84.2}, {"start": 84.2, "end": 91.16}, {"start": 91.16, "end": 95.52}, {"start": 95.52, "end": 100.2}, {"start": 100.2, "end": 105.84}, {"start": 105.84, "end": 114.32}, {"start": 114.32, "end": 120.28}, {"start": 120.28, "end": 126.04}, {"start": 126.04, "end": 130.88}, {"start": 130.88, "end": 135.52}, {"start": 135.52, "end": 140.72}, {"start": 140.72, "end": 148.4}, {"start": 148.4, "end": 155.64}, {"start": 155.64, "end": 160.8}, {"start": 160.8, "end": 166.52}, {"start": 166.52, "end": 171.04}, {"start": 171.04, "end": 177.04}, {"start": 177.04, "end": 183.64}, {"start": 183.64, "end": 189.52}, {"start": 189.52, "end": 195.48}], "24": [{"start": 0.0, "end": 8.44}, {"start": 8.44, "end": 13.28}, {"start": 13.28, "end": 19.96}, {"start": 19.96, "end": 26.52}, {"start": 26.52, "end": 32.72}, {"start": 32.72, "end": 38.36}, {"start": 38.36, "end": 43.12}, {"start": 43.12, "end": 50.04}, {"start": 50.04, "end": 52.88}, {"start": 52.88, "end": 57.92}, {"start": 57.92, "end": 64.2}, {"start": 64.2, "end": 67.04}, {"start": 67.04, "end": 72.84}, {"start": 72.84, "end": 78.8}, {"start": 78.8, "end": 83.48}, {"start": 83.48, "end": 89.68}, {"start": 89.68, "end": 94.0}, {"start": 94.0, "end": 101.44}, {"start": 101.44, "end": 109.36}, {"start": 109.36, "end": 114.08}, {"start": 114.08, "end": 118.72}, {"start": 118.72, "end": 123.16}, {"start": 123.16, "end": 128.84}, {"start": 128.84, "end": 133.52}, {"start": 133.52, "end": 138.68}, {"start": 138.68, "end": 145.36}, {"start": 145.36, "end": 151.72}], "25": [{"start": 0.0, "end": 4.8}, {"start": 4.8, "end": 11.2}, {"start": 11.2, "end": 15.92}, {"start": 15.92, "end": 20.68}, {"start": 20.68, "end": 25.16}, {"start": 25.16, "end": 32.64}, {"start": 32.64, "end": 37.68}, {"start": 37.68, "end": 42.32}, {"start": 42.32, "end": 46.68}, {"start": 46.68, "end": 50.8}, {"start": 50.8, "end": 56.96}, {"start": 56.96, "end": 60.92}, {"start": 60.92, "end": 64.36}, {"start": 64.36, "end": 71.48}, {"start": 71.48, "end": 76.36}, {"start": 76.36, "end": 83.28}, {"start": 83.28, "end": 87.52}, {"start": 87.52, "end": 93.12}, {"start": 93.12, "end": 98.04}, {"start": 98.04, "end": 105.0}, {"start": 105.0, "end": 111.32}, {"start": 111.32, "end": 117.52}, {"start": 117.52, "end": 123.16}, {"start": 123.16, "end": 128.12}, {"start": 128.12, "end": 132.64}, {"start": 132.64, "end": 137.76}, {"start": 137.76, "end": 142.24}, {"start": 142.24, "end": 148.72}, {"start": 148.72, "end": 154.12}, {"start": 154.12, "end": 158.72}, {"start": 158.72, "end": 164.56}, {"start": 164.56, "end": 167.96}, {"start": 167.96, "end": 172.96}, {"start": 172.96, "end": 177.32}], "26": [{"start": 0.0, "end": 7.0}, {"start": 7.0, "end": 11.88}, {"start": 11.88, "end": 16.4}, {"start": 16.4, "end": 22.72}, {"start": 22.72, "end": 28.08}, {"start": 28.08, "end": 33.32}, {"start": 33.32, "end": 38.16}, {"start": 38.16, "end": 44.32}, {"start": 44.32, "end": 51.92}, {"start": 51.92, "end": 57.12}, {"start": 57.12, "end": 63.64}, {"start": 63.64, "end": 69.92}, {"start": 69.92, "end": 73.88}, {"start": 73.88, "end": 78.6}, {"start": 78.6, "end": 83.88}, {"start": 83.88, "end": 90.0}, {"start": 90.0, "end": 94.76}, {"start": 94.76, "end": 99.56}, {"start": 99.56, "end": 106.56}, {"start": 106.56, "end": 112.0}, {"start": 112.0, "end": 117.04}, {"start": 117.04, "end": 121.52}, {"start": 121.52, "end": 125.32}, {"start": 125.32, "end": 132.68}, {"start": 132.68, "end": 138.32}, {"start": 138.32, "end": 144.88}, {"start": 144.88, "end": 152.0}, {"start": 152.0, "end": 156.44}, {"start": 156.44, "end": 163.24}, {"start": 163.24, "end": 169.2}, {"start": 169.2, "end": 172.32}], "27": [{"start": 0.0, "end": 5.04}, {"start": 5.04, "end": 10.88}, {"start": 10.88, "end": 15.8}, {"start": 15.8, "end": 20.04}, {"start": 20.04, "end": 25.96}, {"start": 25.96, "end": 30.4}, {"start": 30.4, "end": 36.68}, {"start": 36.68, "end": 42.36}, {"start": 42.36, "end": 48.48}, {"start": 48.48, "end": 55.6}, {"start": 55.6, "end": 59.0}, {"start": 59.0, "end": 63.52}, {"start": 63.52, "end": 69.16}, {"start": 69.16, "end": 75.12}, {"start": 75.12, "end": 81.24}, {"start": 81.24, "end": 86.28}, {"start": 86.28, "end": 92.8}, {"start": 92.8, "end": 97.56}, {"start": 97.56, "end": 102.52}, {"start": 102.52, "end": 109.28}, {"start": 109.28, "end": 113.72}, {"start": 113.72, "end": 118.48}, {"start": 118.48, "end": 123.0}, {"start": 123.0, "end": 128.6}, {"start": 128.6, "end": 133.08}, {"start": 133.08, "end": 137.36}, {"start": 137.36, "end": 142.64}, {"start": 142.64, "end": 147.84}, {"start": 147.84, "end": 152.08}, {"start": 152.08, "end": 156.92}, {"start": 156.92, "end": 161.72}, {"start": 161.72, "end": 167.6}, {"start": 167.6, "end": 173.64}], "28": [{"start": 0.0, "end": 7.6}, {"start": 7.6, "end": 12.44}, {"start": 12.44, "end": 20.2}, {"start": 20.2, "end": 26.72}, {"start": 26.72, "end": 31.8}, {"start": 31.8, "end": 37.0}, {"start": 37.0, "end": 40.52}, {"start": 40.52, "end": 45.56}, {"start": 45.56, "end": 51.28}, {"start": 51.28, "end": 58.08}, {"start": 58.08, "end": 66.4}, {"start": 66.4, "end": 71.92}, {"start": 71.92, "end": 77.56}, {"start": 77.56, "end": 81.36}, {"start": 81.36, "end": 86.44}, {"start": 86.44, "end": 91.24}, {"start": 91.24, "end": 96.12}, {"start": 96.12, "end": 101.84}, {"start": 101.84, "end": 105.6}, {"start": 105.6, "end": 108.88}, {"start": 108.88, "end": 113.76}, {"start": 113.76, "end": 117.12}, {"start": 117.12, "end": 121.48}, {"start": 121.48, "end": 129.76}, {"start": 129.76, "end": 136.24}, {"start": 136.24, "end": 142.48}], "29": [{"start": 0.0, "end": 4.72}, {"start": 4.72, "end": 11.36}, {"start": 11.36, "end": 17.0}, {"start": 17.0, "end": 23.52}, {"start": 23.52, "end": 29.36}, {"start": 29.36, "end": 33.64}, {"start": 33.64, "end": 38.96}, {"start": 38.96, "end": 43.6}, {"start": 43.6, "end": 48.12}, {"start": 48.12, "end": 54.56}, {"start": 54.56, "end": 59.0}, {"start": 59.0, "end": 65.0}, {"start": 65.0, "end": 69.84}, {"start": 69.84, "end": 75.76}, {"start": 75.76, "end": 82.04}, {"start": 82.04, "end": 88.88}, {"start": 88.88, "end": 93.4}, {"start": 93.4, "end": 99.72}, {"start": 99.72, "end": 104.84}, {"start": 104.84, "end": 110.6}, {"start": 110.6, "end": 116.0}, {"start": 116.0, "end": 121.08}, {"start": 121.08, "end": 124.4}, {"start": 124.4, "end": 129.04}, {"start": 129.04, "end": 133.28}, {"start": 133.28, "end": 138.0}, {"start": 138.0, "end": 142.28}, {"start": 142.28, "end": 148.52}, {"start": 148.52, "end": 153.12}, {"start": 153.12, "end": 158.88}, {"start": 158.88, "end": 165.44}, {"start": 165.44, "end": 172.24}], "30": [{"start": 0.0, "end": 5.68}, {"start": 5.68, "end": 12.92}, {"start": 12.92, "end": 18.0}, {"start": 18.0, "end": 22.32}, {"start": 22.32, "end": 28.0}, {"start": 28.0, "end": 35.0}, {"start": 35.0, "end": 39.88}, {"start": 39.88, "end": 44.92}, {"start": 44.92, "end": 51.92}, {"start": 51.92, "end": 56.6}, {"start": 56.6, "end": 62.72}, {"start": 62.72, "end": 67.6}, {"start": 67.6, "end": 74.44}, {"start": 74.44, "end": 82.6}, {"start": 82.6, "end": 85.56}, {"start": 85.56, "end": 92.8}, {"start": 92.8, "end": 97.8}, {"start": 97.8, "end": 105.24}, {"start": 105.24, "end": 109.68}, {"start": 109.68, "end": 114.52}, {"start": 114.52, "end": 120.56}, {"start": 120.56, "end": 124.2}, {"start": 124.2, "end": 130.04}, {"start": 130.04, "end": 135.0}, {"start": 135.0, "end": 142.48}, {"start": 142.48, "end": 148.92}, {"start": 148.92, "end": 155.28}, {"start": 155.28, "end": 160.24}, {"start": 160.24, "end": 163.56}], "31": [{"start": 0.0, "end": 6.0}, {"start": 6.0, "end": 13.56}, {"start": 13.56, "end": 18.08}, {"start": 18.08, "end": 22.84}, {"start": 22.84, "end": 27.64}, {"start": 27.64, "end": 33.56}, {"start": 33.56, "end": 37.72}, {"start": 37.72, "end": 41.0}, {"start": 41.0, "end": 46.56}, {"start": 46.56, "end": 52.84}, {"start": 52.84, "end": 57.72}, {"start": 57.72, "end": 62.04}, {"start": 62.04, "end": 69.64}, {"start": 69.64, "end": 73.24}, {"start": 73.24, "end": 81.2}, {"start": 81.2, "end": 85.56}, {"start": 85.56, "end": 91.72}, {"start": 91.72, "end": 98.92}, {"start": 98.92, "end": 104.12}, {"start": 104.12, "end": 107.56}, {"start": 107.56, "end": 113.4}, {"start": 113.4, "end": 120.2}, {"start": 120.2, "end": 123.72}, {"start": 123.72, "end": 129.28}, {"start": 129.28, "end": 135.36}, {"start": 135.36, "end": 141.04}, {"start": 141.04, "end": 144.6}, {"start": 144.6, "end": 148.8}, {"start": 148.8, "end": 153.76}], "32": [{"start": 0.0, "end": 4.72}, {"start": 4.72, "end": 10.96}, {"start": 10.96, "end": 16.88}, {"start": 16.88, "end": 22.68}, {"start": 22.68, "end": 27.8}, {"start": 27.8, "end": 33.56}, {"start": 33.56, "end": 38.84}, {"start": 38.84, "end": 48.32}, {"start": 48.32, "end": 51.48}, {"start": 51.48, "end": 57.36}, {"start": 57.36, "end": 62.32}, {"start": 62.32, "end": 68.12}, {"start": 68.12, "end": 72.4}, {"start": 72.4, "end": 76.28}, {"start": 76.28, "end": 83.44}, {"start": 83.44, "end": 87.88}, {"start": 87.88, "end": 91.52}, {"start": 91.52, "end": 97.16}, {"start": 97.16, "end": 101.56}, {"start": 101.56, "end": 107.36}, {"start": 107.36, "end": 114.44}, {"start": 114.44, "end": 117.64}, {"start": 117.64, "end": 123.52}, {"start": 123.52, "end": 127.16}, {"start": 127.16, "end": 131.6}, {"start": 131.6, "end": 134.84}, {"start": 134.84, "end": 141.24}, {"start": 141.24, "end": 146.68}, {"start": 146.68, "end": 153.68}], "33": [{"start": 0.0, "end": 4.8}, {"start": 4.8, "end": 11.48}, {"start": 11.48, "end": 17.64}, {"start": 17.64, "end": 22.72}, {"start": 22.72, "end": 28.96}, {"start": 28.96, "end": 33.24}, {"start": 33.24, "end": 40.32}, {"start": 40.32, "end": 46.36}, {"start": 46.36, "end": 51.36}, {"start": 51.36, "end": 54.76}, {"start": 54.76, "end": 60.64}, {"start": 60.64, "end": 70.84}, {"start": 70.84, "end": 76.8}, {"start": 76.8, "end": 83.92}, {"start": 83.92, "end": 89.92}, {"start": 89.92, "end": 96.64}, {"start": 96.64, "end": 101.56}], "34": [{"start": 0.0, "end": 5.52}, {"start": 5.52, "end": 12.12}, {"start": 12.12, "end": 17.24}, {"start": 17.24, "end": 21.48}, {"start": 21.48, "end": 26.32}, {"start": 26.32, "end": 30.92}, {"start": 30.92, "end": 33.84}, {"start": 33.84, "end": 40.8}, {"start": 40.8, "end": 45.12}, {"start": 45.12, "end": 50.0}, {"start": 50.0, "end": 54.32}, {"start": 54.32, "end": 59.28}, {"start": 59.28, "end": 64.72}, {"start": 64.72, "end": 73.08}, {"start": 73.08, "end": 79.64}, {"start": 79.64, "end": 83.52}, {"start": 83.52, "end": 90.8}, {"start": 90.8, "end": 95.84}, {"start": 95.84, "end": 101.44}, {"start": 101.44, "end": 110.4}, {"start": 110.4, "end": 116.88}], "35": [{"start": 0.0, "end": 5.52}, {"start": 5.52, "end": 12.6}, {"start": 12.6, "end": 17.68}, {"start": 17.68, "end": 22.64}, {"start": 22.64, "end": 28.84}, {"start": 28.84, "end": 33.76}, {"start": 33.76, "end": 40.72}, {"start": 40.72, "end": 46.76}, {"start": 46.76, "end": 51.12}, {"start": 51.12, "end": 56.72}, {"start": 56.72, "end": 61.28}, {"start": 61.28, "end": 66.4}, {"start": 66.4, "end": 70.92}, {"start": 70.92, "end": 77.8}, {"start": 77.8, "end": 86.24}, {"start": 86.24, "end": 92.6}, {"start": 92.6, "end": 101.28}, {"start": 101.28, "end": 105.8}, {"start": 105.8, "end": 112.12}, {"start": 112.12, "end": 116.64}], "36": [{"start": 0.0, "end": 5.48}, {"start": 5.48, "end": 12.24}, {"start": 12.24, "end": 15.64}, {"start": 15.64, "end": 25.68}, {"start": 25.68, "end": 29.36}, {"start": 29.36, "end": 36.08}, {"start": 36.08, "end": 41.04}, {"start": 41.04, "end": 48.2}, {"start": 48.2, "end": 57.8}, {"start": 57.8, "end": 63.04}, {"start": 63.04, "end": 71.16}, {"start": 71.16, "end": 76.36}, {"start": 76.36, "end": 79.88}, {"start": 79.88, "end": 88.84}, {"start": 88.84, "end": 95.68}, {"start": 95.68, "end": 99.92}, {"start": 99.92, "end": 103.88}, {"start": 103.88, "end": 108.0}, {"start": 108.0, "end": 112.8}, {"start": 112.8, "end": 117.36}], "37": [{"start": 0.0, "end": 6.92}, {"start": 6.92, "end": 13.12}, {"start": 13.12, "end": 18.52}, {"start": 18.52, "end": 24.48}, {"start": 24.48, "end": 29.16}, {"start": 29.16, "end": 33.28}, {"start": 33.28, "end": 38.44}, {"start": 38.44, "end": 45.04}, {"start": 45.04, "end": 52.2}, {"start": 52.2, "end": 57.88}, {"start": 57.88, "end": 62.16}, {"start": 62.16, "end": 65.72}, {"start": 65.72, "end": 72.72}, {"start": 72.72, "end": 79.32}, {"start": 79.32, "end": 85.16}, {"start": 85.16, "end": 90.68}, {"start": 90.68, "end": 96.32}, {"start": 96.32, "end": 102.0}], "38": [{"start": 0.0, "end": 5.6}, {"start": 5.6, "end": 11.4}, {"start": 11.4, "end": 16.2}, {"start": 16.2, "end": 21.92}, {"start": 21.92, "end": 27.28}, {"start": 27.28, "end": 32.72}, {"start": 32.72, "end": 36.6}, {"start": 36.6, "end": 41.04}, {"start": 41.04, "end": 45.68}, {"start": 45.68, "end": 51.04}, {"start": 51.04, "end": 56.36}, {"start": 56.36, "end": 61.28}, {"start": 61.28, "end": 66.32}, {"start": 66.32, "end": 72.4}, {"start": 72.4, "end": 77.48}, {"start": 77.48, "end": 82.16}, {"start": 82.16, "end": 88.28}, {"start": 88.28, "end": 95.72}, {"start": 95.72, "end": 104.32}, {"start": 104.32, "end": 110.76}], "39": [{"start": 0.0, "end": 6.4}, {"start": 6.4, "end": 13.96}, {"start": 13.96, "end": 21.12}, {"start": 21.12, "end": 30.0}, {"start": 30.0, "end": 34.44}, {"start": 34.44, "end": 40.0}, {"start": 40.0, "end": 43.32}, {"start": 43.32, "end": 48.24}, {"start": 48.24, "end": 56.92}, {"start": 56.92, "end": 60.08}, {"start": 60.08, "end": 68.32}, {"start": 68.32, "end": 71.32}, {"start": 71.32, "end": 75.76}, {"start": 75.76, "end": 78.92}, {"start": 78.92, "end": 84.08}, {"start": 84.08, "end": 89.08}, {"start": 89.08, "end": 94.92}, {"start": 94.92, "end": 97.52}, {"start": 97.52, "end": 102.68}, {"start": 102.68, "end": 110.16}, {"start": 110.16, "end": 120.28}, {"start": 120.28, "end": 125.4}, {"start": 125.4, "end": 132.08}]};
function applyGirlStoryAudio(){for(var j=1;j<=9;j++){storyAudioFiles[j]='https://raw.githubusercontent.com/sayatchan2-web/story'+j+'/main/Story'+j+'.mp3.wav';}/* story0 girl voice embedded in data.js */storyTimestamps[0]=GIRL_TS['0'];for(var i=10;i<=39;i++){storyAudioFiles[i]='https://luna-korean.github.io/Website/story-audio/story'+i+'.mp3';storyTimestamps[i]=GIRL_TS[String(i)];}}
applyGirlStoryAudio();
window.addEventListener('load',applyGirlStoryAudio);
var _origToggleAudio=toggleAudio;
var _girlTrackTimer=null;
toggleAudio=function(idx){applyGirlStoryAudio();var r=_origToggleAudio(idx);
 clearInterval(_girlTrackTimer);
 if(idx===0||(idx>=10&&idx<=39)){_girlTrackTimer=setInterval(function(){if(!isPlaying||activeStoryId!==idx)return;var ct=audioPlayer.currentTime;var ts=GIRL_TS[String(idx)];if(!ts)return;for(var i=0;i<ts.length;i++){if(ct>=ts[i].start&&ct<ts[i].end){highlightSentencePurple(idx,i);break;}}},200);}
 return r;};
