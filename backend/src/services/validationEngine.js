import { startups } from "../data/startups.js";

const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "in", "into",
  "is", "it", "of", "on", "or", "that", "the", "to", "using", "with", "without", "app",
  "platform", "system", "tool", "solution", "software", "powered"
]);

const industrySignals = [
  ["Healthcare", ["health", "medical", "medicine", "medicines", "doctor", "patient", "clinic", "hospital", "pharmacy", "pharmacies"]],
  ["EdTech", ["education", "student", "teacher", "learning", "college", "course", "exam", "quiz"]],
  ["FinTech", ["finance", "money", "budget", "payment", "loan", "bank", "expense", "savings"]],
  ["AgriTech", ["farm", "crop", "farmer", "agriculture", "weather", "soil", "mandi"]],
  ["RetailTech", ["retail", "shop", "store", "inventory", "sales", "seller", "commerce"]],
  ["HRTech", ["job", "hiring", "resume", "recruit", "candidate", "skill", "interview"]],
  ["LegalTech", ["legal", "law", "contract", "document", "clause", "notice"]],
  ["Logistics", ["delivery", "fleet", "route", "driver", "shipment", "logistics"]]
];

const differentiators = [
  "regional language support",
  "offline-first mode",
  "WhatsApp workflow",
  "voice input",
  "AI recommendations",
  "low-bandwidth mobile experience",
  "automated reports",
  "role-based dashboard",
  "API integration",
  "community marketplace"
];

export function analyzeIdea(rawIdea) {
  const idea = String(rawIdea || "").trim();
  if (idea.length < 12) {
    const error = new Error("Please describe the startup idea in at least one complete sentence.");
    error.status = 400;
    throw error;
  }

  const tokens = tokenize(idea);
  const industry = detectIndustry(tokens);
  const targetUsers = detectAudience(tokens, industry);
  const problem = buildProblem(idea, tokens, targetUsers);
  const solution = buildSolution(idea, industry);
  const extractedFeatures = detectIdeaFeatures(tokens, idea);
  const competitors = rankCompetitors(tokens, industry, extractedFeatures);
  const topCompetitors = competitors.slice(0, 5);
  const competitorFeatures = new Set(topCompetitors.flatMap((item) => item.features));
  const gaps = buildMarketGaps(extractedFeatures, competitorFeatures, tokens);
  const similarityAverage = average(topCompetitors.map((item) => item.similarity));
  const noveltyScore = clamp(Math.round(100 - similarityAverage + gaps.length * 4), 28, 94);
  const validationScore = clamp(Math.round(noveltyScore * 0.38 + marketPotential(industry) * 0.32 + (100 - similarityAverage) * 0.3), 35, 92);
  const saturation = similarityAverage >= 72 ? "High" : similarityAverage >= 45 ? "Medium" : "Low";

  return {
    id: cryptoSafeId(),
    createdAt: new Date().toISOString(),
    idea,
    extracted: {
      industry,
      targetUsers,
      problem,
      solution,
      keywords: [...new Set(tokens)].slice(0, 12),
      proposedFeatures: extractedFeatures
    },
    scores: {
      validation: validationScore,
      novelty: noveltyScore,
      competition: saturation,
      marketPotential: marketPotentialLabel(industry),
      confidence: topCompetitors.length >= 3 ? "High" : "Medium"
    },
    competitors: topCompetitors,
    featureMatrix: buildFeatureMatrix(topCompetitors, extractedFeatures),
    gaps,
    swot: buildSwot(industry, saturation, gaps, noveltyScore),
    businessModels: recommendBusinessModels(industry, targetUsers),
    mvpRoadmap: buildRoadmap(extractedFeatures),
    costEstimate: buildCostEstimate(),
    recommendations: buildRecommendations(gaps, saturation, noveltyScore),
    pitchDeck: buildPitchDeck(idea, industry, targetUsers, gaps)
  };
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function detectIndustry(tokens) {
  let best = ["General SaaS", 0];
  for (const [industry, words] of industrySignals) {
    const score = words.filter((word) => tokens.includes(word)).length;
    if (score > best[1]) best = [industry, score];
  }
  return best[0];
}

function detectAudience(tokens, industry) {
  const audiences = {
    Healthcare: ["pharmacies", "clinics", "healthcare operators"],
    EdTech: ["students", "teachers", "education institutes"],
    FinTech: ["individual users", "small businesses", "finance teams"],
    AgriTech: ["farmers", "agri cooperatives", "rural advisors"],
    RetailTech: ["small retailers", "store owners", "online sellers"],
    HRTech: ["job seekers", "recruiters", "college placement teams"],
    LegalTech: ["small businesses", "law firms", "legal teams"],
    Logistics: ["delivery businesses", "fleet managers", "operations teams"],
    "General SaaS": ["startup founders", "small teams", "business operators"]
  };

  if (tokens.includes("student")) return ["students", "college teams", "educators"];
  if (tokens.includes("pharmacy") || tokens.includes("pharmacies")) return ["pharmacies", "medical store owners", "medicine distributors"];
  if (tokens.includes("farmer")) return ["farmers", "agricultural advisors", "cooperatives"];
  return audiences[industry] || audiences["General SaaS"];
}

function buildProblem(idea, tokens, targetUsers) {
  if (tokens.includes("inventory")) return `${targetUsers[0]} struggle to forecast stock, avoid shortages, and manage operations efficiently.`;
  if (tokens.includes("budget") || tokens.includes("expense")) return "Users need clearer financial visibility before spending decisions become difficult to control.";
  if (tokens.includes("learning")) return "Learners need personalized guidance, progress tracking, and faster feedback.";
  return `${targetUsers[0]} need a simpler way to solve the workflow described in the idea.`;
}

function buildSolution(idea, industry) {
  return `A ${industry} product that uses structured workflows and AI-assisted recommendations to make the user's idea easier to execute.`;
}

function detectIdeaFeatures(tokens, idea) {
  const features = [];
  const text = idea.toLowerCase();
  if (tokens.includes("ai") || text.includes("artificial intelligence")) features.push("AI recommendations");
  if (tokens.includes("inventory") || tokens.includes("stock")) features.push("inventory tracking");
  if (tokens.includes("forecast") || tokens.includes("prediction")) features.push("AI forecasting");
  if (tokens.includes("whatsapp")) features.push("WhatsApp workflow");
  if (tokens.includes("offline")) features.push("offline-first mode");
  if (tokens.includes("voice")) features.push("voice input");
  if (tokens.includes("regional") || tokens.includes("tamil") || tokens.includes("hindi")) features.push("regional language support");
  if (tokens.includes("report") || tokens.includes("analytics")) features.push("automated reports");
  if (features.length < 4) {
    for (const item of differentiators) {
      if (!features.includes(item)) features.push(item);
      if (features.length >= 5) break;
    }
  }
  return [...new Set(features)].slice(0, 7);
}

function rankCompetitors(tokens, industry, ideaFeatures) {
  return startups
    .map((startup) => {
      const keywordScore = overlap(tokens, startup.keywords) * 10;
      const industryScore = startup.industry === industry ? 26 : 0;
      const featureScore = overlap(ideaFeatures.map(normalize), startup.features.map(normalize)) * 9;
      const similarity = clamp(Math.round(keywordScore + industryScore + featureScore + 12), 18, 96);
      return { ...startup, similarity };
    })
    .sort((a, b) => b.similarity - a.similarity);
}

function buildMarketGaps(features, competitorFeatures, tokens) {
  const normalizedCompetitors = new Set([...competitorFeatures].map(normalize));
  const gaps = features.filter((feature) => !normalizedCompetitors.has(normalize(feature)));
  for (const candidate of differentiators) {
    if (!gaps.includes(candidate) && !normalizedCompetitors.has(normalize(candidate))) gaps.push(candidate);
    if (gaps.length >= 5) break;
  }
  if (tokens.includes("rural") && !gaps.includes("low-bandwidth mobile experience")) gaps.unshift("low-bandwidth mobile experience");
  return gaps.slice(0, 5);
}

function buildFeatureMatrix(competitors, ideaFeatures) {
  const features = [...new Set([...ideaFeatures, ...competitors.flatMap((item) => item.features).slice(0, 8)])].slice(0, 9);
  return features.map((feature) => ({
    feature,
    yourIdea: true,
    competitors: competitors.slice(0, 3).map((competitor) => ({
      name: competitor.name,
      hasFeature: competitor.features.map(normalize).includes(normalize(feature))
    }))
  }));
}

function buildSwot(industry, saturation, gaps, noveltyScore) {
  return {
    strengths: [
      `Clear ${industry} positioning`,
      "AI-assisted validation and reporting can reduce manual research time",
      gaps.length ? `Differentiation through ${gaps[0]}` : "Structured decision support experience"
    ],
    weaknesses: [
      "Initial competitor data may need regular updates",
      "AI output quality depends on the clarity of the idea description",
      "Early MVP may not cover all external market signals"
    ],
    opportunities: [
      "Incubation centers and student founders need faster validation workflows",
      "Can expand into pitch decks, domain checks, and investor readiness",
      noveltyScore > 70 ? "Healthy uniqueness score gives room for a focused MVP" : "Feature specialization can improve uniqueness"
    ],
    threats: [
      `${saturation} competition level requires strong positioning`,
      "Established products can copy visible differentiators",
      "External API limits may affect live competitor discovery"
    ]
  };
}

function recommendBusinessModels(industry, targetUsers) {
  const base = [
    { model: "Freemium", reason: "Attract students and early founders with limited free validations." },
    { model: "SaaS Subscription", reason: "Monthly plans work well for repeated analysis and report generation." },
    { model: "Institution License", reason: "Colleges and incubators can offer validation access to many users." }
  ];
  if (industry === "Healthcare" || targetUsers.some((user) => user.includes("business"))) {
    base.push({ model: "Enterprise", reason: "Larger teams may pay for workflows, integrations, and admin controls." });
  }
  return base;
}

function buildRoadmap(features) {
  return [
    { phase: "Week 1", tasks: ["Authentication", "Idea submission form", "Dashboard shell", "Curated competitor dataset"] },
    { phase: "Week 2", tasks: ["Similarity scoring", "Competitor cards", "Feature matrix", "Market gap view"] },
    { phase: "Week 3", tasks: ["SWOT analysis", "Business model suggestions", "MVP planner", "Cost estimate"] },
    { phase: "Week 4", tasks: ["PDF report export", "Saved reports", "Deployment", features[0] || "UI polish"] }
  ];
}

function buildCostEstimate() {
  return {
    developmentTime: "4 to 6 weeks for MVP",
    cloudCost: "Free tier on Vercel + Render for demo usage",
    databaseCost: "MongoDB Atlas free M0 cluster if persistence is needed",
    aiApiCost: "Optional; can run demo with heuristic engine and add paid AI later",
    maintenance: "Low for curated dataset, medium if live external APIs are added"
  };
}

function buildRecommendations(gaps, saturation, noveltyScore) {
  const list = [
    "Validate the top 3 user pain points with real target users before building advanced features.",
    `Lead with ${gaps[0] || "a focused workflow"} as the main differentiator in the MVP.`,
    "Keep competitor discovery transparent by showing why each product matched the idea."
  ];
  if (saturation === "High") list.push("Choose a narrow beachhead market instead of competing broadly.");
  if (noveltyScore < 65) list.push("Add a unique workflow, user segment, or distribution channel to improve defensibility.");
  return list;
}

function buildPitchDeck(idea, industry, targetUsers, gaps) {
  return [
    { slide: "Problem", content: `${targetUsers[0]} face friction that existing ${industry} tools do not fully solve.` },
    { slide: "Solution", content: idea },
    { slide: "Market", content: `${industry} buyers increasingly expect AI-assisted, mobile-friendly products.` },
    { slide: "Competitors", content: "Existing products solve parts of the workflow but leave gaps in specialization and accessibility." },
    { slide: "Differentiation", content: gaps.slice(0, 3).join(", ") },
    { slide: "Revenue", content: "Freemium entry plan, paid subscriptions, and institution or enterprise licensing." },
    { slide: "Roadmap", content: "Launch core validation workflow first, then add integrations and automated exports." }
  ];
}

function marketPotential(industry) {
  return industry === "General SaaS" ? 68 : 82;
}

function marketPotentialLabel(industry) {
  return marketPotential(industry) >= 80 ? "High" : "Medium";
}

function overlap(source, target) {
  const targetSet = new Set(target.map(normalize));
  return source.map(normalize).filter((item) => targetSet.has(item)).length;
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function normalize(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cryptoSafeId() {
  return `vl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
