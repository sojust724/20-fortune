// 페이지 요소 선택
const resultsContainer = document.getElementById('results');
const resultTitle = document.getElementById('result-title');
const backBtn = document.getElementById('back-btn');
const analyzeAgainBtn = document.getElementById('analyze-again-btn');
const shareBtn = document.getElementById('share-btn');
const loadingOverlay = document.getElementById('loading-overlay');

// URL 파라미터에서 데이터 디코딩
function decodeFormData(encoded) {
  try {
    const decoded = decodeURIComponent(atob(encoded));
    return JSON.parse(decoded);
  } catch (error) {
    console.error('디코딩 오류:', error);
    return null;
  }
}

// URL 파라미터에서 입력 데이터 가져오기
function getFormDataFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const encoded = urlParams.get('data');
  
  if (!encoded) {
    return null;
  }
  
  return decodeFormData(encoded);
}

// 로딩 상태 표시/숨김
function showLoading() {
  loadingOverlay.classList.add('active');
}

function hideLoading() {
  loadingOverlay.classList.remove('active');
}

// 점수에 따른 색상 클래스 반환
function getScoreColor(score) {
  if (score >= 80) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
}

// 점수에 따른 레이블 반환
function getScoreLabel(score) {
  if (score >= 80) return '매우 좋음';
  if (score >= 60) return '좋음';
  if (score >= 40) return '보통';
  return '나쁨';
}

// 운세 결과 생성 (Gemini API 호출)
async function generateFortuneResult(formData) {
  try {
    // Gemini API를 통해 운세 분석
    const result = await analyzeFortune(formData);
    return result;
  } catch (error) {
    console.error('운세 분석 API 오류:', error);
    
    // 429 에러인 경우 사용자에게 명확한 메시지 표시
    if (error.message && error.message.includes('429')) {
      throw error; // 429 에러는 상위로 전달하여 처리
    }
    
    // API 오류 시 더미 데이터 반환 (폴백)
    const name = formData.name;
    const birthYear = new Date(formData.birthDate).getFullYear();
    const baseScore = (birthYear % 100) % 80 + 40;
    
    return {
      name: name,
      marriageFortune: {
        score: Math.min(baseScore + 10, 95),
        description: `${name}님의 결혼운을 분석하는 중 오류가 발생했습니다. 다시 시도해주세요.`,
        keywords: ['인연', '소통', '성장', '안정'],
        period: '2024년 후반기'
      },
      wealthFortune: {
        score: Math.min(baseScore - 5, 85),
        description: `${name}님의 금전운을 분석하는 중 오류가 발생했습니다. 다시 시도해주세요.`,
        keywords: ['안정', '계획', '절약', '기회'],
        period: '2024년 9월, 11월'
      }
    };
  }
}

// 운세 카드 HTML 생성
function createFortuneCard(type, fortune) {
  const icon = type === 'marriage' ? '💕' : '💰';
  const title = type === 'marriage' ? '결혼운' : '금전운';
  const scoreColor = getScoreColor(fortune.score);
  const scoreLabel = getScoreLabel(fortune.score);
  
  return `
    <div class="fortune-card">
      <div class="fortune-header">
        <div class="fortune-icon">${icon}</div>
        <div class="fortune-title-group">
          <h2 class="fortune-title">${title}</h2>
          <span class="score-badge ${scoreColor}">
            ${fortune.score}점 - ${scoreLabel}
          </span>
        </div>
      </div>
      
      <div class="score-bar-container">
        <div class="score-bar ${scoreColor}" style="width: ${fortune.score}%"></div>
      </div>
      
      <div class="fortune-period">
        <span class="period-label">최적 시기</span>
        <span class="period-value">${fortune.period}</span>
      </div>
      
      <p class="fortune-description">${fortune.description}</p>
      
      <div class="keywords">
        <span class="keywords-label">키워드</span>
        <div class="keywords-list">
          ${fortune.keywords.map(keyword => 
            `<span class="keyword-tag">${keyword}</span>`
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

// 결과 페이지 렌더링
function renderResult(result) {
  resultTitle.textContent = `${result.name}님의 운세 분석`;
  
  resultsContainer.innerHTML = `
    ${createFortuneCard('marriage', result.marriageFortune)}
    ${createFortuneCard('wealth', result.wealthFortune)}
  `;
  
  // 점수 바 애니메이션
  setTimeout(() => {
    const scoreBars = document.querySelectorAll('.score-bar');
    scoreBars.forEach(bar => {
      const width = bar.style.width;
      bar.style.width = '0%';
      setTimeout(() => {
        bar.style.width = width;
      }, 100);
    });
  }, 100);
}

// 공유하기 기능
async function shareResult() {
  const currentURL = window.location.href;
  
  if (navigator.share) {
    // Web Share API 지원 (모바일)
    try {
      await navigator.share({
        title: '운세 분석 결과',
        text: '나의 운세 분석 결과를 확인해보세요!',
        url: currentURL
      });
    } catch (error) {
      // 사용자가 공유를 취소한 경우 무시
      if (error.name !== 'AbortError') {
        console.error('공유 오류:', error);
        copyToClipboard(currentURL);
      }
    }
  } else {
    // 클립보드에 복사
    copyToClipboard(currentURL);
  }
}

// 클립보드에 복사
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert('링크가 클립보드에 복사되었습니다!\n\n복사된 링크: ' + text);
    }).catch(err => {
      console.error('복사 실패:', err);
      fallbackCopyToClipboard(text);
    });
  } else {
    fallbackCopyToClipboard(text);
  }
}

// 폴백 복사 방법
function fallbackCopyToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    document.execCommand('copy');
    alert('링크가 클립보드에 복사되었습니다!\n\n복사된 링크: ' + text);
  } catch (err) {
    console.error('복사 실패:', err);
    prompt('링크를 복사하려면 아래 주소를 선택해서 복사하세요:', text);
  }
  
  document.body.removeChild(textArea);
}

// 페이지 초기화
async function init() {
  // URL에서 입력 데이터 가져오기
  const formData = getFormDataFromURL();
  
  if (!formData) {
    // 입력 데이터가 없으면 입력 페이지로 리다이렉트
    alert('입력 데이터가 없습니다. 입력 페이지로 이동합니다.');
    window.location.href = 'input.html';
    return;
  }
  
  // 로딩 표시
  showLoading();
  
  try {
    // API를 통해 운세 분석
    const result = await generateFortuneResult(formData);
    
    // 결과 렌더링
    renderResult(result);
    
    // URL 업데이트 (공유 가능한 링크)
    const encoded = btoa(encodeURIComponent(JSON.stringify(formData)));
    const newURL = `${window.location.origin}${window.location.pathname}?data=${encoded}`;
    window.history.replaceState({}, '', newURL);
    
  } catch (error) {
    console.error('Error fetching fortune:', error);
    
    hideLoading();
    
    // 429 에러인 경우 특별한 메시지 표시
    if (error.message && error.message.includes('한도 초과')) {
      const retry = confirm(
        'API 요청 한도가 초과되었습니다.\n\n' +
        '가능한 원인:\n' +
        '• 요청이 너무 빠르게 연속 발생\n' +
        '• 무료 API 키의 일일 사용량 제한 도달\n' +
        '• 동시에 여러 요청 발생\n\n' +
        '약 1-2분 후에 다시 시도해주세요.\n\n' +
        '지금 다시 시도하시겠습니까?'
      );
      
      if (retry) {
        // 2초 후 재시도
        setTimeout(() => {
          init();
        }, 2000);
        return;
      }
    } else {
      alert(`운세 분석 중 오류가 발생했습니다.\n\n${error.message || '알 수 없는 오류'}\n\n다시 시도해주세요.`);
    }
    
    // 에러 발생 시 입력 페이지로 리다이렉트
    setTimeout(() => {
      window.location.href = 'input.html';
    }, 2000);
  }
}

// 이벤트 리스너
backBtn.addEventListener('click', () => {
  window.location.href = 'input.html';
});

analyzeAgainBtn.addEventListener('click', () => {
  window.location.href = 'input.html';
});

shareBtn.addEventListener('click', () => {
  shareResult();
});

// 페이지 로드 시 초기화
window.addEventListener('DOMContentLoaded', init);

