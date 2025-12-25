# 운세 분석 서비스

이름, 생년월일, 성별을 입력하면 Gemini 3 Flash API를 통해 결혼운과 금전운을 분석하는 웹 서비스입니다.

## 설정 방법

### 1. Gemini API 키 설정

`config.js` 파일을 열고 API 키를 설정하세요:

```javascript
window.GEMINI_API_KEY = 'YOUR_API_KEY_HERE';
```

또는 브라우저 콘솔에서:

```javascript
window.GEMINI_API_KEY = 'YOUR_API_KEY_HERE';
```

### 2. API 키 발급 방법

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 접속
2. "Create API Key" 클릭
3. 생성된 API 키를 복사하여 위 설정에 사용

## 사용 방법

1. `index.html` 파일을 브라우저에서 엽니다
2. 이름, 생년월일, 성별을 입력합니다
3. "운세 분석하기" 버튼을 클릭합니다
4. Gemini API를 통해 분석된 결과를 확인합니다

## 파일 구조

- `index.html` - 메인 HTML 파일
- `styles.css` - 스타일시트
- `app.js` - 메인 애플리케이션 로직
- `api.js` - Gemini API 통신 로직
- `config.js` - API 키 설정 파일

## API 응답 형식

Gemini API는 다음 JSON 형식으로 응답합니다:

```json
{
  "marriageFortune": {
    "score": 85,
    "description": "결혼운에 대한 상세한 설명...",
    "keywords": ["인연", "소통", "성장", "안정"],
    "period": "2024년 후반기"
  },
  "wealthFortune": {
    "score": 72,
    "description": "금전운에 대한 상세한 설명...",
    "keywords": ["안정", "계획", "절약", "기회"],
    "period": "2024년 9월, 11월"
  }
}
```

## 주의사항

- API 키는 보안상 중요하므로 절대 공개 저장소에 커밋하지 마세요
- 프로덕션 환경에서는 서버 사이드에서 API를 호출하는 것을 권장합니다
- CORS 정책에 따라 브라우저에서 직접 호출이 제한될 수 있습니다

