// ───────── V3 default routine (editable in the app) ─────────
// set: {k:'light'|'work'|'one', r:'15', o:1 optional}
const L=r=>({k:'light',r}), W=r=>({k:'work',r}), WO=r=>({k:'work',r,o:1}), ONE=r=>({k:'one',r});
const I=(id,sets,f)=>({id,sets,f});
const REST_TXT='휴식 90–180초 — 숨이 고르면 다음 세트';
const DKEYS=['mon','tue','wed','thu','fri','sat','sun'];
const DNAME={mon:'월',tue:'화',wed:'수',thu:'목',fri:'금',sat:'토',sun:'일'};
const DFULL={mon:'monday',tue:'tuesday',wed:'wednesday',thu:'thursday',fri:'friday',sat:'saturday',sun:'sunday'};
const ROUTINE_V3={
 mon:{t:'glutes & hip dips',k:'엉덩이 · 힙딥',pm:['glute','gmed'],sm:['hams','adductor'],flow:['2F','3F'],
  why:'엉덩이 옆(중간볼기근)과 엉덩이 가운데(큰볼기근)를 집중해서 써요. 엉덩이 위쪽과 옆을 채우면 힙 라인이 올라가 보이고 힙딥 주변이 부드럽게 이어져 보여요. 골반뼈 모양은 바뀌지 않지만, 그 위를 덮는 근육은 바뀌어요.',
  act:['glute_squeeze','hip_hinge_bw','side_leg_raise_st'],
  blocks:[{f:'2F',t:'strength',items:[I('hip_thrust',[L('15'),W('15'),W('15')]),I('lexco_abd',[L('20–30'),W('15'),W('15')]),I('hip_abd',[W('15–20'),W('15–20')]),I('hip_add',[W('15–20')])]},
   {f:'3F',t:'hip band routine',pick:'2–3개 골라요',items:[I('band_side_leg',[ONE('20/side')]),I('clamshell',[ONE('20/side')]),I('fire_hydrant',[ONE('15/side')]),I('band_walk',[ONE('10걸음/side')])]},
   {f:'3F',t:'core',core:'2–3'},
   {f:'3F',t:'stretch',items:[I('figure_four',[ONE('30초/side')]),I('butterfly',[ONE('30초')]),I('hip_flexor',[ONE('30초/side')]),I('glute_stretch',[ONE('30초/side')])]}]},
 tue:{t:'back & shoulder line',k:'등 · 어깨 라인',pm:['lats','delt_r','midback'],sm:['biceps','rcuff','serratus'],flow:['2F','1F','3F'],
  why:'광배근과 뒤어깨, 날개뼈 주변을 써요. 등이 넓고 탄탄해지면 허리가 상대적으로 가늘어 보이고, 겨드랑이 뒤 라인이 정돈되며 어깨가 펴져요. 팔보다 등이 먼저 일하는 감각을 익히는 날이에요.',
  act:['breath_reset','lat_activation','scap_retract'],
  blocks:[{f:'1F',t:'strength',items:[I('lat_pulldown',[L('10'),W('10–12'),W('10–12')]),I('seated_row',[L('10'),W('10–12'),W('10–12')]),I('straight_arm',[L('10'),W('12–15'),WO('12–15')]),I('rear_delt',[W('12–15'),W('12–15')]),I('db_curl',[W('10–12'),W('10–12')])]},
   {f:'3F',t:'shoulder & posture',items:[I('prone_y',[ONE('10')]),I('wall_angel',[ONE('12')]),I('serratus_slide',[ONE('10')]),I('foam_thoracic',[ONE('8–10')])]},
   {f:'3F',t:'core',core:'2–3'},
   {f:'3F',t:'stretch',items:[I('doorway_chest',[ONE('30초/side')]),I('neck_mob',[ONE('천천히 1바퀴')]),I('upper_back_stretch',[ONE('30초')])]}]},
 wed:{t:'inner thighs & legs',k:'안쪽 허벅지 · 다리',pm:['adductor','quads'],sm:['hams','glute'],flow:['2F','1F','3F'],
  why:'허벅지 안쪽 모음근과 하체 전체 근력을 만들어요. 안쪽 허벅지가 단단해지면 다리 라인이 정돈되고 무릎·골반이 안정돼요. 허벅지 사이 간격은 골반 구조가 정하기 때문에 운동으로 만들 수 있는 것이 아니에요 — 목표는 탄탄함과 힘이에요.',
  act:['lat_weight_shift','bw_squat','st_hip_add'],
  blocks:[{f:'2F',t:'strength',items:[I('hip_add',[L('20–30'),W('15'),W('15')])]},
   {f:'1F',t:'strength',items:[I('smith_squat',[L('8–10'),W('10–12'),W('10–12')]),I('leg_press',[L('10'),W('12–15'),W('12–15')]),I('leg_ext',[W('12–15'),W('12–15')]),I('leg_curl',[W('12–15'),W('12–15')])]},
   {f:'3F',t:'inner thigh finisher',items:[I('inner_thigh_lift',[ONE('15/side')]),I('ball_squeeze',[ONE('15')])]},
   {f:'3F',t:'core',core:'2–3'},
   {f:'3F',t:'stretch',items:[I('butterfly',[ONE('30초')]),I('frog_stretch',[ONE('30초')]),I('hamstring',[ONE('30초/side')]),I('quad_stretch',[ONE('30초/side')])]}]},
 thu:{t:'chest, shoulders & arms',k:'가슴 · 어깨 · 팔',pm:['delt_s','triceps','chest'],sm:['delt_f','serratus','rcuff'],flow:['2F','1F','3F'],
  why:'옆어깨, 삼두, 가슴을 써요. 옆어깨가 채워지면 어깨 라인이 곧고 넓어 보이고, 삼두는 팔 뒤를 매끈하게, 가슴과 겨드랑이 앞 근육은 상체 앞모습을 정돈해요. 목이 아니라 어깨가 일하는 감각이 핵심이에요.',
  act:['palm_squeeze','lat_raise_bw','band_ext_rot'],
  blocks:[{f:'1F',t:'strength',items:[I('chest_press',[L('10'),W('10–12'),W('10–12')]),I('chest_fly',[L('10'),W('12–15'),W('12–15')]),I('lat_raise',[L('10'),W('12–15'),W('12–15')]),I('db_press',[W('8–12'),W('8–12')]),I('pushdown',[L('10'),W('12–15'),W('12–15')]),I('oh_triceps',[W('10–12'),WO('10–12')])]},
   {f:'3F',t:'shoulder care',items:[I('band_ext_rot',[ONE('15/side')]),I('wall_angel',[ONE('12')]),I('serratus_slide',[ONE('10')])]},
   {f:'3F',t:'core',core:'2–3'},
   {f:'3F',t:'stretch',items:[I('doorway_chest',[ONE('30초/side')]),I('triceps_stretch',[ONE('30초/side')]),I('neck_stretch',[ONE('20초/side')])]}]},
 fri:{t:'glutes & posterior chain',k:'엉덩이 · 뒤쪽 라인',pm:['glute','gmed','hams'],sm:['lowback','adductor'],flow:['2F','1F','3F'],
  why:'엉덩이와 허벅지 뒤를 함께 써요. 엉덩관절을 펴는 힘(힙 쓰러스트, 루마니안 데드리프트, 킥백)이 엉덩이 아래·가운데를 채워 옆에서 본 라인을 올려줘요. 월요일보다 뒤쪽 라인에 비중을 둬요.',
  act:['glute_squeeze','hip_hinge_bw','glute_kickback_st'],
  blocks:[{f:'2F',t:'strength',items:[I('hip_thrust',[L('15'),W('12–15'),W('12–15')]),I('lexco_abd',[W('15–20'),WO('15–20')])]},
   {f:'1F',t:'strength',items:[I('smith_rdl',[L('8'),W('10–12'),W('10–12')]),I('cable_kickback',[W('12–15/side'),W('12–15/side')]),I('leg_curl',[W('12–15'),WO('12–15')])]},
   {f:'3F',t:'glute finisher',pick:'1–2개 골라요',items:[I('clamshell',[ONE('20/side')]),I('fire_hydrant',[ONE('15/side')]),I('band_side_leg',[ONE('20/side')])]},
   {f:'3F',t:'core',core:'2–3'},
   {f:'3F',t:'stretch',items:[I('glute_stretch',[ONE('30초/side')]),I('hamstring',[ONE('30초/side')]),I('hip_flexor',[ONE('30초/side')]),I('figure_four',[ONE('30초/side')])]}]},
 sat:{t:'rest',k:'휴식',pm:[],sm:[],flow:[],rest:1,why:'완전히 쉬는 날이에요. 근육은 쉬는 동안 회복하고 자라요.',act:[],blocks:[]},
 sun:{t:'core & waistline',k:'코어 · 허리 라인',pm:['abs','obliques','deepcore'],sm:['lowback','glute'],flow:['2F','3F'],
  why:'복부 앞·옆과 깊은 코어, 골반 조절을 연습해요. 코어가 강해지면 자세가 바로 서고 허리 라인이 정돈돼 보여요. 복근 운동은 배 지방만 골라 빼지는 못해요 — 허리 라인은 전체 체지방, 근육, 자세가 함께 만들어요.',
  act:['breath_reset'],
  blocks:[{f:'2F',t:'light cardio',opt:1,n:'선택 · 대화 가능한 강도',items:[I('incline_walk',[ONE('15–25분')]),I('run',[ONE('10분')])]},
   {f:'3F',t:'core',core:'4–6'},
   {f:'3F',t:'full-body mobility',opt:1,n:'선택',items:[I('foam_thoracic',[ONE('8–10')]),I('open_book',[ONE('10/side')]),I('superman',[ONE('10/side')]),I('hip_flexor',[ONE('30초/side')]),I('chin_tuck',[ONE('10')])]}]}
};
const CORE_TARGET={crunch:'25–100회',bicycle:'30–60회 (합계)',cross_vup:'20회 (합계)',russian:'30회 (합계)',leg_raise:'10–15회',cross_crunch:'20회 (합계)',heel_tap:'30회 (합계)',hip_raise:'15–20회',tabletop:'20회 (합계)',side_plank_cc:'10/side',plank:'30–60초',dead_bug:'10/side'};
const CORE_IDS=Object.keys(CORE_TARGET);
const SET_LABEL={light:'light',work:'working',one:''};
const RES_DEFAULT={light:'가벼운 무게 — 움직임 확인',work:'적당히 힘든 무게 · 2–3회 여유'};

const QUOTES_DEFAULT=['완벽한 하루가 아니라, 정확한 한 세트.','강하게보다 정확하게.','숨을 쉬고, 천천히, 내 근육을 느끼기.','오늘의 몸은 오늘만큼만. 그걸로 충분해요.','꾸준함은 조용히 쌓여요.','나를 위한 시간에 도착했어요.','어제보다 조금 더 알아차리는 오늘.'];

const MENTAL=[
 ['작게 나누기','15회를 한 덩어리로 보지 말고 묶음으로 나눠 세요. 지금 묶음만 끝내면 돼요.'],
 ['한 번씩','지금 이 한 번에만 집중해요. 남은 횟수는 생각하지 않아요.'],
 ['숨은 계속','힘쓸 때 "후—". 소리가 나면 숨을 쉬고 있는 거예요.'],
 ['힘 빼기','턱, 목, 손에 들어간 힘을 한 번 툭 풀어요. 목표 근육만 일하면 돼요.'],
 ['큐는 하나만','여러 개를 동시에 생각하지 않아요. 이 운동의 한 줄 큐 하나만 붙잡아요.'],
 ['무너지기 전에 멈추기','자세나 호흡이 흐트러지기 시작하면 그 세트는 끝이에요. 실패 지점까지 갈 필요 없어요.'],
 ['불편함 ≠ 위험','근육이 화끈하고 무거운 건 정상이에요. 찌르는 통증, 관절 통증, 어지러움은 다른 신호예요 — 바로 멈춰요.']
];

// ───────── beginner education (guide) ─────────
const EDU=[
 {t:'근육은 어떻게 움직임을 만들까',p:['근육은 "당기기"만 할 수 있어요. 근육이 짧아지면 연결된 뼈가 관절을 축으로 돌아가요. 운동마다 "어느 관절이 움직이는지"를 알면 어디에 힘이 들어와야 하는지 알 수 있어요.','예: 랫 풀다운에서 움직이는 건 어깨 관절. 광배근이 위팔을 몸통 쪽으로 끌어내려요. 손은 바를 잡는 고리일 뿐이에요.']},
 {t:'light set · working set',p:['light set은 움직임과 감각을 확인하는 세트예요. 숨이 차거나 지칠 만큼 하지 않아요.','working set은 2–3회 더 할 수 있을 정도에서 끝내는 세트예요. 범위가 정해진 세트(× 1–2)는 처음엔 아래쪽부터 — "선택" 세트는 건너뛰어도 돼요.']},
 {t:'호흡: 힘쓸 때 내쉬기',p:['힘쓰는 구간(올리기·밀기·당기기)에 입으로 "후—", 돌아오는 구간에 코로 들이마셔요.','숨을 참는 습관이 있다면 소리를 내요. 반복 수를 소리 내 세면 숨을 참기 어려워요.','버티는 동작(플랭크·스트레칭)은 짧게 들이마시고 길게 내쉬기를 계속해요.']},
 {t:'숨을 참지 않고 코어 잡기',p:['배꼽 주변을 360° 가볍게 단단하게 — 기침하기 직전처럼. 이 상태에서도 숨은 쉴 수 있어요.','갈비뼈를 아래로 내리고 배에 30% 힘. 100%로 조이면 숨이 막혀요.']},
 {t:'근육 피로 vs 통증',p:['정상: 화끈거림, 묵직함, 떨림, 다음 날 근육통.','멈추기: 찌르는 통증, 관절 안쪽 통증, 집히는 느낌, 저림, 어지러움, 비정상적인 숨가쁨.','강한 자극이 없어도 근육은 일하고 있어요.']},
 {t:'승모근은 나쁜 근육이 아니에요',p:['팔을 들어 올릴 때 승모근 윗부분은 날개뼈를 돌려주는 정상적인 근육이에요. 어깨를 억지로 계속 눌러 내리지 않아도 돼요.','문제는 목과 어깨 위에만 힘이 몰리는 것이에요. 그럴 땐 무게를 낮추고, 팔을 "위로"가 아니라 "멀리" 보낸다고 생각해요. 운동으로 승모근 위치가 영구적으로 내려가지는 않아요.']},
 {t:'운동이 바꿀 수 있는 것과 없는 것',p:['바뀌는 것: 근육의 크기와 탄탄함, 자세, 힘, 그리고 전체 체지방(식사와 활동량으로).','바뀌지 않는 것: 성인의 골반뼈 너비, 뼈 구조로 생기는 힙딥, 허벅지 사이 간격. 특정 부위 지방만 골라 빼는 것도 불가능해요.']},
 {t:'영양과 회복',p:['목표 체중이 있어도 지금은 근육을 지키며 천천히가 우선이에요.','매 끼니 단백질 식품을 손바닥 크기만큼, 운동 전후 탄수화물도 필요해요. 수면 7–9시간.']},
 {t:'언제 멈추고, 언제 진료받을까',p:['즉시 멈추기: 날카로운 통증, 관절 통증, 저림, 어지러움, 시야가 흐려짐.','가벼운 운동에서도 심한 숨참이나 갑자기 힘이 빠지는 일이 반복되면 — 충분히 쉬었는데도 — 진료를 받아보세요.','가슴 통증, 실신, 심하거나 계속되는 호흡 곤란은 응급 신호예요 (한국 119).']}
];
