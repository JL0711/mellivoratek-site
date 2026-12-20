/* Chinese for the words the scripts put on screen (labels over the 3D clips, the drawn scenes, buttons).
   The key is the English text written in stage.js / site.js. */
window.MV_TEXT = {
  // buttons
  'Play': '播放', 'Pause': '暂停', 'Close': '关闭', 'Full screen': '全屏', 'Sound on': '打开声音', 'Sound off': '关闭声音', 'Video': '视频', 'This film could not be loaded.': '这个视频没能加载。', 'Loading the film…': '正在载入视频…', 'Open the film file': '直接打开视频文件', 'Close menu': '关闭菜单', ' (animation)': '（动画）',
  // camera headers
  'CAM 01 · PERIMETER': 'CAM 01 · 周界', 'CAM 02 · ENTRANCE': 'CAM 02 · 入口', 'CAM 03 · YARD · AFTER HOURS': 'CAM 03 · 货场 · 闭场时段', 'CAM 04 · SIDE DRIVEWAY': 'CAM 04 · 侧车道', 'CAM 05 · FRONT ENTRANCE': 'CAM 05 · 正门入口',
  'REMOTE GUARD · LIVE VIEW': '远程值守 · 实时画面', 'OPERATOR · LIVE VIEW': '值守人员 · 实时画面', 'SITE VIEW · PATROL': '全场视图 · 巡逻', 'AI ANALYTICS · ILLUSTRATION': 'AI 分析 · 示意', 'STOCK ROOM · ILLUSTRATION': '库房 · 示意', 'DECISION SUPPORT · ILLUSTRATION': '决策支持 · 示意', 'HIGH AVAILABILITY · ILLUSTRATION': '高可用 · 示意',
  // perimeter
  'PERSON': '人员', 'PERSON · TRACKING': '人员 · 跟踪中', 'NIGHT VIEW': '夜视模式', 'COLOR · 1.5× ZOOM': '彩色 · 1.5 倍变焦', 'Activity near irrigation equipment': '灌溉设备附近有人活动', 'Operator alerted · clip marked for review': '已通知值守人员 · 片段标记待查',
  // entrance
  'ARRIVAL LOG': '到访记录', 'Person 1 · gate, east side': '人员 1 · 大门东侧', 'Person 2 · walkway, west side': '人员 2 · 西侧通道', 'SAVED · SEARCHABLE': '已保存 · 可检索',
  // deterrence
  'You are on camera.': '您已被摄像头拍到。', 'Please leave the area now.': '请立即离开该区域。', 'MONITORING': '监控中', 'ALERT: 3 PEOPLE': '警报：3 人', 'VOICE WARNING': '语音警示', 'ALARM ACTIVE': '警报启动', 'RESOLVED': '已处置', 'Area clear': '区域已清空', 'Event recorded with video and time': '事件已连同视频和时间留档',
  // vehicle
  'VEHICLE · PARKED': '车辆 · 停放', 'HUMAN VERIFICATION': '人工核查', 'Is this expected?': '这次靠近正常吗？', 'Yes: log the visit': '正常：记录到访', 'No: warn by speaker': '异常：喊话警告', 'Visit verified and recorded': '到访已核实并记录', 'Vehicle, person and time kept together': '车辆、人员与时间一并保存',
  // evidence
  'ITEMS MISSING': '物品缺失', 'Property damage flagged': '已标记财物损坏', 'Recording continues · operator notified': '持续录像 · 已通知值守人员', 'EVIDENCE · FRONT ENTRANCE': '取证 · 正门入口', 'Export clip': '导出片段', 'Clip saved ✓': '片段已保存 ✓',
  // patrol
  'NOT SEEN BY FIXED CAMERAS': '固定摄像头看不到', 'ROBOT PATROL': '机器人巡逻', 'DRONE': '无人机', 'FIXED CAMERAS': '固定摄像头', '+ ROBOT PATROL': '+ 机器人巡逻', '+ ROBOT + DRONE': '+ 机器人 + 无人机', 'Patrol finding: person in the east yard': '巡逻发现：东侧货场有人', 'Robot and drone views sent to the operator': '机器人与无人机画面已传给值守人员',
  // analytics
  'Station 1': '工位 1', 'Station 2': '工位 2', 'Station 3': '工位 3', 'Station 3 is below the benchmark': '工位 3 低于基准', 'Worth a look: workflow, stock or equipment': '建议查看：流程、物料或设备', 'BUILDING': '建筑', 'CARS · 9': '轿车 · 9', 'TRUCK': '卡车', 'DASHBOARD · SAMPLE VALUES': '数据看板 · 示例数值', 'Vehicles on site': '场内车辆',
  // inventory
  'SWITCH': '交换机', 'TECHNICIAN 07': '技术员 07', 'LOW STOCK': '库存偏低', 'LOW': '偏低', 'INVENTORY · SAMPLE DATA': '库存 · 示例数据', 'A · Cameras': 'A · 摄像头', 'B · Cables': 'B · 线缆', 'C · Switches': 'C · 交换机',
  'Check-out · Technician 07 took 1 switch': '领用 · 技术员 07 取走 1 台交换机', 'Check-in · Technician 07 returned 1 switch': '归还 · 技术员 07 交回 1 台交换机', 'Report · Dashboard updated': '报表 · 看板已更新',
  // search
  'Recognition & footage search': '识别与录像检索', 'Faces': '人脸', 'License plates': '车牌', 'Footage': '录像', 'Seen 3 times in this demo': '本演示中出现 3 次', 'Entrance camera': '入口摄像头', 'Loading dock': '装卸月台', 'Parking lot': '停车场', 'Search by plate number': '按车牌号检索', 'SAMPLE DATA ONLY': '仅为示例数据',
  // decision support
  'Cameras': '摄像头', 'Sensors': '传感器', 'Business systems': '业务系统', 'Analysis': '分析', 'THROUGHPUT VS. BENCHMARK · SAMPLE': '作业量对比基准 · 示例', 'benchmark': '基准', 'dip in aisle 3': '3 号通道下滑', 'SUGGESTED ACTION': '建议动作', 'Check aisle 3: restock timing and': '检查 3 号通道：补货时间，', 'a possible blocked lane.': '以及通道是否被堵。', 'Approve': '批准', 'Dismiss': '忽略', 'Approved ✓': '已批准 ✓',
  // IT · failover
  'Office': '办公室', 'WAN 1': 'WAN 1', 'WAN 2': 'WAN 2', 'structured cabling': '综合布线', 'firewall': '防火墙', 'Internet': '互联网', 'Provider A: fiber': '运营商 A：光纤', 'Provider B, on standby': '运营商 B 待命', 'Provider A down': '运营商 A 中断', 'Provider B carrying traffic': '运营商 B 承载流量', 'NORMAL': '运行正常', 'FAULT DETECTED': '发现故障', 'RUNNING ON PROVIDER B': '运营商 B 运行中', 'RESTORED': '已恢复',
  // IT · monitoring
  'NETWORK HEALTH · LIVE': '网络运行状态 · 实时', 'NIGHT · 02:47': '夜间 · 02:47', 'Core switch': '核心交换机', 'OK': '正常', 'Access switches': '接入交换机', 'File server': '文件服务器', 'App server': '应用服务器', 'Wi-Fi': 'Wi-Fi', 'Computers': '电脑', 'HEALTH REPORT': '运行报告', 'File server: disk errors found': '文件服务器：发现硬盘报错', 'Engineer on duty alerted': '已通知值班工程师', 'Fixed remotely · people kept working': '已远程处理 · 员工照常工作', 'REMOTE SESSION': '远程会话', 'Connected to the file server': '已连上文件服务器', 'Data moved off the failing disk': '数据已从故障硬盘迁出', 'Replacement disk booked': '已安排更换硬盘', 'File server: disk errors': '文件服务器：硬盘报错', 'Found at 02:47, before a failure. The server is still running.': '02:47 发现，尚未故障，服务器仍在运行。', 'ENGINEER ON DUTY': '值班工程师', 'MONITORING · ILLUSTRATION': '监控 · 示意', 'ALL SYSTEMS NORMAL': '全部正常', 'Disk errors': '硬盘报错', 'WARNING · FILE SERVER': '预警 · 文件服务器', 'ENGINEER ALERTED': '已通知工程师', 'ENGINEER CONNECTED': '工程师已连入', 'OK · fixed': '正常 · 已处理', 'FIXED REMOTELY': '已远程解决',
  // IT · security
  'Firewalls': '防火墙', 'SIGN-IN CHECK': '登录核验', 'Finance staff · company laptop': '财务人员 · 公司笔记本', 'User': '用户', 'Device': '设备', 'Location': '位置', 'Second step (MFA)': '第二道验证（MFA）', 'ACCESS GRANTED': '允许访问', 'Files': '文件', 'Email': '邮件', 'Accounting system': '财务系统', 'SECURITY AUDIT · REGULAR REVIEW': '安全审计 · 定期检查', 'Firewall rules': '防火墙规则', 'Accounts and access': '账号与权限', 'Sign-in logs': '登录日志', 'Findings reported': '已提交审计结果', 'SIGN-IN REQUEST': '登录请求', 'Is this you signing in?': '是您本人在登录吗？', 'Company laptop, usual office, just now.': '公司笔记本，常用办公地点，刚刚。', 'MFA': '多因素认证', 'SECURITY · ILLUSTRATION': '网络安全 · 示意', 'WATCHING SIGN-INS': '监视登录中', 'known ✓': '已知用户 ✓', 'company laptop ✓': '公司笔记本 ✓', 'usual office ✓': '常用地点 ✓', 'approved ✓': '已确认 ✓', 'Unknown laptop · sign-in attempt': '陌生笔记本 · 尝试登录', 'password only': '只有密码', 'unknown ✗': '陌生设备 ✗', 'unusual ✗': '异常地点 ✗', 'not confirmed ✗': '未确认 ✗', 'BLOCKED': '已拦截', 'AUDIT · REPORTED': '审计 · 已提交',
  // IT · backup
  'Standby server': '备用服务器', 'Backup server': '备份服务器', 'on site': '本地', 'Cloud backup': '云端备份', 'scheduled backup': '定时备份', 'copy in the cloud': '云端副本', 'restore': '恢复数据', 'BACKUP & RECOVERY · ILLUSTRATION': '备份与恢复 · 示意', 'BACKUPS UP TO DATE': '备份已是最新', 'SERVER DOWN': '服务器故障', 'RUNNING ON STANDBY': '备用服务器运行中', 'Restored · data checked ✓': '已恢复 · 数据已核对 ✓', 'RESTORED · DATA CHECKED': '已恢复 · 数据已核对',
  // IT · cameras and doors
  'PoE switch': 'PoE 交换机', 'power + data, one cable (PoE)': '一根网线：供电 + 数据（PoE）', 'HD IP cameras': '高清网络摄像头', 'NVR': 'NVR', '● REC': '● 录像', 'recording · all cameras': '全部摄像头录像中', 'Door 1': '1 号门', 'Access controller': '门禁控制器', 'Door 1 · card · 08:02 · logged': '1 号门 · 刷卡 · 08:02 · 已记录', 'FACILITY VIEW · LIVE': '全场画面 · 实时', 'CAM 01': 'CAM 01', 'CAM 02': 'CAM 02', 'CAM 03': 'CAM 03', 'CAM 04': 'CAM 04', 'Door 1 · entry logged · 08:02': '1 号门 · 进入已记录 · 08:02', 'on site or remote': '现场或远程查看', 'SECURITY NETWORK · ILLUSTRATION': '安防网络 · 示意', 'CAMERAS ONLINE': '摄像头在线', 'RECORDING': '录像中', 'DOOR 1 · ENTRY LOGGED': '1 号门 · 进入已记录', 'ONE VIEW · ON SITE OR REMOTE': '一屏掌握 · 现场或远程',
  // IT · servers and cloud
  'One management console': '统一管理控制台', 'On site': '本地', 'Cloud': '云端', 'Load': '负载', 'New warehouse': '新仓库', 'Same network': '同一张网络', 'Same accounts': '同一套账号', 'Same security rules': '同一套安全规则', 'SERVERS & CLOUD · ILLUSTRATION': '服务器与云 · 示意', 'RUNNING NORMALLY': '运行正常', 'MORE PEOPLE, MORE LOAD': '人多了，负载升高', 'CAPACITY ADDED': '已扩容', 'NEW SITE CONNECTED': '新站点已接入',
  // phone alerts
  'SITE ALERT': '现场警报', 'now': '刚刚', 'SHIFT SUPERVISOR': '当班主管', 'SITE MANAGER': '现场管理者',
  // packing
  'CAM 06 · PACKING LINE': 'CAM 06 · 打包线', 'BENCHMARK: 110 BOXES / H': '基准：每小时 110 箱', 'STATION 1 · SECONDS PER BOX': '工位 1 · 单箱用时', 'Fold the carton': '折箱', 'Fill': '装箱', 'Close and tape': '封箱', 'Average: 29 s': '平均 29 秒', 'SAMPLE VALUES': '示例数值', 'STATION 3 · BELOW BENCHMARK': '工位 3 · 低于基准', 'Packing station 3 is falling behind': '打包工位 3 效率偏低', '62 boxes an hour against a benchmark of 110. It has run out of cartons.': '每小时 62 箱，基准是 110 箱。原因：纸箱用完了。', 'BOXES PER HOUR · SAMPLE VALUES': '每小时箱数 · 示例数值', 'Cartons restocked': '纸箱已补',
  // aerial view
  'DRONE VIEW · ILLUSTRATION': '无人机视角 · 示意', 'ON SITE NOW · SAMPLE VALUES': '当前在场 · 示例数值', 'Cars': '轿车', 'Trucks': '卡车', 'People': '人员',
  // climb-over (clip 01)
  'CAM 14 · DOCK RAMP WALL': 'CAM 14 · 装卸坡道围墙', 'VIRTUAL LINE': '虚拟警戒线', 'PERSON · NEAR THE WALL': '人员 · 靠近围墙', 'PERSON · CLIMBING': '人员 · 正在翻越', 'PERSON · OVER THE WALL': '人员 · 已越过围墙', 'PERSON DETECTED': '发现人员', 'CLIMBING DETECTED': '发现翻越', 'EVENT RECORDED': '事件已记录', 'This area is closed.': '这里是封闭区域，', 'Please leave it now.': '请立即离开！', 'AI CHECK · PERSON': 'AI 核对 · 人员', 'Hands on the wall top': '双手撑在墙头', 'Foot up on the wall': '一脚踏上墙面', 'Body over the line': '身体越过警戒线', 'Climbing: confirmed': '确认：正在翻越', 'Climb-over at the dock wall': '装卸坡道围墙有人翻越', 'Person over the wall at 22:01, onto the ramp side. The speaker warning is playing now.': '22:01，有人翻过围墙，进入坡道一侧。现场喇叭正在警告。', 'EVENT LOG · CLIP SAVED': '事件记录 · 片段已保存', 'Person near the wall': '人员靠近围墙', 'Climbing detected': '发现翻越', 'Speaker warning': '喇叭警告', 'Manager alerted': '已通知管理者', 'Video and time kept for follow-up': '视频和时间已保存，供后续跟进',
  // smoking
  'CAM 07 · YARD': 'CAM 07 · 货场', 'PERSON A': '人员 A', 'PERSON B': '人员 B', 'PERSON A · SMOKING': '人员 A · 正在抽烟', 'CIGARETTE': '香烟', 'CUP': '水杯', 'CUP · NOT SMOKING': '水杯 · 未抽烟', 'CHECKING': '核对中', 'SMOKING DETECTED': '发现抽烟', 'This is a no-smoking area.': '这里是禁烟区，', 'Please put it out now.': '请立即把烟熄灭！', 'AI CHECK · PERSON A': 'AI 核对 · 人员 A', 'Cigarette in hand': '手持香烟', 'Glowing tip': '火点', 'Smoke': '烟雾', 'Hand to mouth, repeated': '手多次到嘴边', 'Smoking: confirmed': '确认：正在抽烟', 'Smoking detected in the yard': '货场有人抽烟', 'Person A, 21:06, next to stored goods. The speaker warning is playing now.': '人员 A，21:06，位于货堆旁。现场喇叭正在警告。', 'Cigarette put out': '香烟已熄灭', 'Confirmed by the camera at 21:06:24': '摄像头于 21:06:24 确认', 'SMOKING DETECTION REPORT': '抽烟识别报告', 'SAMPLE': '示例', 'CAM 07 · YARD · SAMPLE': 'CAM 07 · 货场 · 示例', '1 of 2 people was smoking': '结论：2 人中有 1 人抽烟', 'FINDING': '识别项', 'Cigarette': '香烟', 'Hand to mouth': '手到嘴边', 'Drink cup': '水杯', 'Result': '结论', 'SMOKING': '抽烟', 'NO': '未抽烟', 'Lights up': '点烟', 'Inhales': '吸烟', 'Only a cup': '只是喝水', 'Put out': '熄灭', 'Speaker and manager: 21:06:19': '喇叭警告 + 通知：21:06:19', 'Speaker warning and manager alert: 21:06:19 · put out after 5 seconds': '21:06:19 喇叭警告并通知管理者 · 5 秒后熄灭',
  // speed
  'FORKLIFT 1': '叉车 1', 'FORKLIFT 2': '叉车 2', 'RUNNING': '奔跑', 'CAR': '汽车', 'Forklift 2, please slow down.': '2 号叉车，请减速！', 'The limit here is 5 mph.': '这里限速 5 英里/时。', 'CAM 08 · MAIN AISLE': 'CAM 08 · 主通道', 'CAM 09 · SITE ROAD': 'CAM 09 · 园区道路', 'SPEED CHECK': '测速中', 'SPEED OK': '速度正常', 'SLOWED DOWN': '已减速', 'TOO FAST': '超速', 'mph': '英里/时', 'LIMIT 5': '限速 5', 'Forklift 2 is speeding': '2 号叉车超速', '9.5 mph in the main aisle, where the limit is 5. The speaker warning is playing now.': '主通道限速 5 英里/时，实测 9.5 英里/时。现场喇叭正在警告。', 'Running in a vehicle aisle': '有人在车辆通道奔跑', 'Speaker: “Please walk.” · manager notified': '喇叭：“请勿奔跑” · 已通知管理者', 'Car over the site limit': '汽车在园区超速', 'Speaker: “Slow down.” · manager notified': '喇叭：“请减速” · 已通知管理者', 'SPEED LOG · SAMPLE DATA': '超速记录 · 示例数据', 'Forklift 2': '叉车 2', 'Person running': '人员奔跑', 'Car': '汽车', '9.5 mph': '9.5 英里/时', '7.5 mph': '7.5 英里/时', '21 mph': '21 英里/时', 'Warned, slowed down': '已警告，已减速', 'Warned, now walking': '已警告，已改为步行',
  // floor activity
  'PICKING': '拣货', 'FORKLIFT': '叉车', 'MOVING GOODS': '搬运货物', 'CHECKING STOCK': '盘点', 'PERSON DOWN': '有人倒地', 'Attention, please stop work.': '请注意，暂停作业！', 'Help is on the way.': '救援人员正在赶来。', 'CAM 10 · WAREHOUSE FLOOR': 'CAM 10 · 仓库作业区', 'AI DESCRIPTION': 'AI 描述', 'CONFIDENCE: HIGH': '置信度：高', 'Five people on the floor. Two are picking orders at the racks, one is pushing a cart with cartons, one is checking stock on a tablet, and one is driving a forklift with a pallet.': '现场共 5 人：2 人在货架前拣货，1 人推着装有纸箱的推车，1 人拿平板盘点，1 人驾驶叉车搬运托盘货物。', 'Person down on the floor': '作业区有人倒地', 'Someone slipped next to a cart, near the staging lanes, and has not got up.': '有人在备货区旁的推车边滑倒，没有起身。', 'HELP ON SITE': '已有人救助', 'VOICE ALERT': '语音提醒', 'FALL DETECTED': '发现跌倒', '2 events found': '找到 2 个事件', 'fall': '摔倒', 'Two people picking orders at the racks': '两人在货架前拣货', 'A person checking stock on a tablet': '一人拿平板盘点', 'A forklift carrying a pallet': '叉车搬运托盘货物', 'A person pushing a cart with cartons': '一人推车搬运纸箱', 'A person fell next to a cart': '一人在推车旁摔倒', 'A colleague helping the person who fell': '同事救助摔倒的人',
  // floor activity 2
  'HELPING': '救助中',
  // cover check
  'COVERED': '已盖好', 'NOT FULLY COVERED': '未完整覆盖', 'EXPOSED GOODS': '货物外露', 'Stack 3 is not fully covered.': '3 号垛没有盖好，', 'Please cover it now.': '请马上处理！', 'CAM 11 · OUTDOOR STORAGE': 'CAM 11 · 室外货场', 'CHECKING COVERS': '检查防水布', 'STACK 3': '3 号垛', 'covered': '已覆盖', 'YARD SUPERVISOR': '货场主管', 'Stack 3 is not fully covered': '3 号垛防水布没盖好', 'The sheet has come loose and goods are exposed. A reminder is playing in the yard.': '防水布松开，货物外露。现场喇叭正在提醒。', 'All four stacks are covered': '四垛货物全部盖好', 'Stack 3 closed and checked again': '3 号垛已处理并复查', 'ALL COVERED': '全部盖好', 'REMINDER SENT': '已发出提醒', 'COVER OPEN': '防水布松开',
  // safety gear
  'FULL GEAR': '装备齐全', 'GEAR MISSING': '缺少装备', 'NO HELMET': '未戴安全帽', 'NO VEST': '未穿背心', 'HELMET ON': '已戴安全帽', 'VEST ON': '已穿背心', 'Please put on a helmet and a vest': '请戴好安全帽、穿好背心，', 'before you go in.': '再进入作业区。', 'CAM 12 · WORK AREA ENTRANCE': 'CAM 12 · 作业区入口', 'GEAR CHECK': '装备检查', 'READY TO WORK': '可以上岗', 'VOICE REMINDER': '语音提醒', 'SAFETY SUPERVISOR': '安全主管', 'Helmet and vest missing': '未戴安全帽、未穿背心', 'One person at the work area entrance. A voice reminder is playing now.': '作业区入口有 1 人。现场喇叭正在提醒。', 'Helmet on, vest on': '安全帽、背心已穿戴', 'Cleared for the work area': '可以进入作业区', 'SAFETY GEAR TODAY · SAMPLE DATA': '今日安全装备 · 示例数据', 'wore full gear': '装备齐全率', '6 reminders, 6 corrected': '提醒 6 次，全部改正', 'Packing line': '打包线', 'Storage aisles': '仓储通道',
  // door access
  'UNKNOWN': '陌生人', 'This door is for staff only.': '此门仅限员工通行，', 'Please go to reception.': '请前往前台。', 'CAM 13 · STAFF ENTRANCE': 'CAM 13 · 员工入口', 'DOOR LOCKED': '门已锁', 'DOOR OPEN': '门已开', 'ACCESS DENIED': '拒绝进入', 'CHECKING FACE': '人脸核对中', 'Employee 014 is in': '员工 014 已到岗', 'Face recognized · clocked in at 07:52': '人脸识别通过 · 07:52 打卡', 'Unknown person at the staff entrance': '员工入口有陌生人', 'The face is not on the staff list. The door stayed locked.': '此人不在员工名单上，门未打开。', 'RECENT UNLOCKS · SAMPLE DATA': '最近开门记录 · 示例数据', 'Face': '人脸', 'Access card': '门禁卡', 'Unknown person': '陌生人', 'Door stayed locked': '门未打开', 'Keypad code': '密码', 'Exit button': '出门按钮', 'ATTENDANCE TODAY · SAMPLE DATA': '今日考勤 · 示例数据', 'On time': '准时', 'Late': '迟到', 'Not in yet': '未到', 'UNLOCK ACTIVITY': '开门次数', '1D': '1天', '1W': '1周', '1M': '1月', '3M': '3月', 'Mon': '周一', 'Tue': '周二', 'Wed': '周三', 'Thu': '周四', 'Fri': '周五', 'Sat': '周六', 'Sun': '周日',
  // docks
  'TRUCK · ARRIVED': '卡车 · 已到场', 'Dock 24 is free.': '24 号月台空闲，', 'Please back in.': '请倒车入位。', 'CAM 21–26 · LOADING DOCKS': 'CAM 21–26 · 装卸月台', 'CAM 20 · TRUCK YARD': 'CAM 20 · 货车场', 'WATCHING 6 DOCKS': '6 个月台监看中', 'TRUCK DRIVER': '卡车司机', 'Go to Dock 24': '请前往 24 号月台', 'It is free now. Follow the sign and back in.': '该月台现在空闲，请按显示屏提示倒车入位。', 'SITE MESSAGE': '场内消息', 'DOCK STATUS · SAMPLE': '月台状态 · 示例', 'Unloading': '卸货中', 'Loading': '装货中', 'Free': '空闲', 'Dock 24 is now in use': '24 号月台使用中', 'The next free dock goes to the next truck': '下一个空月台留给下一辆车', 'DOCKED': '已入位', 'TRUCK → DOCK 24': '卡车 → 24 号月台', 'BOARD UPDATED': '状态已更新', 'BACKING IN': '倒车入位', 'DRIVER NOTIFIED': '已通知司机', 'TRUCK ARRIVED': '卡车到场', 'DOCK 24 IS FREE': '24 号月台空闲',
  // same incident, two systems (passive and proactive)
  'SAME INCIDENT · ILLUSTRATION': '同一事件 · 示意', 'BEFORE': '事前', 'DURING': '事中', 'AFTER': '事后', 'PASSIVE SYSTEM': '被动式系统', 'PROACTIVE SYSTEM': '主动式系统', 'RECORDS, REVIEWED LATER': '记录，事后查看', 'ANALYZES LIVE, THEN RESPONDS': '实时分析，随后响应',
  'REVIEWING FOOTAGE': '正在回看录像', 'ANALYZING LIVE': '实时分析中', 'PERSON FLAGGED': '已标出人员', 'WARNING AND ALERTING': '警示并通知', 'RECORD KEPT': '留存记录', 'REC': '录像', 'AI': 'AI', 'AFTER-HOURS ZONE': '闭场区域', 'PERSON · AFTER HOURS': '人员 · 闭场时段',
  'Site manager alerted': '已通知现场管理者', 'Person in the yard after hours': '闭场后货场内有人', 'No alert sent': '未发出警报', 'Recording continues': '继续录像', 'NIGHT': '夜间', 'NEXT MORNING': '第二天早上',
  'FOOTAGE · REVIEW': '录像 · 回看', 'EVENT LOG': '事件记录', 'Person flagged': '标出人员', 'Verified on video': '已通过视频核实', 'Speaker warning played': '喇叭已播放警示', 'Manager notified': '已通知管理者', 'Video kept': '视频已保存',
};
window.MV_PATTERNS = [
  [/^Restoring… (\d+)%$/, '正在恢复… $1%'],
  [/^DOCK (\d+) · FREE$/, '$1 号 · 空闲'],
  [/^DOCK (\d+) · IN USE$/, '$1 号 · 使用中'],
  [/^DOCK (\d+)$/, '$1 号月台'],
  [/^EMPLOYEE (\d+)$/, '员工 $1'],
  [/^Employee (\d+)$/, '员工 $1'],
  [/^CAR · (\d+) MPH$/, '汽车 · $1 英里/时'],
  [/^RUNNING · ([\d.]+) MPH$/, '奔跑 · $1 英里/时'],
  [/^PERSON · ([\d.]+) MPH$/, '人员 · $1 英里/时'],
  [/^FORKLIFT (\d) · ([\d.]+) MPH$/, '叉车 $1 · $2 英里/时'],
  [/^(\d+) s$/, '$1 秒'],
  [/^STATION (\d+) · (\d+) BOXES$/, '工位 $1 · $2 箱'],
  [/^PERSON (\d+)$/, '人员 $1'],
  [/^PEOPLE IN VIEW: (\d+)$/, '画面内人数：$1'],
  [/^Visitor (\d+)$/, '访客 $1'],
];
