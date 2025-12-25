import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './ResultPage.css'

function ResultPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    // location.state에서 전달된 데이터 확인
    if (!location.state) {
      navigate('/')
      return
    }

    // LLM API 호출 시뮬레이션
    const fetchFortune = async () => {
      try {
        setLoading(true)
        
        // TODO: 실제 LLM API 호출
        // const response = await fetch('/api/fortune', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({
        //     name: location.state.name,
        //     birthDate: location.state.birthDate,
        //     gender: location.state.gender
        //   })
        // })
        // const data = await response.json()
        
        // 임시 더미 데이터
        await new Promise(resolve => setTimeout(resolve, 1500))
        const dummyResult = {
          name: location.state.name,
          marriageFortune: {
            score: 85,
            description: `${location.state.name}님의 결혼운은 매우 좋은 편입니다. 올해 후반기에 좋은 인연을 만날 가능성이 높으며, 상대방과의 소통이 원활하여 깊은 관계로 발전할 수 있습니다. 특히 가을철에 특별한 만남이 예상됩니다.`,
            keywords: ['인연', '소통', '성장', '안정'],
            period: '2024년 후반기'
          },
          wealthFortune: {
            score: 72,
            description: `금전운은 보통 이상의 편입니다. 투자보다는 안정적인 재테크에 집중하시는 것이 좋겠습니다. 예상치 못한 소득의 기회가 있을 수 있으나, 함부로 지출하지 말고 계획적으로 관리하시기 바랍니다. 특히 9월과 11월에 재정 관련 좋은 소식이 있을 것입니다.`,
            keywords: ['안정', '계획', '절약', '기회'],
            period: '2024년 9월, 11월'
          }
        }
        
        setResult(dummyResult)
      } catch (err) {
        setError('운세 분석 중 오류가 발생했습니다.')
        console.error('Error fetching fortune:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchFortune()
  }, [location.state, navigate])

  const handleBack = () => {
    navigate('/')
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    return 'low'
  }

  const getScoreLabel = (score) => {
    if (score >= 80) return '매우 좋음'
    if (score >= 60) return '좋음'
    if (score >= 40) return '보통'
    return '나쁨'
  }

  if (loading) {
    return (
      <div className="result-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">운세를 분석하고 있습니다...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="result-page">
        <div className="error-container">
          <p className="error-text">{error}</p>
          <button onClick={handleBack} className="back-button">돌아가기</button>
        </div>
      </div>
    )
  }

  if (!result) {
    return null
  }

  return (
    <div className="result-page">
      <div className="container">
        <header className="header">
          <button onClick={handleBack} className="back-link">← 돌아가기</button>
          <h1 className="title">{result.name}님의 운세 분석</h1>
        </header>

        <div className="results">
          {/* 결혼운 */}
          <div className="fortune-card marriage">
            <div className="fortune-header">
              <div className="fortune-icon marriage-icon">💕</div>
              <div className="fortune-title-group">
                <h2 className="fortune-title">결혼운</h2>
                <span className={`score-badge ${getScoreColor(result.marriageFortune.score)}`}>
                  {result.marriageFortune.score}점 - {getScoreLabel(result.marriageFortune.score)}
                </span>
              </div>
            </div>
            
            <div className="score-bar-container">
              <div 
                className={`score-bar marriage-bar ${getScoreColor(result.marriageFortune.score)}`}
                style={{ width: `${result.marriageFortune.score}%` }}
              ></div>
            </div>

            <div className="fortune-period">
              <span className="period-label">최적 시기</span>
              <span className="period-value">{result.marriageFortune.period}</span>
            </div>

            <p className="fortune-description">{result.marriageFortune.description}</p>

            <div className="keywords">
              <span className="keywords-label">키워드</span>
              <div className="keywords-list">
                {result.marriageFortune.keywords.map((keyword, index) => (
                  <span key={index} className="keyword-tag">{keyword}</span>
                ))}
              </div>
            </div>
          </div>

          {/* 금전운 */}
          <div className="fortune-card wealth">
            <div className="fortune-header">
              <div className="fortune-icon wealth-icon">💰</div>
              <div className="fortune-title-group">
                <h2 className="fortune-title">금전운</h2>
                <span className={`score-badge ${getScoreColor(result.wealthFortune.score)}`}>
                  {result.wealthFortune.score}점 - {getScoreLabel(result.wealthFortune.score)}
                </span>
              </div>
            </div>
            
            <div className="score-bar-container">
              <div 
                className={`score-bar wealth-bar ${getScoreColor(result.wealthFortune.score)}`}
                style={{ width: `${result.wealthFortune.score}%` }}
              ></div>
            </div>

            <div className="fortune-period">
              <span className="period-label">최적 시기</span>
              <span className="period-value">{result.wealthFortune.period}</span>
            </div>

            <p className="fortune-description">{result.wealthFortune.description}</p>

            <div className="keywords">
              <span className="keywords-label">키워드</span>
              <div className="keywords-list">
                {result.wealthFortune.keywords.map((keyword, index) => (
                  <span key={index} className="keyword-tag">{keyword}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="actions">
          <button onClick={handleBack} className="action-button primary">
            다시 분석하기
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResultPage



