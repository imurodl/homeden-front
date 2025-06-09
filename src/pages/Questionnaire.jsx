import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@progress/kendo-react-buttons";
import { DatePicker } from "@progress/kendo-react-dateinputs";
import { RadioButton, Checkbox } from "@progress/kendo-react-inputs";
import { apiGet, apiPost } from "libs/apis/api";
import { decryptHospitalId } from "utils/encryption";

function Questionnaire() {
  const { encryptedHospitalId, questionnaireId } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hospitalId, setHospitalId] = useState(null);

  // 암호화된 hospital_id를 복호화
  useEffect(() => {
    if (encryptedHospitalId) {
      const decryptedId = decryptHospitalId(encryptedHospitalId);
      if (decryptedId) {
        setHospitalId(decryptedId);
      } else {
        setError('유효하지 않거나 만료된 링크입니다.');
        setLoading(false);
      }
    }
  }, [encryptedHospitalId]);

  // label 텍스트를 개행 처리하는 함수 추가
  const formatLabel = (text) => {
    return text.split('\\n').map((line, i) => (
      <React.Fragment key={i}>
        {line}
        {i < text.split('\\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  // 조건부 표시를 확인하는 함수 추가
  const shouldShowQuestion = (question) => {
    if (!question.conditions) return true;
    
    const { questionId, value } = question.conditions;
    const answer = answers[questionId];
    
    console.log('Checking condition:', {
      questionId,
      expectedValue: value,
      actualAnswer: answer,
      question: question.id
    });
    
    if (value === "not_empty") {
      return answer !== undefined && answer !== "";
    }
    
    // 타입 변환을 통한 비교
    const normalizedAnswer = String(answer);
    const normalizedValue = String(value);
    
    const shouldShow = normalizedAnswer === normalizedValue;
    console.log('Should show:', shouldShow);
    
    return shouldShow;
  };

  // 모든 문항을 flat하게 펼치기
  const getAllQuestions = (sections) => {
    if (!sections) return [];
    return sections.reduce((acc, section) => {
      const visibleQuestions = section.questions.filter(shouldShowQuestion);
      return acc.concat(
        visibleQuestions.map((q) => ({ ...q, sectionTitle: section.title }))
      );
    }, []);
  };

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet(
          `/v1/patient/questionnaire/${questionnaireId}/hospital/${hospitalId}`
        );
        if (response.code === "0000" && response.data) {
          const template = JSON.parse(response.data.template);
          template._hospitalName = response.data.hospital_name;
          setTemplate(template);
        } else {
          throw new Error(
            response.message || "설문지를 불러오는데 실패했습니다."
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (hospitalId && questionnaireId) fetchTemplate();
  }, [hospitalId, questionnaireId]);

  // useEffect 수정 - answers가 변경될 때마다 질문 목록 업데이트
  useEffect(() => {
    if (template) {
      const questions = getAllQuestions(template.sections);
      console.log('Updated questions:', questions);
      // 현재 질문이 더 이상 표시되지 않아야 하는 경우, 이전 질문으로 이동
      if (currentIndex >= questions.length) {
        setCurrentIndex(Math.max(0, questions.length - 1));
      }
    }
  }, [answers, template]);

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>로딩 중...</div>
    );
  if (error)
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "red" }}>
        {error}
      </div>
    );
  if (!template) return null;

  const questions = getAllQuestions(template.sections);
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];

  // 답변 핸들러
  const handleAnswer = (qid, value, type) => {
    console.log('Answer changed:', { qid, value, type });
    let v = value;
    
    if (type === "date" && value instanceof Date) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      v = `${year}-${month}-${day}`;
    }
    
    setAnswers((prev) => {
      const newAnswers = { ...prev, [qid]: v };
      console.log('New answers state:', newAnswers);
      return newAnswers;
    });
  };

  // 필수 문항 체크
  const isValid = () => {
    if (!currentQuestion.required) return true;
    const v = answers[currentQuestion.id];
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== "" && v !== null;
  };

  // q30번 문항 체크
  const isQ30Valid = () => {
    if (currentQuestion.id === 'q30') {
      return answers['q30'] === '네';
    }
    return true;
  };

  // 다음 문항
  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleSubmit();
    }
  };

  // 이전 문항
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 제출
  const handleSubmit = async () => {
    if (!isValid()) {
      alert("필수 질문에 답변해주세요.");
      return;
    }

    try {
      // name, birth_day, phone_number, gender 추출
      const name = answers["q1"] || "";
      const phone_number = answers["q2"] || "";
      let birth_day = answers["q3"] || "";
      const gender = answers["q4"] || "";

      // 생년월일을 YYYY-MM-DD 형식으로 변환
      if (birth_day.length === 6) {
        const year = birth_day.substring(0, 2);
        const month = birth_day.substring(2, 4);
        const day = birth_day.substring(4, 6);
        
        // 현재 연도의 마지막 두 자리
        const currentYear = new Date().getFullYear() % 100;
        
        // 연도 판단 로직
        let fullYear;
        if (parseInt(year) > currentYear) {
          // 현재 연도보다 크면 1900년대로 판단
          fullYear = `19${year}`;
        } else {
          // 현재 연도보다 작거나 같으면 2000년대로 판단
          fullYear = `20${year}`;
        }
        
        birth_day = `${fullYear}-${month}-${day}`;
      }

      // 나머지 답변만 answers에 포함
      const filteredAnswers = { ...answers };
      delete filteredAnswers["q1"];
      delete filteredAnswers["q2"];
      delete filteredAnswers["q3"];
      delete filteredAnswers["q4"];

      // undefined 값을 공란으로 처리
      Object.keys(filteredAnswers).forEach((key) => {
        if (filteredAnswers[key] === undefined) {
          filteredAnswers[key] = "";
        }
      });

      console.log("제출 데이터:", {
        name,
        birth_day,
        phone_number,
        gender,
        answers: filteredAnswers,
      });

      const response = await apiPost({
        url: `/v1/patient/questionnaire/${questionnaireId}/hospital/${hospitalId}`,
        body: {
          name: name,
          birth_day: birth_day,
          phone_number: phone_number,
          gender: gender,
          answers: filteredAnswers,
        },
      });

      console.log("API 응답:", response);

      if (response.code === "0000") {
        // 완료 페이지로 이동
        navigate('/questionnaire/complete', { 
          state: { 
            patientName: name,
            hospitalName: template._hospitalName
          }
        });
      } else {
        throw new Error(response.message || "답변 제출에 실패했습니다.");
      }
    } catch (err) {
      console.error("제출 오류:", err);
      setError(err.message);
    }
  };

  // 진행률 가로막대
  const percent = ((currentIndex + 1) / totalQuestions) * 100;
  const renderProgressBar = () => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        margin: "16px 0",
      }}
    >
      <span
        style={{
          fontWeight: 600,
          fontSize: 17,
          minWidth: 48,
          textAlign: "center",
        }}
      >
        <span style={{ color: "#FF5A5F" }}>{currentIndex + 1}</span>
        <span style={{ color: "#222" }}>/</span>
        <span style={{ color: "#222" }}>{totalQuestions}</span>
      </span>
      <div
        style={{
          flex: 1,
          height: 12,
          background: "#F2CFCF",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            background: "#FF5A5F",
            borderRadius: 4,
            transition: "width 0.3s",
          }}
        />
      </div>
    </div>
  );

  // 첫 번째 옵션 선택 시 나머지 비활성화할 문항들
  const EXCLUSIVE_FIRST_OPTION_QUESTIONS = ['q10', 'q12', 'q13', 'q14', 'q15', 'q18', 'q19', 'q20'];

  // 첫 번째 옵션 선택 여부 확인 함수
  const isFirstOptionSelected = (questionId, answers, options) => {
    if (!EXCLUSIVE_FIRST_OPTION_QUESTIONS.includes(questionId)) return false;
    const selectedValues = answers[questionId] || [];
    return selectedValues.length > 0 && selectedValues.includes(options[0].value);
  };

  // 옵션별 비활성화 상태 결정
  const isOptionDisabled = (questionId, optionIndex, answers, options) => {
    if (!EXCLUSIVE_FIRST_OPTION_QUESTIONS.includes(questionId)) return false;
    
    const selectedValues = answers[questionId] || [];
    const firstOptionValue = options[0].value;
    
    // 첫 번째 옵션이 선택된 경우
    if (selectedValues.includes(firstOptionValue)) {
      return optionIndex !== 0; // 첫 번째가 아닌 모든 옵션 비활성화
    }
    
    return false;
  };

  // 문항별 입력/선택 렌더링
  function renderInput(q) {
    switch (q.type) {
      case "text":
        return (
          <input
            type={q.id === 'q3' ? "tel" : "text"}
            inputMode={q.id === 'q3' ? "numeric" : "text"}
            pattern={q.id === 'q3' ? "[0-9]*" : undefined}
            style={{
              width: "100%",
              border: "1.5px solid #E0E0E0",
              background: "#FAFAFA",
              borderRadius: 12,
              padding: "16px",
              fontSize: 18,
              marginBottom: 8,
              color: "#222",
              outline: "none",
              boxSizing: "border-box",
              fontWeight: 500,
            }}
            placeholder={q.id === 'q3' ? "예: 931201" : q.label}
            value={answers[q.id] || ""}
            onChange={(e) => {
              // q3인 경우 숫자만 입력 가능하도록
              if (q.id === 'q3') {
                const value = e.target.value.replace(/[^0-9]/g, '');
                // 6자리까지만 입력 가능하도록 제한
                handleAnswer(q.id, value.slice(0, 6), q.type);
              } else if (q.id === 'q2') {
                // 연락처는 숫자만 입력 가능
                const value = e.target.value.replace(/[^0-9]/g, '');
                handleAnswer(q.id, value, q.type);
              } else {
                handleAnswer(q.id, e.target.value, q.type);
              }
            }}
            maxLength={q.id === 'q3' ? 6 : undefined}
          />
        );
      case "phone":
        return (
          <input
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            style={{
              width: "100%",
              border: "1.5px solid #E0E0E0",
              background: "#FAFAFA",
              borderRadius: 12,
              padding: "16px",
              fontSize: 18,
              marginBottom: 8,
              color: "#222",
              outline: "none",
              boxSizing: "border-box",
              fontWeight: 500,
            }}
            placeholder={q.label}
            value={answers[q.id] || ""}
            onChange={(e) => {
              const value = e.target.value.replace(/[^0-9]/g, '');
              handleAnswer(q.id, value, q.type);
            }}
          />
        );
      case "date":
        return (
          <DatePicker
            style={{ borderRadius: 12, marginBottom: 8, width: "100%" }}
            value={answers[q.id] ? new Date(answers[q.id]) : null}
            onChange={(e) => handleAnswer(q.id, e.value, q.type)}
            format="yyyy-MM-dd"
          />
        );
      case "textarea":
        return (
          <textarea
            style={{
              width: "100%",
              border: "1.5px solid #E0E0E0",
              background: "#FAFAFA",
              borderRadius: 12,
              padding: "16px",
              fontSize: 18,
              marginBottom: 8,
              color: "#222",
              outline: "none",
              boxSizing: "border-box",
              fontWeight: 500,
              resize: "vertical",
              minHeight: 80,
            }}
            placeholder={q.label}
            value={answers[q.id] || ""}
            onChange={(e) => handleAnswer(q.id, e.target.value, q.type)}
          />
        );
      case "radio":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {q.options.map((opt) => (
              <label
                key={opt.value}
                style={{
                  border: "1.5px solid",
                  borderColor: answers[q.id] === opt.value ? "#FF5A5F" : "#eee",
                  borderRadius: 12,
                  padding: "16px 12px",
                  background: answers[q.id] === opt.value ? "#FFF0F0" : "#fff",
                  fontWeight: 500,
                  fontSize: 18,
                  color: "#505966",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <RadioButton
                  name={q.id}
                  value={opt.value}
                  checked={answers[q.id] === opt.value}
                  onChange={(e) => handleAnswer(q.id, e.value, q.type)}
                  style={{ marginRight: 8 }}
                />
                {opt.label}
              </label>
            ))}
          </div>
        );
      case "checkbox":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {q.options.map((opt, index) => {
              const disabled = isOptionDisabled(q.id, index, answers, q.options);
              return (
                <label
                  key={opt.value}
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    border: "1.5px solid",
                    borderColor: (answers[q.id] || []).includes(opt.value)
                      ? "#FF5A5F"
                      : "#eee",
                    borderRadius: 12,
                    padding: "16px 12px",
                    background: (answers[q.id] || []).includes(opt.value)
                      ? "#FFF0F0"
                      : "#fff",
                    fontWeight: 500,
                    fontSize: 18,
                    color: disabled ? "#ccc" : "#505966",
                    cursor: disabled ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.6 : 1,
                  }}
                >
                  <Checkbox
                    checked={(answers[q.id] || []).includes(opt.value)}
                    disabled={disabled}
                    onChange={(e) => {
                      const arr = answers[q.id] || [];
                      let next;
                      
                      if (EXCLUSIVE_FIRST_OPTION_QUESTIONS.includes(q.id)) {
                        const firstOptionValue = q.options[0].value;
                        
                        if (opt.value === firstOptionValue) {
                          // 첫 번째 옵션 클릭 시
                          next = e.value ? [firstOptionValue] : [];
                        } else {
                          // 다른 옵션 클릭 시 - 첫 번째 옵션 제거하고 추가/제거
                          const filteredArr = arr.filter(v => v !== firstOptionValue);
                          next = e.value 
                            ? [...filteredArr, opt.value]
                            : filteredArr.filter(v => v !== opt.value);
                        }
                      } else {
                        // 기존 로직
                        next = e.value
                          ? [...arr, opt.value]
                          : arr.filter((v) => v !== opt.value);
                      }
                      
                      handleAnswer(q.id, next, q.type);
                    }}
                    style={{ 
                      marginRight: 8,
                      opacity: disabled ? 0.5 : 1
                    }}
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: 24 }}>
      {/* 진행률 및 타이틀/설명 */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: 22,
            color: "#222",
            textAlign: "center",
            marginBottom: 4,
          }}
        >
          {template._hospitalName} {template.title}
        </div>
        {renderProgressBar()}
      </div>
      {/* 문항 */}
      <div style={{ margin: "32px 0 24px 0" }}>
        {currentQuestion.sectionTitle && (
          <div
            style={{
              display: "inline-block",
              background: "#F6F7F9",
              color: "#6B7684",
              fontSize: 15,
              fontWeight: 500,
              padding: "6px 16px",
              borderRadius: 8,
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            {currentQuestion.sectionTitle}
          </div>
        )}
        <div
          style={{
            fontFamily:
              'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 600,
            fontSize: currentQuestion.id === 'q30' ? 16 : 23,
            color: "#313E47",
            letterSpacing: "-0.02em",
            lineHeight: 1.6,
            marginBottom: 16,
            whiteSpace: 'pre-line',
            textAlign: 'left',
          }}
        >
          {formatLabel(currentQuestion.label)}
          {currentQuestion.required && (
            <span style={{ color: "#FF5A5F", marginRight: 4, fontSize: 20 }}>
              {"  "}
              (필수)
            </span>
          )}
          <br />
          {currentQuestion.type === "checkbox" && (
            <span style={{ fontSize: 16 }}>(복수 선택 가능)</span>
          )}
        </div>
        {renderInput(currentQuestion)}
        {currentQuestion.id === 'q30' && answers['q30'] === '아니요' && (
          <div style={{
            color: '#FF5A5F',
            fontSize: 16,
            marginTop: 12,
            textAlign: 'center',
            fontWeight: 500
          }}>
            문진을 제출하시려면 '네'를 선택해주세요.
          </div>
        )}
      </div>
      {/* 다음/제출 버튼 */}
      <div style={{ display: "flex", gap: 12 }}>
        {currentIndex > 0 && (
          <Button
            themeColor="secondary"
            size="large"
            style={{
              flex: 1,
              borderRadius: 12,
              background: "#F6F7F9",
              color: "#6B7684",
              fontWeight: 700,
              fontSize: 18,
              paddingTop: 16,
              paddingBottom: 16,
              boxShadow: "none",
              outline: "none",
              border: "none",
            }}
            onClick={handlePrev}
            onFocus={(e) => (e.target.style.boxShadow = "none")}
            onBlur={(e) => (e.target.style.boxShadow = "none")}
            onMouseDown={(e) => (e.target.style.boxShadow = "none")}
          >
            이전
          </Button>
        )}
        <Button
          themeColor="primary"
          size="large"
          style={{
            flex: 1,
            borderRadius: 12,
            background: isValid() && isQ30Valid() ? "#FF5A5F" : "#F2CFCF",
            color: isValid() && isQ30Valid() ? "#fff" : "#aaa",
            fontWeight: 700,
            fontSize: 18,
            paddingTop: 16,
            paddingBottom: 16,
            boxShadow: "none",
            outline: "none",
            border: "none",
          }}
          disabled={!isValid() || !isQ30Valid()}
          onClick={handleNext}
          onFocus={(e) => (e.target.style.boxShadow = "none")}
          onBlur={(e) => (e.target.style.boxShadow = "none")}
          onMouseDown={(e) => (e.target.style.boxShadow = "none")}
        >
          {currentIndex === totalQuestions - 1 ? "제출하기" : "다음"}
        </Button>
      </div>
    </div>
  );
}

export default Questionnaire;
