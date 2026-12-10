// Names are presentation labels. Membership uses the 22 Arab League countries.
export const countries = {
  DZA: ['الجزائر','Algeria'], BHR: ['البحرين','Bahrain'], COM: ['جزر القمر','Comoros'],
  DJI: ['جيبوتي','Djibouti'], EGY: ['مصر','Egypt'], IRQ: ['العراق','Iraq'],
  JOR: ['الأردن','Jordan'], KWT: ['الكويت','Kuwait'], LBN: ['لبنان','Lebanon'],
  LBY: ['ليبيا','Libya'], MRT: ['موريتانيا','Mauritania'], MAR: ['المغرب','Morocco'],
  OMN: ['عُمان','Oman'], PSE: ['فلسطين','Palestine'], QAT: ['قطر','Qatar'],
  SAU: ['السعودية','Saudi Arabia'], SOM: ['الصومال','Somalia'], SDN: ['السودان','Sudan'],
  SYR: ['سوريا','Syria'], TUN: ['تونس','Tunisia'], ARE: ['الإمارات','United Arab Emirates'],
  YEM: ['اليمن','Yemen'],
};
const upstream = 'https://data.worldbank.org/indicator/';
export const sources = [
  {
    id: 'population', code: 'SP.POP.TOTL', unit: 'people',
    ar: 'إجمالي السكان', en: 'Total population',
    descriptionAr: 'عدد السكان المقيمين وفق تقديرات البنك الدولي.',
    descriptionEn: 'Resident population totals as reported by the World Bank.',
    origin: upstream + 'SP.POP.TOTL', mirror: 'https://raw.githubusercontent.com/datasets/population/main/data/population.csv',
  },
  {
    id: 'gdp', code: 'NY.GDP.MKTP.CD', unit: 'USD',
    ar: 'الناتج المحلي الإجمالي', en: 'Gross domestic product',
    descriptionAr: 'الناتج المحلي الإجمالي بالدولار الأمريكي الجاري، من غير ضبط للتضخم.',
    descriptionEn: 'Gross domestic product in current US dollars, with no inflation adjustment.',
    origin: upstream + 'NY.GDP.MKTP.CD', mirror: 'https://raw.githubusercontent.com/datasets/gdp/main/data/gdp.csv',
  },
  {
    id: 'gdp-per-person', unit: 'USD/person',
    ar: 'الناتج المحلي للفرد', en: 'GDP per capita',
    descriptionAr: 'ناتج قسمة الناتج المحلي على السكان لنفس الدولة والسنة.',
    descriptionEn: 'Derived by dividing GDP by population for the same country and year.',
    origin: upstream + 'NY.GDP.PCAP.CD', derivedFrom: ['gdp','population'],
  },
];
