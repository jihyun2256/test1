// 네비게이션 링크 클릭 시 부드러운 스크롤 처리
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 자기소개서 작성 폼 관련 기능
    const form = document.getElementById('coverLetterForm');
    const nameInput = document.getElementById('name');
    const positionInput = document.getElementById('position');
    const contentInput = document.getElementById('content');
    const charCount = document.getElementById('charCount');
    const resetBtn = document.getElementById('resetBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');

    // 글자 수 카운터
    contentInput.addEventListener('input', function() {
        const count = this.value.length;
        charCount.textContent = count;
        
        if (count > 2000) {
            charCount.style.color = '#e74c3c';
        } else {
            charCount.style.color = '#667eea';
        }
    });

    // 초기화 버튼
    resetBtn.addEventListener('click', function() {
        if (confirm('작성한 내용을 모두 삭제하시겠습니까?')) {
            form.reset();
            charCount.textContent = '0';
            charCount.style.color = '#667eea';
        }
    });

    // PDF 다운로드 버튼
    downloadPdfBtn.addEventListener('click', async function() {
        const name = nameInput.value.trim();
        const position = positionInput.value.trim();
        const content = contentInput.value.trim();

        // 유효성 검사
        if (!name || !position || !content) {
            alert('모든 항목을 입력해주세요.');
            return;
        }

        if (content.length > 2000) {
            alert('자기소개서 내용은 2000자 이하로 작성해주세요.');
            return;
        }

        // PDF 생성 (비동기)
        try {
            await generatePDF(name, position, content);
        } catch (error) {
            console.error('PDF 생성 중 오류 발생:', error);
            alert('PDF 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
        }
    });

    // PDF 생성 함수 (비동기)
    async function generatePDF(name, position, content) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        // 한글 폰트 추가 시도
        // 주의: jsPDF에서 한글을 제대로 표시하려면 TTF 폰트 파일이 필요합니다
        // 여기서는 한글 폰트를 추가하려고 시도하지만, 실제로는 폰트 파일이 필요합니다
        // 대안: 한글 폰트가 없는 경우에도 기본 폰트로 PDF는 생성됩니다
        let koreanFontLoaded = false;
        
        try {
            // 한글 폰트를 CDN에서 로드 시도 (TTF 파일 필요)
            // 실제 운영 환경에서는 프로젝트에 폰트 파일을 포함하거나
            // jsPDF 한글 폰트 플러그인을 사용하는 것을 권장합니다
            const fontUrl = 'https://cdn.jsdelivr.net/gh/sunghwan2789/jejugothic/JejuGothic-Regular.ttf';
            
            const fontResponse = await fetch(fontUrl);
            if (fontResponse.ok) {
                const fontArrayBuffer = await fontResponse.arrayBuffer();
                const fontBase64 = arrayBufferToBase64(fontArrayBuffer);
                doc.addFileToVFS('KoreanFont.ttf', fontBase64);
                doc.addFont('KoreanFont.ttf', 'KoreanFont', 'normal');
                doc.setFont('KoreanFont');
                koreanFontLoaded = true;
            }
        } catch (fontError) {
            console.warn('한글 폰트 로드 실패, 기본 폰트 사용:', fontError);
            // 기본 폰트 사용 (한글이 깨질 수 있음)
            koreanFontLoaded = false;
        }

        // Base64 변환 헬퍼 함수
        function arrayBufferToBase64(buffer) {
            let binary = '';
            const bytes = new Uint8Array(buffer);
            const len = bytes.byteLength;
            for (let i = 0; i < len; i++) {
                binary += String.fromCharCode(bytes[i]);
            }
            return btoa(binary);
        }

        // 페이지 설정
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const maxWidth = pageWidth - (margin * 2);
        let yPosition = margin + 10;

        // 폰트 설정 헬퍼 함수
        function setKoreanFont(style = 'normal') {
            if (koreanFontLoaded) {
                try {
                    doc.setFont('KoreanFont', style);
                } catch (e) {
                    doc.setFont('helvetica', style);
                }
            } else {
                doc.setFont('helvetica', style);
            }
        }

        // 제목
        doc.setFontSize(20);
        setKoreanFont('normal');
        doc.text('자기소개서', pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 15;

        // 구분선
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;

        // 이름
        doc.setFontSize(12);
        setKoreanFont('normal');
        doc.text('이름', margin, yPosition);
        doc.text(name, margin + 20, yPosition);
        yPosition += 10;

        // 지원 직무
        setKoreanFont('normal');
        doc.text('지원 직무', margin, yPosition);
        doc.text(position, margin + 20, yPosition);
        yPosition += 15;

        // 구분선
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;

        // 자기소개 내용
        setKoreanFont('normal');
        doc.text('자기소개', margin, yPosition);
        yPosition += 8;

        // 내용을 여러 줄로 나누기
        setKoreanFont('normal');
        doc.setFontSize(11);
        
        // 한글 텍스트를 줄바꿈 처리
        const lines = doc.splitTextToSize(content, maxWidth);
        
        lines.forEach((line, index) => {
            // 페이지 넘김 체크
            if (yPosition > pageHeight - margin - 10) {
                doc.addPage();
                yPosition = margin + 10;
            }
            doc.text(line, margin, yPosition);
            yPosition += 7;
        });

        // 하단 날짜
        yPosition = pageHeight - margin;
        doc.setFontSize(9);
        setKoreanFont('normal');
        doc.setTextColor(150, 150, 150);
        const today = new Date();
        const dateStr = today.getFullYear() + '년 ' + 
                       (today.getMonth() + 1) + '월 ' + 
                       today.getDate() + '일';
        doc.text(dateStr, pageWidth - margin, yPosition, { align: 'right' });

        // PDF 다운로드
        const fileName = `자기소개서_${name}_${position.replace(/\s+/g, '_')}.pdf`;
        doc.save(fileName);
    }

    // ========== 타임라인 기능 ==========
    const applicationForm = document.getElementById('applicationForm');
    const timeline = document.getElementById('timeline');
    const emptyTimeline = document.getElementById('emptyTimeline');
    const formTitle = document.getElementById('formTitle');
    const cancelBtn = document.getElementById('cancelBtn');
    
    const companyNameInput = document.getElementById('companyName');
    const appPositionInput = document.getElementById('appPosition');
    const statusInput = document.getElementById('status');
    const dateInput = document.getElementById('date');
    const notesInput = document.getElementById('notes');

    // 타임라인 데이터 (JSON 형태로 관리)
    let timelineData = [];
    let editingIndex = null;

    // 로컬 스토리지에서 데이터 로드
    function loadTimelineData() {
        const saved = localStorage.getItem('timelineData');
        if (saved) {
            try {
                timelineData = JSON.parse(saved);
                renderTimeline();
            } catch (e) {
                console.error('데이터 로드 실패:', e);
                timelineData = [];
            }
        }
    }

    // 로컬 스토리지에 데이터 저장
    function saveTimelineData() {
        localStorage.setItem('timelineData', JSON.stringify(timelineData));
    }

    // 날짜 포맷팅
    function formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}년 ${month}월 ${day}일`;
    }

    // 상태 클래스명 생성
    function getStatusClass(status) {
        return 'status-' + status.replace(/\s+/g, '');
    }

    // 타임라인 렌더링
    function renderTimeline() {
        timeline.innerHTML = '';
        
        if (timelineData.length === 0) {
            emptyTimeline.classList.remove('hidden');
            return;
        }

        emptyTimeline.classList.add('hidden');

        // 날짜순으로 정렬 (최신순)
        const sortedData = [...timelineData].map((item, originalIndex) => ({
            ...item,
            originalIndex
        })).sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });

        sortedData.forEach((item) => {
            const timelineItem = createTimelineItem(item, item.originalIndex);
            timeline.appendChild(timelineItem);
        });
    }

    // 타임라인 아이템 생성
    function createTimelineItem(item, originalIndex) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'timeline-item';
        itemDiv.setAttribute('data-index', originalIndex);

        const statusClass = getStatusClass(item.status);
        
        itemDiv.innerHTML = `
            <div class="timeline-card">
                <div class="timeline-header">
                    <h4 class="timeline-company">${escapeHtml(item.companyName)}</h4>
                    <span class="timeline-status ${statusClass}">${escapeHtml(item.status)}</span>
                </div>
                <div class="timeline-details">
                    <div class="timeline-detail-item">
                        <span class="timeline-detail-label">지원 직무</span>
                        <span class="timeline-detail-value">${escapeHtml(item.position)}</span>
                    </div>
                    <div class="timeline-detail-item">
                        <span class="timeline-detail-label">지원 날짜</span>
                        <span class="timeline-detail-value">${formatDate(item.date)}</span>
                    </div>
                </div>
                ${item.notes ? `
                    <div class="timeline-notes">
                        <strong>메모:</strong> ${escapeHtml(item.notes)}
                    </div>
                ` : ''}
                <div class="timeline-actions">
                    <button class="timeline-btn timeline-btn-edit" onclick="editTimelineItem(${originalIndex})">수정</button>
                    <button class="timeline-btn timeline-btn-delete" onclick="deleteTimelineItem(${originalIndex})">삭제</button>
                </div>
            </div>
        `;

        return itemDiv;
    }

    // HTML 이스케이프
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 전역 함수로 등록 (인라인 이벤트 핸들러에서 사용)
    window.editTimelineItem = function(index) {
        const item = timelineData[index];
        if (!item) return;

        editingIndex = index;
        formTitle.textContent = '지원 정보 수정';
        cancelBtn.style.display = 'inline-block';

        companyNameInput.value = item.companyName;
        appPositionInput.value = item.position;
        statusInput.value = item.status;
        dateInput.value = item.date;
        notesInput.value = item.notes || '';

        // 폼으로 스크롤
        applicationForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    window.deleteTimelineItem = function(index) {
        if (!confirm('정말로 이 지원 정보를 삭제하시겠습니까?')) {
            return;
        }

        timelineData.splice(index, 1);
        saveTimelineData();
        renderTimeline();
    };

    // 폼 제출 처리
    applicationForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const newItem = {
            id: editingIndex !== null ? timelineData[editingIndex].id : Date.now(),
            companyName: companyNameInput.value.trim(),
            position: appPositionInput.value.trim(),
            status: statusInput.value,
            date: dateInput.value,
            notes: notesInput.value.trim()
        };

        const isEditing = editingIndex !== null;
        
        if (isEditing) {
            // 수정 모드
            timelineData[editingIndex] = newItem;
            editingIndex = null;
            formTitle.textContent = '새 지원 추가';
            cancelBtn.style.display = 'none';
        } else {
            // 추가 모드
            timelineData.push(newItem);
        }

        saveTimelineData();
        renderTimeline();
        applicationForm.reset();

        // 성공 메시지
        const message = isEditing ? '수정되었습니다!' : '추가되었습니다!';
        showNotification(message);
    });

    // 취소 버튼
    cancelBtn.addEventListener('click', function() {
        editingIndex = null;
        formTitle.textContent = '새 지원 추가';
        cancelBtn.style.display = 'none';
        applicationForm.reset();
    });

    // 알림 메시지 표시
    function showNotification(message) {
        // 기존 알림 제거
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            font-weight: 500;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 2000);
    }

    // 알림 애니메이션 CSS 추가
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // 초기화: 데이터 로드 및 렌더링
    loadTimelineData();

    // 오늘 날짜를 기본값으로 설정
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        if (!dateInput.value) {
            dateInput.value = today;
        }
    }

    // ========== 면접 타이머 기능 ==========
    const timerOptionBtns = document.querySelectorAll('.timer-option-btn');
    const startTimerBtn = document.getElementById('startTimerBtn');
    const pauseTimerBtn = document.getElementById('pauseTimerBtn');
    const resetTimerBtn = document.getElementById('resetTimerBtn');
    const timerMinutes = document.getElementById('timerMinutes');
    const timerSeconds = document.getElementById('timerSeconds');
    const timerStatus = document.getElementById('timerStatus');
    const timerProgress = document.querySelector('.timer-progress');
    const timerDisplay = document.querySelector('.timer-display');
    const timerText = document.querySelector('.timer-text');

    let selectedTime = 300; // 기본값: 5분 (초 단위)
    let remainingTime = selectedTime;
    let timerInterval = null;
    let isRunning = false;
    let isPaused = false;

    // 원의 둘레 계산 (2 * π * r)
    const circumference = 2 * Math.PI * 90; // r = 90
    
    // 프로그레스 원 초기화
    timerProgress.style.strokeDasharray = circumference;
    timerProgress.style.strokeDashoffset = 0;

    // 시간 선택 버튼 이벤트
    timerOptionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 모든 버튼에서 active 클래스 제거
            timerOptionBtns.forEach(b => b.classList.remove('active'));
            // 클릭한 버튼에 active 클래스 추가
            this.classList.add('active');
            
            // 선택된 시간 업데이트
            selectedTime = parseInt(this.getAttribute('data-time'));
            remainingTime = selectedTime;
            
            // 타이머가 실행 중이 아니면 디스플레이 업데이트
            if (!isRunning) {
                updateTimerDisplay();
                updateProgressCircle();
            }
        });
    });

    // 시작 버튼
    startTimerBtn.addEventListener('click', function() {
        if (isPaused) {
            // 일시정지 상태에서 재개
            resumeTimer();
        } else {
            // 새로 시작
            startTimer();
        }
    });

    // 일시정지 버튼
    pauseTimerBtn.addEventListener('click', function() {
        pauseTimer();
    });

    // 리셋 버튼
    resetTimerBtn.addEventListener('click', function() {
        resetTimer();
    });

    // 타이머 시작
    function startTimer() {
        if (remainingTime <= 0) {
            remainingTime = selectedTime;
        }

        isRunning = true;
        isPaused = false;
        
        startTimerBtn.style.display = 'none';
        pauseTimerBtn.style.display = 'flex';
        
        timerDisplay.classList.add('timer-running');
        timerText.classList.add('running');
        timerStatus.textContent = '타이머 실행 중...';
        timerStatus.classList.add('active');
        timerStatus.classList.remove('finished');

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            updateProgressCircle();

            if (remainingTime <= 0) {
                finishTimer();
            }
        }, 1000);
    }

    // 타이머 재개
    function resumeTimer() {
        isRunning = true;
        isPaused = false;
        
        startTimerBtn.style.display = 'none';
        pauseTimerBtn.style.display = 'flex';
        
        timerStatus.textContent = '타이머 실행 중...';
        timerStatus.classList.add('active');

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            updateProgressCircle();

            if (remainingTime <= 0) {
                finishTimer();
            }
        }, 1000);
    }

    // 타이머 일시정지
    function pauseTimer() {
        isRunning = false;
        isPaused = true;
        
        clearInterval(timerInterval);
        
        startTimerBtn.style.display = 'flex';
        pauseTimerBtn.style.display = 'none';
        
        timerStatus.textContent = '일시정지됨';
        timerStatus.classList.remove('active');
    }

    // 타이머 리셋
    function resetTimer() {
        isRunning = false;
        isPaused = false;
        
        clearInterval(timerInterval);
        
        remainingTime = selectedTime;
        updateTimerDisplay();
        updateProgressCircle();
        
        startTimerBtn.style.display = 'flex';
        pauseTimerBtn.style.display = 'none';
        
        timerDisplay.classList.remove('timer-running', 'timer-finished');
        timerText.classList.remove('running');
        timerStatus.textContent = '';
        timerStatus.classList.remove('active', 'finished');
    }

    // 타이머 종료
    function finishTimer() {
        isRunning = false;
        isPaused = false;
        
        clearInterval(timerInterval);
        
        startTimerBtn.style.display = 'flex';
        pauseTimerBtn.style.display = 'none';
        
        timerDisplay.classList.remove('timer-running');
        timerDisplay.classList.add('timer-finished');
        timerText.classList.remove('running');
        
        timerStatus.textContent = '⏰ 시간이 종료되었습니다!';
        timerStatus.classList.remove('active');
        timerStatus.classList.add('finished');

        // 알림음 재생
        playNotificationSound();
        
        // 브라우저 알림 (사용자가 탭을 보고 있지 않을 때)
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('면접 연습 타이머', {
                body: '설정된 시간이 종료되었습니다!',
                icon: '🔔'
            });
        }
    }

    // 타이머 디스플레이 업데이트
    function updateTimerDisplay() {
        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;
        
        timerMinutes.textContent = String(minutes).padStart(2, '0');
        timerSeconds.textContent = String(seconds).padStart(2, '0');
    }

    // 프로그레스 원 업데이트
    function updateProgressCircle() {
        const progress = (selectedTime - remainingTime) / selectedTime;
        const offset = circumference - (progress * circumference);
        
        timerProgress.style.strokeDashoffset = offset;
    }

    // 알림음 재생
    function playNotificationSound() {
        // Web Audio API를 사용하여 알림음 생성
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // 두 개의 톤으로 알림음 생성
        const frequencies = [800, 1000];
        const duration = 0.3;
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = freq;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + duration);
            }, index * 200);
        });
    }

    // 브라우저 알림 권한 요청
    if ('Notification' in window && Notification.permission === 'default') {
        // 사용자에게 알림 권한 요청 (선택사항)
        // Notification.requestPermission();
    }

    // 초기화
    updateTimerDisplay();
    updateProgressCircle();

    // ========== 취업 상담 챗봇 기능 ==========
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    const quickBtns = document.querySelectorAll('.quick-btn');

    // 질문-답변 데이터셋
    const qaDataset = [
        {
            keywords: ['자기소개서', '자소서', '이력서', '작성', '팁', '방법', '어떻게'],
            answer: '자기소개서 작성 시 다음 사항을 고려해보세요:\n\n1. **구체성**: 추상적인 표현보다는 구체적인 경험과 성과를 작성하세요.\n2. **진정성**: 본인의 진짜 경험과 생각을 솔직하게 표현하세요.\n3. **회사 맞춤**: 지원하는 회사와 직무에 맞게 내용을 조정하세요.\n4. **간결성**: 핵심만 간결하게 전달하세요.\n5. **검토**: 오타와 문법 오류를 꼼꼼히 확인하세요.\n\n특히 STAR 기법(상황-과제-행동-결과)을 활용하면 효과적입니다!'
        },
        {
            keywords: ['면접', '면접 준비', '면접 팁', '면접 질문', '면접 대비', '면접 연습'],
            answer: '면접 준비를 위해 다음을 추천드립니다:\n\n1. **기본 질문 준비**: 자기소개, 지원 동기, 입사 후 포부 등 기본 질문에 대한 답변을 준비하세요.\n2. **회사 연구**: 지원하는 회사의 사업, 문화, 최근 뉴스를 꼼꼼히 파악하세요.\n3. **포트폴리오 정리**: 자신의 프로젝트나 경험을 체계적으로 정리하세요.\n4. **예상 질문**: 직무 관련 기술 질문이나 상황 질문을 예상하고 답변을 준비하세요.\n5. **연습**: 거울 앞에서나 친구와 함께 면접 연습을 해보세요.\n\n면접은 대화입니다. 편안한 마음으로 자신감 있게 임하세요!'
        },
        {
            keywords: ['포트폴리오', '포트폴리오 준비', '포트폴리오 작성', '프로젝트'],
            answer: '포트폴리오 준비 시 다음을 포함하세요:\n\n1. **프로젝트 소개**: 각 프로젝트의 목적과 배경을 명확히 설명하세요.\n2. **기술 스택**: 사용한 기술과 도구를 명시하세요.\n3. **역할과 기여도**: 본인이 담당한 부분과 기여한 내용을 구체적으로 작성하세요.\n4. **결과와 성과**: 프로젝트를 통해 얻은 결과나 배운 점을 포함하세요.\n5. **시각적 자료**: 스크린샷, 다이어그램, 데모 링크 등을 활용하세요.\n6. **코드 관리**: GitHub 등에 코드를 정리해두면 도움이 됩니다.\n\n포트폴리오는 본인의 역량을 보여주는 창구입니다. 꾸준히 업데이트하세요!'
        },
        {
            keywords: ['이력서', '이력서 작성', '이력서 양식', '경력'],
            answer: '이력서 작성 시 주의할 점:\n\n1. **간결성**: 핵심 정보만 간결하게 작성하세요.\n2. **가독성**: 깔끔한 레이아웃과 적절한 여백을 유지하세요.\n3. **구체성**: 추상적인 표현보다는 구체적인 성과와 수치를 포함하세요.\n4. **맞춤법**: 오타와 문법 오류를 반드시 확인하세요.\n5. **최신 정보**: 연락처, 경력 등 최신 정보로 업데이트하세요.\n6. **PDF 형식**: 제출 시 PDF 형식으로 저장하세요.\n\n이력서는 첫인상입니다. 신중하게 작성하세요!'
        },
        {
            keywords: ['스킬', '기술', '능력', '역량', '개발', '프로그래밍'],
            answer: '기술 역량 향상을 위한 조언:\n\n1. **기초 탄탄히**: 기본기를 꾸준히 학습하고 연습하세요.\n2. **실전 프로젝트**: 개인 프로젝트나 오픈소스 기여를 통해 실전 경험을 쌓으세요.\n3. **지속적 학습**: 새로운 기술 트렌드를 파악하고 학습하세요.\n4. **커뮤니티**: 개발자 커뮤니티에 참여하여 정보를 공유하고 네트워킹하세요.\n5. **인증**: 관련 자격증이나 온라인 강의 수료증을 취득하세요.\n6. **포트폴리오**: 학습한 내용을 포트폴리오에 반영하세요.\n\n기술은 꾸준한 학습과 실습이 가장 중요합니다!'
        },
        {
            keywords: ['합격', '합격률', '합격 팁', '합격 방법', '채용'],
            answer: '합격률을 높이기 위한 전략:\n\n1. **맞춤 지원**: 본인의 역량과 회사의 요구사항이 일치하는 곳에 지원하세요.\n2. **다각도 준비**: 서류, 면접, 코딩 테스트 등 모든 단계를 철저히 준비하세요.\n3. **네트워킹**: 인맥을 활용하거나 커뮤니티 활동을 통해 정보를 얻으세요.\n4. **다수 지원**: 여러 회사에 지원하여 기회를 넓히세요.\n5. **피드백 수용**: 불합격 시 피드백을 받아 개선하세요.\n6. **인내심**: 취업은 시간이 걸릴 수 있습니다. 포기하지 마세요.\n\n합격은 준비된 자에게 옵니다. 꾸준히 노력하세요!'
        },
        {
            keywords: ['인턴', '인턴십', '인턴 지원', '신입'],
            answer: '인턴십이나 신입 지원 시:\n\n1. **학습 의지**: 경력보다는 학습 의지와 성장 가능성을 보여주세요.\n2. **기초 역량**: 기본적인 기술과 지식을 탄탄히 다지세요.\n3. **포트폴리오**: 학원 프로젝트나 개인 프로젝트를 포트폴리오로 정리하세요.\n4. **적극성**: 적극적인 자세와 소통 능력을 보여주세요.\n5. **성장 스토리**: 본인의 성장 과정과 배움에 대한 열정을 어필하세요.\n\n신입이나 인턴은 경력보다는 잠재력이 중요합니다!'
        },
        {
            keywords: ['연봉', '급여', '협상', '연봉 협상'],
            answer: '연봉 협상 시 고려사항:\n\n1. **시장 조사**: 유사 직무의 시장 평균 연봉을 조사하세요.\n2. **본인 가치**: 본인의 경력, 기술, 성과를 객관적으로 평가하세요.\n3. **타이밍**: 적절한 시점에 협상을 제안하세요.\n4. **근거 제시**: 구체적인 근거와 함께 요구사항을 제시하세요.\n5. **유연성**: 연봉 외에도 복리후생, 성장 기회 등을 고려하세요.\n\n협상은 상호 존중하는 자세로 진행하세요!'
        },
        {
            keywords: ['불합격', '떨어졌', '실패', '좌절'],
            answer: '불합격은 성장의 기회입니다:\n\n1. **피드백 요청**: 가능하면 불합격 이유나 개선점을 문의하세요.\n2. **객관적 분석**: 본인의 부족한 점을 객관적으로 파악하세요.\n3. **개선 계획**: 부족한 부분을 보완할 구체적인 계획을 세우세요.\n4. **긍정적 마인드**: 한 번의 실패가 전부가 아닙니다. 긍정적으로 생각하세요.\n5. **지속적 노력**: 포기하지 않고 계속 준비하고 지원하세요.\n\n모든 경험이 성장의 밑거름이 됩니다. 화이팅! 💪'
        },
        {
            keywords: ['안녕', '하이', '헬로', '인사', '시작'],
            answer: '안녕하세요! 취업 코치 길동이입니다. 😊\n\n취업 준비에 대해 궁금한 점이 있으시면 언제든지 질문해주세요. 자기소개서, 면접, 포트폴리오, 이력서 등 다양한 주제에 대해 도움을 드릴 수 있습니다!'
        }
    ];

    // 기본 답변 (매칭되지 않을 때)
    const defaultAnswer = '죄송합니다. 질문을 정확히 이해하지 못했습니다. 😅\n\n다음과 같은 주제에 대해 질문해주시면 도움을 드릴 수 있습니다:\n\n• 자기소개서 작성\n• 면접 준비\n• 포트폴리오 준비\n• 이력서 작성\n• 기술 역량 향상\n• 취업 전략\n\n더 구체적으로 질문해주시면 더 정확한 답변을 드릴 수 있습니다!';

    // 유사도 계산 함수 (간단한 키워드 매칭)
    function calculateSimilarity(userQuestion, keywords) {
        const questionLower = userQuestion.toLowerCase();
        let matchCount = 0;
        
        keywords.forEach(keyword => {
            if (questionLower.includes(keyword.toLowerCase())) {
                matchCount++;
            }
        });
        
        return matchCount / keywords.length;
    }

    // 가장 적합한 답변 찾기
    function findBestAnswer(userQuestion) {
        let bestMatch = null;
        let bestScore = 0;
        
        qaDataset.forEach(qa => {
            const score = calculateSimilarity(userQuestion, qa.keywords);
            if (score > bestScore) {
                bestScore = score;
                bestMatch = qa;
            }
        });
        
        // 임계값 이상일 때만 매칭 (30% 이상)
        if (bestScore >= 0.3) {
            return bestMatch.answer;
        }
        
        return defaultAnswer;
    }

    // 현재 시간 포맷팅
    function getCurrentTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    // 사용자 메시지 추가
    function addUserMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <span>👤</span>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">나</span>
                </div>
                <div class="message-text">${escapeHtml(text)}</div>
                <div class="message-time">${getCurrentTime()}</div>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // 봇 메시지 추가
    function addBotMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <span>👨‍💼</span>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">취업 코치 길동이</span>
                </div>
                <div class="message-text">${formatMessage(text)}</div>
                <div class="message-time">${getCurrentTime()}</div>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // 타이핑 인디케이터 표시
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-message';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <span>👨‍💼</span>
            </div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        scrollToBottom();
    }

    // 타이핑 인디케이터 제거
    function removeTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // 메시지 포맷팅 (줄바꿈, 볼드 처리)
    function formatMessage(text) {
        let formatted = escapeHtml(text);
        // **텍스트**를 <strong>텍스트</strong>로 변환
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // 줄바꿈 처리
        formatted = formatted.replace(/\n/g, '<br>');
        return formatted;
    }

    // HTML 이스케이프
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 스크롤을 맨 아래로
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // 메시지 전송 처리
    function handleSendMessage() {
        const question = chatInput.value.trim();
        
        if (!question) {
            return;
        }

        // 사용자 메시지 추가
        addUserMessage(question);
        
        // 입력 필드 초기화
        chatInput.value = '';
        
        // 타이핑 인디케이터 표시
        showTypingIndicator();
        
        // 봇 응답 생성 (약간의 딜레이로 자연스러운 느낌)
        setTimeout(() => {
            removeTypingIndicator();
            const answer = findBestAnswer(question);
            addBotMessage(answer);
        }, 800 + Math.random() * 500); // 0.8~1.3초 사이 랜덤 딜레이
    }

    // 폼 제출 이벤트
    chatForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleSendMessage();
    });

    // 빠른 질문 버튼 이벤트
    quickBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const question = this.getAttribute('data-question');
            chatInput.value = question;
            handleSendMessage();
        });
    });

    // Enter 키로 전송 (Shift+Enter는 줄바꿈)
    chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // 초기 메시지 시간 설정
    const initialMessage = chatMessages.querySelector('.bot-message .message-time');
    if (initialMessage) {
        initialMessage.textContent = getCurrentTime();
    }
});

