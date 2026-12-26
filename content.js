// Nội dung song ngữ dùng dấu | để ngăn cách tiếng Việt và tiếng Anh.
const email = 'Cuongdola38906@gmail.com'
const gh = 'https://github.com/HAHA03092006/'
const skills = [
  [
    "Phân tích yêu cầu|Requirements analysis",
    "Xác định tác nhân, quyền hạn và phạm vi dữ liệu trong VNSW.|Define actors, permissions and data boundaries for VNSW."
  ],
  [
    "Mô hình hóa quy trình|Process modelling",
    "Dùng BPMN để mô tả cách điều phối viên chuyển sự cố sang QA.|Map incident escalation from dispatch to QA with BPMN."
  ],
  [
    "Kiểm thử nghiệm thu|Acceptance testing",
    "Viết kịch bản cho lô bị giữ, sự kiện trùng và số đo đến trễ.|Specify tests for held lots, duplicate events and delayed readings."
  ]
]

const projects = [
  {
    "slug": "shipsense",
    "category": "logistics",
    "title": "ShipSense",
    "tags": "Giao hàng · BRD · UAT · Power BI|Delivery · BRD · UAT · Power BI",
    "question": "Mỗi ngày chỉ kiểm tra được 10% số đơn. Đội vận hành nên chọn đơn nào trước?|Which orders should the team review when it can only check 10% each day?",
    "overview": "Trong bản portfolio phát triển từ đồ án nhóm môn Khai thác dữ liệu, tôi mô hình hóa quy trình chọn đơn và bàn giao cho trưởng ca, đặc tả yêu cầu rồi kiểm chứng cách xếp hạng trên dữ liệu Olist. Hồ sơ gồm nguyên mẫu tương tác, ma trận truy vết và phân tích đề xuất thay đổi.|For this portfolio edition of a group data mining project, I mapped order selection and escalation, defined requirements and evaluated the ranking on historical Olist data. The case includes an interactive prototype, a traceability matrix and a change impact assessment.",
    "metrics": [
      ["1.925|1,925","Lượt kiểm tra|Reviews"],
      ["250 / 820","Ca trễ tìm thấy|Late orders found"],
      ["30,49%|30.49%","Recall"]
    ],
    "heading": "Từ yêu cầu đến kiểm thử|From requirements to tests",
    "examples": [
      ["Nếu ca giảm người, đơn đã bàn giao có bị mất?|What if the shift loses capacity?", "Ngày 15/05/2018, hạ hạn mức từ 10% xuống 5% khiến danh sách giảm từ 34 xuống 17 đơn. Đơn hạng 20 vẫn phải ở mục Bàn giao với lý do ban đầu. Yêu cầu FR-05 được kiểm tra qua UAT-07 và UAT-08.|On 15 May 2018, cutting the review rate from 10% to 5% shortened the list from 34 to 17 orders. The order ranked 20th had to stay in the handoff queue with its original reason. UAT-07 and UAT-08 check requirement FR-05."],
      ["Đo hiệu quả thế nào?|How was performance measured?", "Trong quý II/2018, xếp theo rủi ro tìm thấy 250 ca trễ so với 63 ca khi ưu tiên hạn giao gần nhất, cùng 1.925 lượt. Kết quả mô phỏng còn bỏ sót 570 ca.|In Q2 2018, risk ranking surfaced 250 late orders versus 63 for earliest due date with the same 1,925 reviews. The simulation still missed 570 late orders."],
      ["Có nên dành lượt theo bang?|Should we reserve slots by state?", "Dành trước 25% số lượt mỗi ngày theo sản lượng từng bang giúp phát hiện thêm 5 ca ở Minas Gerais nhưng tổng số ca tìm thấy giảm 18. Tôi đề xuất thử trên giai đoạn mới trước khi đổi quy tắc.|Reserving 25% of daily slots by state volume found five more late orders in Minas Gerais but 18 fewer overall. I recommend a fresh time-based evaluation before changing policy."]
    ],
    "conclusion": "Xếp hạng giúp tập trung lượt kiểm tra. Cần thử nghiệm thực địa để biết bao nhiêu đơn có thể được giao đúng hạn nhờ can thiệp.|Ranking helps target reviews. A field trial would be needed to measure how often intervention prevents a delay.",
    "pdf": "Case-study.pdf",
    "cover": "shipsense",
    "repository": "Dehan-Portfolio/tree/main/shipsense",
    "diagrams": []
  },
  {
    "slug": "mekong-shrimp-foods",
    "category": "logistics",
    "title": "Mekong Shrimp Foods",
    "tags": "Chuỗi lạnh · BPMN · UAT|Cold chain · BPMN · UAT",
    "question": "Khi hai lô tôm được trộn vào cùng một mẻ, làm sao xác định đủ các bên cần thu hồi hàng?|When two shrimp lots enter one batch, which deliveries need to be recalled?",
    "highlight": "Đối soát đủ <b>25 tấn nguyên liệu</b> và truy được cả hai bên nhận hàng trong mô phỏng thu hồi.|Reconciled <b>25 tonnes of inputs</b> and traced both recipients in a simulated recall.",
    "overview": "Tôi phân tích quy trình kho vận, thiết kế API, lập mô hình tài chính và xây dựng nguyên mẫu web cho doanh nghiệp xuất khẩu tôm giả định. Các thành viên khác hỗ trợ thuyết trình.|I mapped warehouse and transport workflows, designed the API, built the financial model and developed the web prototype for a fictional shrimp exporter. My teammates helped present the work.",
    "metrics": [
      [
        "25 tấn|25 t",
        "Nguyên liệu mô phỏng|Simulated inputs"
      ],
      [
        "0 kg",
        "Chênh lệch đối soát|Mass discrepancy"
      ],
      [
        "14",
        "Ca UAT đã thiết kế|UAT cases designed"
      ]
    ],
    "heading": "Từ truy xuất lô đến quyết định giữ hàng|From tracing lots to putting shipments on hold",
    "examples": [
      [
        "Truy từ nguyên liệu đến bên nhận|Trace inputs to recipients",
        "Tôi liên kết mã đơn, lô và chuyến. Hai lô 12 và 13 tấn tạo ra 20 tấn thành phẩm, 4,5 tấn phụ phẩm và 0,5 tấn hao hụt. Truy từ một trong hai nguồn đều phải tìm được cả hai bên nhận, lần lượt 15 và 5 tấn.|I linked order, lot and shipment IDs. The two input lots of 12 and 13 tonnes yielded 20 tonnes of product, 4.5 tonnes of by-products and 0.5 tonnes of processing loss. Either input must trace to both recipients, who received 15 and 5 tonnes respectively."
      ],
      [
        "Mất kết nối theo kế hoạch|Expected outage",
        "Ghi OFFLINE_EXPECTED. Thiết bị lưu số đo tại chỗ và tải bù khi kết nối trở lại.|Log OFFLINE_EXPECTED. Store readings locally and sync on reconnection."
      ],
      [
        "Thiếu số đo bất thường|Unexpected missing data",
        "Mở sự cố DATA_GAP. Đối chiếu thời điểm đo với thời điểm hệ thống nhận dữ liệu để xác định khoảng trống còn lại.|Open a DATA_GAP incident. Compare measurement and receipt times to identify remaining gaps."
      ],
      [
        "Nghi ngờ ảnh hưởng chất lượng|Potential quality issue",
        "QA xem xét số đo, hồ sơ hiệu chuẩn và bằng chứng kiểm tra trước khi quyết định giữ, giải phóng hoặc từ chối lô.|QA reviews readings, calibration records and inspection evidence before holding, releasing or rejecting the lot."
      ],
      [
        "Kiểm tra quyền xuất kho|Test dispatch permissions",
        "Tôi thiết kế 14 ca nghiệm thu, hiện đều chờ thực thi. Ca U01 yêu cầu cả giao diện kho và API chặn xuất lô đang bị QA giữ. Hệ thống phải lưu người yêu cầu, lý do, mã lô và mã chuyến.|I designed 14 acceptance tests, all pending execution. U01 requires both the warehouse UI and API to block dispatch during a QA hold and to record the requester, reason, lot and shipment."
      ]
    ],
    "conclusion": "Ở kịch bản cơ sở, giá trị hiện tại ròng sau 5 năm là âm 419,8 triệu đồng với tỷ lệ chiết khấu 12%. Tôi đề xuất thử nghiệm 12 tuần với 5 container và ngân sách tối đa 198 triệu đồng để kiểm chứng quy trình trước khi mở rộng.|The base case yielded a negative five-year net present value of VND 419.8 million at a 12% discount rate. I proposed a 12-week pilot with five containers and a VND 198 million budget cap to validate the workflow before scaling.",
    "pdf": "01_Mekong_Shrimp_Foods.pdf",
    "repository": "FINAL-ASSIGNMENT---Group-7",
    "cover": "mekong-studio",
    "diagrams": [
      "bpmn",
      "architecture"
    ]
  },
  {
    "slug": "coffee-pos",
    "category": "systems",
    "title": "Coffee POS",
    "tags": "Giao tác · MySQL · Kiểm thử|Transactions · MySQL · Testing",
    "question": "Hai quầy đều thu tiền thành công. Vì sao phần mềm vẫn báo dư sữa đặc?|Both tills took payment. Why did the system overstate the milk left in stock?",
    "highlight": "Tái hiện lỗi báo dư <b>70 hoặc 105 ml</b> sữa khi hai quầy cùng cập nhật tồn kho giả lập.|Reproduced a stock overstatement of <b>70 or 105 ml</b> when two tills updated a simulated inventory.",
    "overview": "Tôi phân tích yêu cầu bán hàng, thiết kế cơ sở dữ liệu, viết thủ tục SQL và xây dựng giao diện demo. Các thành viên khác hỗ trợ thuyết trình.|I defined the sales requirements, designed the database, wrote SQL procedures and built the demo interface. My teammates helped present the work.",
    "metrics": [
      [
        "15",
        "Bảng dữ liệu|Database tables"
      ],
      [
        "4",
        "Thủ tục nghiệp vụ|Business procedures"
      ],
      [
        "5",
        "Tình huống đồng thời|Concurrency scenarios"
      ]
    ],
    "heading": "Đối soát hai hóa đơn cùng dùng một nguyên liệu|Reconciling two sales against one ingredient",
    "examples": [
      [
        "Tồn kho đúng là bao nhiêu?|What should be left?",
        "Kho có 7.000 ml sữa đặc. Mỗi ly dùng 35 ml. Quầy A bán 2 ly, quầy B bán 3 ly. Nhật ký xuất kho ghi tổng cộng 175 ml. Sau hai hóa đơn, kho phải còn 6.825 ml.|Starting stock is 7,000 ml of condensed milk. At 35 ml per drink, till A sells two drinks and till B sells three. The stock ledger records 175 ml used, leaving 6,825 ml."
      ],
      [
        "Đổi thứ tự thanh toán để tìm lỗi|Reproduce the lost update",
        "Trong phép thử cô lập với kho giả lập trong bộ nhớ, cả hai quầy cùng đọc 7.000 ml. Nếu B ghi sau, hệ thống báo dư 70 ml. Nếu A ghi sau, hệ thống báo dư 105 ml. Khi hai quầy bán tuần tự, tồn kho khớp.|In an isolated replay with an in-memory stock ledger, both tills read 7,000 ml. The system overstated stock by 70 ml if B wrote last and 105 ml if A wrote last. Sequential sales reconciled correctly."
      ],
      [
        "Tôi thiết kế giao tác thế nào?|How did I design the transaction?",
        "Thủ tục sp_create_order trừ nguyên liệu trên số dư hiện tại. Việc lập đơn, xuất kho và ghi nhận thanh toán cùng nằm trong một giao tác. Nếu xảy ra lỗi SQL, hệ thống hoàn tác các thay đổi.|The sp_create_order procedure deducts ingredients from the current balance. Order creation, stock movements and payment form one transaction that rolls back on SQL errors."
      ]
    ],
    "conclusion": "Bước tiếp theo là kiểm thử đồng thời trên MySQL. Tôi đề xuất khóa dòng tồn kho trước khi kiểm tra số dư trong giao tác. Nếu chỉ đủ sữa cho một ly, chỉ một trong hai đơn được thanh toán.|The next step is a concurrent test on MySQL. I proposed locking the stock row before checking availability inside the transaction. If there is only enough milk for one drink, only one sale should succeed.",
    "pdf": "02_Coffee_POS.pdf",
    "cover": "coffee-studio",
    "diagrams": []
  },
  {
    "slug": "eta-dong",
    "category": "logistics",
    "title": "ETA động cho chặng cuối|Dynamic last-mile ETA",
    "tags": "Điều phối tuyến · Python · Mô phỏng|Routing · Python · Simulation",
    "question": "Nên tính lại tuyến mỗi 15 phút hay khi có tín hiệu như đơn mới hoặc nguy cơ trễ hẹn?|Should dispatchers replan every 15 minutes or respond to events as they occur?",
    "highlight": "Giảm <b>51,8% sai số</b> dự báo thời gian di chuyển so với cách tính tĩnh trên 1.434 chặng mô phỏng.|Cut travel-time prediction error by <b>51.8%</b> against a static baseline across 1,434 simulated legs.",
    "overview": "Trong nghiên cứu cá nhân này, tôi xây dựng mô hình dự báo thời gian đến (ETA), thuật toán tối ưu tuyến và môi trường mô phỏng. Tôi so sánh bốn chiến lược trong ba bối cảnh, mỗi chiến lược chạy năm lần ở từng bối cảnh.|For this independent study, I built an estimated time of arrival (ETA) model, a route optimiser and a simulator. I compared four strategies across three scenarios, running each combination five times.",
    "metrics": [
      [
        "1.434|1,434",
        "Chặng kiểm tra|Test legs"
      ],
      [
        "−51,8%|−51.8%",
        "Sai số MAE mỗi chặng|Mean absolute error per leg"
      ],
      [
        "60",
        "Lượt mô phỏng|Simulation runs"
      ]
    ],
    "heading": "Khi nào nên tính lại tuyến?|When should a route change?",
    "examples": [
      [
        "Đo sai số dự báo theo thời gian|Evaluate travel time forecasts",
        "Tôi dùng 42 ngày mô phỏng để huấn luyện, 6 ngày để hiệu chuẩn và 12 ngày để kiểm tra. Trên 1.434 chặng kiểm tra, sai số tuyệt đối trung bình giảm từ 3,57 phút với cách tính tĩnh xuống 1,72 phút với mô hình có hiệu chỉnh.|I used 42 simulated days for training, six for calibration and 12 for testing. Across 1,434 test legs, mean absolute error fell from 3.57 minutes for the static estimate to 1.72 minutes with online correction."
      ],
      [
        "Xác định ba tín hiệu cần điều phối|Define three triggers for replanning",
        "Hệ thống tính lại phần tuyến còn lại khi có đơn mới, khi cận trên của giờ đến dự báo vượt hạn giao hơn 3 phút hoặc khi hệ số hiệu chỉnh chung thay đổi quá ngưỡng.|The remaining route is replanned when a new order arrives, the upper ETA bound exceeds the deadline by more than three minutes, or the overall correction factor shifts beyond its threshold."
      ],
      [
        "Đánh đổi giữa số lần tính lại và đúng hẹn|Balance replanning frequency and punctuality",
        "Khi có đơn phát sinh, tỷ lệ đúng hẹn tăng từ 94,4% lên 96,3% so với tính lại mỗi 15 phút. Khi mưa và có sự cố, tỷ lệ này giảm từ 81,6% xuống 80,3%. Tỷ lệ tính trên các đơn giao thành công, với mức trễ cho phép 30 giây.|With new orders, on-time delivery rose from 94.4% to 96.3% compared with 15-minute replanning. In rain and disruptions, it fell from 81.6% to 80.3%. The measure covers successful deliveries with a 30-second grace period."
      ]
    ],
    "conclusion": "Trong 15 lượt mô phỏng mỗi phương án, số lần tính lại tuyến giảm từ 578 xuống 375 khi chuyển từ lịch định kỳ sang xử lý theo sự kiện. Tôi đề xuất thử nghiệm theo từng điều kiện vận hành trước khi áp dụng thực tế.|Across 15 simulated runs per strategy, event-based replanning reduced recalculations from 578 to 375 versus a fixed schedule. I proposed field trials under different operating conditions before deployment.",
    "pdf": "03_ETA_Dong.pdf",
    "cover": "eta-studio",
    "diagrams": []
  },
  {
    "category": "systems",
    "title": "Hệ thống điểm danh|Student attendance system",
    "tags": "Phân quyền · Python · SQLite|Access control · Python · SQLite",
    "question": "Ba vai trò cùng sử dụng một phiên điểm danh. Mỗi người được thực hiện thao tác nào?|Three roles share one attendance session. What can each person do?",
    "overview": "Đồ án nhóm môn Công nghệ phần mềm sử dụng Python, Tkinter và SQLite. Phạm vi quyền hạn có thể mô tả qua một buổi học.|A group software engineering project built with Python, Tkinter and SQLite. A class session illustrates its access model.",
    "heading": "Quyền theo vai trò|Role permissions",
    "examples": [
      [
        "Giảng viên|Teacher",
        "Tạo phiên và ghi nhận điểm danh thủ công.|Create a session and mark attendance manually."
      ],
      [
        "Sinh viên|Student",
        "Dùng mã phiên để tự điểm danh.|Check in using a session code."
      ]
    ],
    "conclusion": "Gợi ý kiểm thử phân quyền của tôi là đăng nhập bằng tài khoản sinh viên và thử tạo phiên. Kết quả mong đợi là hệ thống từ chối thao tác này, kể cả khi người dùng biết mã của phiên khác.|My proposed access test is to sign in as a student and attempt to create a session. The system should deny the action even if the student knows another session code.",
    "repository": "Student-Attendance-System",
    "cover": "badge",
    "diagrams": []
  },
  {
    "category": "logistics",
    "title": "TradeLens và vận tải biển|TradeLens and ocean freight",
    "tags": "Luồng dữ liệu · Quy trình|Data flows · Process modelling",
    "question": "Container đã tới cảng. Bên nhận đã có đủ chứng từ để lấy hàng chưa?|The container has arrived. Is the paperwork ready for pickup?",
    "overview": "Trong bài nghiên cứu nhóm, chúng tôi mô hình hóa hành trình từ đặt chỗ đến giao container và xác định ai sử dụng dữ liệu ở từng mốc.|Our research group mapped the journey from booking to handover and identified who needs each update.",
    "heading": "Dữ liệu cần đối chiếu|Data checkpoints",
    "examples": [
      [
        "Đặt chỗ|Booking",
        "Chủ hàng và hãng tàu đối chiếu mã đặt chỗ, lịch tàu và hướng dẫn gửi hàng.|Shipper and carrier check the booking number, sailing schedule and shipping instructions."
      ],
      [
        "Vào cảng|Gate-in",
        "Đối chiếu mã container, số niêm phong, khối lượng đã xác nhận và thời điểm vào cảng.|Check container ID, seal, verified weight and gate-in time."
      ]
    ],
    "conclusion": "Trong mô hình của nhóm, vị trí container và tình trạng vận đơn là hai trường riêng. Bên nhận cần kiểm tra cả hai trước khi điều xe.|Our model tracks container location and bill of lading status separately. The consignee checks both before arranging pickup.",
    "cover": "cargo",
    "diagrams": []
  },
  {
    "category": "logistics",
    "title": "Cổng một cửa quốc gia|Vietnam National Single Window",
    "tags": "Phạm vi hệ thống · API|System scope · API",
    "question": "Dữ liệu nào của một lô cà phê cần chuyển từ doanh nghiệp sang cơ quan nhà nước?|Which data about a coffee shipment should a business send to government agencies?",
    "overview": "Trong bài tập cá nhân, tôi phân chia phạm vi hệ thống theo mục đích sử dụng dữ liệu của từng bên.|In this individual assignment, I defined system boundaries according to how each party uses shipment data.",
    "heading": "Ranh giới trao đổi dữ liệu|Data boundaries",
    "examples": [
      [
        "B2B",
        "Doanh nghiệp quản lý đặt xe, chỗ tàu, báo giá và chiết khấu trong hệ thống thương mại riêng.|Businesses manage trucking, bookings, quotes and discounts in their own commercial systems."
      ],
      [
        "B2G",
        "Cổng tiếp nhận hồ sơ, chuyển cơ quan xử lý và trả kết quả theo thủ tục.|The portal receives filings, routes them to agencies and returns decisions."
      ]
    ],
    "conclusion": "Tôi đề xuất dùng mã định danh và API có xác thực để chuyển đúng trường dữ liệu cần cho thủ tục. Chiết khấu chuyến sau chỉ hiển thị cho các bên giao dịch.|I proposed identifiers and an authenticated API to exchange only required fields. Future discounts remain visible only to the trading parties.",
    "cover": "customs",
    "diagrams": []
  }
]
