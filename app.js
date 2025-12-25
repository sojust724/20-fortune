// 페이지 요소 선택
const inputPage = document.getElementById('input-page');
const resultPage = document.getElementById('result-page');
const fortuneForm = document.getElementById('fortune-form');
const resultsContainer = document.getElementById('results');
const resultTitle = document.getElementById('result-title');
const backBtn = document.getElementById('back-btn');
const analyzeAgainBtn = document.getElementById('analyze-again-btn');
const loadingOverlay = document.getElementById('loading-overlay');
const submitBtn = document.getElementById('submit-btn');

// 폼 요소들
const nameInput = document.getElementById('name');
const birthDateInput = document.getElementById('birthDate');
const genderInputs = document.querySelectorAll('input[name="gender"]');

// 에러 메시지 요소들
const nameError = document.getElementById('name-error');
const birthDateError = document.getElementById('birthDate-error');
const genderError = document.getElementById('gender-error');

// 페이지 표시 함수
function showPage(page) {
  if (page === 'input') {
    inputPage.classList.add('active');
    resultPage.classList.remove('active');
  } else if (page === 'result') {
    inputPage.classList.remove('active');
    resultPage.classList.add('active');
  }
}

// 로딩 상태 표시/숨김
function showLoading() {
  loadingOverlay.classList.add('active');
}

function hideLoading() {
  loadingOverlay.classList.remove('active');
}

// 폼 유효성 검사
function validateForm() {
  let isValid = true;
  
  // 이름 검사
  if (!nameInput.value.trim()) {
    nameError.textContent = '이름을 입력해주세요';
    isValid = false;
  } else {
    nameError.textContent = '';
  }
  
  // 생년월일 검사
  if (!birthDateInput.value) {
    birthDateError.textContent = '생년월일을 선택해주세요';
    isValid = false;
  } else {
    birthDateError.textContent = '';
  }
  
  // 성별 검사
  const selectedGender = Array.from(genderInputs).find(radio => radio.checked);
  if (!selectedGender) {
    genderError.textContent = '성별을 선택해주세요';
    isValid = false;
  } else {
    genderError.textContent = '';
  }
  
  return isValid;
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

// 폼 제출 처리
fortuneForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // 유효성 검사
  if (!validateForm()) {
    return;
  }
  
  // 폼 데이터 수집
  const formData = {
    name: nameInput.value.trim(),
    birthDate: birthDateInput.value,
    gender: Array.from(genderInputs).find(radio => radio.checked).value
  };
  
  // 로딩 표시
  showLoading();
  submitBtn.disabled = true;
  
  try {
    // Gemini API를 통해 운세 분석
    const result = await generateFortuneResult(formData);
    
    // 결과 페이지로 이동
    renderResult(result);
    showPage('result');
    
    // 결과 데이터를 localStorage에 저장 (새로고침 대비)
    localStorage.setItem('fortuneResult', JSON.stringify(result));
    localStorage.setItem('userData', JSON.stringify(formData));
    
  } catch (error) {
    console.error('Error fetching fortune:', error);
    
    // 429 에러인 경우 특별한 메시지 표시
    if (error.message && error.message.includes('429')) {
      alert('API 요청 한도가 초과되었습니다. 잠시 후(1-2분) 다시 시도해주세요.\n\nAPI 사용량이 많아 일시적으로 제한되었을 수 있습니다.');
    } else {
      alert(`운세 분석 중 오류가 발생했습니다.\n\n${error.message || '알 수 없는 오류'}\n\n다시 시도해주세요.`);
    }
  } finally {
    hideLoading();
    submitBtn.disabled = false;
  }
});

// 뒤로가기 버튼
backBtn.addEventListener('click', () => {
  showPage('input');
  // 폼 초기화
  fortuneForm.reset();
  nameError.textContent = '';
  birthDateError.textContent = '';
  genderError.textContent = '';
});

// 다시 분석하기 버튼
analyzeAgainBtn.addEventListener('click', () => {
  showPage('input');
  // 폼 초기화
  fortuneForm.reset();
  nameError.textContent = '';
  birthDateError.textContent = '';
  genderError.textContent = '';
  // 스크롤 맨 위로
  window.scrollTo(0, 0);
});

// 입력 필드 실시간 유효성 검사
nameInput.addEventListener('input', () => {
  if (nameInput.value.trim()) {
    nameError.textContent = '';
  }
});

birthDateInput.addEventListener('change', () => {
  if (birthDateInput.value) {
    birthDateError.textContent = '';
  }
});

genderInputs.forEach(radio => {
  radio.addEventListener('change', () => {
    genderError.textContent = '';
  });
});

// 페이지 로드 시 저장된 결과가 있으면 복원
window.addEventListener('DOMContentLoaded', () => {
  const savedResult = localStorage.getItem('fortuneResult');
  if (savedResult) {
    try {
      const result = JSON.parse(savedResult);
      renderResult(result);
      showPage('result');
    } catch (error) {
      console.error('Error loading saved result:', error);
      localStorage.removeItem('fortuneResult');
    }
  }
});

// 초기 페이지 설정
showPage('input');

