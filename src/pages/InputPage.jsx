import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './InputPage.css'

function InputPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    gender: ''
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // 에러 초기화
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = '이름을 입력해주세요'
    }
    
    if (!formData.birthDate) {
      newErrors.birthDate = '생년월일을 선택해주세요'
    }
    
    if (!formData.gender) {
      newErrors.gender = '성별을 선택해주세요'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // TODO: LLM API 호출
      // 임시로 결과 페이지로 이동 (실제로는 API 호출 후 결과를 받아서 전달)
      navigate('/result', {
        state: {
          name: formData.name,
          birthDate: formData.birthDate,
          gender: formData.gender
        }
      })
    } catch (error) {
      console.error('Error submitting form:', error)
      alert('오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="input-page">
      <div className="container">
        <header className="header">
          <h1 className="title">운세 분석</h1>
          <p className="subtitle">이름, 생년월일, 성별을 입력하시면<br />결혼운과 금전운을 분석해드립니다</p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name" className="label">
              이름 <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input ${errors.name ? 'input-error' : ''}`}
              placeholder="홍길동"
              maxLength={20}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="birthDate" className="label">
              생년월일 <span className="required">*</span>
            </label>
            <input
              type="date"
              id="birthDate"
              name="birthDate"
              value={formData.birthDate}
              onChange={handleChange}
              className={`input ${errors.birthDate ? 'input-error' : ''}`}
            />
            {errors.birthDate && <span className="error-message">{errors.birthDate}</span>}
          </div>

          <div className="form-group">
            <label className="label">
              성별 <span className="required">*</span>
            </label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={formData.gender === 'male'}
                  onChange={handleChange}
                  className="radio-input"
                />
                <span className="radio-custom"></span>
                <span className="radio-text">남성</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={formData.gender === 'female'}
                  onChange={handleChange}
                  className="radio-input"
                />
                <span className="radio-custom"></span>
                <span className="radio-text">여성</span>
              </label>
            </div>
            {errors.gender && <span className="error-message">{errors.gender}</span>}
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? '분석 중...' : '운세 분석하기'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default InputPage



