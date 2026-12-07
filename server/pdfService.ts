import PDFDocument from 'pdfkit';
import type { SafeUser } from './auth';

export interface CropRow {
  id: number;
  slug: string;
  name: string;
  scientific_name: string;
  category: string;
  season: string;
  soil_type: string;
  water_requirement: string;
  growth_duration_days: string;
  optimal_n: string;
  optimal_p: string;
  optimal_k: string;
  optimal_temp: string;
  optimal_humidity: string;
  optimal_ph: string;
  optimal_rainfall: string;
  expected_yield: string;
  description: string;
  fertilizer_tips: string;
  image_url: string;
}

export interface RecommendationPdfInput {
  id: number;
  predicted_crop: string;
  confidence: number;
  top_predictions: { crop: string; confidence: number }[];
  model_version: string;
  created_at: string;
  parameters: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    temperature: number;
    humidity: number;
    ph: number;
    rainfall: number;
    soil_note: string | null;
  };
}

export function buildRecommendationPdfBuffer(
  record: RecommendationPdfInput,
  owner: SafeUser,
  cropDetails?: CropRow,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header band
    doc.rect(0, 0, doc.page.width, 84).fill('#14532d');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(20).text('FieldMind Advisory Report', 48, 26);
    doc
      .fillColor('#bbf7d0')
      .font('Helvetica')
      .fontSize(10)
      .text(`Record #${record.id}  |  Generated ${new Date(record.created_at).toUTCString()}`, 48, 52);

    doc.moveDown(2.2);
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(11).text('Farmer & Field Context', 48);
    doc.moveDown(0.3);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#334155')
      .text(`Farmer: ${owner.full_name} (${owner.email})`)
      .text(`Location: ${owner.location || 'Not specified'}  |  Farm Size: ${owner.farm_size_acres ?? 'N/A'} acres`)
      .text(`Plot Note: ${record.parameters.soil_note || 'None provided'}`);

    // Primary Result box
    doc.moveDown(1);
    const boxY = doc.y;
    doc.roundedRect(48, boxY, doc.page.width - 96, 68, 6).fillAndStroke('#eef7f1', '#b0d9c2');
    doc
      .fillColor('#14532d')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('PRIMARY RECOMMENDED CROP', 64, boxY + 12);
    doc
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(record.predicted_crop.toUpperCase(), 64, boxY + 28);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#166534')
      .text(`Confidence: ${(record.confidence * 100).toFixed(2)}%   |   Model: ${record.model_version}`, 64, boxY + 52);

    doc.y = boxY + 84;

    // Top-3 predictions
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text('Top-3 Model Probability Ranking', 48);
    doc.moveDown(0.4);
    record.top_predictions.forEach((p, idx) => {
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#1e293b')
        .text(`#${idx + 1}  ${p.crop.charAt(0).toUpperCase() + p.crop.slice(1)}  —  ${(p.confidence * 100).toFixed(2)}%`, 56);
    });

    doc.moveDown(1);
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text('Submitted Soil & Climatic Parameters', 48);
    doc.moveDown(0.4);

    const paramRows: [string, string][] = [
      ['Nitrogen (N)', `${record.parameters.nitrogen} kg/ha`],
      ['Phosphorus (P)', `${record.parameters.phosphorus} kg/ha`],
      ['Potassium (K)', `${record.parameters.potassium} kg/ha`],
      ['Ambient Temperature', `${record.parameters.temperature} °C`],
      ['Relative Humidity', `${record.parameters.humidity} %`],
      ['Soil pH', `${record.parameters.ph}`],
      ['Seasonal Rainfall', `${record.parameters.rainfall} mm`],
    ];

    paramRows.forEach(([label, val]) => {
      const y = doc.y;
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#334155').text(label, 56, y, { width: 200 });
      doc.font('Helvetica').fontSize(10).fillColor('#0f172a').text(val, 270, y);
      doc.moveDown(0.35);
    });

    if (cropDetails) {
      doc.moveDown(0.8);
      doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text(`Agronomic Profile: ${cropDetails.name}`, 48);
      doc.moveDown(0.35);
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#334155')
        .text(`Scientific Name: ${cropDetails.scientific_name}   |   Season: ${cropDetails.season}`)
        .text(`Water Need: ${cropDetails.water_requirement}   |   Expected Yield: ${cropDetails.expected_yield}`)
        .moveDown(0.3)
        .text(`Overview: ${cropDetails.description}`)
        .moveDown(0.3)
        .text(`Fertilizer Guidance: ${cropDetails.fertilizer_tips}`);
    }

    doc.end();
  });
}

export function buildAdminSummaryPdfBuffer(
  stats: {
    total_users: number;
    total_farmers: number;
    total_crops: number;
    total_recommendations: number;
    average_confidence: number;
  },
  cropDistribution: { crop: string; count: number; avg_confidence: number }[],
  recentRecords: {
    id: number;
    farmer_name: string;
    predicted_crop: string;
    confidence: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    created_at: string;
  }[],
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.rect(0, 0, doc.page.width, 84).fill('#14532d');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(20).text('FieldMind Executive System Report', 48, 26);
    doc
      .fillColor('#bbf7d0')
      .font('Helvetica')
      .fontSize(10)
      .text(`Generated ${new Date().toUTCString()}`, 48, 52);

    doc.moveDown(2.2);
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text('Platform Summary Metrics', 48);
    doc.moveDown(0.4);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#334155')
      .text(`Total Registered Users: ${stats.total_users} (${stats.total_farmers} Farmers)`)
      .text(`Cataloged Crops: ${stats.total_crops}`)
      .text(`Total ML Recommendations Logged: ${stats.total_recommendations}`)
      .text(`Mean Model Confidence: ${(stats.average_confidence * 100).toFixed(2)}%`);

    doc.moveDown(1);
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text('Recommended Crop Distribution', 48);
    doc.moveDown(0.4);
    if (cropDistribution.length === 0) {
      doc.font('Helvetica').fontSize(10).fillColor('#64748b').text('No recommendation records found.', 56);
    } else {
      cropDistribution.forEach((item) => {
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#1e293b')
          .text(
            `${item.crop.charAt(0).toUpperCase() + item.crop.slice(1)}: ${item.count} recommendations (Avg conf: ${(
              item.avg_confidence * 100
            ).toFixed(1)}%)`,
            56,
          );
      });
    }

    doc.moveDown(1);
    doc.fillColor('#111c14').font('Helvetica-Bold').fontSize(12).text('Recent Recommendation Records', 48);
    doc.moveDown(0.4);
    recentRecords.slice(0, 20).forEach((r) => {
      doc
        .font('Helvetica')
        .fontSize(9.5)
        .fillColor('#334155')
        .text(
          `#${r.id}  |  ${r.farmer_name}  |  ${r.predicted_crop.toUpperCase()} (${(r.confidence * 100).toFixed(
            1,
          )}%)  |  NPK ${r.nitrogen}/${r.phosphorus}/${r.potassium}  |  pH ${r.ph}  |  ${r.created_at.slice(0, 10)}`,
          52,
        );
    });

    doc.end();
  });
}
