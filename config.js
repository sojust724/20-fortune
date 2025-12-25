// API 설정 파일
// 환경변수에서 가져오거나 여기에 직접 설정할 수 있습니다

// 방법 1: 환경변수 사용 (권장)
// 브라우저에서는 환경변수를 직접 사용할 수 없으므로,
// 빌드 시점에 주입하거나 다른 방법을 사용해야 합니다.

// 방법 2: 직접 설정 (개발용)
// 보안을 위해 실제 프로덕션에서는 환경변수나 서버를 통해 관리하세요
window.GEMINI_API_KEY = window.GEMINI_API_KEY || 'AIzaSyBX-VNS9I4mrNVEcYSb5G-y1kJTqpkkBxI';

// 방법 3: 설정 파일에서 로드 (서버에서 제공)
// fetch('/config.json').then(res => res.json()).then(config => {
//   window.GEMINI_API_KEY = config.GEMINI_API_KEY;
// });

