// Property service: static catalog data, labels and filtering logic
import { state } from './store.js';

const PROPERTIES = [
  {
    id: 1, title: 'ویلای مدرن در نیاوران', location: 'تهران، نیاوران', type: 'villa', deal: 'buy',
    price: '۸۵ میلیارد تومان', priceNum: 85, area: 450, beds: 4, baths: 4, parking: 3,
    status: 'فروش فوری', region: 'niavaran',
    img: '../assets/p1.webp',
    gallery: [
      '../assets/p1.webp',
      '../assets/p1.webp',
      '../assets/p1.webp'
    ],
    desc: 'ویلایی ۴۵۰ متری با معماری معاصر، استخر اختصاصی، باغ خصوصی و نمای پانوراما. متریال‌های ایتالیایی و سیستم هوشمند.'
  },
  {
    id: 2, title: 'پنت‌هاوس زعفرانیه', location: 'تهران، زعفرانیه', type: 'penthouse', deal: 'buy',
    price: '۱۸۰ میلیارد تومان', priceNum: 180, area: 620, beds: 5, baths: 6, parking: 3,
    status: 'پیش‌فروش', region: 'zafaranieh',
    img: '../assets/p2.webp',
    gallery: [
      '../assets/p1.webp',
      '../assets/p1.webp'
    ],
    desc: 'پنت‌هاوس ۶۲۰ متری با تراس‌های پانوراما، استخر اختصاصی و منظره ۳۶۰ درجه شهر. معماری مینیمال و متریال ایتالیایی.'
  },
  {
    id: 3, title: 'آپارتمان لوکس ونک', location: 'تهران، ونک', type: 'apartment', deal: 'rent',
    price: '۱۲۰ میلیون / ماه', priceNum: 0.12, area: 220, beds: 3, baths: 2, parking: 2,
    status: 'اجاره فوری', region: 'vanak',
    img: '../assets/p3.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'آپارتمان ۲۲۰ متری با دید کامل شهر، لابی هتلینگ و امکانات کامل. مناسب خانواده‌های خاص.'
  },
  {
    id: 4, title: 'ویلای باغ در لواسان', location: 'لواسان، رودبار قصران', type: 'villa', deal: 'buy',
    price: '۶۵ میلیارد تومان', priceNum: 65, area: 1200, beds: 6, baths: 5, parking: 4,
    status: 'فروش', region: 'lavasan',
    img: '../assets/p4.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'ویلایی باغی ۱۲۰۰ متری با چشم‌انداز کوهستان، استخر، زمین تنیس و باغ میوه. حریم کامل.'
  },
  {
    id: 5, title: 'واحد تجاری پاسداران', location: 'تهران، پاسداران', type: 'commercial', deal: 'buy',
    price: '۴۲ میلیارد تومان', priceNum: 42, area: 380, beds: 0, baths: 2, parking: 6,
    status: 'فروش', region: 'pasdaran',
    img: '../assets/p5.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'واحد تجاری ۳۸۰ متری با نمای شیشه‌ای، پارکینگ اختصاصی و موقعیت عالی برای برندینگ.'
  },
  {
    id: 6, title: 'زمین سرمایه‌گذاری لواسان', location: 'لواسان', type: 'land', deal: 'buy',
    price: '۲۸ میلیارد تومان', priceNum: 28, area: 2000, beds: 0, baths: 0, parking: 0,
    status: 'فرصت', region: 'lavasan',
    img: '../assets/p6.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'زمین ۲۰۰۰ متری با سند تک‌برگ، چشم‌انداز دره و دسترسی آسان به جاده. مناسب ویلاسازی.'
  },
  {
    id: 7, title: 'آپارتمان پاسداران', location: 'تهران، پاسداران', type: 'apartment', deal: 'buy',
    price: '۳۸ میلیارد تومان', priceNum: 38, area: 195, beds: 3, baths: 2, parking: 1,
    status: 'فروش', region: 'pasdaran',
    img: '../assets/p8.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'آپارتمان ۱۹۵ متری نوساز با تراس بزرگ و کیفیت ساخت بالا.'
  },
  {
    id: 8, title: 'ویلای مدرن زعفرانیه', location: 'تهران، زعفرانیه', type: 'villa', deal: 'rent',
    price: '۲۵۰ میلیون / ماه', priceNum: 0.25, area: 520, beds: 4, baths: 4, parking: 2,
    status: 'اجاره', region: 'zafaranieh',
    img: '../assets/p1.webp',
    gallery: ['../assets/p1.webp'],
    desc: 'ویلای مدرن ۵۲۰ متری با استخر سرپوشیده و حیاط بزرگ. اجاره بلندمدت.'
  }
];
const TYPE_LABELS = {
  apartment: 'آپارتمان', villa: 'ویلا', land: 'زمین', commercial: 'تجاری', penthouse: 'پنت‌هاوس'
};
const DEAL_LABELS = { buy: 'خرید', rent: 'اجاره' };

function applyFilters() {
  const f = state.filters;
  return PROPERTIES.filter(p => {
    if (f.deal !== 'all' && p.deal !== f.deal) return false;
    if (f.type !== 'all' && p.type !== f.type) return false;
    if (f.region !== 'all' && p.region !== f.region) return false;
    if (f.beds !== 'all') {
      const b = parseInt(f.beds);
      if (b === 4) { if (p.beds < 4) return false; }
      else if (p.beds !== b) return false;
    }
    if (f.min && p.priceNum < parseFloat(f.min)) return false;
    if (f.max && p.priceNum > parseFloat(f.max)) return false;
    return true;
  });
}

export { PROPERTIES, TYPE_LABELS, DEAL_LABELS, applyFilters };
