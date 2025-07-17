import * as React from "react";
import { Window } from "@progress/kendo-react-dialogs";
import { EditorUtils } from "@progress/kendo-react-editor";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardBody,
  CardActions,
} from "@progress/kendo-react-layout";
import { InputPrefix, TextArea } from "@progress/kendo-react-inputs";
import { SvgIcon } from "@progress/kendo-react-common";
import {
  questionCircleIcon,
  starIcon,
  starOutlineIcon,
  imageIcon,
  xIcon,
} from "@progress/kendo-svg-icons";
import { Button, ButtonGroup } from "@progress/kendo-react-buttons";
import { Upload } from "@progress/kendo-react-upload";
import { useQueryClient } from "@tanstack/react-query";
import { useGet, usePut, getFormatDate, FullLoading } from "libs";
import { MessageDialog } from "components/common/MessageDialog";
import { Checkup2DrawBoard } from "./Checkup2DrawBoard";
import { EditorCustom2 } from "components/common/EditorCustom2";
import { getImageType, updateImage, resizeFile } from "libs"; //추가

import {
  report2StatusDef,
  memberTypeDef,
  emptyExtInfo,
  emptyImage,
  defaultAvatar,
} from "data/defineDatas";
import "../../styles/common-components.scss";

const IMAGE_PANEL = [
  { size: "200px", collapsible: false, resizable: false },
  {},
];
const IMAGE_PANEL_HEIGHT = "500px";
const THUMBNAIL_PANEL_HEIGHT = "120px";

export const Checkup2EditPanel = (props) => {
  const { reportId, data, setData } = props;
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({ visible: false }); //에러 메시지 다이얼로그 상태
  const [windowSize, setWindowSize] = React.useState({
    width: Math.min(1400, window.innerWidth * 0.95),
    height: Math.min(900, window.innerHeight * 0.95),
  });
  const [imageList, setImageList] = React.useState([]); //환자 첨부 이미지
  const [additionalImageList, setAdditionalImageList] = React.useState([]); //추가 이미지
  const [selectedImage, setSelectedImage] = React.useState(null);
  const [answerImages, setAnswerImages] = React.useState([]);
  const [screenWidth, setScreenWidth] = React.useState(window.innerWidth);
  const editorRef = React.createRef();
  const fileInputRef = React.createRef();

  // 화면이 작은지 여부 계산
  const isSmallScreen = React.useMemo(() => screenWidth <= 992, [screenWidth]);

  /* 화면 크기 변경 감지 */
  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width:
          window.innerWidth > 992
            ? window.innerWidth * 0.8
            : window.innerWidth * 0.95,
        height: window.innerHeight * 0.9,
      });
      setScreenWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    // 컴포넌트 마운트 시 한 번 실행
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  /* 문의 데이터 조회 */
  const {
    data: data1,
    isLoading,
    refetch,
  } = useGet(
    `/v1/member/checkup-report2/detail/${reportId}`,
    [`getCheckup2ReportDetail`, reportId],
    0,
    !!reportId && data?.visible, // visible일 때만 실행
    false
  );
  const reportData = React.useMemo(() => {
    if (!data1) {
      return {};
    }
    if (data1?.success) {
      console.log("data1", data1);
      if (data1?.code === "0000" && data1?.data) {
        const newData = {
          ...data1?.data,
          patient_name:
            !data1?.data?.patient_name || data1?.data?.patient_name === ""
              ? "미입력"
              : data1?.data?.patient_name,
          age:
            !data1?.data?.age || data1?.data?.age === ""
              ? "미입력"
              : data1?.data?.age,
		  category:
			!data1?.data?.category || data1?.data?.category === ""
			  ? "미입력"
			  : data1?.data?.category?.toLowerCase() === "general"
			  ? "일반"
			  : data1?.data?.category?.toLowerCase() === "orthodontics"
			  ? "교정"
			  : data1?.data?.category,
          phone_number:
            !data1?.data?.phone_number || data1?.data?.phone_number === ""
              ? "미입력"
              : data1?.data?.phone_number,
          satisfaction: data1?.data?.satisfaction
            ? data1?.data?.satisfaction
            : 0,
          status_text: report2StatusDef[data1?.data?.status],
          updated: getFormatDate(data1?.data?.updated, "yyyy/MM/dd"),
          created: getFormatDate(data1?.data?.created, "yyyy/MM/dd"),
          checkup_image:
            data1?.data?.checkup_image === "" || !data1?.data?.checkup_image
              ? {}
              : JSON.parse(data1?.data?.checkup_image),
          additional_image:
            data1?.data?.additional_image === "" ||
            !data1?.data?.additional_image
              ? []
              : JSON.parse(data1?.data?.additional_image),
          answer:
            data1?.data?.answer === "" || !data1?.data?.answer
              ? {}
              : JSON.parse(data1?.data?.answer),
        };
        return { ...newData };
      }
    } else {
      setMsg({ visible: true, title: "검진 데이터 조회", msg: data?.message });
    }
    return {};
  }, [data1]);

  console.log("reportData", reportData);

  // 컴포넌트 mount 시 refetch
  React.useEffect(() => {
    if (reportId && data?.visible) {
      refetch();
    }
  }, [data?.visible, reportId, refetch]);

  /* 검진 데이터 항목 수정  */
  const { mutate: updateCheckup2Report } = usePut(
    [`updateCheckup2Report`],
    [],
    0,
    (data) => onSuccess(data),
    (error) =>
      setMsg({
        visible: true,
        title: `항목 수정`,
        msg: `항목 수정에 실패했습니다`,
      })
  );
  const onSuccess = (data) => {
    if (data?.success) {
      setMsg({
        visible: true,
        title: "답변 저장",
        msg: reportData?.status === 0 ? "답변이 완료되었습니다" : "답변이 수정되었습니다",
        isSuccess: true,
      });
      queryClient.invalidateQueries({ queryKey: [`Checkup2ReportList`] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`getCheckup2ReportDetail`] }); //요청 리스트 무효화하고 다시 조회

      // 저장 성공 시 모달 닫기
      setTimeout(() => {
        setData({visible:false, data:null});
      }, 1000);
    } else {
      setMsg({ visible: true, title: "답변 저장 실패", msg: data?.message });
    }
  };

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (images) => {
    const newImageList = Object.entries(images ?? {})
      .filter(([_, value]) => value && Object.keys(value).length > 0)
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty",
      }));
    return newImageList;
  };

  /* 체크업 이미지 리스트 만들기 */
  React.useEffect(() => {
    const images = convertCheckupImageList(reportData?.checkup_image);
    setImageList(images);
    // 해당 상담 데이터의 첫 번째 이미지를 기본 선택 (매번 새로 설정)
    if (images.length > 0) {
      setSelectedImage(images[0]);
    } else {
      setSelectedImage(null);
    }
  }, [reportData?.checkup_image]);

  /* 답변 이미지 삭제 핸들러 */
  const handleAnswerImageDelete = (imageId) => {
    setAnswerImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  /* 답변 이미지 업로드 핸들러 */
  const handleAnswerImageUpload = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newImages = Array.from(files).map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        file: file,
        name: file.name,
        preview: URL.createObjectURL(file),
        size: (file.size / 1024).toFixed(2) + " KB",
      }));

      setAnswerImages((prev) => [...prev, ...newImages]);
    }
  };

  /**
	 * 추가이미지는 S3에 저장하고 파일아이디를 받아서 추가
	 * DB를 수정하고 다시 받아서 (S3URL) 랜더링
	 * --------------------------------------------------------------------------/
	
	/* 에러 메시지 출력 */
  const setError = (message) => {
    alert(message);
    return;
  };
  /* 추가 이미지 리스트 만들기 (추가) */
  React.useEffect(() => {
    if (reportData?.additional_image) {
      setAdditionalImageList(reportData?.additional_image);
    }
  }, [reportData?.additional_image]);

  console.log("additionalImageList", additionalImageList);

  const onUploadImage = async (image, prefix) => {
    //로컬에서 파일 변경한 경우만 업로드
    if (getImageType(image?.file_url) === "base64url") {
      const fileId = await updateImage(
        image?.file_url,
        image?.filename,
        prefix ?? "common",
        setError
      ); //변경
      console.log("fileId", fileId);

      setAdditionalImageList((prev) => [
        ...prev,
        { ...image, file_id: fileId },
      ]);
      //handleAdditionalImageAdd({file_id:fileId});//DB적용
    }
  };

  /* 추가 이미지 업로드 핸들러 */
  const handleAddImageUpload = async (e) => {
    e.preventDefault();
    const file = e.target.files?.[0];
    if (!file) {
      alert("파일이 없습니다.");
      return;
    }

    /* 이미지 리사이즈 필요한 경우
			const resizedFile = await resizeFile(file, resizeWidth, resizeHeight, resizeImageType, resizeImageQuality, resizeRotation, resizeOutputType);
			const newImage = {
				file: file,
				filename: file.name,
				file_url: resizedFile,
				size: file.size
			};
			//S3 업로드 (/report2/additional_image 경로에)
			onUploadImage(newImage,"/report2/additional_image");  */

    /* 이미지 리사이즈 필요 없는 경우 */
    const fileReader = new FileReader();
    fileReader.readAsDataURL(file);
    fileReader.onload = () => {
      const newImage = {
        file: file,
        filename: file.name,
        file_url: fileReader.result, //base64url
        size: file.size,
      };
      //S3 업로드 (/report2/additional_image 경로에)
      onUploadImage(newImage, "/report2/additional_image");
    };
  };

  /* 추가 이미지 삭제 핸들러 */
  const handleAdditionalImageDelete = (imageId) => {
    const newImageList = additionalImageList.filter(
      (img) => img.file_id !== imageId
    );
    setAdditionalImageList(newImageList);

    /*const body = {
		answer: JSON.stringify(reportData?.answer),
		additional_image: JSON.stringify(newImageList), //변경대상
	}
	updateCheckup2Report({url:`/v1/member/checkup-report2/answer/${reportData?.id}`,body:body});*/
  };

  /* 추가 이미지 추가 핸들러 */
  const handleAdditionalImageAdd = (image) => {
    const newImageList = [...additionalImageList, image];
    console.log("newImageList", newImageList);

    const body = {
      answer: JSON.stringify(reportData?.answer),
      additional_image: JSON.stringify(newImageList), //변경대상
    };
    console.log("body", body);

    updateCheckup2Report({
      url: `/v1/member/checkup-report2/answer/${reportData?.id}`,
      body: body,
    });
  };

  /* --------------------------------------------------------------------------/









	/* 이미지 업로드 버튼 클릭 핸들러 */
  const handleImageButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  /* 컴포넌트 언마운트 시 생성된 URL 정리 */
  React.useEffect(() => {
    return () => {
      answerImages.forEach((img) => {
        if (img.preview) {
          URL.revokeObjectURL(img.preview);
        }
      });
    };
  }, [answerImages]);

  /* 답변 저장 */
  const saveAnswer = () => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        const html = EditorUtils.getHtml(view.state);
        //additionalImageList에서 file_id 항목만 남기고 나머지 제거
        const newAdditionalImageList = additionalImageList.map((img) => ({
          file_id: img.file_id,
        }));
        const body = {
          answer: JSON.stringify({ content: html }),
          additional_image: JSON.stringify(newAdditionalImageList), //변경대상
        };

        updateCheckup2Report({
          url: `/v1/member/checkup-report2/answer/${reportData?.id}`,
          body: body,
        });
      }
    }
  };

  /* 에디터 데이터 안전하게 처리 */
  const getEditorContent = () => {
    try {
      // reportData?.answer?.content의 타입 확인
      console.log("Editor content type:", typeof reportData?.answer?.content);
      console.log("Editor content value:", reportData?.answer?.content);

      // null, undefined 체크
      if (
        reportData?.answer?.content === null ||
        reportData?.answer?.content === undefined
      ) {
        return "";
      }

      // 문자열 타입 체크 및 변환
      if (typeof reportData?.answer?.content === "string") {
        return reportData.answer.content;
      } else if (typeof reportData?.answer?.content === "object") {
        // 객체인 경우 JSON 문자열로 변환 (필요한 경우)
        return JSON.stringify(reportData.answer.content);
      }

      // 기타 타입은 빈 문자열 반환
      return "";
    } catch (e) {
      console.error("Editor content processing error:", e);
      return "";
    }
  };

  /* 별점 렌더링 */
  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      if (i < reportData?.satisfaction) {
        stars.push(
          <SvgIcon icon={starIcon} style={{ color: "#ffce2a" }} key={i} />
        );
      } else {
        stars.push(<SvgIcon icon={starOutlineIcon} key={i} />);
      }
    }
    return stars;
  };

  /* 썸네일 이미지 선택 핸들러 */
  const handleThumbnailClick = (image) => {
    setSelectedImage(image);
  };

  if (isLoading) {
    return <FullLoading />;
  }

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      {data?.visible && (
        <Window
          className="modern-window checkup-panel-window"
          draggable={true}
          title={`치아 상담 문의 (${reportData?.status_text})`}
          onClose={() => setData({ visible: false, data: null })}
          width={windowSize.width}
          height={windowSize.height}
          resizable={true}
          initialTop={Math.max(50, (window.innerHeight - windowSize.height) / 2 + window.scrollY)}
          initialLeft={(window.innerWidth - windowSize.width) / 2}
          minWidth={800}
          minHeight={600}
          onResize={(e) => {
            setWindowSize({
              width: e.target.width,
              height: e.target.height,
            });
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: isSmallScreen ? "column" : "row",
              gap: "20px",
              overflow: "hidden",
            }}
          >
            {/* 왼쪽 섹션: 문의 내용 */}
            <div
              style={{
                flex: "1 1 50%",
                width: isSmallScreen ? "100%" : "50%",
                overflowY: "auto",
                paddingRight: isSmallScreen ? "0" : "10px",
                maxHeight: isSmallScreen ? "50%" : "none",
              }}
            >
              <div className="section-card modern-card">
                <div className="section-header modern-card-header">
                  <h3 className="mb-0">문의 내용</h3>
                </div>
                <div className="section-body">
                  {/* 환자 정보 섹션 */}
                  <div className="patient-info-section">
                    <div className="patient-info-item">
                      <span className="info-label">환자명</span>
                      <span className="info-value">
                        {reportData?.patient_name || "미입력"}
                      </span>
                    </div>
                    <div className="patient-info-item">
                      <span className="info-label">나이</span>
                      <span className="info-value">
                        {reportData?.age || "미입력"}
                      </span>
                    </div>
					<div className="patient-info-item">
                      <span className="info-label">질문 유형</span>
                      <span className="info-value">
                        {reportData?.category || "미입력"}
                      </span>
                    </div>
                    <div className="patient-info-item">
                      <span className="info-label">등록일</span>
                      <span className="info-value">
                        {reportData?.created || "미입력"}
                      </span>
                    </div>
                  </div>

                  {/* 제목 섹션 */}
                  <div className="title-section">
                    <div className="title-label">상담 제목</div>
                    <h4 className="question-title">
                      {reportData?.title || "미입력"}
                    </h4>
                  </div>

                  {/* 상담 내용 섹션 */}
                  <div className="content-section">
                    <div className="content-label">상담 내용</div>
                    <div className="content-text">{reportData?.question}</div>
                  </div>

                  {reportData?.review && reportData?.review !== "" && (
                    <div className="review-container">
                      <div className="review-label">리뷰</div>
                      <div className="review-content">{reportData?.review}</div>
                    </div>
                  )}

                  {/* 메인 이미지 뷰어 */}
                  {imageList.length > 0 && (
                    <div className="image-section">
                      <h4 className="image-title">첨부 사진</h4>
                      <div className="main-image-container">
                        {selectedImage && (
                          <img
                            src={selectedImage.file_url}
                            alt={selectedImage.filename}
                            className="main-image"
                            style={{ borderRadius: "12px" }}
                          />
                        )}
                      </div>

                      {/* 썸네일 갤러리 */}
                      <div className="thumbnail-gallery">
                        {imageList.map((image, index) => (
                          <div
                            key={index}
                            className={`thumbnail-item ${
                              selectedImage &&
                              selectedImage.file_id === image.file_id
                                ? "active"
                                : ""
                            }`}
                            onClick={() => handleThumbnailClick(image)}
                            style={{ borderRadius: "8px" }}
                          >
                            <img
                              src={image.file_url}
                              alt={image.filename}
                              className="thumbnail-image"
                              style={{ borderRadius: "8px" }}
                            />
                            {selectedImage &&
                              selectedImage.file_id === image.file_id && (
                                <div className="thumbnail-overlay">
                                  <div className="check-icon">✓</div>
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 오른쪽 섹션: 답변 */}
            <div
              style={{
                flex: "1 1 50%",
                width: isSmallScreen ? "100%" : "50%",
                display: "flex",
                flexDirection: "column",
                overflow: isSmallScreen ? "auto" : "hidden",
                maxHeight: isSmallScreen ? "50%" : "none",
              }}
            >
              <div className="section-card modern-card">
                <div className="section-header modern-card-header">
                  <h3 className="mb-0">답변하기</h3>
                </div>
                <div className="section-body answer-editor">
                  {/* 텍스트 에디터 */}
                  <EditorCustom2
                    ref={editorRef}
                    data={getEditorContent()}
                    editable={true}
                    showSaveButton={false}
                    onSave={saveAnswer}
                    resizable={true}
                  />

                  {/* 이미지 첨부 영역 */}
                  <div className="image-upload-area">
                    <div className="image-upload-header">
                      <h4 className="image-upload-title">이미지 첨부</h4>
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        accept="image/*"
                        multiple
                        onChange={handleAddImageUpload}
                      />
                    </div>
                    {/* 이미지 컨테이너 */}
                    <div className="uploaded-images-container">
                      {/* 이미지 추가 버튼 */}
                      <div
                        className="uploaded-image-add-button"
                        onClick={handleImageButtonClick}
                      >
                        <div className="add-icon">+</div>
                        <div className="add-text">이미지 업로드</div>
                      </div>

                      {/* 기존 업로드된 이미지들 */}
                      {additionalImageList.map((img) => (
                        <div key={img.id} className="uploaded-image-item">
                          <div className="uploaded-image-preview">
                            <img
                              src={img.file_url}
                              alt={img.filename}
                              style={{ borderRadius: "8px" }}
                            />
                          </div>
                          <div className="uploaded-image-info">
                            <span
                              className="uploaded-image-name"
                              title={img.filename}
                            >
                              {img.filename.length > 15
                                ? img.filename.substring(0, 12) + "..."
                                : img.filename}
                            </span>
                            <span className="uploaded-image-size">
                              {img.size}
                            </span>
                          </div>
                          <div
                            className="uploaded-image-delete"
                            onClick={() =>
                              handleAdditionalImageDelete(img.file_id)
                            }
                          >
                            ×
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="action-buttons">
                  <Button
                    type="button"
                    className="primary-button"
                    themeColor="primary"
                    fillMode="solid"
                    onClick={saveAnswer}
                  >
                    {reportData?.status === 0 ? '답변완료' : '저장'}
                  </Button>
                  <Button
                    type="button"
                    className="secondary-button"
                    themeColor="secondary"
                    fillMode="solid"
                    onClick={() => setData({ visible: false, data: null })}
                  >
                    취소
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Window>
      )}
      <style>
        {`
					.modern-window {
						border-radius: 10px;
						overflow: hidden;
						box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
					}
					
					.modern-window .k-window-titlebar {
						background-color: #2c3e50;
						color: white;
						font-weight: 500;
						font-family: 'Pretendard', sans-serif;
						padding: 12px 20px;
						letter-spacing: 0.5px;
					}
					
					.modern-window .k-window-content {
						padding: 16px;
						background-color: #f8f9fa;
					}
					
					.checkup-panel-window {
						border-radius: 10px;
						box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
						overflow: hidden;
					}
					
					.checkup-panel-window .k-window-actions .k-button {
						color: white;
					}
					
					.checkup-panel-window .k-resize-handle {
						opacity: 1;
						background-color: rgba(0, 0, 0, 0.1);
					}
					
					.modern-card {
						border-radius: 8px;
						overflow: hidden;
						border: 1px solid #e9ecef;
						box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
					}
					
					.modern-card-header {
						background-color: #f8f9fa;
						border-bottom: 1px solid #e9ecef;
					}
					
					.split-container {
						width: 100%;
						height: 100%;
						display: flex;
						flex-direction: row;
						gap: 20px;
						overflow: hidden;
					}
					
					.left-section {
						flex: 1;
						width: 50%;
						overflow-y: auto;
						padding-right: 10px;
					}
					
					.right-section {
						flex: 1;
						width: 50%;
						display: flex;
						flex-direction: column;
						overflow: hidden;
					}
					
					/* 반응형 레이아웃 */
					@media (max-width: 992px) {
						.split-container {
							flex-direction: column;
						}
						
						.left-section, .right-section {
							flex: 1;
							width: 100%;
							overflow-y: auto;
						}
						
						.left-section {
							padding-right: 0;
							max-height: 50%;
						}
						
						.right-section {
							max-height: 50%;
						}
						
						.section-card {
							margin-bottom: 15px;
						}
					}
					
					@media (max-width: 768px) {
						.patient-info {
							flex-direction: column;
							gap: 8px;
						}
						
						.question-container, .review-container {
							flex-direction: column;
						}
						
						.question-label, .review-label {
							min-width: 100%;
							padding: 10px;
						}
						
						.main-image-container {
							height: 250px;
						}
						
						.thumbnail-item {
							width: 60px;
							height: 60px;
						}
					}
					
					.section-card {
						background: white;
						border-radius: 16px;
						box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
						overflow: hidden;
						height: 100%;
						display: flex;
						flex-direction: column;
						border: 1px solid #e2e8f0;
					}
					
					.section-header {
						padding: 20px 24px;
						border-bottom: 1px solid #e2e8f0;
						background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
						color: white;
					}
					
					.section-header h3 {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: white;
						font-size: 18px;
						letter-spacing: 0.5px;
						margin: 0;
					}
					
					.section-body {
						padding: 24px;
						overflow-y: auto;
						flex: 1;
					}
					
					.answer-editor {
						flex: 1;
						overflow: auto;
					}
					
					/* 환자 정보 섹션 */
					.patient-info-section {
						display: flex;
						flex-wrap: wrap;
						gap: 20px;
						padding: 18px;
						background: #f8fafc;
						border-radius: 8px;
						margin-bottom: 20px;
						border: 1px solid #e2e8f0;
					}
					
					.patient-info-item {
						display: flex;
						align-items: center;
						gap: 6px;
						min-width: 120px;
						padding: 8px 12px;
						background: white;
						border-radius: 6px;
						border: 1px solid #e5e7eb;
						box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
					}
					
					.info-label {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 14px;
						min-width: 50px;
						background: #f3f4f6;
						padding: 4px 8px;
						border-radius: 4px;
					}
					
					.info-value {
						font-family: 'Pretendard', sans-serif;
						color: #374151;
						font-size: 13px;
						font-weight: 500;
					}
					
					/* 제목 섹션 */
					.title-section {
						margin-bottom: 20px;
						padding: 18px;
						background: #ffffff;
						border-radius: 8px;
						border: 2px solid #e5e7eb;
					}
					
					.title-label {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 16px;
						margin-bottom: 10px;
						padding: 6px 12px;
						background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
						border-radius: 6px;
						border-left: 4px solid #3b82f6;
					}
					
					.question-title {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 18px;
						margin: 0;
						line-height: 1.4;
					}
					
					.patient-info {
						display: flex;
						flex-wrap: wrap;
						gap: 20px;
						margin-top: 12px;
						font-size: 14px;
						color: rgba(255, 255, 255, 0.9);
						font-family: 'Pretendard', sans-serif;
					}
					
					.question-container, .review-container {
						display: flex;
						margin-bottom: 24px;
						background: white;
						border-radius: 8px;
						overflow: hidden;
						box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
						font-family: 'Pretendard', sans-serif;
						border: 2px solid #e5e7eb;
					}
					
					.question-label, .review-label {
						min-width: 120px;
						padding: 20px;
						background: #6b7280;
						color: white;
						font-weight: 600;
						display: flex;
						flex-direction: column;
						justify-content: center;
						font-family: 'Pretendard', sans-serif;
						font-size: 14px;
					}
					
					.question-content, .review-content {
						flex: 1;
						padding: 20px;
						color: #1f2937;
						line-height: 1.6;
						font-family: 'Pretendard', sans-serif;
					}
					
					.image-section {
						margin-top: 24px;
						padding: 20px;
						background: linear-gradient(135deg, #fefefe 0%, #f8fafc 100%);
						border-radius: 12px;
						border: 1px solid #e2e8f0;
					}
					
					.image-title {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 16px;
						margin-bottom: 16px;
						padding: 6px 12px;
						background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
						border-radius: 6px;
						border-left: 4px solid #f59e0b;
					}
					
					.main-image-container {
						text-align: center;
						margin-bottom: 16px;
						background: white;
						border-radius: 16px;
						padding: 16px;
						box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
						border: 1px solid #f1f5f9;
					}
					
					.main-image {
						max-width: 100%;
						max-height: 100%;
						object-fit: contain;
					}
					
					.thumbnail-gallery {
						display: flex;
						gap: 12px;
						overflow-x: auto;
						padding: 8px 0;
						margin-bottom: 12px;
					}
					
					.thumbnail-item {
						width: 80px;
						height: 80px;
						border-radius: 12px;
						overflow: hidden;
						cursor: pointer;
						border: 2px solid transparent;
						transition: all 0.3s ease;
						box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
						position: relative;
					}
					
					.thumbnail-item.active {
						transform: scale(1.05);
						box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
					}
					
					.thumbnail-item:hover {
						transform: scale(1.02);
						box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
					}
					
					.thumbnail-image {
						width: 100%;
						height: 100%;
						object-fit: cover;
					}
					
					.thumbnail-overlay {
						position: absolute;
						top: 0;
						left: 0;
						right: 0;
						bottom: 0;
						background: rgba(0, 0, 0, 0.4);
						display: flex;
						align-items: center;
						justify-content: center;
						border-radius: 8px;
					}
					
					.check-icon {
						color: white;
						font-size: 24px;
						font-weight: bold;
						text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
					}
					
					.image-upload-area {
						margin-bottom: 24px;
						margin-top: 24px;
						background: linear-gradient(135deg, #fafbff 0%, #f0f4ff 100%);
						border-radius: 12px;
						padding: 20px;
						border: 2px dashed #c7d2fe;
					}
					
					.image-upload-header {
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 16px;
					}
					
					.image-upload-title {
						font-family: 'Pretendard', sans-serif;
						font-weight: 600;
						color: #374151;
						font-size: 16px;
						margin: 0;
					}
					
					.uploaded-images-container {
						display: flex;
						flex-wrap: wrap;
						gap: 12px;
						margin-top: 16px;
					}
					
					.uploaded-image-item {
						display: flex;
						flex-direction: column;
						align-items: center;
						background: white;
						border-radius: 12px;
						padding: 12px;
						box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
						border: 1px solid #e5e7eb;
						position: relative;
					}
					
					.uploaded-image-preview {
						width: 80px;
						height: 80px;
						border-radius: 8px;
						overflow: hidden;
						margin-bottom: 8px;
					}
					
					.uploaded-image-preview img {
						width: 100%;
						height: 100%;
						object-fit: cover;
					}
					
					.uploaded-image-info {
						padding: 6px 8px;
						font-size: 12px;
						display: flex;
						flex-direction: column;
						font-family: 'Pretendard', sans-serif;
					}
					
					.uploaded-image-name {
						font-weight: 500;
						color: #334155;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
					
					.uploaded-image-size {
						color: #64748b;
						font-size: 11px;
					}
					
					.uploaded-image-delete {
						position: absolute !important;
						top: 4px !important;
						right: 4px !important;
						background-color: #ef4444 !important;
						color: white !important;
						border: 2px solid white !important;
						border-radius: 50% !important;
						width: 22px !important;
						height: 22px !important;
						display: flex !important;
						align-items: center !important;
						justify-content: center !important;
						cursor: pointer !important;
						opacity: 1 !important;
						transition: all 0.2s ease !important;
						box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3) !important;
						font-size: 14px !important;
						font-weight: bold !important;
						line-height: 1 !important;
						text-align: center !important;
						user-select: none !important;
					}
					
					.uploaded-image-delete .k-icon {
						font-size: 16px !important;
						width: 16px !important;
						height: 16px !important;
						color: white !important;
						font-weight: bold;
					}
					
					.uploaded-image-delete:hover {
						opacity: 1 !important;
						background-color: #dc2626 !important;
						transform: scale(1.1) !important;
						box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5) !important;
					}
					
					.action-buttons {
						display: flex;
						justify-content: flex-end;
						gap: 12px;
						padding: 20px 24px;
						background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
						border-top: 1px solid #e2e8f0;
					}

					/* 상담 내용 섹션 */
					.content-section {
						margin-bottom: 20px;
						padding: 18px;
						background: #ffffff;
						border-radius: 8px;
						border: 2px solid #e5e7eb;
					}
					
					.content-label {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 16px;
						margin-bottom: 10px;
						padding: 6px 12px;
						background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
						border-radius: 6px;
						border-left: 4px solid #10b981;
					}
					
					.content-text {
						font-family: 'Pretendard', sans-serif;
						color: #1f2937;
						font-size: 16px;
						line-height: 1.6;
						margin: 0;
					}

					/* 만족도 섹션 */
					.satisfaction-section {
						margin-bottom: 20px;
						padding: 18px;
						background: #ffffff;
						border-radius: 8px;
						border: 2px solid #e5e7eb;
					}
					
					.satisfaction-label {
						font-family: 'Pretendard', sans-serif;
						font-weight: 700;
						color: #1f2937;
						font-size: 16px;
						margin-bottom: 10px;
						padding: 6px 12px;
						background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
						border-radius: 6px;
						border-left: 4px solid #8b5cf6;
					}
					
					.satisfaction-content {
						font-family: 'Pretendard', sans-serif;
						color: #1f2937;
						font-size: 16px;
						line-height: 1.6;
						margin: 0;
					}

					/* 에디터 툴바 버튼 크기 조정 */
					.k-editor .k-toolbar .k-button {
						min-height: 28px !important;
						height: 28px !important;
						padding: 4px 6px !important;
						font-size: 12px !important;
					}
					
					.k-editor .k-toolbar .k-button .k-icon {
						font-size: 14px !important;
						width: 14px !important;
						height: 14px !important;
					}
					
					.k-editor .k-toolbar .k-button-group .k-button {
						min-height: 28px !important;
						height: 28px !important;
					}
					
					.k-editor .k-toolbar .k-dropdown {
						min-height: 28px !important;
						height: 28px !important;
						font-size: 12px !important;
					}
					
					.k-editor .k-toolbar {
						padding: 6px !important;
						min-height: auto !important;
					}
					
					/* 드롭다운 요소들 (글꼴 크기, 글꼴 이름, heading) 크기 조정 */
					.k-editor .k-toolbar .k-combobox,
					.k-editor .k-toolbar .k-dropdownlist,
					.k-editor .k-toolbar .k-fontsize,
					.k-editor .k-toolbar .k-fontname,
					.k-editor .k-toolbar .k-formatblock {
						min-height: 28px !important;
						height: 28px !important;
						font-size: 12px !important;
					}
					
					.k-editor .k-toolbar .k-combobox .k-input,
					.k-editor .k-toolbar .k-dropdownlist .k-input,
					.k-editor .k-toolbar .k-fontsize .k-input,
					.k-editor .k-toolbar .k-fontname .k-input,
					.k-editor .k-toolbar .k-formatblock .k-input {
						min-height: 26px !important;
						height: 26px !important;
						line-height: 26px !important;
						font-size: 12px !important;
						padding: 2px 8px !important;
					}
					
					.k-editor .k-toolbar .k-combobox .k-select,
					.k-editor .k-toolbar .k-dropdownlist .k-select,
					.k-editor .k-toolbar .k-fontsize .k-select,
					.k-editor .k-toolbar .k-fontname .k-select,
					.k-editor .k-toolbar .k-formatblock .k-select {
						min-height: 26px !important;
						height: 26px !important;
						width: 24px !important;
						padding: 0 !important;
					}
					
					.k-editor .k-toolbar .k-combobox .k-select .k-icon,
					.k-editor .k-toolbar .k-dropdownlist .k-select .k-icon,
					.k-editor .k-toolbar .k-fontsize .k-select .k-icon,
					.k-editor .k-toolbar .k-fontname .k-select .k-icon,
					.k-editor .k-toolbar .k-formatblock .k-select .k-icon {
						font-size: 12px !important;
					}
					
					.uploaded-image-item {
						display: flex;
						flex-direction: column;
						align-items: center;
						background: white;
						border-radius: 12px;
						padding: 12px;
						box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
						border: 1px solid #e5e7eb;
						position: relative;
					}
					
					.uploaded-image-add-button {
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						background: white;
						border-radius: 12px;
						padding: 12px;
						border: 2px dashed #d1d5db;
						cursor: pointer;
						transition: all 0.2s ease;
						height: 165px;
						width: 104px;
						box-sizing: border-box;
					}
					
					.uploaded-image-add-button:hover {
						border-color: #6366f1;
						background: #f8faff;
					}
					
					.add-icon {
						font-size: 24px;
						color: #6b7280;
						margin-bottom: 4px;
						font-weight: 300;
					}
					
					.add-text {
						font-size: 12px;
						color: #6b7280;
						font-family: 'Pretendard', sans-serif;
						font-weight: 500;
					}
					
					.uploaded-image-add-button:hover .add-icon,
					.uploaded-image-add-button:hover .add-text {
						color: #6366f1;
					}
				`}
      </style>
    </>
  );
};
