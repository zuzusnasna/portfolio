/* Project-specific detail content reviewed against the repositories. */
(function () {
  const content = {
    pair:{
      index:"00", name:"pAIr", category:"FULL STACK · LIVE EXAM · GPU PROCTORING",
      title:"GPU 1장으로 20명의 실전 시험을 동시에 감독하다",
      lead:"AI 활용 역량을 진단하는 플랫폼 pAIr에서 기업이 실전 시험 회차를 열고, 지원자가 감독을 받으며 같은 시각에 응시하고, 담당자가 결과와 부정행위 의심 구간을 확인하기까지의 흐름을 맡은 4인 팀 프로젝트입니다(2026.11 ~ 2026.12).",
      problem:"처음에는 감독 분석을 응시자 브라우저에서 했지만, 응시자 PC에서 돈 결과는 조작할 수 있었고 느린 PC에서는 시험 화면이 막혔으며(메인 스레드 막힘 76~87%) 아이폰은 CPU 추론으로 8~20초씩 응답이 없었습니다. 또 응시자 PC 시계가 서로 달라도 모두 같은 시각에 시작·종료해야 하고, 마감 순간 후속 질문 단계에 있던 응시까지 빠짐없이 채점으로 넘겨야 했습니다.",
      approach:"웹캠과 휴대폰은 초당 1장씩 사진만 백엔드로 보내고, 백엔드가 GPU 추론 서버로 중계해 판정을 HMAC 서명 콜백으로 받습니다. 추론 서버는 엔진 스레드 하나가 단계별로 최대 16장씩 묶어 처리합니다. 시작·종료는 서버 Clock만 기준으로 판단하고, 스케줄러가 남은 응시를 자동 제출합니다. 모델은 의심 구간을 고르기만 하고, 확정과 기각은 감독관이 사진으로 합니다.",
      stack:["Java 21","Spring Boot 3.5","Spring WebSocket","Spring Data JPA","PostgreSQL","Flyway","ShedLock","AWS S3","React 19","TypeScript","Python","D-FINE","RTMW","ONNX Runtime GPU","Docker","RunPod"],
      features:[
        ["회차·대상자·초대 메일","회차 하나에 과제 여러 개를 걸고 시작 전에만 수정·취소합니다. 대상자는 CSV·XLSX로 올리고, 초대 메일은 커밋 뒤 비동기로 보내며 하루 전·30분 전에 다시 안내합니다. 입장 토큰은 32바이트로 만들고 DB에는 해시만 저장합니다.","ExamSessionService · InviteMailService"],
        ["서버 시각 기준 시작·자동 제출","시작은 서버 시각이 시작 시각 이후일 때만 허락하고 행 잠금으로 응시를 한 번만 만듭니다. 2초 주기 스케줄러가 마감 + 10초 유예 뒤 남은 응시를 제출하고, 실패하면 회차를 닫지 않고 2~30초 간격으로 다시 시도합니다.","AutoSubmitService · AttemptDeadlineService"],
        ["브라우저 이벤트 감독","탭·창·마우스 이탈, 전체 화면 해제, 외부 붙여넣기를 감지합니다. 한 번의 이탈에서 나오는 여러 신호는 상태 머신으로 하나로 묶습니다.","anti-cheating"],
        ["GPU 서버 추론 감독","웹캠과 휴대폰 사진을 /ws/vision으로 받아 GPU 서버로 중계하고, 판정은 HMAC 서명 콜백으로 받습니다. 물체는 D-FINE(휴대폰·태블릿·스마트워치 등), 얼굴·손·몸은 RTMW로 봅니다.","VisionRelayService · VisionEventService"],
        ["증거 사진과 보관","사진은 10초 묶음으로 저장하고 회차 종료 3일 뒤 지웁니다. 이벤트 앞 8초·뒤 4초 구간만 3일씩 최대 2번 연장하며 이력을 남기고, 종료 1년이 지난 응시자 개인정보는 파기합니다.","EvidenceClipService · ParticipantRecordPurgeService"],
        ["추론 서버 운영 자동화","관리자 콘솔 버튼으로 RunPod Pod를 켜고 끕니다. 서버가 자기 주소를 백엔드에 등록하고, 서버 추론 회차를 만들면 켜기 요청이 자동으로 생기며 준비되면 메일을 보냅니다. 응시자가 1시간 없으면 자동으로 끕니다.","VisionServerService · RunPodClient"],
        ["입장·환경 점검·감독관 콘솔","동의 후 점검 8항목을 거쳐 대기실로 갑니다. 점검에 실패해도 입장시키고 감독관이 콘솔의 미통과 탭에서 확인하며, 응시자에게 안내 메시지를 보내 읽음 여부를 봅니다.","ServerEnvCheck · ProctorPanel"],
        ["회차 결과 분석","점수 분포, 순위, 감독 이벤트 요약을 집계하고 CSV와 엑셀로 내보냅니다.","SessionResultService"]
      ],
      flow:[
        ["01","회차 생성·초대","기업 담당자가 회차와 과제, 시작·종료 시각을 정하고 대상자를 올려 초대 메일을 보냅니다."],
        ["02","추론 서버 준비","서버 추론 회차면 RunPod 켜기 요청이 생기고, 서버가 준비돼야 입장이 열립니다."],
        ["03","입장·동의·점검","응시자가 메일 링크로 들어와 감독에 동의하고 환경 점검을 마친 뒤 서버 시계 대기실로 갑니다."],
        ["04","동시 시작","서버 시각이 시작 시각에 이르면 시작을 허락하고 과제마다 응시를 한 번만 만듭니다."],
        ["05","응시 + 감독","브라우저 이벤트와 웹캠·휴대폰 사진의 서버 추론으로 의심 구간을 고르고 증거 사진을 남깁니다."],
        ["06","자동 제출·결과","마감 뒤 스케줄러가 남은 응시를 채점 큐로 넘기고, 감독관과 담당자가 이벤트와 결과를 확인합니다."]
      ],
      engineering:[
        ["분석 위치를 브라우저에서 GPU 서버로","응시자 PC 분석은 조작과 저사양 기기 문제가 있어 사진만 서버로 보내는 구조로 바꿨습니다. 서버로 옮긴 직후 GPU 사용률은 3~17%인데 CPU만 바빴고, 묶음 추론·물체 모델 3초 주기·GPU 전처리·혼합 정밀도로 처리량을 끌어올렸습니다(물체 모델 1장 27ms → 16장 묶음 4.4ms/장)."],
        ["모델을 숫자로 고르기","OWLv2는 CPU에서 사진 1장에 최대 6,131ms였습니다. 같은 CPU에서 296ms인 D-FINE으로 바꿨고, 스마트워치 5/5(오탐 0)·태블릿 8/8을 확인했습니다. 얼굴은 RTMW가 웹캠 10장에서 10/10(MediaPipe 8/10)이었습니다. 휴대폰 검출이 약한 RT-DETR, 라이선스 문제가 있는 YOLO는 제외했습니다."],
        ["시각 판단은 서버 한 곳에서","클라이언트 시계를 믿지 않고 서버 Clock으로 시작·종료를 판단합니다. 마감 + 10초 뒤의 저장·실행·채팅은 409로 거절하고, 고정 시계 통합 테스트로 유예 끝 1ms 전에는 제출하지 않는 것까지 확인했습니다."],
        ["이벤트 저장 신뢰성","이벤트 저장·커밋 뒤 트랜잭션 밖에서 사진을 올려 DB 연결을 오래 쥐지 않습니다. 브라우저 clientId로 재전송 중복을 막고, 같은 규칙이 반복되면 알림 간격을 6초에서 최대 60초까지 늘려 오탐이 쏟아지지 않게 했습니다."]
      ],
      tradeoffs:[
        ["브라우저 분석 vs 서버 추론","브라우저 분석은 서버 비용이 없지만 조작 가능성과 기기 성능 편차가 컸습니다. 서버 추론은 GPU 비용이 드는 대신 결과를 믿을 수 있어, 시험 때만 Pod를 켜고 응시자가 없으면 자동으로 끄는 방식으로 비용을 관리했습니다."],
        ["fp16 전체 변환 vs 혼합 정밀도","모델 전체를 fp16으로 바꾸면 더 빨랐지만 책상 사진의 키보드·마우스·노트가 모두 사라졌습니다. 정확도를 지키려고 autocast 혼합 정밀도만 썼습니다."],
        ["실시간 영상 vs 사진","휴대폰 영상(WebRTC)은 TURN 서버 없이 핫스팟 응시자에서 연결이 실패했습니다. 영상 대신 JPEG 사진을 중계해 TURN을 없앴고, 응시자와 기업 모두에게 실시간 영상을 보여 주지 않아 개인정보 부담도 줄였습니다."]
      ],
      verification:"RTX A4500 1장에서 20명 × 웹캠과 휴대폰 × 초당 1장 × 20분 부하로 사진 47,994장 중 버린 사진 0장, 경고 지연 p95 0.10초(목표 3초), GPU 사용률 평균 17%·최대 63%였습니다. RunPod 켜기부터 준비됨까지 약 3분(실기동 1회)입니다. 합성 사진으로 Pod 안에서 만든 부하이고, 실제 응시자 대규모 시험과 조건별 오탐률은 아직 재지 않았습니다.",
      role:"4인 팀에서 실전 시험 흐름을 맡았습니다. 회차·초대·입장, 서버 시각 기준 시작과 자동 제출, 브라우저 이벤트 감독, GPU 추론 서버(pAIr-vision)와 백엔드 연동, 증거 사진 보관, RunPod 운영 자동화, 감독관 콘솔과 회차 결과 분석을 백엔드·프론트·추론 서버 모두 구현했습니다. 로그인·채점 큐·채점·응시 화면은 다른 팀원의 담당이며 정해진 연결 지점에서 맞물립니다.",
      outcome:"기업이 회차를 열고 결과를 확인하기까지의 실전 시험 흐름을 끝까지 연결했고, 감독을 브라우저 분석에서 GPU 서버 추론으로 옮겨 GPU 1장으로 20명 동시 감독을 검증했습니다. 개발 중 생긴 문제(자동 제출 누락, 멈춘 응시, 사진 업로드 중 DB 연결 점유, 휴대폰 연결 실패, CUDA 판 불일치 등)와 해결 과정을 기술검증 기록으로 남겼습니다.",
      repo:"https://github.com/zuzusnasna/pAIr-back", source:"https://github.com/zuzusnasna/pAIr-back/tree/develop/backend/src/main/java/com/pair/domain/exam", resources:[["README","https://github.com/zuzusnasna/.github/blob/main/profile/README.md"],["프론트엔드 GitHub","https://github.com/zuzusnasna/pAIr-front"],["추론 서버 GitHub","https://github.com/zuzusnasna/pAIr-vision"],["설계 문서","https://github.com/zuzusnasna/pAIr-docs"],["기술검증 기록","https://github.com/zuzusnasna/pAIr-docs/blob/main/%EA%B8%B0%EC%88%A0%EA%B2%80%EC%A6%9D_%EB%B0%8F_%EA%B0%9C%EC%84%A0/%EC%83%81%ED%98%81.md"]]
    },
    swing: {
      index:"01", name:"SWINGFIT", category:"ANDROID · ON-DEVICE COMPUTER VISION",
      title:"스마트폰 영상으로 골프공의 비행을 분석하다",
      lead:"골프 스윙 영상을 입력하고 공이 있을 영역을 지정하면, 단말기 안에서 골프공을 검출·추적하고 임팩트 시점과 비행 지표를 시각화하는 Android 캡스톤 팀 프로젝트입니다.",
      problem:"전문 분석 장비 없이 스마트폰 영상만으로 골프공의 움직임을 읽으려면 작은 공을 프레임마다 찾아야 하고, 임팩트처럼 짧은 순간을 놓치지 않으면서도 모바일 기기의 추론 비용을 관리해야 합니다.",
      approach:"분석 범위를 ROI로 제한하고 TensorFlow Lite 모델로 골프공을 검출합니다. 프레임별 Detection을 시간순으로 쌓아 궤적을 만들고, 넓은 간격의 Coarse Search로 후보 구간을 찾은 뒤 Fine Search로 임팩트 시점을 좁힙니다.",
      stack:["Kotlin","Android SDK","TensorFlow Lite","GPU Delegate","XNNPACK","Media3 ExoPlayer","Coroutines"],
      features:[
        ["영상 선택·재생","Android 문서 선택기로 로컬 영상을 불러오고 Media3 ExoPlayer에서 재생합니다. 분석 결과를 같은 화면의 영상 위에서 확인합니다.","MainActivity.kt"],
        ["ROI 직접 지정","OverlayView에서 드래그한 관심 영역을 정규화 좌표로 관리해 분석 대상을 좁힙니다.","OverlayView.kt · RoiConfig"],
        ["온디바이스 객체 검출","ball-fp16.tflite / ball-int8.tflite 모델과 640×640 입력을 사용하고 confidence threshold를 적용해 프레임별 검출 결과를 구성합니다.","BallAnalyzer.kt"],
        ["실행 장치 Fallback","GPU Delegate 지원 여부를 확인해 가능한 경우 GPU를 사용하고, 초기화가 실패하거나 지원되지 않으면 XNNPACK 기반 CPU Interpreter로 전환합니다.","BallAnalyzer.createInterpreter()"],
        ["궤적·비행 지표 시각화","Timestamp, confidence, 중심 좌표와 bounding box를 바탕으로 공의 trail을 만들고 임팩트 후보 및 초기 속도·발사각·예상 캐리 거리 등을 영상 위에 표시합니다.","Detection · FlightData · OverlayView"]
      ],
      flow:[
        ["01","영상 선택","OpenDocument로 동영상 URI를 선택하고 ExoPlayer 재생을 준비합니다."],
        ["02","관심 영역 지정","사용자가 영상 위에서 ROI를 드래그하고 분석 범위를 확정합니다."],
        ["03","프레임 추출·전처리","MediaMetadataRetriever 기반 프레임 접근 후 640×640 입력 버퍼로 전처리합니다."],
        ["04","TFLite 추론","GPU Delegate 또는 CPU/XNNPACK으로 골프공 Detection을 수행합니다."],
        ["05","시간축 추적","검출 위치를 프레임 timestamp에 연결해 공의 이동 경로를 구성합니다."],
        ["06","임팩트 탐색·표시","Coarse → Fine 탐색으로 후보 시점을 좁히고 분석 결과를 Canvas Overlay에 그립니다."]
      ],
      engineering:[
        ["모바일 추론 자원","매 프레임을 고비용으로 처리하는 대신 ROI와 단계적 탐색을 사용하고, 기기별 GPU 지원 차이는 CPU Fallback으로 흡수합니다."],
        ["시간 정보와 위치 정보","검출 좌표에 프레임 timestamp를 함께 연결해 위치 변화와 임팩트 후보를 시간 흐름에 맞춰 분석합니다."],
        ["UI와 분석 작업 분리","Coroutine 기반 백그라운드 분석과 메인 스레드 UI 업데이트를 구분해 진행 상태 및 결과를 화면에 전달합니다."]
      ],
      tradeoffs:[
        ["온디바이스 추론 vs 서버 추론","영상을 서버로 업로드하지 않고 단말에서 처리해 네트워크 의존성과 업로드 비용을 줄이는 대신, 기기 성능·발열·모델 정확도의 영향을 직접 받습니다."],
        ["GPU vs CPU fallback","GPU는 지원 기기에서 추론 가속을 기대할 수 있지만 초기화 실패와 기기별 차이가 있어 XNNPACK CPU 경로를 대체 경로로 둡니다."],
        ["ROI·Coarse/Fine 탐색","전체 프레임을 모두 같은 비용으로 분석하지 않고 탐색 범위를 줄이는 대신, ROI 지정과 후보 탐색 조건이 결과 품질에 영향을 줍니다."]
      ],
      verification:"코드에서 640×640 입력, 모델 선택, GPU 초기화 실패 시 CPU 경로, timestamp 기반 Detection 흐름을 확인할 수 있습니다. 기기별 FPS·발열·정확도 비교 수치는 저장소에서 확인되지 않아 성능 개선율로 주장하지 않습니다.",
      role:"팀 캡스톤 프로젝트입니다. 저장소 코드에서는 영상 선택·재생, 분석 실행 제어, ROI 입력, TFLite 실행 경로, 프레임별 추적 및 결과 Overlay 구조를 확인할 수 있습니다.",
      outcome:"모바일에서 별도 서버 추론에 의존하지 않고 영상 분석 파이프라인을 구성했습니다. 분석 추정값은 모델과 영상 조건에 영향을 받으며, 별도 검증 수치가 없는 성능 개선율은 기재하지 않았습니다.",
      repo:"https://github.com/zuzusnasna/SwingFit", source:"https://github.com/zuzusnasna/SwingFit/blob/main/app/src/main/java/com/example/swingfit/BallAnalyzer.kt", resources:[["논문 PDF","https://github.com/zuzusnasna/SwingFit/blob/main/DCS_2025_%ED%95%98%EA%B3%84%EC%A2%85%ED%95%A9%ED%95%99%EC%88%A0%EB%8C%80%ED%9A%8C_%EB%8C%80%ED%95%99%EC%83%9D%EB%85%BC%EB%AC%B8%EA%B2%BD%EC%A7%84%EB%8C%80%ED%9A%8C_%EB%85%BC%EB%AC%B8_%EC%86%A1%EC%A3%BC%EB%B0%95%ED%8C%80.pdf"],["발표 자료","https://docs.google.com/presentation/d/1Pq6C9Gpwqa5nS4xreTDfaa-qO3nPzDRG/edit?usp=sharing&ouid=116307840021041251052&rtpof=true&sd=true"]]
    },
    querysentinel:{
      index:"06", name:"QUERYSENTINEL", category:"BACKEND · MYSQL · QUERY PERFORMANCE",
      title:"느려졌다는 알림에서 멈추지 않고, 고치고 다시 재 보기까지 한다",
      lead:"프로젝트나 DB를 넣으면 조회와 인덱스의 성능 문제를 찾고, 고치는 방법을 샌드박스 DB에 실제로 적용해 다시 재어 보여 주는 개인 프로젝트입니다(2026.10 ~ 2026.12). 등록한 쿼리를 계속 점검해 변경 뒤의 성능 회귀도 잡습니다.",
      problem:"기존 도구는 쿼리가 느려졌다는 사실까지만 알려 줍니다. 왜 느려졌는지, 무엇으로 고칠지, 고치면 실제로 얼마나 빨라지는지는 사람이 EXPLAIN을 읽고 직접 시험해 봐야 합니다. 인덱스를 지우는 변경 하나로 접근 유형이 전체 스캔으로 바뀌어도 눈에 띄지 않을 수 있습니다.",
      approach:"감시 쿼리마다 기준(baseline)을 EXPLAIN, 실행 시간, 조회 행 수로 저장하고, 변경 후 다시 재서 정상·경고·실패를 판정합니다. 규칙 엔진이 EXPLAIN 근거와 함께 인덱스 추가나 쿼리 재작성 수정안을 만들고, 검증마다 임시 sandbox 스키마에 적용해 다시 잰 뒤 지웁니다. 수정안은 자동으로 적용하지 않고 근거와 함께 사람에게 보여 줍니다.",
      stack:["Java 21","Spring Boot","Spring Data JPA","Flyway","MySQL 8.4","React 19","Vite","Docker Compose","Ollama (선택)"],
      features:[
        ["기준 측정과 판정","EXPLAIN, 실행 시간, 조회 행 수를 기준으로 저장합니다. 시간 또는 행 수가 3배 이상이거나 전체 스캔으로 나빠지면 실패, 1.5배 이상이면 경고로 판정합니다.","baseline · verdict rules"],
        ["수정안 생성","규칙 엔진이 인덱스 추가와 쿼리 재작성 수정안을 만듭니다. 켜 두면 규칙이 못 고친 쿼리만 로컬 LLM에 묻습니다.","rule engine · Ollama (optional)"],
        ["샌드박스 검증","검증마다 임시 스키마를 만들어 수정안을 적용하고 다시 잽니다. 재작성은 원래 쿼리와 같은 행을 돌려주는지도 비교합니다.","sandbox_* schema"],
        ["진단과 가져오기","프로젝트 파일(JPA, MyBatis, 코드 속 SQL)이나 연결한 DB, MySQL 슬로우 쿼리 로그를 올려 문제 쿼리를 한 번에 찾습니다. 올린 파일은 저장하지 않습니다.","diagnose · slow log import"],
        ["팀 분리와 권한","데이터를 팀별로 나누고 서버가 로그인 정보의 팀으로 찾습니다. 번호를 받는 모든 주소가 다른 팀의 번호에 '없음'으로 답하는지 TeamIsolationTests로 확인합니다.","TeamIsolationTests"],
        ["안전장치","수정안은 허용 목록 검사(SuggestionGuard)를 통과한 인덱스 추가 한 문장과 단일 SELECT만 실행합니다. 감시 대상 스키마는 읽기 전용 계정으로 열어 수정안이 바꾸지 못하게 막았습니다.","SuggestionGuard · qs_target"]
      ],
      flow:[
        ["01","쿼리 등록","감시할 쿼리와 파라미터를 최대 5세트까지 등록합니다."],
        ["02","기준 측정","EXPLAIN, 실행 시간, 조회 행 수를 저장합니다."],
        ["03","변경 후 재측정","기준과 비교해 정상·경고·실패를 판정합니다."],
        ["04","수정안","EXPLAIN 근거와 함께 DDL이나 쿼리 수정안을 만듭니다."],
        ["05","샌드박스 검증","임시 스키마에 적용해 다시 재고, 끝나면 스키마를 지웁니다."],
        ["06","결과 표시","전후 시간과 행 수, 되돌리는 DDL을 보여 줍니다."]
      ],
      engineering:[
        ["측정 오차 다루기","실행 계획과 행 수가 같은데 시간만 느려졌으면 한 번 더 재서 빠른 쪽으로 판정합니다. 점검이 5번 이상 쌓이면 그 쿼리의 평소 오차 안에서는 경고하지 않습니다."],
        ["개선 판정 기준","시간이 10% 이상 줄고 전후 측정 범위가 겹치지 않거나, 50% 이상 줄었거나, 조회 행이 10% 이상 줄었을 때만 개선으로 봅니다."],
        ["권한으로도 막기","수정안이 감시 대상 스키마를 바꾸는 경로를 코드 검사에만 맡기지 않고 DB 계정 권한에서도 막았습니다."]
      ],
      tradeoffs:[
        ["자동 적용 vs 사람이 확인","수정안을 자동으로 적용하면 빠르지만 DB를 잘못 바꿀 위험이 있습니다. 근거와 함께 보여 주고 적용은 사람이 하도록 했습니다."],
        ["규칙 엔진 vs LLM","규칙은 설명할 수 있고 같은 결과가 나오지만 모르는 패턴은 못 고칩니다. LLM은 선택 기능으로 두고 규칙이 못 고친 쿼리에만 씁니다."],
        ["실측 vs 추정","실행하지 않고 코드에서 찾은 문제는 추정입니다. 적용하기 전에 '미리 시험하기'로 재 보라고 안내합니다."]
      ],
      verification:"샘플 앱(주문 20만 건, 주문 항목 40만 건)에서 인덱스를 지우는 변경을 재현하고, 점검, 수정안, 샌드박스 재측정까지 확인할 수 있습니다. 데이터 증가 시험은 기존 행을 복사하는 방식이라 실제 증가 양상과 다를 수 있습니다. 운영 DB에 연결해 검증한 수치는 없습니다.",
      role:"개인 프로젝트로 설계와 백엔드, 프론트엔드, DB 구성, 배포 구성을 혼자 만들었습니다. 의도와 범위는 저장소의 docs/intent 문서에 확정해 두고 그 범위 안에서 구현했습니다.",
      outcome:"쿼리가 느려졌다는 판정에서 끝나지 않고 원인, 수정안, 적용한 뒤의 실측값까지 한 흐름으로 확인하는 도구를 만들었습니다. 1차 범위에서는 GitHub PR 연동, 운영 DB 직접 연결과 상시 감시, 수정안 자동 적용은 하지 않았습니다.",
      repo:"https://github.com/zuzusnasna/QuerySentinel", source:"https://github.com/zuzusnasna/QuerySentinel/blob/main/README.md", resources:[["README","https://github.com/zuzusnasna/QuerySentinel/blob/main/README.md"]]
    },
    city:{
      index:"07", name:"COMPUTER CITY", category:"DESKTOP · SYSTEM INFO · 3D",
      title:"컴퓨터 속에서 돌아가는 프로그램을 도시로 본다",
      lead:"내 컴퓨터에서 실행 중인 프로그램을 건물로, 메모리·CPU·네트워크를 실제 값으로 3D 도시에 보여 주는 개인 시제품입니다(2026.12). 윈도우와 맥에서 읽도록 만들었고, 읽기만 하며 127.0.0.1에서만 열립니다.",
      problem:"작업 관리자의 표는 어떤 프로그램이 컴퓨터를 얼마나 쓰는지 숫자만 늘어놓습니다. 이 시제품은 그 값을 도시의 모습으로 바꿔 보여 주는 일이 재미있는지 확인하려고 만들었습니다.",
      approach:"PHP 로컬 서버가 윈도우와 맥에서 프로그램 이름, 메모리, CPU, 네트워크, 아이콘을 읽어 JSON으로 내려 주고, React와 three.js 화면이 건물과 도로, 차량으로 그립니다. 프로그램 종류는 분류표로 나누고 표에 없으면 '분류 모름'으로 둡니다.",
      stack:["PHP 8.4","Composer","TypeScript","React 19","three.js","Vite","Electron","Node.js test runner","GitHub Actions"],
      features:[
        ["실제 값 읽기","프로그램 이름, 메모리, CPU, 네트워크, 아이콘을 윈도우와 맥에서 각각 읽습니다. 읽지 못하는 값은 '못 읽음'으로 표시하고 가짜 값을 채우지 않습니다.","WindowsReader · MacReader"],
        ["건물과 도로","프로그램은 건물로, 종류는 건물 모양과 옥상 표식으로, 지금 상태(계산 중, 통신 연결, 메모리 증감)는 건물의 표시로 나타냅니다. 차량 수는 네트워크 양을 몇 초 늦게 따라갑니다.","three.js"],
        ["꾸미기","분위기 8가지(네온 야경, 장난감 마을, 노을, 눈 오는 겨울밤, 벚꽃, 바닷속, 우주, 사막)를 바꾸고 하늘·건물·도로 색, 소품, 건물 모양을 고릅니다. 꾸민 내용은 브라우저에 저장됩니다.","themes · decorate mode"],
        ["부수기 연습과 사진","건물을 부수는 연습 모드와 도시 사진 찍기를 넣었습니다. 무거운 건물 알림, 낮과 밤, 날씨도 있습니다.","smash mode · photo"],
        ["읽기 전용과 로컬 전용","127.0.0.1에서만 열고 읽기만 합니다. 실행 명령어 인자는 수집하지 않고, 서버는 아이콘을 찾을 때만 파일 경로를 쓰며 화면으로 보내지 않습니다.","localhost only"],
        ["배포 준비","윈도우용과 맥용 zip을 따로 만들고, 압축을 풀어 시작 파일을 누르면 브라우저에 도시가 뜨도록 준비했습니다. 맥은 사용자에게 맥이 없어 GitHub Actions의 맥 환경(Apple 칩, 인텔)에서 빌드하고 서명 검증, 실행, 종료까지 자동으로 시험합니다. 이 과정이 만든 맥용 zip은 실행할 때마다 새 파일로 올라옵니다.","pack.sh · GitHub Actions"]
      ],
      flow:[
        ["01","프로그램 읽기","운영체제별 Reader가 실행 중인 프로그램 목록을 읽습니다."],
        ["02","값 정리","메모리, CPU, 네트워크, 아이콘을 모으고 읽지 못한 값은 '못 읽음'으로 둡니다."],
        ["03","종류 분류","분류표로 브라우저, 개발 도구, 데이터베이스 등으로 나눕니다."],
        ["04","로컬 API","127.0.0.1에서만 JSON으로 내려 줍니다."],
        ["05","도시 그리기","React와 three.js가 건물, 도로, 차량을 그립니다."],
        ["06","변화 반영","프로그램이 켜지고 꺼질 때와 메모리가 늘고 줄 때 도시가 바뀝니다."]
      ],
      engineering:[
        ["못 읽는 값은 못 읽음","맥에서 읽지 못하는 값을 추정하거나 채우지 않고 그대로 드러냅니다. 화면의 숫자는 모두 실제 값입니다."],
        ["읽기 전용, 로컬 전용","시스템을 바꾸는 기능을 두지 않고 127.0.0.1에서만 열며, 수집 항목은 필요한 것으로 한정했습니다."],
        ["3D를 못 그리는 환경","3D를 그릴 수 없는 컴퓨터에서는 빈 창 대신 그 까닭을 알려 줍니다."]
      ],
      tradeoffs:[
        ["PHP 서버를 함께 넣기","개발을 모르는 사람도 압축만 풀면 켜지게 하려고 작은 PHP 실행 파일을 함께 넣습니다. 대신 배포 파일이 커지고, 맥용 PHP는 받기 전에 출처와 크기를 확인해야 합니다."],
        ["브라우저 화면 vs 네이티브","브라우저로 그리면 윈도우와 맥이 같은 화면을 쓰지만, 3D를 못 그리는 환경이 생겨 안내 화면을 따로 둬야 합니다."],
        ["실제 값 vs 보기 좋은 값","보기 좋게 만들 수 있어도 가짜 값은 넣지 않습니다. 대신 읽지 못하는 항목이 있는 환경에서는 화면이 덜 화려합니다."]
      ],
      verification:"윈도우용은 새 폴더에 풀어 켜 보는 방식으로, 맥용은 GitHub 맥 환경의 자동 시험으로 확인하도록 정했습니다. 이 페이지에는 CPU·메모리 사용량 같은 성능 수치를 싣지 않았습니다. 체험 화면의 값은 예시이며 방문자 컴퓨터의 값이 아닙니다.",
      role:"혼자 기획하고 구현한 개인 시제품입니다. 프로그램을 읽는 서버(PHP), 3D 화면(React, three.js), 데스크톱 창(Electron), 윈도우·맥용 배포 구성을 맡았습니다.",
      outcome:"작업 관리자의 숫자를 도시로 바꿔 보여 주는 동작하는 시제품을 만들었습니다(v1.4.0). 아는 사람 몇 명에게 나눠 주고 재미를 확인하려는 단계이며, 코드는 비공개 저장소에만 있습니다.",
      repo:"", source:"", resources:[]
    },
    ems:{
      index:"02", name:"EMS", category:"FULL STACK · EQUIPMENT OPERATIONS",
      title:"장비 현황과 변경 이력을 한곳에서 관리하다",
      lead:"제조 현장의 장비를 등록·조회·수정·삭제하고 장비명·유형·상태·위치로 검색하며 공장별 현황과 상태 변경 이력을 확인하는 Spring Boot + React 웹 시스템입니다.",
      problem:"장비 정보가 목록이나 별도 문서에 분산되면 현재 상태를 파악하기 어렵고, 상태가 바뀐 이유와 시점을 추적하기도 어렵습니다. 운영 화면에서는 검색과 현황 요약, 변경 내역 확인이 함께 필요합니다.",
      approach:"React 프론트엔드가 REST API를 호출하고 Spring Boot Controller가 요청을 검증한 뒤 Service와 Spring Data JPA Repository를 통해 Oracle Database를 처리합니다. 장비 상태 변경에는 변경 사유와 전·후 상태, 변경 사용자, 변경 시각을 이력으로 남기는 기능을 둡니다.",
      stack:["Java","Spring Boot","Spring Data JPA","Oracle Database","React","Vite","Jakarta Validation","Swagger / OpenAPI","JUnit","Mockito"],
      features:[
        ["장비 CRUD","장비 ID, 장비명, 유형, 상태, 위치를 관리합니다. 전체 목록과 단건 조회, 등록, 수정, 삭제 API를 제공합니다.","EquipmentController · EquipmentService"],
        ["검색·필터","상태별 조회와 장비명 포함 문자열 검색을 분리된 API로 제공합니다.","GET /equipments/search · /search/name"],
        ["상태 변경 이력","변경 전 상태와 변경 후 상태, 변경 사유, 변경 사용자, 변경 일시를 기록하고 장비별 이력을 최신 순으로 조회할 수 있도록 구성했습니다.","EquipmentHistory · History API"],
        ["현황 대시보드","공장별 장비 수와 상태별 장비 수를 요약해 전체 장비 상황을 대시보드 형태로 확인합니다.","React dashboard"],
        ["요청 검증·예외 처리","Controller에서 @Valid 요청 검증을 수행하고 조회 대상이 없으면 EquipmentNotFoundException으로 실패를 처리합니다.","EquipmentController · GlobalExceptionHandler"],
        ["API 문서·테스트","Swagger/OpenAPI 문서와 Controller·Service 단위 테스트로 API 계약 및 주요 동작을 확인할 수 있도록 구성했습니다.","OpenAPI · JUnit / Mockito"]
      ],
      flow:[
        ["01","React 화면","사용자가 장비 정보를 입력하거나 검색 조건을 선택합니다."],
        ["02","REST Controller","HTTP 메서드와 경로에 따라 목록·상세·등록·수정·삭제 요청을 받습니다."],
        ["03","Validation","@Valid로 입력값을 확인하고 잘못된 요청을 차단합니다."],
        ["04","Service / Repository","서비스 로직이 JPA Repository를 호출해 장비 데이터를 조회하거나 변경합니다."],
        ["05","Oracle DB","장비 데이터와 상태 변경 이력을 영속화합니다."],
        ["06","Response DTO","Entity를 응답 객체로 변환해 React에서 사용할 데이터로 반환합니다."]
      ],
      engineering:[
        ["REST API 책임","전체 조회, 단건 조회, 생성, 수정, 삭제를 HTTP 메서드와 경로로 구분하고 응답 모델을 별도로 둡니다."],
        ["실패 상황 표현","존재하지 않는 장비를 명시적인 예외로 처리하고 API 문서에 400·404 등 응답 조건을 기술합니다."],
        ["변경 추적","현재 상태만 덮어쓰는 데서 나아가 변경 사유와 전·후 상태를 이력으로 관리하도록 설계했습니다."]
      ],
      tradeoffs:[
        ["관계형 DB vs 캐시","장비의 현재 상태와 변경 이력은 정합성과 조회 일관성이 중요해 Oracle에 저장합니다. 별도 캐시를 두지 않아 캐시 무효화 복잡도는 피하지만 반복 조회 최적화는 별도로 측정해야 합니다."],
        ["DTO vs Entity 직접 반환","응답 DTO는 내부 영속 모델과 API 계약을 분리하지만 변환 코드와 유지보수 비용이 추가됩니다."],
        ["현재 상태 vs 변경 이력","현재 값만 저장하면 단순하지만 변경 이유를 추적하기 어려워 이력을 추가한 대신 데이터 증가와 이력 조회 비용을 감수합니다."]
      ],
      verification:"Controller·Service 코드와 OpenAPI·JUnit/Mockito 구성을 확인할 수 있습니다. 응답 시간·처리량이나 DB 쿼리 개선 전후 수치는 확인되지 않아 정량 성능 개선으로 표현하지 않습니다.",
      role:"저장소의 EquipmentController와 EquipmentService에서는 CRUD, 상태 필터, 이름 검색, 요청 검증 흐름을 확인할 수 있습니다. README에 기재된 이력·대시보드·테스트 기능도 상세 설명에 반영했습니다.",
      outcome:"장비 CRUD와 검색 API를 넘어 운영자가 현황을 요약해 보고 상태 변경의 맥락을 추적할 수 있는 관리 흐름을 구성했습니다. README의 기술 버전 표기와 실제 빌드 설정이 다를 수 있어 세부 버전보다 저장소에서 확인되는 구성 요소를 중심으로 표기했습니다.",
      repo:"https://github.com/zuzusnasna/equipment-management", source:"https://github.com/zuzusnasna/equipment-management/blob/main/src/main/java/com/example/equipmentmanagement/equipment/EquipmentController.java", resources:[["프로젝트 보고서","https://github.com/zuzusnasna/equipment-management/blob/main/EMS%20%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf"],["발표 자료","https://docs.google.com/presentation/d/1KrGjSpPWXOR8gUXXhFqFXyQUNTyPWBGk/edit?usp=sharing&ouid=116307840021041251052&rtpof=true&sd=true"]]
    },
    smart:{
      index:"03", name:"SMARTTICKETING", category:"FULL STACK · CONCURRENCY · REDIS · CI/CD",
      title:"선호 기반 자동 예매와 대기열을 안정적으로 처리하다",
      lead:"선호 영화관·좌석 구역을 저장해 두면 조건에 맞는 좌석을 자동 탐색·선점하고, 매진 회차는 취소표 대기와 자동 배정으로 연결하는 영화 예매 서비스입니다.",
      problem:"인기 회차에는 동일 좌석에 요청이 몰려 중복 선점 위험이 생깁니다. 대기 순번을 매번 DB에서 다시 계산하면 요청이 늘수록 조회 비용이 커지고, 취소표 배정·결제·티켓 발급이 따로 움직이면 상태가 어긋날 수 있습니다.",
      approach:"회차·구역 단위 잠금과 좌석 상태 재확인으로 선점 경쟁을 제어합니다. Idempotency-Key로 중복 요청을 막고 Redis Sorted Set의 ZCOUNT로 앞선 대기자 수를 계산합니다. 취소 후속 처리는 Outbox와 Worker로 분리하고 조회 캐시와 접속 대기실로 트래픽을 제어합니다.",
      stack:["Java 21","Spring Boot","Spring Security","React + Vite","MySQL 8","Redis","JWT / OAuth 2.0","SSE","Docker Compose","nginx","GitHub Actions","k6"],
      features:[
        ["스마트·일반 예매","선호 영화관·좌석 순위와 날짜·시간·인원으로 후보를 탐색하거나 극장·회차·좌석 배치도에서 직접 선택해 최대 6석을 요청합니다.","booking UI · booking services"],
        ["선점과 동시성 제어","5분 선점, 사용자 요청 직렬화, 회차·구역 잠금, 좌석 상태 재검증으로 같은 좌석에 대한 경쟁 요청을 제어합니다.","BookingHoldService"],
        ["멱등성 처리","Idempotency-Key와 BookingOperation 기록으로 동일한 요청이 반복 전송되어도 중복 처리되지 않도록 합니다.","BookingIdempotency"],
        ["대기 순번·취소표 자동 배정","Redis Sorted Set의 ZCOUNT로 앞선 대기자 수를 조회합니다. 취소·만료 이벤트는 Outbox에 기록하고 Worker가 재시도 가능한 후속 배정을 처리합니다.","Waiting Queue · Outbox Worker"],
        ["인증·알림·티켓","일반 로그인과 Google·Naver·Kakao OAuth, SSE 알림, 결제 후 QR 티켓 발급 및 QR 사용 검증을 제공합니다.","auth · NotificationService · TicketService"],
        ["운영·배포","nginx와 Docker Compose로 배포 구성을 나누고 GitHub Actions에서 테스트 및 배포 흐름을 자동화합니다. k6로 조회 경로의 부하를 측정합니다.","deploy/ · .github/workflows · k6/"]
      ],
      flow:[
        ["01","조건 입력","사용자가 선호 설정과 예매 날짜·시간·인원을 입력하거나 좌석을 직접 선택합니다."],
        ["02","요청 중복 확인","멱등성 키를 확인하고 사용자별 요청과 선점 흐름을 조정합니다."],
        ["03","잠금·재검증","회차·구역 단위 경쟁을 제어하고 DB의 최신 좌석 상태를 확인합니다."],
        ["04","선점 또는 대기","가능한 좌석을 5분 동안 선점하거나 좌석 구역별 대기열에 등록합니다."],
        ["05","결제·취소 이벤트","결제 완료 시 예약을 확정하고 취소·만료 이벤트는 Outbox를 통해 후속 처리합니다."],
        ["06","티켓·알림","QR 티켓과 SSE 알림을 제공하고 입장 시 QR 검증을 통해 티켓 상태를 갱신합니다."]
      ],
      engineering:[
        ["정합성과 처리량을 구분","좌석 정합성은 DB 상태와 잠금 경계에서 보장하고, 조회 비용을 줄이는 대기 순번은 Redis 자료구조로 분리합니다."],
        ["요청 중복과 이벤트 실패","멱등성 기록과 Outbox를 통해 중복 요청 및 취소 후속 처리의 실패 가능성을 다룹니다."],
        ["관측 가능한 검증","k6로 메인·시간표·좌석 배치 조회의 부하를 측정하고 Actuator/메트릭 구성과 배포 자동화를 통해 운영 점검 기반을 마련합니다."]
      ],
      tradeoffs:[
        ["JWT vs 서버 세션","JWT는 API 요청마다 서버 세션 조회 없이 토큰을 검증할 수 있어 API·프론트엔드 분리에 유리합니다. 반면 즉시 폐기와 계정 상태 반영이 까다로워 만료 시간과 token version 같은 무효화 기준을 함께 관리해야 합니다."],
        ["MySQL vs Redis","좌석·예매·결제 상태는 영속성과 트랜잭션 정합성이 필요해 MySQL을 기준 데이터로 둡니다. Redis는 대기 순번·짧은 TTL 조회 캐시·입장 제어처럼 빠른 조회와 원자적 연산이 필요한 파생 상태에 사용하며, 버전 불일치·키 유실 시 DB로 복구하는 경로를 둡니다."],
        ["동기 처리 vs Outbox Worker","취소 요청 안에서 후속 배정까지 처리하면 흐름은 단순하지만 잠금과 트랜잭션이 길어집니다. Outbox로 후속 작업을 분리해 재시도 가능성을 얻는 대신 중복 처리 방지와 워커 지연 관측이 필요합니다."],
        ["넓은 잠금 vs 좁은 잠금","전체 회차를 잠그면 단순하지만 서로 다른 구역 요청도 기다립니다. 구역·선택 좌석 중심으로 범위를 좁히되, 잠금 후 최신 좌석 상태를 다시 확인해 경쟁 조건을 방어해야 합니다."]
      ],
      verification:"AI 보조로 나온 변경안도 그대로 채택하지 않고, 좌석 상태를 잠금 뒤 재확인하는지, Redis 캐시 버전이 DB 기준 데이터와 맞는지, Outbox 이벤트가 상태 변경과 같은 트랜잭션에 저장되는지 확인하는 기준으로 검토합니다. 측정된 것은 대기 순번 계산 SQL 1→0회, 시간표 재고 JDBC 결과 행 146,400→7,200행, 취소 후 자동 선점 스모크 테스트 성공률 1/4→4/4입니다. 이 결과는 제한된 테스트이며 p50·p95·p99, 최대 처리량, breaking point 측정으로 대체할 수 없습니다. 개인 기여와 팀 전체 아키텍처는 구분해 기술합니다.",
      role:"팀 프로젝트에서 회원·인증, 소셜 로그인 및 계정 연동, 회원 정보 관리, SSE 알림, QR 티켓·입장 확인, 해시 라우팅과 AWS 배포·CI/CD 구성을 담당했습니다. 예매 잠금·Outbox 등은 서비스 전체 구조를 설명하기 위해 함께 소개합니다.",
      outcome:"README에 기록된 Redis 적용 전 로컬 k6 기준값은 메인·공통 조회 약 2,600 req/s, 시간표 조회 약 224 req/s, 좌석 배치 조회 약 1,280 req/s입니다. 이 값은 해당 테스트 환경의 기준값이며 개선율이나 운영 환경 성능으로 확대 해석하지 않았습니다.",
      repo:"https://github.com/zuzusnasna/SmartTicketing", source:"https://github.com/zuzusnasna/SmartTicketing/blob/main/src/main/java/smartticketing/service/TicketService.java", live:"https://smartticketing.duckdns.org", resources:[["성능 측정 결과","project-smartticketing-performance.html"],["발표 자료","https://github.com/zuzusnasna/SmartTicketing/blob/main/SmartTicketing%20%EB%B0%9C%ED%91%9C.pptx"]]
    },
    meet:{
      index:"04", name:"MEET-UP", category:"FULL STACK · MAP · GROUP PLANNING · TRANSIT",
      title:"모임 장소 결정부터 귀가 계획과 정산까지 연결하다",
      lead:"여러 참여자의 출발지와 장소 후보를 지도에서 확인하고 투표로 모임 장소를 결정하며, 목적에 따른 정산과 귀가 경로 확인까지 한 흐름으로 연결하는 웹 서비스입니다.",
      problem:"여럿이 만날 장소를 정할 때 장소 후보 투표뿐 아니라 참여자별 출발지, 귀가 경로와 모임 비용까지 함께 고려해야 합니다. 이 정보가 여러 서비스에 흩어져 있으면 장소 결정과 모임 준비가 번거로워집니다.",
      approach:"모임방과 참여자·장소 후보·투표 흐름을 API와 연결하고 Kakao Maps에 참여자 출발지와 후보 위치를 표시합니다. 목적에 따른 정산 기능과 귀가 경로 연동을 구현했으며, 환승 경로를 포함한 막차 시간 계산은 경로별 운행 정보를 정확히 연결하는 데 어려움이 있어 잠시 중단하고 추후 개발할 예정입니다.",
      stack:["React","Vite","Spring Boot 4","Java 21","Spring Data JPA","Spring Security","OAuth2 Client","WebSocket","Redis","Oracle Database","Kakao Maps"],
      features:[
        ["모임방·초대","URL의 roomId로 초대받은 모임을 이어서 열고 현재 모임과 참여자를 관리합니다. 초대 정보를 localStorage에 보관해 진입 흐름을 이어줍니다.","App.jsx · RoomEntry"],
        ["지도·장소 후보","Kakao Maps SDK를 비동기로 로드하고 지도 위에 후보 장소와 사용자 위치를 표시합니다. 장소 검색과 위치 선택을 모임 결정 흐름에 연결합니다.","App.jsx · SearchPanel · CandidatePanel"],
        ["참여자별 출발지","참여자와 사용자별 위치 데이터를 연결해 지도 마커를 표시하고 해당 위치 정보를 확인할 수 있도록 구성합니다.","OriginPanel · map markers"],
        ["투표·최종 장소 결정","후보별 투표 수를 관리하고 동점 상황에서는 사다리 게임 UI를 통해 최종 장소를 결정하는 흐름을 제공합니다.","CandidatePanel · vote finish"],
        ["귀가 경로 연동","확정 장소와 참여자 출발 위치를 연결해 사용자별 귀가 경로 정보를 조회하는 흐름을 구성했습니다.","TransitRoutePanel.jsx"],
        ["정산 기능","모임 목적에 따른 정산 금액 계산 기능을 구현해 장소 결정 이후의 모임 준비를 지원합니다.","Settlement flow"],
        ["날씨·주변 정보·메모","선택 장소의 날씨와 주변 장소 정보를 확인하고 지도에 메모를 남겨 모임 관련 정보를 한 화면에 모읍니다.","WeatherPanel · FinalPlaceNearby · memo markers"],
        ["막차 시간 계산 · 추후 개발","환승 경로의 구간별 막차 시간과 운행 정보를 정확히 연결하는 데 어려움이 있어 구현을 잠시 중단했습니다. 경로별 막차 정보 처리는 추후 개발 예정입니다.","Planned · transfer-aware last-train times"]
      ],
      flow:[
        ["01","모임방 입장","로그인 사용자를 확인하고 roomId 또는 저장된 초대 정보를 바탕으로 모임방에 진입합니다."],
        ["02","참여자·위치 수집","참여자 목록, 출발 위치, 장소 후보를 API로 조회합니다."],
        ["03","지도 렌더링","Kakao Maps에 출발지와 후보 마커를 표시하고 검색·선택 상호작용을 연결합니다."],
        ["04","후보 투표","후보별 득표를 갱신하고 최다 득표 또는 동점 처리 흐름으로 최종 장소를 정합니다."],
        ["05","경로·주변 정보","확정 장소를 기준으로 대중교통 경로를 갱신하고 날씨와 주변 장소 정보를 조회합니다."],
        ["06","공유·조율","참여자들이 같은 모임 정보를 바탕으로 장소와 이동 정보를 확인하고 결정을 조율합니다."]
      ],
      engineering:[
        ["지도 SDK 비동기 로딩","Kakao Maps SDK가 이미 로드된 경우와 처음 로드하는 경우를 분기하고 Promise를 재사용해 중복 로딩을 줄입니다."],
        ["경로 요청의 명시적 새로고침","TransitRoutePanel은 확정 장소와 참여자 출발 위치를 기준으로 귀가 경로 데이터를 다시 요청하는 흐름을 담당합니다."],
        ["UI 상태와 데이터 요청 분리","지도, 선택 장소, 참여자, 투표, 정산, 날씨와 경로 로딩 상태를 React state로 관리하고 각 패널의 역할을 분리합니다."],
        ["환승 구간별 막차 시간 처리","환승 경로의 구간별 운행 종료 시각을 연결해 최종 귀가 가능 여부를 계산하는 부분은 정확한 운행 정보 확보와 구간 연결에 어려움이 있어 현재 중단했습니다. 추후 보완할 계획입니다."]
      ],
      tradeoffs:[
        ["외부 지도 SDK vs 자체 지도 구현","Kakao Maps SDK를 사용해 지도·마커·장소 탐색을 직접 구현하는 비용을 줄이는 대신, 외부 SDK 가용성과 API 정책에 영향을 받습니다."],
        ["프론트엔드 상태 관리 vs 서버 중심 화면","React state로 지도·투표·선택 장소를 빠르게 갱신할 수 있지만, 새로고침·다중 사용자 상황에서 서버 데이터와 UI 상태를 동기화해야 합니다."],
        ["기능 범위 vs 데이터 신뢰도","막차 시간은 잘못 안내하면 실제 이동에 영향을 주므로, 환승 구간별 운행 정보를 신뢰성 있게 연결할 수 없을 때 완성된 기능으로 표시하지 않고 미완료로 남겼습니다."]
      ],
      verification:"지도 SDK의 비동기 로딩, 후보·출발지 데이터 흐름과 경로 패널 구조를 확인할 수 있습니다. 막차 시간 계산은 미완료로 구분했고, 성능·정확도 지표는 확인되지 않아 임의의 수치를 넣지 않았습니다.",
      role:"모임방 생성, 장소 후보 선택과 투표, 참여자별 출발지 지도 표시 및 위치 탐색, 목적에 따른 정산 기능을 구현했습니다. 귀가 경로 연동도 진행했으며, 환승 경로를 고려한 막차 시간 계산은 정확한 구간별 운행 정보 처리가 어려워 잠시 중단한 상태입니다.",
      outcome:"현재까지 모임방과 장소 후보 투표, 지도 기반 출발지 확인, 목적별 정산 기능을 구현했습니다. 귀가 경로 연동도 반영했으며, 환승 구간을 포함한 막차 시간 계산은 추후 개발 예정입니다. 구현 완료된 기능과 추후 개발 항목을 구분해 정리했습니다.",
      repo:"https://github.com/zuzusnasna/Meet-Up", source:"https://github.com/zuzusnasna/Meet-Up/blob/main/frontend/src/App.jsx"
    }
  };

  const key = document.body.dataset.project;
  const p = content[key] || content.smart;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const featureHtml = p.features.map((item, i) =>
    '<article class="detail-feature"><span class="detail-feature-index">' + String(i + 1).padStart(2,"0") + '</span><div><h3>' + esc(item[0]) + '</h3><p>' + esc(item[1]) + '</p><code>' + esc(item[2]) + '</code></div></article>'
  ).join("");
  const flowHtml = p.flow.map(item =>
    '<article class="detail-step"><span>' + esc(item[0]) + '</span><div><h3>' + esc(item[1]) + '</h3><p>' + esc(item[2]) + '</p></div></article>'
  ).join("");
  const engineeringHtml = p.engineering.map(item =>
    '<article class="engineering-card"><span>ENGINEERING NOTE</span><h3>' + esc(item[0]) + '</h3><p>' + esc(item[1]) + '</p></article>'
  ).join("");
  const tradeoffHtml = (p.tradeoffs || []).map(item =>
    '<article class="engineering-card tradeoff-card"><span>TRADE-OFF</span><h3>' + esc(item[0]) + '</h3><p>' + esc(item[1]) + '</p></article>'
  ).join("");

  document.title = p.name + " — 주상혁 포트폴리오";
  document.getElementById("detailPage").innerHTML =
    '<section class="detail-hero"><div class="detail-hero-copy">' +
      '<div class="detail-eyebrow"><span>' + esc(p.index) + '</span>' + esc(p.category) + '</div>' +
      '<h1>' + esc(p.title) + '</h1><p class="detail-lead">' + esc(p.lead) + '</p>' +
      '<div class="detail-tags">' + p.stack.map(tag => '<span>' + esc(tag) + '</span>').join("") + '</div>' +
      '<div class="detail-hero-actions">' + (p.repo ? '<a class="detail-primary-link" href="' + esc(p.repo) + '" target="_blank" rel="noreferrer">GITHUB REPOSITORY ↗</a>' : '<span class="detail-secondary-link">비공개 저장소</span>') +
      (p.live ? '<a class="detail-secondary-link" href="' + esc(p.live) + '" target="_blank" rel="noreferrer">LIVE SERVICE ↗</a>' : '') + '</div>' +
      (p.resources ? '<div class="detail-resource-links">' + p.resources.map(item => '<a href="' + esc(item[1]) + '" target="_blank" rel="noreferrer">' + esc(item[0]) + ' ↗</a>').join("") + '</div>' : '') + '</div>' +
      '<aside class="detail-side-index"><span>PROJECT FILE</span><strong>' + esc(p.name) + '</strong><div class="detail-side-line"></div><small>OVERVIEW / ARCHITECTURE / IMPLEMENTATION</small>' + (p.source ? '<a href="' + esc(p.source) + '" target="_blank" rel="noreferrer">핵심 코드 살펴보기 ↗</a>' : '') + '</aside></section>' +
    '<section class="detail-section detail-problem-grid"><div class="detail-section-label"><span>01</span><span>WHY THIS PROJECT</span></div><div class="detail-problem-content">' +
      '<article><span>THE PROBLEM</span><h2>무엇이 불편했고,<br>어떤 문제가 있었나</h2><p>' + esc(p.problem) + '</p></article>' +
      '<article class="detail-solution"><span>THE APPROACH</span><h2>문제를 어떤 구조로<br>풀었나</h2><p>' + esc(p.approach) + '</p></article></div></section>' +
    '<section class="detail-section"><div class="detail-section-label"><span>02</span><span>FEATURE BREAKDOWN</span></div><div class="detail-section-heading"><h2>기능을 코드와 연결해서 보기</h2><p>README와 구현 파일을 바탕으로 주요 기능과 처리 책임을 정리했습니다.</p></div><div class="detail-feature-list">' + featureHtml + '</div></section>' +
    '<section class="detail-section detail-flow-section"><div class="detail-section-label"><span>03</span><span>END-TO-END FLOW</span></div><div class="detail-section-heading"><h2>요청이 들어와 결과가 되기까지</h2><p>프로젝트의 실제 컴포넌트와 데이터 이동을 단계별로 표현했습니다.</p></div><div class="detail-steps">' + flowHtml + '</div></section>' +
    '<section class="detail-section"><div class="detail-section-label"><span>04</span><span>ENGINEERING DECISIONS</span></div><div class="detail-section-heading"><h2>기술을 선택한 이유</h2><p>기술 이름보다 구현에서 해결해야 했던 문제와 선택의 의미에 집중합니다.</p></div><div class="engineering-grid">' + engineeringHtml + '</div></section>' +
    '<section class="detail-section tradeoff-section"><div class="detail-section-label"><span>05</span><span>TRADE-OFFS & VERIFICATION</span></div><div class="detail-section-heading"><h2>대안과 비교하고, 확인한 범위까지 기록</h2><p>선택의 이점뿐 아니라 운영 비용과 실패 시 보완 경로를 함께 적었습니다.</p></div><div class="engineering-grid">' + tradeoffHtml + '</div><div class="verification-note"><strong>검증 범위</strong><p>' + esc(p.verification || "저장소에서 확인할 수 있는 구현과 테스트 범위를 기준으로 정리했습니다. 측정하지 않은 성능 수치는 주장하지 않습니다.") + '</p></div></section>' +
    '<section class="detail-section detail-contribution"><div class="detail-section-label"><span>05</span><span>MY CONTRIBUTION</span></div><div class="detail-contribution-content"><div><span class="detail-overline">SCOPE & RESPONSIBILITY</span><h2>프로젝트에서 맡은 역할</h2></div><p>' + esc(p.role) + '</p></div></section>' +
    '<section class="detail-outcome"><div><span>06 / RESULT & NOTES</span><h2>결과와 검증 범위</h2></div><p>' + esc(p.outcome) + '</p><div class="detail-bottom-links">' + (p.repo ? '<a href="' + esc(p.repo) + '" target="_blank" rel="noreferrer">저장소에서 전체 코드 보기 ↗</a>' : '') + '<a href="index.html?project=' + encodeURIComponent(key) + '#projects">포트폴리오로 돌아가기 ↗</a></div></section>';
})();