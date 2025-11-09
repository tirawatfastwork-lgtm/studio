import type { Stock, StockSearchResult, WatchlistItem } from '@/lib/types';

export const mockStockData: { [key: string]: Stock } = {
  AAPL: {
    ticker: 'AAPL',
    companyName: 'Apple Inc.',
    price: 195.89,
    changePercent: 1.24,
    marketCap: 3000000000000,
    peRatio: 31.5,
    pegRatio: 2.5,
    psRatio: 7.8,
    epsGrowth: 15.2,
    dividendYield: 0.5,
    payoutRatio: 15.3,
    businessSummary: 'Apple Inc. ออกแบบ ผลิต และจำหน่ายสมาร์ทโฟน คอมพิวเตอร์ส่วนบุคคล แท็บเล็ต อุปกรณ์สวมใส่ และอุปกรณ์เสริมทั่วโลก นอกจากนี้ยังจำหน่ายอุปกรณ์เสริมต่างๆ แพลตฟอร์มการสมัครสมาชิกเนื้อหาดิจิทัล และให้บริการคลาวด์',
    priceHistory: [
      { date: '2023-01-01', price: 130 },
      { date: '2023-02-01', price: 145 },
      { date: '2023-03-01', price: 155 },
      { date: '2023-04-01', price: 165 },
      { date: '2023-05-01', price: 170 },
      { date: '2023-06-01', price: 185 },
      { date: '2023-07-01', price: 195 },
      { date: '2023-08-01', price: 180 },
      { date: '2023-09-01', price: 175 },
      { date: '2023-10-01', price: 170 },
      { date: '2023-11-01', price: 190 },
      { date: '2023-12-01', price: 195.89 },
    ],
    financials: {
      incomeStatement: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'รายได้', values: [383285, 394328, 365817] },
          { metric: 'กำไรขั้นต้น', values: [169149, 170782, 152836] },
          { metric: 'กำไรจากการดำเนินงาน', values: [114301, 119437, 108949] },
          { metric: 'กำไรสุทธิ', values: [96995, 99803, 94680] },
        ],
      },
      balanceSheet: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'สินทรัพย์รวม', values: [352583, 352755, 351002] },
          { metric: 'หนี้สินรวม', values: [290437, 302083, 287912] },
          { metric: 'ส่วนของผู้ถือหุ้น', values: [62146, 50672, 63090] },
        ],
      },
      cashFlow: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'กระแสเงินสดจากกิจกรรมดำเนินงาน', values: [110543, 122151, 104038] },
          { metric: 'กระแสเงินสดจากกิจกรรมลงทุน', values: [-3739, -19602, -14545] },
          { metric: 'กระแสเงินสดจากกิจกรรมจัดหาเงิน', values: [-108459, -109439, -93353] },
        ],
      },
    },
    ratios: [
        {
          category: 'การประเมินมูลค่า',
          ratios: [
            { metric: 'P/E Ratio', value: '31.5' },
            { metric: 'PEG Ratio', value: '2.5' },
            { metric: 'P/S Ratio', value: '7.8' },
            { metric: 'P/B Ratio', value: '48.2' },
          ]
        },
        {
          category: 'ความสามารถในการทำกำไร',
          ratios: [
            { metric: 'Gross Margin', value: '44.1%' },
            { metric: 'Operating Margin', value: '29.8%' },
            { metric: 'Net Profit Margin', value: '25.3%' },
            { metric: 'Return on Equity (ROE)', value: '156.1%' },
          ]
        }
    ],
    dividends: [
        { date: '2023-11-10', dividend: 0.24 },
        { date: '2023-08-11', dividend: 0.24 },
        { date: '2023-05-12', dividend: 0.24 },
        { date: '2023-02-10', dividend: 0.23 },
    ]
  },
  MSFT: {
    ticker: 'MSFT',
    companyName: 'Microsoft Corporation',
    price: 420.55,
    changePercent: -0.55,
    marketCap: 3120000000000,
    peRatio: 37.1,
    pegRatio: 2.1,
    psRatio: 13.9,
    epsGrowth: 20.1,
    dividendYield: 0.7,
    payoutRatio: 25.0,
    businessSummary: 'Microsoft Corporation เป็นบริษัทเทคโนโลยีข้ามชาติที่พัฒนา ผลิต ให้บริการ และสนับสนุนซอฟต์แวร์คอมพิวเตอร์ อุปกรณ์อิเล็กทรอนิกส์สำหรับผู้บริโภค คอมพิวเตอร์ส่วนบุคคล และบริการที่เกี่ยวข้อง',
    priceHistory: [],
     financials: {
      incomeStatement: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'รายได้', values: [211915, 198270, 168088] },
          { metric: 'กำไรขั้นต้น', values: [146052, 135620, 115856] },
          { metric: 'กำไรจากการดำเนินงาน', values: [88523, 83383, 69916] },
          { metric: 'กำไรสุทธิ', values: [72361, 72738, 61271] },
        ],
      },
      balanceSheet: { labels: [], data: [] },
      cashFlow: { labels: [], data: [] },
    },
    ratios: [],
    dividends: []
  },
  GOOGL: {
    ticker: 'GOOGL',
    companyName: 'Alphabet Inc.',
    price: 175.61,
    changePercent: 2.15,
    marketCap: 2180000000000,
    peRatio: 26.8,
    pegRatio: 1.5,
    psRatio: 6.9,
    epsGrowth: 18.9,
    dividendYield: 0.0,
    payoutRatio: 0.0,
    businessSummary: 'Alphabet Inc. เป็นกลุ่มบริษัทข้ามชาติของอเมริกา มีสำนักงานใหญ่อยู่ที่ Mountain View, California ถูกสร้างขึ้นจากการปรับโครงสร้างองค์กรของ Google เมื่อวันที่ 2 ตุลาคม 2015 และกลายเป็นบริษัทแม่ของ Google และบริษัทในเครือหลายแห่ง',
    priceHistory: [],
     financials: {
      incomeStatement: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'รายได้', values: [307394, 282836, 257637] },
          { metric: 'กำไรขั้นต้น', values: [174581, 159346, 146698] },
          { metric: 'กำไรจากการดำเนินงาน', values: [86450, 74842, 78714] },
          { metric: 'กำไรสุทธิ', values: [73795, 59972, 76033] },
        ],
      },
      balanceSheet: { labels: [], data: [] },
      cashFlow: { labels: [], data: [] },
    },
    ratios: [],
    dividends: []
  },
  AMZN: {
    ticker: 'AMZN',
    companyName: 'Amazon.com, Inc.',
    price: 183.63,
    changePercent: -0.11,
    marketCap: 1910000000000,
    peRatio: 51.9,
    pegRatio: 1.3,
    psRatio: 3.1,
    epsGrowth: 224.0,
    dividendYield: 0.0,
    payoutRatio: 0.0,
    businessSummary: 'Amazon.com, Inc. ดำเนินธุรกิจค้าปลีกออนไลน์และให้บริการคลาวด์คอมพิวติ้ง บริษัทนำเสนอสินค้าและเนื้อหาที่หลากหลายซึ่งซื้อทางกายภาพและดิจิทัลผ่านเว็บไซต์และอุปกรณ์มือถือ',
    priceHistory: [],
     financials: {
      incomeStatement: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'รายได้', values: [574785, 513983, 469822] },
          { metric: 'กำไรขั้นต้น', values: [270007, 227986, 203434] },
          { metric: 'กำไรจากการดำเนินงาน', values: [36852, 12248, 24879] },
          { metric: 'กำไรสุทธิ', values: [30425, -2722, 33364] },
        ],
      },
      balanceSheet: { labels: [], data: [] },
      cashFlow: { labels: [], data: [] },
    },
    ratios: [],
    dividends: []
  },
  TSLA: {
    ticker: 'TSLA',
    companyName: 'Tesla, Inc.',
    price: 184.86,
    changePercent: 0.83,
    marketCap: 590000000000,
    peRatio: 42.5,
    pegRatio: 1.8,
    psRatio: 5.9,
    epsGrowth: -55.0,
    dividendYield: 0.0,
    payoutRatio: 0.0,
    businessSummary: 'Tesla, Inc. ออกแบบ พัฒนา ผลิต และจำหน่ายรถยนต์ไฟฟ้าและระบบผลิตและจัดเก็บพลังงานที่ยั่งยืน บริษัทดำเนินงานผ่านสองส่วน: ยานยนต์ และการผลิตและจัดเก็บพลังงาน',
    priceHistory: [],
    financials: {
      incomeStatement: {
        labels: ['2023', '2022', '2021'],
        data: [
          { metric: 'รายได้', values: [96773, 81462, 53823] },
          { metric: 'กำไรขั้นต้น', values: [17660, 20853, 13606] },
          { metric: 'กำไรจากการดำเนินงาน', values: [8891, 13656, 6523] },
          { metric: 'กำไรสุทธิ', values: [14997, 12556, 5519] },
        ],
      },
      balanceSheet: { labels: [], data: [] },
      cashFlow: { labels: [], data: [] },
    },
    ratios: [],
    dividends: []
  },
};

export const mockWatchlist: WatchlistItem[] = [
  {
    ticker: 'AAPL',
    companyName: 'Apple Inc.',
    price: 195.89,
    changePercent: 1.24,
    peRatio: 31.5,
    pegRatio: 2.5,
    psRatio: 7.8,
    revenueGrowthYoY: 2.8,
    netIncomeGrowthYoY: 12.5,
  },
  {
    ticker: 'MSFT',
    companyName: 'Microsoft Corporation',
    price: 420.55,
    changePercent: -0.55,
    peRatio: 37.1,
    pegRatio: 2.1,
    psRatio: 13.9,
    revenueGrowthYoY: 17.0,
    netIncomeGrowthYoY: 20.0,
  },
  {
    ticker: 'GOOGL',
    companyName: 'Alphabet Inc.',
    price: 175.61,
    changePercent: 2.15,
    peRatio: 26.8,
    pegRatio: 1.5,
    psRatio: 6.9,
    revenueGrowthYoY: 15.0,
    netIncomeGrowthYoY: 57.0,
  },
  {
    ticker: 'AMZN',
    companyName: 'Amazon.com, Inc.',
    price: 183.63,
    changePercent: -0.11,
    peRatio: 51.9,
    pegRatio: 1.3,
    psRatio: 3.1,
    revenueGrowthYoY: 13.0,
    netIncomeGrowthYoY: 224.0,
  },
  {
    ticker: 'TSLA',
    companyName: 'Tesla, Inc.',
    price: 184.86,
    changePercent: 0.83,
    peRatio: 42.5,
    pegRatio: 1.8,
    psRatio: 5.9,
    revenueGrowthYoY: -9.0,
    netIncomeGrowthYoY: -55.0,
  },
];

export const getStockData = async (ticker: string): Promise<Stock | null> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const upperTicker = ticker.toUpperCase();
  if (mockStockData[upperTicker]) {
    return Promise.resolve(mockStockData[upperTicker]);
  }
  return Promise.resolve(null);
}

export const getWatchlist = async (): Promise<WatchlistItem[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  return Promise.resolve(mockWatchlist);
}

export const searchStocks = async (query: string): Promise<StockSearchResult[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    if (!query) {
        return Promise.resolve([]);
    }

    const lowerCaseQuery = query.toLowerCase();
    const results = Object.values(mockStockData)
        .filter(stock => 
            stock.ticker.toLowerCase().includes(lowerCaseQuery) || 
            stock.companyName.toLowerCase().includes(lowerCaseQuery)
        )
        .map(stock => ({
            ticker: stock.ticker,
            companyName: stock.companyName
        }));
    
    return Promise.resolve(results);
};
