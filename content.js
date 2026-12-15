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
    "category": "logistics",
    "title": "Chuỗi lạnh kết nối|Connected cold chain",
    "tags": "Quy tắc nghiệp vụ · BPMN · UAT|Business rules · BPMN · UAT",
    "question": "Nếu container mất tín hiệu trên biển, khi nào điều phối viên cần mở điều tra?|When does a container going offline at sea warrant an investigation?",
    "overview": "Tôi phụ trách nội dung đồ án E-Logistics của nhóm 7 và xây dựng website phụ lục. Với tình huống giả định xuất khẩu tôm đông lạnh sang Hoa Kỳ, tôi tách sự cố truyền dữ liệu khỏi quyết định về chất lượng lô hàng.|I wrote the content for our E-Logistics group project and built its appendix website. In a simulated frozen shrimp shipment to the US, I separated connectivity incidents from product quality decisions.",
    "heading": "Chọn tình huống để xem quy tắc xử lý|Select a scenario to explore the rules",
    "examples": [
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
      ]
    ],
    "conclusion": "Kiểm thử U01 yêu cầu cả giao diện kho và API chặn xuất lô đang bị QA giữ, đồng thời ghi người yêu cầu, lý do, mã lô và mã chuyến. Mục tiêu thử nghiệm là xác nhận ít nhất 95% cảnh báo hợp lệ trong 15 phút.|Acceptance test U01 requires the warehouse UI and API to block dispatch of lots on QA hold and log requester, reason, lot and trip. The proposed pilot target is to acknowledge at least 95% of valid alerts within 15 minutes.",
    "repository": "FINAL-ASSIGNMENT---Group-7",
    "cover": "projects",
    "position": "left top",
    "coverSize": "200% 200%",
    "diagrams": [
      "bpmn",
      "architecture"
    ]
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
    "cover": "systems",
    "position": "left top",
    "coverSize": "100% 200%",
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
    "cover": "projects",
    "position": "left bottom",
    "coverSize": "200% 200%",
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
    "cover": "projects",
    "position": "right bottom",
    "coverSize": "200% 200%",
    "diagrams": []
  }
]
