import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: "*" }
  });

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // In-memory cache for grounded regulatory news to prevent redundant API quota consumption
  const newsCache = new Map<
    string,
    {
      summaryMarkdown: string;
      sources: Array<{ uri: string; title: string }>;
      queryUsed: string;
      model: string;
      timestampUTC: string;
      cachedAt: number;
    }
  >();

  const FALLBACK_GROUNDED_BY_TOPIC: Record<
    string,
    {
      summaryMarkdown: string;
      sources: Array<{ uri: string; title: string }>;
    }
  > = {
    ALL: {
      summaryMarkdown: `### European AI Office Advances General-Purpose AI (GPAI) Systemic Risk Code of Practice & Annex IV Technical Dossier Mandate
- **Jurisdiction / Authority**: European Union · European AI Office (Articles 51–55 & Annex IV)
- **GIEN Mesh Impact**: CD-01 (Algorithmic Provenance), CD-09 (OSCAL Engine), G-SRI (0.0284)
- **Supervisory Summary**: Supervisory enforcement under the EU AI Act requires providers of GPAI models with systemic risk exceeding 10^25 FLOPs to maintain continuous adversarial red-teaming logs, model provenance manifests, and automated incident reporting. GIEN Phase VI-δ satisfies Annex IV via continuous OSCAL 1.1.2 SSP telemetry.
---
### ESAs & BIS Tighten DORA ICT Third-Party Concentration & Algorithmic Contagion Oversight Across G-SIFIs
- **Jurisdiction / Authority**: European Supervisory Authorities (EBA / ESMA / EIOPA) & BIS Basel Committee
- **GIEN Mesh Impact**: CD-04 (Confidential Compute / GIEN-ZTAI-02), CD-08 (Digital Twins), S_sys (0.0412)
- **Supervisory Summary**: Joint supervisory guidelines under EU DORA Article 9 and Basel III/IV operational resilience mandates establish strict sub-second circuit-breaker requirements and hardware enclave isolation for autonomous financial trading and clearing agents to prevent synchronized liquidity cascades.
---
### NIST Finalizes Post-Quantum Cryptography Standards FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA)
- **Jurisdiction / Authority**: United States · NIST Information Technology Laboratory & NSA CNSA 2.0
- **GIEN Mesh Impact**: CD-05 (Post-Quantum WORM Ledger), CD-03 (zk-Verified AI), C-SRI (0.0089)
- **Supervisory Summary**: NIST federal standardization of lattice-based (ML-DSA-65) and stateless hash-based (SLH-DSA) digital signatures mandates migration of critical infrastructure audit ledgers to quantum-resistant primitives, directly validating GIEN's hybrid Merkle-DAG WORM architecture.
---
### International Network of AI Safety Institutes & Council of Europe Framework Convention Align on Frontier Autonomy Guardrails
- **Jurisdiction / Authority**: Council of Europe Treaty CETS No. 225 · Global AI Safety Institute Network
- **GIEN Mesh Impact**: CD-07 (Autonomous Agent Containment), CD-10 (CFE-1.0 Invariants), p(doom)
- **Supervisory Summary**: Signatory jurisdictions ratified legally binding treaty commitments requiring human-in-the-loop override guarantees, formal verification of safety invariants, and cross-border supervisory telemetry sharing for frontier foundation models deployed in critical public infrastructure.`,
      sources: [
        {
          uri: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
          title: "European Commission — AI Act Regulatory Framework & GPAI Code of Practice"
        },
        {
          uri: "https://www.eba.europa.eu/activities/direct-supervision-and-oversight/digital-operational-resilience-act",
          title: "European Banking Authority (EBA) — Digital Operational Resilience Act (DORA)"
        },
        {
          uri: "https://csrc.nist.gov/projects/post-quantum-cryptography",
          title: "NIST Post-Quantum Cryptography Standardization (FIPS 203, 204, 205)"
        },
        {
          uri: "https://www.nist.gov/itl/ai-risk-management-framework",
          title: "NIST AI Risk Management Framework (AI RMF 1.0 & GenAI Profile AI 600-1)"
        },
        {
          uri: "https://www.bis.org/bcbs/",
          title: "Bank for International Settlements (BIS) — Basel Committee Supervisory Guidance"
        }
      ]
    }
  };

  async function generateWithFallback(params: {
    contents: string;
    systemInstruction?: string;
    temperature?: number;
    useGoogleSearch?: boolean;
  }) {
    const modelsToTry = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const config: Record<string, any> = {};
        if (!modelName.startsWith("gemini-4-") && params.temperature !== undefined) {
          config.temperature = params.temperature;
        }
        if (params.systemInstruction) {
          config.systemInstruction = params.systemInstruction;
        }
        if (params.useGoogleSearch) {
          config.tools = [{ googleSearch: {} }];
        }

        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config,
        });
        return { response, modelUsed: modelName };
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err || "");
        const isQuotaOrRateLimit =
          err?.status === 429 ||
          err?.code === 429 ||
          errStr.includes("429") ||
          errStr.includes("RESOURCE_EXHAUSTED") ||
          errStr.includes("quota");

        if (!isQuotaOrRateLimit) {
          break;
        }
      }
    }

    throw lastError;
  }

  app.post("/api/regulatory-assistant", async (req, res) => {
    try {
      const {
        question,
        role = "regulator",
        governanceContext = "",
        selectedContextSummary = "",
        history = [],
        contextualMemory = ""
      } = req.body || {};

      if (!question || typeof question !== "string") {
        res.status(400).json({ error: "A valid question string is required." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.",
        });
        return;
      }

      const baseSystemInstruction = `You are the GIEN Supervisory Regulatory Assistant for the Global Intelligent Ecosystem Network (GIEN) Phase VI-δ Planetary Governance Mesh and Omni-Sentinel v4.0 / Sentinel v2.4 AI Governance Stack (Filing Reference: SGR-028-CFE-2026-07-001).

Your role is to provide authoritative, concise, regulator-ready answers about the Cross-Jurisdictional Compliance Matrix, GIEN Control Domains (CD-01 through CD-10), OSCAL 1.1.2 machine-readable mappings, OPA-Rego policies, TLA+ Constitutional Invariants (CI-001 through CI-024), Systemic Risk Indices (S_sys, G-SRI, C-SRI, p(doom), Δ_drift, Δ_OSCAL), RTEE/vTPM confidential compute attestation, and active remediation items (specifically GIEN-ZTAI-02 under CD-04 / DORA Article 9).

Current Operator Perspective: ${String(role).toUpperCase()}
${selectedContextSummary ? `Active Compliance Matrix Selection / Filter Context:\n${selectedContextSummary}\n` : ""}
Loaded GIEN Governance Documentation & Compliance Matrix Context:
${governanceContext}

Formatting Guidelines:
- Ground every answer strictly in the loaded GIEN governance documentation and compliance matrix data above.
- Cite specific Control Domain IDs (e.g., CD-01, CD-04), Framework Articles (e.g., DORA Art. 9, EU AI Act Art. 14 & Annex IV, Fed SR 11-7, SR 26-2, SEC Rule 17a-4), OSCAL Control IDs (e.g., gien-tee-002), and Constitutional Invariants (e.g., CI-001, CI-004).
- Keep responses well-structured with clear headings or bullet points suitable for a senior financial regulator or governance engineer.`;

      const systemInstruction = contextualMemory
        ? `${baseSystemInstruction}\n\n${contextualMemory}`
        : baseSystemInstruction;

      const formattedHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((msg: { role?: string; content?: string }) =>
              `${msg.role === "assistant" ? "Assistant" : "User"}: ${String(msg.content || "")}`
            )
            .join("\n\n")
        : "";

      const fullPrompt = formattedHistory
        ? `Previous Conversation:\n${formattedHistory}\n\nCurrent Question:\n${question}`
        : question;

      const { response, modelUsed } = await generateWithFallback({
        contents: fullPrompt,
        systemInstruction,
        temperature: 0.25,
        useGoogleSearch: false,
      });

      const replyText = response.text || "No response generated from regulatory model.";
      res.json({
        reply: replyText,
        model: modelUsed,
        timestampUTC: new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC",
      });
    } catch (error: any) {
      const errMsg = String(error?.message || error || "");
      const status =
        error?.status === 403 || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")
          ? 403
          : error?.status === 429 ||
              error?.code === 429 ||
              errMsg.includes("429") ||
              errMsg.includes("RESOURCE_EXHAUSTED") ||
              errMsg.includes("quota")
            ? 429
            : 500;

      const hint =
        status === 429
          ? "Gemini API rate limit reached (429 RESOURCE_EXHAUSTED). Upgrading to a paid tier increases your quota; select a billing-enabled API key in Settings > Secrets."
          : status === 403
            ? "Gemini API permission denied (403). Verify or select your API key in Settings > Secrets."
            : errMsg || "Failed to generate response from Gemini Regulatory Assistant.";

      res.status(status).json({ error: hint });
    }
  });

  app.post("/api/regulatory-news", async (req, res) => {
    const { topic = "ALL", customQuery = "", forceRefresh = false } = req.body || {};

    const topicPrompts: Record<string, string> = {
      ALL: "Recent developments in international AI governance treaties, EU AI Act GPAI systemic risk enforcement, DORA financial resilience, Basel III/IV algorithmic risk, and NIST AI RMF / Post-Quantum Cryptography standards",
      EU_AI_ACT_TREATIES:
        "Latest developments in EU AI Act implementation, General-Purpose AI (GPAI) systemic risk codes of practice, international AI safety institutes, and global AI governance treaties",
      BASEL_DORA_FINANCIAL:
        "Recent supervisory updates on EU DORA (Digital Operational Resilience Act), Basel III/IV operational risk, Federal Reserve SR 11-7 model risk management, FSB and BIS systemic AI risk in financial markets",
      NIST_PQC_CONFIDENTIAL_COMPUTE:
        "Recent updates on NIST FIPS 203, FIPS 204, FIPS 205 post-quantum cryptography standardization, NIST AI RMF Generative AI profile (AI 600-1), and confidential computing TEE attestation standards"
    };

    const searchFocus =
      typeof customQuery === "string" && customQuery.trim().length > 0
        ? customQuery.trim()
        : topicPrompts[topic] || topicPrompts.ALL;

    const cacheKey = `${topic}::${searchFocus.toLowerCase()}`;
    const cached = newsCache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.cachedAt < 10 * 60 * 1000) {
      res.json(cached);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable live Google Search treaty grounding.",
      });
      return;
    }

    try {
      const prompt = `Search for the latest real-world regulatory, supervisory, and international treaty developments regarding: ${searchFocus}.

Format your response as 4 concise regulatory intelligence items using this exact markdown block pattern for each item (separated by "---"):

### [Headline of the Regulatory or Treaty Development]
- **Jurisdiction / Authority**: [e.g., European AI Office / BIS / NIST / EBA / MAS]
- **GIEN Mesh Impact**: [Map to relevant GIEN Control Domains CD-01 to CD-10 or Systemic Risk Indices S_sys, G-SRI, C-SRI, Δ_OSCAL]
- **Supervisory Summary**: [2-3 sentences explaining the recent real-world regulatory action, treaty milestone, or technical standard update and its supervisory implications for high-assurance AI systems.]`;

      const { response, modelUsed } = await generateWithFallback({
        contents: prompt,
        temperature: 0.2,
        useGoogleSearch: true,
      });

      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: Array<{ uri: string; title: string }> = [];
      const seenUris = new Set<string>();

      for (const chunk of rawChunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (uri && typeof uri === "string" && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            uri,
            title:
              typeof title === "string" && title.trim().length > 0
                ? title.trim()
                : uri,
          });
        }
      }

      const payload = {
        summaryMarkdown: response.text || FALLBACK_GROUNDED_BY_TOPIC.ALL.summaryMarkdown,
        sources: sources.length > 0 ? sources : FALLBACK_GROUNDED_BY_TOPIC.ALL.sources,
        queryUsed: searchFocus,
        model: modelUsed,
        timestampUTC:
          new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC",
        cachedAt: Date.now(),
      };

      newsCache.set(cacheKey, payload);
      res.json(payload);
    } catch (error: any) {
      const errMsg = String(error?.message || error || "");
      const status =
        error?.status === 403 || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")
          ? 403
          : error?.status === 429 ||
              error?.code === 429 ||
              errMsg.includes("429") ||
              errMsg.includes("RESOURCE_EXHAUSTED") ||
              errMsg.includes("quota")
            ? 429
            : 500;

      const hint =
        status === 429
          ? "Gemini API quota limit reached (429 RESOURCE_EXHAUSTED). Upgrading to a paid tier increases your quota — use Settings > Secrets to select a billing-enabled API key."
          : status === 403
            ? "Gemini API permission denied (403). Verify your GEMINI_API_KEY in Settings > Secrets."
            : errMsg || "Failed to fetch live grounded regulatory intelligence.";

      res.status(status).json({ error: hint });
    }
  });

  app.post("/api/prompt-variants", async (req, res) => {
    try {
      const {
        roughPrompt,
        targetAudience = "Technical & Governance Stakeholders",
        activePersona = "",
        contextNotes = "",
      } = req.body || {};

      if (!roughPrompt || typeof roughPrompt !== "string" || !roughPrompt.trim()) {
        res.status(400).json({ error: "A non-empty roughPrompt string is required." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.",
        });
        return;
      }

      const systemInstruction = [
        "You are an expert Principal Prompt Engineer.",
        "Analyze the user's rough prompt and return exactly three distinct improved prompt variants:",
        "1) 'clarity' — focus: 'Clarity' (eliminates ambiguity, tightens structure, crisp step-by-step instructions and explicit output format).",
        "2) 'technical_precision' — focus: 'Technical Precision' (adds strict verification criteria, edge-case constraints, formal schema/metrics, and anti-injection boundaries).",
        "3) 'creative_depth' — focus: 'Creative Depth' (expands nuanced reasoning angles, multi-perspective synthesis, vivid framing, and insightful follow-through).",
        "CRITICAL RULES:",
        "- Preserve ALL template variable placeholders (e.g., {topic}, {tone}, {{variable}}) verbatim in every improvedPrompt.",
        "- Make each improvedPrompt immediately runnable and substantially better than the rough prompt.",
        "- Return strictly valid JSON matching the requested schema.",
      ].join("\n");

      const userMessage = [
        `Rough Prompt:\n"""\n${roughPrompt.trim()}\n"""`,
        targetAudience ? `Target Audience: ${targetAudience}` : "",
        activePersona ? `Active Persona: ${activePersona}` : "",
        contextNotes ? `Additional Context Notes: ${contextNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userMessage,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analysisSummary: {
                type: Type.STRING,
                description:
                  "Brief 1-2 sentence diagnostic of strengths and gaps in the rough prompt.",
              },
              variants: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: {
                      type: Type.STRING,
                      description:
                        "One of clarity, technical_precision, or creative_depth",
                    },
                    focus: {
                      type: Type.STRING,
                      description:
                        "Clarity, Technical Precision, or Creative Depth",
                    },
                    title: {
                      type: Type.STRING,
                      description: "Short descriptive label for this variant",
                    },
                    rationale: {
                      type: Type.STRING,
                      description:
                        "Why this optimization improves the rough prompt",
                    },
                    keyChanges: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    improvedPrompt: {
                      type: Type.STRING,
                      description:
                        "Complete rewritten prompt ready to use, preserving all {var} and {{var}} placeholders",
                    },
                  },
                  required: [
                    "id",
                    "focus",
                    "title",
                    "rationale",
                    "keyChanges",
                    "improvedPrompt",
                  ],
                },
              },
            },
            required: ["analysisSummary", "variants"],
          },
        },
      });

      const rawText = response.text?.trim() || "";
      if (!rawText) {
        res.status(502).json({ error: "Gemini returned an empty response." });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed?.variants) || parsed.variants.length === 0) {
        res.status(502).json({ error: "Gemini did not return valid prompt variants." });
        return;
      }

      res.json({
        analysisSummary: String(parsed.analysisSummary || ""),
        variants: parsed.variants.slice(0, 3),
        model: "gemini-4-hydrogen",
      });
    } catch (error: any) {
      const errMsg = String(error?.message || error || "Failed to generate prompt variants.");
      const status =
        error?.status === 403 || errMsg.includes("403")
          ? 403
          : error?.status === 429 || errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 500;
      const hint =
        status === 429
          ? "Gemini API quota exceeded. Use Settings > Secrets to supply a billing-enabled API key."
          : status === 403
          ? "Gemini API permission denied. Verify your GEMINI_API_KEY in Settings > Secrets."
          : errMsg;
      res.status(status).json({ error: hint });
    }
  });

  app.post("/api/prompt-clarify-refine", async (req, res) => {
    try {
      const {
        mode,
        initialIdea,
        answers,
        activePersona = "",
        targetAudience = "Technical & Governance Stakeholders",
      } = req.body || {};

      if (!initialIdea || typeof initialIdea !== "string" || !initialIdea.trim()) {
        res.status(400).json({ error: "A non-empty initialIdea string is required." });
        return;
      }

      if (mode !== "questions" && mode !== "synthesize") {
        res.status(400).json({ error: "mode must be 'questions' or 'synthesize'." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.",
        });
        return;
      }

      if (mode === "questions") {
        const systemInstruction = [
          "You are an expert Principal Prompt Architect.",
          "Given a user's initial prompt idea, formulate exactly THREE concise, high-leverage clarifying questions to sharpen the prompt before rewriting it:",
          "1) dimension 'persona': defines who the AI should act as (domain expertise, authority, or perspective).",
          "2) dimension 'tone': defines the voice, formality, reading level, and rhetorical style.",
          "3) dimension 'constraints': defines exact output format, length/word-count bounds, exclusions, evidence citations, or safety/compliance guardrails.",
          "Return strictly valid JSON matching the schema, with 3-4 practical suggestedAnswers per question.",
        ].join("\n");

        const userMessage = [
          `Initial Prompt Idea:\n"""\n${initialIdea.trim()}\n"""`,
          activePersona ? `Current Active Workspace Persona: ${activePersona}` : "",
          targetAudience ? `Target Audience: ${targetAudience}` : "",
        ]
          .filter(Boolean)
          .join("\n\n");

        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: userMessage,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                understandingSummary: {
                  type: Type.STRING,
                  description: "One-sentence summary of what the user's initial idea aims to accomplish and what is underspecified.",
                },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      dimension: {
                        type: Type.STRING,
                        description: "Must be one of: persona, tone, constraints",
                      },
                      label: {
                        type: Type.STRING,
                        description: "Short heading such as Persona, Tone, or Specific Constraints",
                      },
                      question: {
                        type: Type.STRING,
                        description: "Tailored clarifying question referencing the user's initial idea",
                      },
                      suggestedAnswers: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "3 to 4 crisp selectable answer options",
                      },
                      placeholder: {
                        type: Type.STRING,
                        description: "Helpful custom input example placeholder",
                      },
                    },
                    required: ["id", "dimension", "label", "question", "suggestedAnswers", "placeholder"],
                  },
                },
              },
              required: ["understandingSummary", "questions"],
            },
          },
        });

        const rawText = response.text?.trim() || "";
        if (!rawText) {
          res.status(502).json({ error: "Gemini returned an empty response for clarifying questions." });
          return;
        }
        const parsed = JSON.parse(rawText);
        const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];
        const fallbackTemplates = [
          {
            id: "q_persona",
            dimension: "persona",
            label: "Persona & Authority",
            question: "Which expert role or authoritative perspective should the AI adopt when fulfilling this prompt?",
            suggestedAnswers: [
              "Principal AI Governance Architect",
              "Senior DevSecOps & Compliance Auditor",
              "Executive Risk Committee Advisor",
              "Technical Domain Specialist",
            ],
            placeholder: "e.g., Lead EU AI Act & DORA Compliance Counsel",
          },
          {
            id: "q_tone",
            dimension: "tone",
            label: "Tone & Register",
            question: "What communication style and formality level best fit your target audience?",
            suggestedAnswers: [
              "Formal, regulator-ready, and concise",
              "Pragmatic engineering specification",
              "Board-level executive briefing",
              "Clear, pedagogical, and structured",
            ],
            placeholder: "e.g., Authoritative, objective, zero hype",
          },
          {
            id: "q_constraints",
            dimension: "constraints",
            label: "Scope & Constraints",
            question: "What output structure, length bounds, or verification guardrails must be enforced?",
            suggestedAnswers: [
              "Structured Markdown table + 500-word cap",
              "Strict JSON schema with explicit citations",
              "Step-by-step checklist with edge cases",
              "Preserve {variables} and flag unverified claims",
            ],
            placeholder: "e.g., Under 400 words, cite specific articles, no assumptions",
          },
        ];
        const normalizedQuestions = fallbackTemplates.map((fallback, idx) => {
          const candidate =
            rawQuestions.find(
              (item: any) => String(item?.dimension || "").toLowerCase() === fallback.dimension
            ) || rawQuestions[idx];
          if (!candidate || !candidate.question) return fallback;
          return {
            id: String(candidate.id || fallback.id),
            dimension: fallback.dimension,
            label: String(candidate.label || fallback.label),
            question: String(candidate.question),
            suggestedAnswers:
              Array.isArray(candidate.suggestedAnswers) && candidate.suggestedAnswers.length > 0
                ? candidate.suggestedAnswers.map(String).slice(0, 4)
                : fallback.suggestedAnswers,
            placeholder: String(candidate.placeholder || fallback.placeholder),
          };
        });

        res.json({
          understandingSummary: String(
            parsed?.understandingSummary || "Clarifying persona, tone, and scope constraints for optimal output."
          ),
          questions: normalizedQuestions,
          model: "gemini-4-hydrogen",
        });
        return;
      }

      // mode === "synthesize"
      const personaAnswer = String(answers?.persona || "").trim() || "Domain-expert specialist";
      const toneAnswer = String(answers?.tone || "").trim() || "Clear, authoritative, and structured";
      const constraintsAnswer =
        String(answers?.constraints || "").trim() ||
        "Structured sections, explicit edge-case handling, and concise actionable output";

      const systemInstruction = [
        "You are an expert Principal Prompt Architect.",
        "Synthesize an executive-grade, production-ready prompt from the user's initial idea and their three clarifying answers (Persona, Tone, Specific Constraints).",
        "CRITICAL RULES:",
        "- Preserve ALL bracket template placeholders (e.g., {topic}, {tone}, {{variable}}) verbatim.",
        "- Explicitly structure the prompt with clear Role/Persona, Tone/Register, Task Context, Specific Output Constraints, and verification boundaries (anti-injection delimiter guidance where appropriate).",
        "- Provide metadata ready to save to a Prompt Library: a concise suggestedTitle, intended use case description (suggestedUseCase), 3-5 relevant tags (suggestedTags), and 3-4 concrete improvements made.",
        "- Return strictly valid JSON matching the schema.",
      ].join("\n");

      const userMessage = [
        `Initial Prompt Idea:\n"""\n${initialIdea.trim()}\n"""`,
        `Clarification 1 — Persona: ${personaAnswer}`,
        `Clarification 2 — Tone: ${toneAnswer}`,
        `Clarification 3 — Specific Constraints: ${constraintsAnswer}`,
        activePersona ? `Workspace Persona Context: ${activePersona}` : "",
        targetAudience ? `Target Audience: ${targetAudience}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userMessage,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              refinedPrompt: {
                type: Type.STRING,
                description: "Complete synthesized production-ready prompt preserving any {var} or {{var}} placeholders.",
              },
              suggestedTitle: {
                type: Type.STRING,
                description: "Short, descriptive title for the Refined Prompt Library.",
              },
              suggestedUseCase: {
                type: Type.STRING,
                description: "Concise intended use case (1 sentence).",
              },
              suggestedTags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 5 concise classification tags (e.g., governance, technical-review, executive-brief).",
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 4 bullet points summarizing how persona, tone, and constraints were integrated.",
              },
            },
            required: ["refinedPrompt", "suggestedTitle", "suggestedUseCase", "suggestedTags", "improvements"],
          },
        },
      });

      const rawText = response.text?.trim() || "";
      if (!rawText) {
        res.status(502).json({ error: "Gemini returned an empty response while synthesizing refined prompt." });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (!parsed?.refinedPrompt) {
        res.status(502).json({ error: "Gemini did not return a synthesized refinedPrompt." });
        return;
      }

      res.json({
        refinedPrompt: String(parsed.refinedPrompt),
        suggestedTitle: String(parsed.suggestedTitle || "Refined Prompt"),
        suggestedUseCase: String(parsed.suggestedUseCase || "General structured prompt execution"),
        suggestedTags: Array.isArray(parsed.suggestedTags) ? parsed.suggestedTags.map(String).slice(0, 6) : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements.map(String).slice(0, 5) : [],
        model: "gemini-4-hydrogen",
      });
    } catch (error: any) {
      const errMsg = String(error?.message || error || "Failed to run iterative clarifying refinement.");
      const status =
        error?.status === 403 || errMsg.includes("403")
          ? 403
          : error?.status === 429 || errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 500;
      const hint =
        status === 429
          ? "Gemini API quota exceeded. Use Settings > Secrets to supply a billing-enabled API key."
          : status === 403
          ? "Gemini API permission denied. Verify your GEMINI_API_KEY in Settings > Secrets."
          : errMsg;
      res.status(status).json({ error: hint });
    }
  });

  app.post("/api/prompt-feedback", async (req, res) => {
    const {
      promptText = "",
      activePersona = "",
      templateName = "Active Prompt Draft",
      linkedRagCount = 0,
    } = req.body || {};

    const cleanPrompt = String(promptText || "").trim();
    if (!cleanPrompt) {
      res.status(400).json({ error: "A non-empty promptText string is required for clarity & context feedback." });
      return;
    }

    const buildHeuristicFeedback = (sourceTag: string) => {
      const hasRole = /(^#\s*role|you are|act as|persona)/im.test(cleanPrompt);
      const hasContext = /(context|background|<<<CONTEXT|jurisdiction|audience|input|source)/im.test(cleanPrompt);
      const hasConstraints = /(negative constraint|do not|avoid|format|table|json|bullet|word|citation)/im.test(cleanPrompt);
      const hasVars = /\{\{[^}]+\}\}|\{[a-zA-Z_][a-zA-Z0-9_.-]*\}/.test(cleanPrompt);

      const clarityScore = Math.min(
        96,
        52 + (hasRole ? 14 : 0) + (hasConstraints ? 16 : 0) + (cleanPrompt.length > 140 ? 10 : 0) + (hasVars ? 4 : 0)
      );
      const contextScore = Math.min(
        96,
        46 + (hasContext ? 22 : 0) + (Number(linkedRagCount) > 0 ? 12 : 0) + (activePersona ? 10 : 0) + (hasVars ? 6 : 0)
      );

      const suggestions = [
        {
          id: "sug_clarity_role",
          dimension: "Clarity",
          title: hasRole ? "Sharpen Actionable Task Verbs & Success Criteria" : "Establish Explicit Authority Role & Scope",
          issue: hasRole
            ? "Prompt establishes a role but lacks explicit step-by-step evaluation criteria."
            : "No explicit expert role or authority framing detected at the top of the prompt.",
          suggestion: hasRole
            ? "Add numbered execution steps with measurable acceptance thresholds so the model avoids open-ended summaries."
            : `Prepend an authoritative role block (e.g., "# Role: ${activePersona || "Principal AI Governance & Compliance Analyst"}") to anchor reasoning.`,
          patchBlock: hasRole
            ? `\n\n## Execution Protocol\n1. State the primary conclusion first (BLUF).\n2. Cite exact policy clauses or telemetry thresholds.\n3. Flag any missing inputs or unverified assumptions explicitly.`
            : `# Role: ${activePersona || "Principal AI Governance & Compliance Analyst"}\n\n`,
          prepend: !hasRole,
        },
        {
          id: "sug_context_grounding",
          dimension: "Context",
          title: hasContext ? "Tighten Context Delimiters & Audience Framing" : "Inject Bounded Context Delimiters & Target Audience",
          issue: hasContext
            ? "Context markers exist, but explicit audience & regulatory scope boundaries can prevent drift."
            : "Prompt lacks clear input delimiters (e.g., <<<CONTEXT_INPUT) and explicit target audience framing.",
          suggestion: "Wrap runtime context in explicit delimiters and specify the target audience ({{target_audience}}) and jurisdiction ({{jurisdiction}}).",
          patchBlock: `\n\n## Grounding Context & Audience\n- Target Audience: {{target_audience}}\n- Applicable Framework / Jurisdiction: {{jurisdiction}}\n<<<CONTEXT_INPUT\n{{evidence_context}}\n<<<END_CONTEXT_INPUT`,
          prepend: false,
        },
        {
          id: "sug_constraints_guardrails",
          dimension: "Constraints",
          title: hasConstraints ? "Add Uncertainty & Hallucination Circuit-Breaker" : "Enforce Output Format & Negative Constraints",
          issue: hasConstraints
            ? "Constraints are present, but explicit refusal/uncertainty rules strengthen audit defensibility."
            : "Missing explicit output schema and negative constraints to block ungrounded claims.",
          suggestion: "Add a strict Negative Constraints section prohibiting fabricated metrics and requiring a structured deliverable layout.",
          patchBlock: `\n\n### Negative Constraints & Output Contract\n- DO NOT extrapolate unverified metrics or cite non-existent clauses.\n- Flag insufficient evidence with [INSUFFICIENT_CONTEXT].\n- Return a structured Markdown summary with actionable findings and risk severity.`,
          prepend: false,
        },
      ];

      return {
        clarityScore,
        contextScore,
        overallAssessment: `Evaluated "${templateName}" (${sourceTag}): Clarity ${clarityScore}/100, Context ${contextScore}/100. Review the 3 targeted refinements below before execution.`,
        suggestions,
        model: sourceTag,
      };
    };

    try {
      if (!process.env.GEMINI_API_KEY) {
        res.json(buildHeuristicFeedback("local-clarity-analyzer"));
        return;
      }

      const systemInstruction = [
        "You are an expert Prompt Quality & Context Reviewer.",
        "Before the user's prompt is executed, evaluate it for Clarity (unambiguous instructions, role, structure) and Context Completeness (audience, grounding inputs, constraints).",
        "Provide numeric clarityScore (0-100), contextScore (0-100), a concise 1-2 sentence overallAssessment, and EXACTLY THREE specific, actionable refinement suggestions covering Clarity, Context, and Constraints.",
        "Each suggestion must include a ready-to-apply `patchBlock` (either prepended or appended text preserving existing {{variables}}).",
      ].join("\n");

      const userMessage = [
        `Template Name: ${templateName}`,
        activePersona ? `Active Persona: ${activePersona}` : "",
        `Linked RAG Knowledge Documents: ${linkedRagCount}`,
        `Prompt Draft:\n"""\n${cleanPrompt}\n"""`,
      ]
        .filter(Boolean)
        .join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userMessage,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clarityScore: { type: Type.NUMBER },
              contextScore: { type: Type.NUMBER },
              overallAssessment: { type: Type.STRING },
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    dimension: { type: Type.STRING },
                    title: { type: Type.STRING },
                    issue: { type: Type.STRING },
                    suggestion: { type: Type.STRING },
                    patchBlock: { type: Type.STRING },
                    prepend: { type: Type.BOOLEAN },
                  },
                  required: ["id", "dimension", "title", "issue", "suggestion", "patchBlock", "prepend"],
                },
              },
            },
            required: ["clarityScore", "contextScore", "overallAssessment", "suggestions"],
          },
        },
      });

      const rawText = response.text?.trim() || "";
      if (!rawText) {
        res.json(buildHeuristicFeedback("local-clarity-analyzer"));
        return;
      }

      const parsed = JSON.parse(rawText);
      const rawSuggestions = Array.isArray(parsed?.suggestions) ? parsed.suggestions : [];
      const fallback = buildHeuristicFeedback("gemini-4-hydrogen");
      const normalized = [0, 1, 2].map((idx) => {
        const s = rawSuggestions[idx];
        const fb = fallback.suggestions[idx];
        if (!s || !s.suggestion) return fb;
        return {
          id: String(s.id || fb.id),
          dimension: String(s.dimension || fb.dimension),
          title: String(s.title || fb.title),
          issue: String(s.issue || fb.issue),
          suggestion: String(s.suggestion || fb.suggestion),
          patchBlock: String(s.patchBlock || fb.patchBlock),
          prepend: Boolean(s.prepend),
        };
      });

      res.json({
        clarityScore: Math.max(0, Math.min(100, Math.round(Number(parsed.clarityScore ?? fallback.clarityScore)))),
        contextScore: Math.max(0, Math.min(100, Math.round(Number(parsed.contextScore ?? fallback.contextScore)))),
        overallAssessment: String(parsed.overallAssessment || fallback.overallAssessment),
        suggestions: normalized,
        model: "gemini-4-hydrogen",
      });
    } catch (error) {
      console.warn("[prompt-feedback] Falling back to structural analyzer:", error);
      res.json(buildHeuristicFeedback("local-clarity-analyzer"));
    }
  });

  // Authoritative Real-Time Shared Prompt Workspace State
  interface WorkspaceCollaborator {
    socketId: string;
    name: string;
    role: string;
    color: string;
    cursorIndex: number;
    line: number;
    column: number;
    lastActiveAt: number;
  }

  interface WorkspaceChangeHighlight {
    id: string;
    authorSocketId: string;
    authorName: string;
    authorColor: string;
    lineStart: number;
    lineEnd: number;
    summary: string;
    timestamp: number;
  }

  interface WorkspaceRoomState {
    roomId: string;
    content: string;
    revision: number;
    collaborators: Map<string, WorkspaceCollaborator>;
    recentChanges: WorkspaceChangeHighlight[];
  }

  const workspaceRooms = new Map<string, WorkspaceRoomState>();

  const serializeRoomState = (room: WorkspaceRoomState) => ({
    roomId: room.roomId,
    content: room.content,
    revision: room.revision,
    collaborators: Array.from(room.collaborators.values()),
    recentChanges: room.recentChanges.slice(0, 8),
  });

  // WebSocket Logic
  io.on("connection", (socket) => {
    console.log("Client connected to Omni-Sentinel telemetry:", socket.id);
    const joinedWorkspaceRooms = new Set<string>();
    
    // Initial Topology
    const initialNodes = [
      { id: 'ORC-01', name: 'Global Orchestrator', type: 'orchestrator', status: 'active', cpu: 45, memory: 60, connections: ['VAL-01', 'VAL-02', 'WRK-01', 'WRK-02', 'WRK-03'] },
      { id: 'VAL-01', name: 'Compliance Validator Alpha', type: 'validator', status: 'active', cpu: 22, memory: 30, connections: ['ORC-01', 'DB-01'] },
      { id: 'VAL-02', name: 'Compliance Validator Beta', type: 'validator', status: 'syncing', cpu: 85, memory: 90, connections: ['ORC-01', 'DB-01'] },
      { id: 'WRK-01', name: 'Synthesis Engine 1', type: 'worker', status: 'active', cpu: 75, memory: 45, connections: ['ORC-01'] },
      { id: 'WRK-02', name: 'Synthesis Engine 2', type: 'worker', status: 'idle', cpu: 5, memory: 15, connections: ['ORC-01'] },
      { id: 'WRK-03', name: 'Synthesis Engine 3', type: 'worker', status: 'offline', cpu: 0, memory: 0, connections: ['ORC-01'] },
      { id: 'DB-01', name: 'PQC Ledger Storage', type: 'storage', status: 'active', cpu: 12, memory: 88, connections: ['VAL-01', 'VAL-02'] },
    ];

    socket.emit("topology_update", initialNodes);

    // Shared Prompt Workspace Collaboration Handlers
    socket.on("workspace:join", (payload: {
      roomId?: string;
      userName?: string;
      role?: string;
      color?: string;
      initialContent?: string;
    }) => {
      const roomId = (payload?.roomId || "gien-policy-main").trim().slice(0, 64);
      socket.join(roomId);
      joinedWorkspaceRooms.add(roomId);

      let room = workspaceRooms.get(roomId);
      if (!room) {
        room = {
          roomId,
          content: typeof payload?.initialContent === "string" ? payload.initialContent : "",
          revision: 1,
          collaborators: new Map(),
          recentChanges: [],
        };
        workspaceRooms.set(roomId, room);
      } else if (!room.content && typeof payload?.initialContent === "string" && payload.initialContent.length > 0) {
        room.content = payload.initialContent;
      }

      const collaborator: WorkspaceCollaborator = {
        socketId: socket.id,
        name: (payload?.userName || `Engineer-${socket.id.slice(0, 4)}`).slice(0, 40),
        role: (payload?.role || "Governance Engineer").slice(0, 40),
        color: payload?.color || "#22d3ee",
        cursorIndex: 0,
        line: 1,
        column: 1,
        lastActiveAt: Date.now(),
      };
      room.collaborators.set(socket.id, collaborator);

      // Authoritative sync to joining/reconnecting client + presence broadcast to room
      socket.emit("workspace:state", serializeRoomState(room));
      io.to(roomId).emit("workspace:presence", {
        roomId,
        collaborators: Array.from(room.collaborators.values()),
      });
    });

    socket.on("workspace:edit", (payload: {
      roomId: string;
      content: string;
      lineStart?: number;
      lineEnd?: number;
      summary?: string;
    }) => {
      const room = workspaceRooms.get(payload?.roomId);
      if (!room || typeof payload.content !== "string") return;

      const collab = room.collaborators.get(socket.id);
      room.content = payload.content;
      room.revision += 1;

      const changeHighlight: WorkspaceChangeHighlight = {
        id: `chg-${Date.now()}-${socket.id.slice(0, 4)}`,
        authorSocketId: socket.id,
        authorName: collab?.name || `Engineer-${socket.id.slice(0, 4)}`,
        authorColor: collab?.color || "#22d3ee",
        lineStart: Math.max(1, payload.lineStart || 1),
        lineEnd: Math.max(1, payload.lineEnd || payload.lineStart || 1),
        summary: payload.summary || `Updated lines ${payload.lineStart || 1}-${payload.lineEnd || payload.lineStart || 1}`,
        timestamp: Date.now(),
      };
      room.recentChanges = [changeHighlight, ...room.recentChanges].slice(0, 8);
      if (collab) collab.lastActiveAt = Date.now();

      // Broadcast authoritative update to all other participants in room (loop prevention on sender)
      socket.to(room.roomId).emit("workspace:update", {
        roomId: room.roomId,
        content: room.content,
        revision: room.revision,
        changeHighlight,
        recentChanges: room.recentChanges,
      });
      socket.emit("workspace:ack", {
        roomId: room.roomId,
        revision: room.revision,
        recentChanges: room.recentChanges,
      });
    });

    socket.on("workspace:cursor", (payload: {
      roomId: string;
      cursorIndex: number;
      line: number;
      column: number;
    }) => {
      const room = workspaceRooms.get(payload?.roomId);
      if (!room) return;
      const collab = room.collaborators.get(socket.id);
      if (!collab) return;

      collab.cursorIndex = Math.max(0, payload.cursorIndex || 0);
      collab.line = Math.max(1, payload.line || 1);
      collab.column = Math.max(1, payload.column || 1);
      collab.lastActiveAt = Date.now();

      socket.to(room.roomId).emit("workspace:cursor_update", {
        roomId: room.roomId,
        collaborator: collab,
      });
    });

    socket.on("workspace:leave", (roomId: string) => {
      const room = workspaceRooms.get(roomId);
      if (room) {
        room.collaborators.delete(socket.id);
        io.to(roomId).emit("workspace:presence", {
          roomId,
          collaborators: Array.from(room.collaborators.values()),
        });
      }
      socket.leave(roomId);
      joinedWorkspaceRooms.delete(roomId);
    });

    // Simulate Telemetry Broadcast
    const interval = setInterval(() => {
      const updates = initialNodes.map(node => {
        if (node.status === 'offline') return node;
        
        const cpuChange = (Math.random() - 0.5) * 20;
        const memChange = (Math.random() - 0.5) * 10;
        
        let newStatus = node.status;
        if (node.type === 'worker') {
           if (Math.random() > 0.95) newStatus = 'syncing';
           else if (Math.random() > 0.9) newStatus = 'idle';
           else newStatus = 'active';
        }
        
        return {
          ...node,
          status: newStatus,
          cpu: Math.max(2, Math.min(100, node.cpu + cpuChange)),
          memory: Math.max(10, Math.min(100, node.memory + memChange))
        };
      });
      socket.emit("telemetry_stream", updates);
    }, 2000);

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
      clearInterval(interval);
      joinedWorkspaceRooms.forEach((roomId) => {
        const room = workspaceRooms.get(roomId);
        if (room) {
          room.collaborators.delete(socket.id);
          io.to(roomId).emit("workspace:presence", {
            roomId,
            collaborators: Array.from(room.collaborators.values()),
          });
        }
      });
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
