import React from 'react';
import YouTube from 'react-youtube'

// YouTube URL에서 비디오 ID를 추출하는 함수
const extractVideoId = (url) => {
	if (!url) return '';
	
	// 이미 ID만 있는 경우
	if (url.length < 20 && !url.includes('/') && !url.includes('.')) {
		return url;
	}
	
	// youtube.com/watch?v= 형식의 URL
	let match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^?&]+)/);
	if (match && match[1]) {
		return match[1];
	}
	
	// youtube.com/v/ 형식의 URL
	match = url.match(/youtube\.com\/v\/([^?&]+)/);
	if (match && match[1]) {
		return match[1];
	}
	
	// 타임스탬프 제거
	match = url.split('?t=')[0];
	if (match) {
		const idMatch = match.match(/([^/?&]+)$/);
		if (idMatch && idMatch[1]) {
			return idMatch[1];
		}
	}
	
	return url; // 패턴이 일치하지 않으면 원래 값 반환
};

export const YoutubePlayer = (props) => {
	const {videoId, width, height} = props;
	
	// videoId가 URL 형식이면 ID만 추출
	const cleanVideoId = React.useMemo(() => extractVideoId(videoId), [videoId]);

	const onPlayerRead = (e) => {
		try {
			if (e.target && typeof e.target.pauseVideo === 'function') {
				e.target.pauseVideo();
			}
		} catch (error) {
			console.error('YouTube player error:', error);
		}
	}

	const opts = {
		width: width || 600,
		height: height || 300,
		playerVars: {
			autoplay: 0,
			controls: 1,
			showinfo: 1,
			rel: 0,
			modestbranding: 1,
			origin: window.location.origin // 도메인 오리진 설정
		}
	}

	// videoId가 없거나 유효하지 않은 경우 플레이어를 렌더링하지 않음
	if (!cleanVideoId) {
		return <div style={{ width: opts.width, height: opts.height, backgroundColor: '#f0f0f0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
			<p>유효한 YouTube 비디오 ID 또는 URL을 입력하세요</p>
		</div>;
	}

	return (
		<>
			<YouTube
				videoId={cleanVideoId}
				id={"youtube-player"}
				className={"youtube-player"} 
				iframeClassName={"youtube-iframe"}
				title={"YouTube 비디오 플레이어"}
				loading={"lazy"}
				opts={opts}
				onReady={onPlayerRead}
				host="https://www.youtube-nocookie.com" // Privacy-enhanced 모드
			/>
		</>
	)
};