// Gemini API 설정
// API 키는 window.GEMINI_API_KEY 또는 직접 설정
const GEMINI_API_KEY = window.GEMINI_API_KEY || '';
const MODEL_ID = 'gemini-3-flash-preview';
// 비스트리밍 API 사용 (더 안정적)
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent`;

/**
 * 지연 함수
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Gemini API를 통해 운세 분석 요청 (재시도 로직 포함)
 * @param {Object} userData - 사용자 정보 (이름, 생년월일, 성별)
 * @param {number} retryCount - 현재 재시도 횟수
 * @param {number} maxRetries - 최대 재시도 횟수
 * @returns {Promise<Object>} 운세 분석 결과
 */
async function analyzeFortune(userData, retryCount = 0, maxRetries = 3) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.');
  }

  // 프롬프트 생성
  const prompt = createFortunePrompt(userData);

  // API 요청 데이터
  const requestData = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
      topP: 0.8,
      topK: 40
    },
    tools: [
      {
        googleSearch: {}
      }
    ]
  };

  try {
    // API 호출
    const response = await fetch(
      `${API_URL}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || `API 요청 실패: ${response.status}`;
      
      // 429 에러 처리 (Rate Limit 초과)
      if (response.status === 429) {
        // 재시도 가능한 경우
        if (retryCount < maxRetries) {
          // 지수 백오프: 1초, 2초, 4초 대기
          const waitTime = Math.pow(2, retryCount) * 1000;
          console.log(`${waitTime}ms 후 재시도... (${retryCount + 1}/${maxRetries})`);
          await delay(waitTime);
          return analyzeFortune(userData, retryCount + 1, maxRetries);
        }
        
        // 재시도 횟수 초과
        throw new Error(`API 요청 한도 초과입니다. 잠시(약 1-2분) 후 다시 시도해주세요.\n\n원인: 요청이 너무 빠르게 연속으로 발생했습니다.`);
      }
      
      throw new Error(errorMessage);
    }

    // 비스트리밍 응답 처리
    const data = await response.json();
    
    // 응답에서 텍스트 추출
    let jsonText = '';
    if (data.candidates?.[0]?.content?.parts) {
      for (const part of data.candidates[0].content.parts) {
        if (part.text) {
          jsonText += part.text;
        }
      }
    }

    if (!jsonText) {
      throw new Error('API 응답에서 텍스트를 찾을 수 없습니다.');
    }

    // JSON 파싱
    let result;
    try {
      // JSON 코드 블록 제거 (```json ... ```)
      let cleanJson = jsonText.trim();
      const jsonBlockMatch = cleanJson.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonBlockMatch) {
        cleanJson = jsonBlockMatch[1].trim();
      } else {
        // 첫 번째 중괄호 블록 찾기
        const firstBrace = cleanJson.indexOf('{');
        const lastBrace = cleanJson.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          cleanJson = cleanJson.substring(firstBrace, lastBrace + 1);
        }
      }

      // JSON 파싱
      result = JSON.parse(cleanJson);
    } catch (parseError) {
      console.error('JSON 파싱 오류:', parseError);
      console.error('원본 응답:', jsonText);
      throw new Error(`API 응답을 파싱할 수 없습니다: ${parseError.message}`);
    }

    // 결과 검증 및 정규화
    return normalizeFortuneResult(result, userData.name);
  } catch (error) {
    console.error('운세 분석 오류:', error);
    throw error;
  }
}

/**
 * 운세 분석 프롬프트 생성
 */
function createFortunePrompt(userData) {
  const birthDate = new Date(userData.birthDate);
  const year = birthDate.getFullYear();
  const month = birthDate.getMonth() + 1;
  const day = birthDate.getDate();
  const gender = userData.gender === 'male' ? '남성' : '여성';

  return `당신은 전문 운세 분석가입니다. 다음 정보를 바탕으로 결혼운과 금전운을 분석해주세요.

사용자 정보:
- 이름: ${userData.name}
- 생년월일: ${year}년 ${month}월 ${day}일
- 성별: ${gender}

다음 JSON 형식으로 응답해주세요. 반드시 유효한 JSON만 반환하세요:

{
  "marriageFortune": {
    "score": 0-100 사이의 숫자,
    "description": "결혼운에 대한 상세한 설명 (한국어, 150자 이상)",
    "keywords": ["키워드1", "키워드2", "키워드3", "키워드4"],
    "period": "최적 시기 (예: 2024년 후반기)"
  },
  "wealthFortune": {
    "score": 0-100 사이의 숫자,
    "description": "금전운에 대한 상세한 설명 (한국어, 150자 이상)",
    "keywords": ["키워드1", "키워드2", "키워드3", "키워드4"],
    "period": "최적 시기 (예: 2024년 9월, 11월)"
  }
}

중요:
- score는 반드시 0-100 사이의 정수여야 합니다
- description은 구체적이고 긍정적인 내용으로 작성해주세요
- keywords는 각각 4개씩 제공해주세요
- period는 구체적인 시기를 제시해주세요
- JSON 형식만 반환하고 다른 설명은 포함하지 마세요`;
}

/**
 * API 응답을 정규화하여 일관된 형식으로 변환
 */
function normalizeFortuneResult(result, userName) {
  // 기본 구조 검증
  if (!result.marriageFortune || !result.wealthFortune) {
    throw new Error('API 응답 형식이 올바르지 않습니다.');
  }

  const marriage = result.marriageFortune;
  const wealth = result.wealthFortune;

  // 점수 검증 및 정규화
  const normalizeScore = (score) => {
    if (typeof score !== 'number') {
      score = parseInt(score) || 50;
    }
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  // 배열 검증
  const normalizeKeywords = (keywords) => {
    if (!Array.isArray(keywords)) {
      return ['운', '기회', '성장', '안정'];
    }
    return keywords.slice(0, 4).filter(k => typeof k === 'string');
  };

  // 문자열 검증
  const normalizeString = (str, defaultValue) => {
    if (typeof str !== 'string' || !str.trim()) {
      return defaultValue;
    }
    return str.trim();
  };

  return {
    name: userName,
    marriageFortune: {
      score: normalizeScore(marriage.score),
      description: normalizeString(
        marriage.description,
        `${userName}님의 결혼운을 분석했습니다.`
      ),
      keywords: normalizeKeywords(marriage.keywords),
      period: normalizeString(marriage.period, '2024년')
    },
    wealthFortune: {
      score: normalizeScore(wealth.score),
      description: normalizeString(
        wealth.description,
        `${userName}님의 금전운을 분석했습니다.`
      ),
      keywords: normalizeKeywords(wealth.keywords),
      period: normalizeString(wealth.period, '2024년')
    }
  };
}

