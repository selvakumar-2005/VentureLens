import PDFDocument from "pdfkit";

export function streamValidationReport(result, res) {
  const doc = new PDFDocument({ margin: 48, size: "A4" });
  const filename = `venturelens-${result.id}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  doc.pipe(res);

  heading(doc, "VentureLens Validation Report", 22);
  doc.fontSize(10).fillColor("#64748b").text(new Date(result.createdAt).toLocaleString());
  spacer(doc, 16);

  section(doc, "Executive Summary");
  doc.fillColor("#111827").fontSize(11).text(result.idea);
  spacer(doc, 8);
  doc.text(`Validation Score: ${result.scores.validation}/100`);
  doc.text(`Novelty Score: ${result.scores.novelty}/100`);
  doc.text(`Competition: ${result.scores.competition}`);
  doc.text(`Market Potential: ${result.scores.marketPotential}`);

  section(doc, "Extracted Idea Profile");
  bullet(doc, `Industry: ${result.extracted.industry}`);
  bullet(doc, `Target Users: ${result.extracted.targetUsers.join(", ")}`);
  bullet(doc, `Problem: ${result.extracted.problem}`);
  bullet(doc, `Solution: ${result.extracted.solution}`);

  section(doc, "Top Competitors");
  result.competitors.forEach((competitor) => {
    bullet(doc, `${competitor.name} - ${competitor.similarity}% similar - ${competitor.description}`);
  });

  section(doc, "Market Gaps");
  result.gaps.forEach((gap) => bullet(doc, gap));

  section(doc, "SWOT Analysis");
  for (const [key, values] of Object.entries(result.swot)) {
    doc.font("Helvetica-Bold").fillColor("#0f172a").text(titleCase(key));
    doc.font("Helvetica").fillColor("#111827");
    values.forEach((value) => bullet(doc, value));
    spacer(doc, 4);
  }

  section(doc, "Business Model Recommendations");
  result.businessModels.forEach((item) => bullet(doc, `${item.model}: ${item.reason}`));

  section(doc, "MVP Roadmap");
  result.mvpRoadmap.forEach((phase) => bullet(doc, `${phase.phase}: ${phase.tasks.join(", ")}`));

  section(doc, "Cost Estimate");
  Object.entries(result.costEstimate).forEach(([key, value]) => bullet(doc, `${titleCase(key)}: ${value}`));

  doc.end();
}

function heading(doc, text, size) {
  doc.font("Helvetica-Bold").fontSize(size).fillColor("#0f172a").text(text);
}

function section(doc, text) {
  spacer(doc, 16);
  heading(doc, text, 15);
  spacer(doc, 6);
}

function bullet(doc, text) {
  doc.font("Helvetica").fontSize(10).fillColor("#111827").text(`- ${text}`, {
    indent: 10,
    paragraphGap: 3
  });
}

function spacer(doc, amount) {
  doc.moveDown(amount / 12);
}

function titleCase(text) {
  return String(text)
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (char) => char.toUpperCase());
}
