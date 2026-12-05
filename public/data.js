// 데모 전용 가상 데이터 — 실제 장부·거래소·개인 정보와 무관합니다.
window.DEMO={
  usdJpy:150,
  today:"2026-12-05",
  user:"가상 사용자",
  months:["2026-07","2026-08","2026-09","2026-10","2026-11","2026-12"],
  income:[350000,350000,380000,350000,350000,350000],
  expense:[262000,248000,271000,255000,239000,118000],
  netWorth:[6900000,7200000,7450000,7700000,7850000,7980000],
  accounts:[
    {id:"a1",group:"입출금",name:"데모은행 생활비 통장",sub:"가상 계좌 · 월급 입금",balance:850000,cur:"JPY"},
    {id:"a2",group:"입출금",name:"샘플은행 비상금 통장",sub:"가상 계좌 · 자동이체 저축",balance:3000000,cur:"JPY"},
    {id:"a3",group:"투자",name:"예시증권 ISA 계좌",sub:"가상 증권 · ETF·펀드",balance:3600000,cur:"JPY"},
    {id:"a4",group:"외화·코인",name:"샘플 거래소 (USDT)",sub:"가상 거래소 · 트레이딩 잔액",balance:4000,cur:"USD"},
    {id:"a5",group:"현금",name:"지갑 현금",sub:"직접 입력",balance:50000,cur:"JPY"},
    {id:"a6",group:"카드",name:"가상카드 (이번 달 결제 예정)",sub:"12월 27일 결제",balance:-120000,cur:"JPY"}
  ],
  categories:[
    {name:"주거·월세",amt:80000},{name:"식비",amt:52000},{name:"교통",amt:18000},
    {name:"통신·구독",amt:15000},{name:"쇼핑",amt:30000},{name:"문화·여가",amt:24000},{name:"기타",amt:20000}
  ],
  txs:[
    {d:"12-04",t:"샘플카페 (가상)",c:"식비",a:-1200},
    {d:"12-04",t:"예시마트 (가상)",c:"식비",a:-4800},
    {d:"12-03",t:"가상전철 정기권",c:"교통",a:-9000},
    {d:"12-02",t:"데모 영화관",c:"문화·여가",a:-1800},
    {d:"12-01",t:"데모 월세 (가상)",c:"주거·월세",a:-80000},
    {d:"11-28",t:"가상 회사 급여",c:"수입",a:350000},
    {d:"11-27",t:"샘플 통신사",c:"통신·구독",a:-6000},
    {d:"11-25",t:"예시 온라인몰",c:"쇼핑",a:-12000}
  ],
  holdings:[
    {name:"가상 글로벌 주식 ETF",code:"DEMO-GLB",value:1500000,ret:12.5,color:"#3182F6"},
    {name:"예시 국내 채권 펀드",code:"DEMO-BND",value:900000,ret:2.5,color:"#7BB5FF"},
    {name:"샘플 배당주 바스켓",code:"DEMO-DIV",value:700000,ret:6.0,color:"#4E5968"},
    {name:"가상 리츠 펀드",code:"DEMO-REIT",value:500000,ret:-3.0,color:"#B0B8C1"}
  ],
  positions:[{"date": "2026-08-13", "time": "10:45", "symbol": "BTC", "cls": "coin", "dir": "long", "net": 50, "fee": -6, "funding": 1, "tag": "역추세"}, {"date": "2026-08-13", "time": "20:20", "symbol": "BTC", "cls": "spot", "dir": "short", "net": -120, "fee": -2, "funding": 0, "tag": "분할 진입"}, {"date": "2026-08-15", "time": "14:50", "symbol": "BTC", "cls": "coin", "dir": "long", "net": 50, "fee": -2, "funding": -1, "tag": "뉴스 대응"}, {"date": "2026-08-17", "time": "11:30", "symbol": "NVDA", "cls": "equity", "dir": "long", "net": 100, "fee": -1.5, "funding": -1, "tag": "뉴스 대응"}, {"date": "2026-08-20", "time": "09:50", "symbol": "ETH", "cls": "coin", "dir": "long", "net": -100, "fee": -4, "funding": -1.5, "tag": "분할 진입"}, {"date": "2026-08-26", "time": "18:15", "symbol": "SOL", "cls": "coin", "dir": "short", "net": 250, "fee": -4, "funding": -1.5, "tag": "역추세"}, {"date": "2026-09-01", "time": "09:10", "symbol": "BTC", "cls": "spot", "dir": "long", "net": 200, "fee": -2.5, "funding": -0.5, "tag": "역추세"}, {"date": "2026-09-05", "time": "23:10", "symbol": "XRP", "cls": "coin", "dir": "long", "net": 40, "fee": -3, "funding": -1.5, "tag": "역추세"}, {"date": "2026-09-07", "time": "12:40", "symbol": "DOGE", "cls": "coin", "dir": "long", "net": -60, "fee": -2.5, "funding": 1, "tag": "역추세"}, {"date": "2026-09-08", "time": "23:10", "symbol": "DOGE", "cls": "coin", "dir": "long", "net": 40, "fee": -3, "funding": 2, "tag": "뉴스 대응"}, {"date": "2026-09-09", "time": "07:10", "symbol": "ETH", "cls": "coin", "dir": "long", "net": 80, "fee": -1.5, "funding": 2, "tag": "추세추종"}, {"date": "2026-09-21", "time": "03:15", "symbol": "XRP", "cls": "coin", "dir": "long", "net": 40, "fee": -4, "funding": 1, "tag": "역추세"}, {"date": "2026-09-23", "time": "22:40", "symbol": "DOGE", "cls": "coin", "dir": "long", "net": 50, "fee": -2, "funding": -1.5, "tag": "추세추종"}, {"date": "2026-09-27", "time": "11:45", "symbol": "XRP", "cls": "coin", "dir": "long", "net": -80, "fee": -1.5, "funding": 1, "tag": "역추세"}, {"date": "2026-09-30", "time": "05:40", "symbol": "TSLA", "cls": "equity", "dir": "short", "net": 100, "fee": -3, "funding": -1, "tag": "뉴스 대응"}, {"date": "2026-10-05", "time": "06:10", "symbol": "NVDA", "cls": "equity", "dir": "long", "net": 150, "fee": -2.5, "funding": 2, "tag": "분할 진입"}, {"date": "2026-10-06", "time": "17:50", "symbol": "BTC", "cls": "coin", "dir": "long", "net": 150, "fee": -6, "funding": 0.5, "tag": "뉴스 대응"}, {"date": "2026-10-07", "time": "14:45", "symbol": "ETH", "cls": "coin", "dir": "short", "net": 50, "fee": -2, "funding": 0, "tag": "스캘핑"}, {"date": "2026-10-08", "time": "06:50", "symbol": "ETH", "cls": "coin", "dir": "long", "net": 30, "fee": -5, "funding": 0, "tag": "분할 진입"}, {"date": "2026-10-11", "time": "08:00", "symbol": "TSLA", "cls": "equity", "dir": "long", "net": -20, "fee": -2.5, "funding": 0, "tag": "추세추종"}, {"date": "2026-10-15", "time": "05:10", "symbol": "TSLA", "cls": "equity", "dir": "short", "net": -100, "fee": -2, "funding": 0, "tag": "스캘핑"}, {"date": "2026-10-16", "time": "13:30", "symbol": "BTC", "cls": "coin", "dir": "long", "net": -50, "fee": -4, "funding": 2, "tag": "뉴스 대응"}, {"date": "2026-10-21", "time": "20:20", "symbol": "TSLA", "cls": "equity", "dir": "short", "net": 120, "fee": -2.5, "funding": 1, "tag": "뉴스 대응"}, {"date": "2026-10-27", "time": "22:10", "symbol": "SOL", "cls": "coin", "dir": "long", "net": 300, "fee": -4, "funding": 0, "tag": "분할 진입"}, {"date": "2026-11-01", "time": "00:20", "symbol": "NVDA", "cls": "equity", "dir": "short", "net": -60, "fee": -1.5, "funding": 0.5, "tag": "분할 진입"}, {"date": "2026-11-02", "time": "15:45", "symbol": "BTC", "cls": "coin", "dir": "long", "net": -40, "fee": -5, "funding": 0.5, "tag": "추세추종"}, {"date": "2026-11-07", "time": "10:50", "symbol": "DOGE", "cls": "coin", "dir": "long", "net": 80, "fee": -2, "funding": -0.5, "tag": "분할 진입"}, {"date": "2026-11-07", "time": "18:15", "symbol": "TSLA", "cls": "equity", "dir": "short", "net": 120, "fee": -1.5, "funding": 1, "tag": "뉴스 대응"}, {"date": "2026-11-08", "time": "16:50", "symbol": "XRP", "cls": "coin", "dir": "long", "net": -20, "fee": -6, "funding": 0, "tag": "분할 진입"}, {"date": "2026-11-10", "time": "03:45", "symbol": "BTC", "cls": "coin", "dir": "short", "net": -80, "fee": -2, "funding": 0.5, "tag": "역추세"}, {"date": "2026-11-10", "time": "09:20", "symbol": "NVDA", "cls": "equity", "dir": "long", "net": 120, "fee": -4, "funding": 0, "tag": "스캘핑"}, {"date": "2026-11-16", "time": "02:10", "symbol": "ETH", "cls": "coin", "dir": "short", "net": -30, "fee": -6, "funding": -0.5, "tag": "분할 진입"}, {"date": "2026-11-16", "time": "19:10", "symbol": "BTC", "cls": "spot", "dir": "long", "net": -150, "fee": -5, "funding": 0, "tag": "역추세"}, {"date": "2026-11-17", "time": "18:40", "symbol": "TSLA", "cls": "equity", "dir": "long", "net": -180, "fee": -1.5, "funding": 0, "tag": "스캘핑"}, {"date": "2026-11-25", "time": "13:50", "symbol": "BTC", "cls": "coin", "dir": "short", "net": -50, "fee": -6, "funding": -1, "tag": "스캘핑"}, {"date": "2026-12-01", "time": "19:40", "symbol": "BTC", "cls": "spot", "dir": "long", "net": 200, "fee": -5, "funding": 0.5, "tag": "추세추종"}]
};
