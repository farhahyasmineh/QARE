import {
  Complaint,
  ComplaintCategory,
  MonitoringRecord,
  Sentiment,
} from '../types';

export interface SentimentBreakdown {
  total: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  positivePct: number;
  negativePct: number;
  neutralPct: number;
}

/**
 * Computes Sentiment Percentage = (Number of Sentiment Records / Total Mentions) * 100%
 * Adjusts rounding residue on the largest bucket so Positive + Negative + Neutral === 100%
 * whenever Total Mentions > 0.
 */
export function calculateSentimentBreakdown(
  records: MonitoringRecord[]
): SentimentBreakdown {
  const total = records.length;
  if (total === 0) {
    return {
      total: 0,
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      positivePct: 0,
      negativePct: 0,
      neutralPct: 0,
    };
  }

  const positiveCount = records.filter((r) => r.sentiment === 'Positive').length;
  const negativeCount = records.filter((r) => r.sentiment === 'Negative').length;
  const neutralCount = records.filter((r) => r.sentiment === 'Neutral').length;

  const rawPos = (positiveCount / total) * 100;
  const rawNeg = (negativeCount / total) * 100;
  const rawNeu = (neutralCount / total) * 100;

  let positivePct = Math.round(rawPos);
  let negativePct = Math.round(rawNeg);
  let neutralPct = Math.round(rawNeu);

  const sum = positivePct + negativePct + neutralPct;
  if (sum !== 100) {
    const diff = 100 - sum;
    if (positiveCount >= negativeCount && positiveCount >= neutralCount) {
      positivePct += diff;
    } else if (negativeCount >= positiveCount && negativeCount >= neutralCount) {
      negativePct += diff;
    } else {
      neutralPct += diff;
    }
  }

  return {
    total,
    positiveCount,
    negativeCount,
    neutralCount,
    positivePct,
    negativePct,
    neutralPct,
  };
}

const POSITIVE_WORDS = [
  'memuaskan',
  'bagus',
  'cepat',
  'fast',
  'ramah',
  'enak',
  'nyaman',
  'suka',
  'mantap',
  'keren',
  'rekomendasi',
  'love',
  'great',
  'good',
  'awesome',
  'helpful',
  'smooth',
  'worth',
  'quality',
  'berkualitas',
  'puas',
  'terbaik',
];

const NEGATIVE_WORDS = [
  'lambat',
  'rusak',
  'kecewa',
  'jelek',
  'mahal',
  'parah',
  'error',
  'gagal',
  'bocor',
  'terlambat',
  'slow',
  'broken',
  'damaged',
  'delay',
  'late',
  'bad',
  'worst',
  'terrible',
  'rude',
  'refund',
  'komplain',
  'masalah',
  'bug',
  'crash',
  'kasar',
  'antri',
  'lama',
];

/**
 * Simple deterministic keyword-based sentiment suggestion helper.
 */
export function suggestSentimentFromText(text: string, keyword: string): Sentiment {
  const combined = `${text} ${keyword}`.toLowerCase();
  let posHits = 0;
  let negHits = 0;

  for (const w of POSITIVE_WORDS) {
    if (combined.includes(w)) posHits++;
  }
  for (const w of NEGATIVE_WORDS) {
    if (combined.includes(w)) negHits++;
  }

  if (negHits > posHits) return 'Negative';
  if (posHits > negHits) return 'Positive';
  return 'Neutral';
}

export interface TrendingKeywordItem {
  keyword: string;
  count: number;
  dominantSentiment: Sentiment;
}

export function extractTrendingKeywords(
  records: MonitoringRecord[],
  limit = 8
): TrendingKeywordItem[] {
  const map = new Map<
    string,
    { count: number; pos: number; neg: number; neu: number; display: string }
  >();

  for (const r of records) {
    const clean = r.keyword.trim().replace(/^#/, '');
    if (!clean) continue;
    const key = clean.toLowerCase();
    const existing = map.get(key) || {
      count: 0,
      pos: 0,
      neg: 0,
      neu: 0,
      display: clean,
    };
    existing.count += 1;
    if (r.sentiment === 'Positive') existing.pos += 1;
    else if (r.sentiment === 'Negative') existing.neg += 1;
    else existing.neu += 1;
    map.set(key, existing);
  }

  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((item) => {
      let dominantSentiment: Sentiment = 'Neutral';
      if (item.neg >= item.pos && item.neg >= item.neu && item.neg > 0) {
        dominantSentiment = 'Negative';
      } else if (item.pos >= item.neg && item.pos >= item.neu && item.pos > 0) {
        dominantSentiment = 'Positive';
      }
      return {
        keyword: item.display,
        count: item.count,
        dominantSentiment,
      };
    });
}

export interface PossibleCauseEstimate {
  id: string;
  titleEn: string;
  titleId: string;
  descEn: string;
  descId: string;
  percentage: number;
  iconType: 'staff' | 'clock' | 'gear' | 'box' | 'card' | 'globe';
}

export interface CategoryAnalysis {
  category: ComplaintCategory;
  count: number;
  percentage: number;
  possibleCauses: PossibleCauseEstimate[];
  recommendationsEn: string[];
  recommendationsId: string[];
}

const CATEGORY_KNOWLEDGE_BASE: Record<
  ComplaintCategory,
  {
    causes: PossibleCauseEstimate[];
    recommendationsEn: string[];
    recommendationsId: string[];
  }
> = {
  'Customer Service': {
    causes: [
      {
        id: 'cs-1',
        titleEn: 'Staff Shortage (Estimated)',
        titleId: 'Kekurangan Staff (Estimasi)',
        descEn: 'Support staff capacity may be lower than peak customer inquiry volume',
        descId: 'Jumlah staff berpotensi tidak sebanding dengan volume pelanggan',
        percentage: 35,
        iconType: 'staff',
      },
      {
        id: 'cs-2',
        titleEn: 'Long Waiting Time (Estimated)',
        titleId: 'Waktu Tunggu Tinggi (Estimasi)',
        descEn: 'Response or order handling queues may be taking longer than expected',
        descId: 'Proses pelayanan berpotensi memakan waktu terlalu lama',
        percentage: 40,
        iconType: 'clock',
      },
      {
        id: 'cs-3',
        titleEn: 'Operational Workflow Bottleneck (Estimated)',
        titleId: 'Sistem Operasional (Estimasi)',
        descEn: 'Ticket routing or escalation handoffs may be inefficient',
        descId: 'Alur kerja dan eskalasi keluhan berpotensi kurang efisien',
        percentage: 25,
        iconType: 'gear',
      },
    ],
    recommendationsEn: [
      'Evaluate operational and customer support staffing levels during peak hours',
      'Streamline response templates and escalation workflows to speed up service',
      'Establish clear SLA response targets and refresh service quality standards',
    ],
    recommendationsId: [
      'Evaluasi jumlah staff operasional dan layanan pelanggan pada jam sibuk',
      'Percepat proses pelayanan dengan template respons dan eskalasi terstruktur',
      'Tingkatkan standar pelayanan serta target waktu tanggap (SLA)',
    ],
  },
  'Product Quality': {
    causes: [
      {
        id: 'pq-1',
        titleEn: 'Inconsistent Quality Control (Estimated)',
        titleId: 'Kontrol Kualitas Kurang Konsisten (Estimasi)',
        descEn: 'Batch inspection checks may be missing defective items before dispatch',
        descId: 'Pemeriksaan batch berpotensi melewatkan produk cacat sebelum dikirim',
        percentage: 45,
        iconType: 'box',
      },
      {
        id: 'pq-2',
        titleEn: 'Packaging Vulnerability (Estimated)',
        titleId: 'Ketahanan Kemasan (Estimasi)',
        descEn: 'Protective packaging may not sufficiently shield items in transit',
        descId: 'Kemasan pelindung berpotensi kurang aman saat distribusi',
        percentage: 35,
        iconType: 'gear',
      },
      {
        id: 'pq-3',
        titleEn: 'Raw Material / Supplier Variance (Estimated)',
        titleId: 'Variasi Bahan Baku / Supplier (Estimasi)',
        descEn: 'Component or ingredient consistency may vary across supplier lots',
        descId: 'Konsistensi bahan baku antar batch berpotensi mengalami perbedaan',
        percentage: 20,
        iconType: 'staff',
      },
    ],
    recommendationsEn: [
      'Audit pre-shipment quality control checklists for affected batches',
      'Upgrade protective packaging materials for fragile or perishable goods',
      'Introduce fast-track replacement or refund policy for verified defects',
    ],
    recommendationsId: [
      'Audit daftar periksa kontrol kualitas sebelum pengiriman pada batch terkait',
      'Tingkatkan kualitas kemasan pelindung untuk produk rentan rusak',
      'Sediakan jalur penggantian atau pengembalian dana cepat untuk produk cacat',
    ],
  },
  Delivery: {
    causes: [
      {
        id: 'del-1',
        titleEn: 'Courier Transit Delays (Estimated)',
        titleId: 'Keterlambatan Kurir (Estimasi)',
        descEn: 'Third-party logistics hubs may experience congestion or route delays',
        descId: 'Ekspedisi pihak ketiga berpotensi mengalami kepadatan pengiriman',
        percentage: 50,
        iconType: 'clock',
      },
      {
        id: 'del-2',
        titleEn: 'Warehouse Dispatch Lag (Estimated)',
        titleId: 'Keterlambatan Pengemasan Gudang (Estimasi)',
        descEn: 'Cut-off times between order confirmation and handover may be slow',
        descId: 'Proses serah terima paket dari gudang ke kurir berpotensi terlambat',
        percentage: 30,
        iconType: 'box',
      },
      {
        id: 'del-3',
        titleEn: 'Tracking Sync Gaps (Estimated)',
        titleId: 'Sinkronisasi Resi Terlambat (Estimasi)',
        descEn: 'Customers may lack timely tracking updates during transit',
        descId: 'Pelanggan berpotensi kurang mendapat pembaruan status pengiriman',
        percentage: 20,
        iconType: 'globe',
      },
    ],
    recommendationsEn: [
      'Review courier SLA performance and diversify backup logistics partners',
      'Move daily warehouse dispatch cut-off earlier for same-day handover',
      'Send proactive tracking notifications when shipments face transit delays',
    ],
    recommendationsId: [
      'Evaluasi performa SLA mitra ekspedisi dan siapkan opsi kurir cadangan',
      'Percepat batas waktu pengemasan harian agar paket diserahkan lebih awal',
      'Kirim notifikasi proaktif jika status pengiriman mengalami kendala',
    ],
  },
  Payment: {
    causes: [
      {
        id: 'pay-1',
        titleEn: 'Payment Gateway Timeout (Estimated)',
        titleId: 'Gangguan Payment Gateway (Estimasi)',
        descEn: 'Temporary payment verification timeouts may fail transactions',
        descId: 'Verifikasi pembayaran pihak ketiga berpotensi mengalami timeout',
        percentage: 45,
        iconType: 'card',
      },
      {
        id: 'pay-2',
        titleEn: 'Refund Processing Delay (Estimated)',
        titleId: 'Proses Refund Lama (Estimasi)',
        descEn: 'Manual finance reconciliation may delay customer refund settlements',
        descId: 'Rekonsiliasi manual berpotensi memperlambat pencairan dana refund',
        percentage: 35,
        iconType: 'clock',
      },
      {
        id: 'pay-3',
        titleEn: 'Unclear Fee / Promo Terms (Estimated)',
        titleId: 'Informasi Biaya / Promo Kurang Jelas (Estimasi)',
        descEn: 'Checkout totals or promo conditions may cause billing confusion',
        descId: 'Ketentuan promo atau biaya admin berpotensi menimbulkan salah paham',
        percentage: 20,
        iconType: 'gear',
      },
    ],
    recommendationsEn: [
      'Add fallback payment methods and monitor payment gateway error logs',
      'Publish clear refund timelines and automate status updates to customers',
      'Display itemized checkout costs and promo eligibility upfront',
    ],
    recommendationsId: [
      'Sediakan metode pembayaran alternatif dan pantau log error gateway',
      'Perjelas estimasi waktu refund dan kirim pembaruan status otomatis',
      'Tampilkan rincian biaya dan syarat promo secara transparan saat checkout',
    ],
  },
  'Operational Issues': {
    causes: [
      {
        id: 'op-1',
        titleEn: 'Workflow Coordination Gap (Estimated)',
        titleId: 'Koordinasi Alur Kerja (Estimasi)',
        descEn: 'Handoffs between front-desk, kitchen/warehouse, and support may stall',
        descId: 'Koordinasi antar tim operasional lapangan berpotensi kurang sinkron',
        percentage: 40,
        iconType: 'gear',
      },
      {
        id: 'op-2',
        titleEn: 'Peak-Hour Capacity Overload (Estimated)',
        titleId: 'Kapasitas Jam Sibuk Terlampaui (Estimasi)',
        descEn: 'Sudden demand spikes may exceed daily operational capacity',
        descId: 'Lonjakan permintaan berpotensi melampaui kapasitas operasional harian',
        percentage: 35,
        iconType: 'staff',
      },
      {
        id: 'op-3',
        titleEn: 'Outdated SOP Compliance (Estimated)',
        titleId: 'Kepatuhan SOP Operasional (Estimasi)',
        descEn: 'Standard operating procedures may vary across shifts or branches',
        descId: 'Penerapan SOP antar shift atau cabang berpotensi belum seragam',
        percentage: 25,
        iconType: 'clock',
      },
    ],
    recommendationsEn: [
      'Standardize daily SOP checklists across all operational shifts and branches',
      'Implement dynamic shift scheduling aligned with peak order hours',
      'Hold weekly operational post-mortems on recurring bottlenecks',
    ],
    recommendationsId: [
      'Standardisasi checklist SOP harian di seluruh shift dan cabang operasional',
      'Atur penjadwalan shift dinamis mengikuti jam lonjakan pesanan',
      'Lakukan evaluasi mingguan terhadap hambatan operasional yang berulang',
    ],
  },
  'Website or Application': {
    causes: [
      {
        id: 'web-1',
        titleEn: 'Checkout / Form Bugs (Estimated)',
        titleId: 'Bug Halaman Checkout / Formulir (Estimasi)',
        descEn: 'Client-side validation or session issues may interrupt user actions',
        descId: 'Validasi formulir atau sesi login berpotensi mengalami kendala teknis',
        percentage: 45,
        iconType: 'globe',
      },
      {
        id: 'web-2',
        titleEn: 'Slow Page Load / Server Latency (Estimated)',
        titleId: 'Waktu Muat Lambat (Estimasi)',
        descEn: 'Unoptimized assets or traffic spikes may degrade responsiveness',
        descId: 'Lonjakan trafik atau aset berat berpotensi memperlambat aplikasi',
        percentage: 35,
        iconType: 'clock',
      },
      {
        id: 'web-3',
        titleEn: 'Confusing Navigation Flow (Estimated)',
        titleId: 'Alur Navigasi Kurang Intuitif (Estimasi)',
        descEn: 'Users may struggle to find key actions on mobile screens',
        descId: 'Pengguna berpotensi kesulitan menemukan fitur utama pada layar ponsel',
        percentage: 20,
        iconType: 'gear',
      },
    ],
    recommendationsEn: [
      'Run cross-browser and mobile QA tests on checkout and login journeys',
      'Optimize image payloads and monitor API latency during campaigns',
      'Simplify primary navigation labels and error recovery messages',
    ],
    recommendationsId: [
      'Lakukan pengujian QA lintas perangkat pada alur login dan checkout',
      'Optimalkan ukuran aset dan pantau latensi server saat kampanye berlangsung',
      'Sederhanakan navigasi utama serta pesan panduan saat terjadi error',
    ],
  },
  'Other Complaints': {
    causes: [
      {
        id: 'oth-1',
        titleEn: 'Expectation vs Communication Gap (Estimated)',
        titleId: 'Kesenjangan Ekspektasi & Informasi (Estimasi)',
        descEn: 'Product or policy descriptions may differ from customer assumptions',
        descId: 'Informasi produk atau kebijakan berpotensi ditafsirkan berbeda',
        percentage: 45,
        iconType: 'staff',
      },
      {
        id: 'oth-2',
        titleEn: 'Unclassified Feedback Patterns (Estimated)',
        titleId: 'Masukan Spesifik Baru (Estimasi)',
        descEn: 'Emerging issues may not fit standard complaint categories yet',
        descId: 'Kendala baru berpotensi muncul di luar kategori keluhan standar',
        percentage: 35,
        iconType: 'gear',
      },
      {
        id: 'oth-3',
        titleEn: 'External Situational Factors (Estimated)',
        titleId: 'Faktor Eksternal (Estimasi)',
        descEn: 'Weather, events, or third-party disruptions may affect experience',
        descId: 'Faktor cuaca atau kendala mitra eksternal berpotensi memengaruhi layanan',
        percentage: 20,
        iconType: 'globe',
      },
    ],
    recommendationsEn: [
      'Review miscellaneous complaint logs weekly to spot emerging patterns',
      'Clarify product FAQs and policy disclosures on official channels',
      'Follow up individually with affected customers to capture full context',
    ],
    recommendationsId: [
      'Tinjau laporan keluhan lain-lain setiap minggu untuk mendeteksi pola baru',
      'Perjelas FAQ produk dan kebijakan layanan pada kanal resmi brand',
      'Hubungi pelanggan terkait secara personal untuk memahami konteks kendala',
    ],
  },
};

export function analyzeComplaints(complaints: Complaint[]): {
  totalComplaints: number;
  dominant: CategoryAnalysis | null;
  categories: CategoryAnalysis[];
  topKeywords: { keyword: string; count: number }[];
} {
  const totalComplaints = complaints.length;
  if (totalComplaints === 0) {
    return {
      totalComplaints: 0,
      dominant: null,
      categories: [],
      topKeywords: [],
    };
  }

  const countMap = new Map<ComplaintCategory, number>();
  const kwMap = new Map<string, { display: string; count: number }>();

  for (const c of complaints) {
    countMap.set(c.category, (countMap.get(c.category) || 0) + 1);
    const kw = c.keyword.trim();
    if (kw) {
      const k = kw.toLowerCase();
      const prev = kwMap.get(k) || { display: kw, count: 0 };
      prev.count += 1;
      kwMap.set(k, prev);
    }
  }

  const categories: CategoryAnalysis[] = Array.from(countMap.entries())
    .map(([category, count]) => {
      const kb = CATEGORY_KNOWLEDGE_BASE[category];
      return {
        category,
        count,
        percentage: Math.round((count / totalComplaints) * 100),
        possibleCauses: kb.causes,
        recommendationsEn: kb.recommendationsEn,
        recommendationsId: kb.recommendationsId,
      };
    })
    .sort((a, b) => b.count - a.count);

  const topKeywords = Array.from(kwMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((k) => ({ keyword: k.display, count: k.count }));

  return {
    totalComplaints,
    dominant: categories[0] || null,
    categories,
    topKeywords,
  };
}
