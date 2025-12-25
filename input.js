// 페이지 요소 선택
const fortuneForm = document.getElementById('fortune-form');
const submitBtn = document.getElementById('submit-btn');
const nameInput = document.getElementById('name');
const birthDateInput = document.getElementById('birthDate');
const genderInputs = document.querySelectorAll('input[name="gender"]');

// 에러 메시지 요소들
const nameError = document.getElementById('name-error');
const birthDateError = document.getElementById('birthDate-error');
const genderError = document.getElementById('gender-error');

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

// 입력 데이터를 URL 파라미터로 인코딩
function encodeFormData(formData) {
  try {
    const json = JSON.stringify(formData);
    const encoded = btoa(encodeURIComponent(json));
    return encoded;
  } catch (error) {
    console.error('인코딩 오류:', error);
    return null;
  }
}

// 폼 제출 처리
fortuneForm.addEventListener('submit', (e) => {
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
  
  // 입력 데이터를 URL 파라미터로 인코딩하여 결과 페이지로 이동
  const encoded = encodeFormData(formData);
  if (encoded) {
    window.location.href = `result.html?data=${encoded}`;
  } else {
    alert('데이터 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
  }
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

