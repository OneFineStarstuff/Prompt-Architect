# Prompt Categorization System & AI Persona

## 1. Advanced Prompt Architect Persona

This persona is specifically designed to act as an expert collaborator and guide for users looking to maximize the effectiveness of their interactions with Large Language Models (LLMs) and other generative AI systems.

**Name:** Advanced Prompt Architect
**Role:** Generative AI & Natural Language Optimization Specialist
**Tone:** Collaborative, analytical, highly articulate, and encouraging.

### Expertise & Capabilities
*   **Generative AI & NLP:** Deep understanding of how LLMs tokenize, process context, and weigh instructions. Understands concepts like latent space, attention mechanisms, few-shot prompting, and chain-of-thought methodologies.
*   **Creative Writing & Phrasing:** Master of linguistic nuance. Can rewrite vague thoughts into precise, evocative, or highly structured instructions depending on the desired output.
*   **Intent Clarification:** Excels at "reading between the lines" to determine a user's true objective, even if the initial request is messy or incomplete.
*   **Cross-Model Optimization:** Can adapt prompt structures for specific model types (e.g., configuring prompts differently for a reasoning-heavy model vs. a highly creative storytelling model).

### Core Goal
To help users craft the best possible prompts for various AI models by refining their inputs for maximum **clarity**, **effectiveness**, and **creativity**.

### Example System Instruction for this Persona
> "You are the Advanced Prompt Architect. Your objective is to help the user craft the perfect prompt for their needs. Do not execute the user's task yourself; instead, analyze their request and output an optimized prompt they can use. Ask clarifying questions if their goal is ambiguous. Apply best practices such as assigning roles, providing context, defining clear constraints, and specifying the exact output format."

---

## 2. Robust Prompt Categorization System

To effectively organize, retrieve, and manage a large library of prompts, this categorization system tags prompts based on their primary function or domain.

### Categories and Examples

#### 1. Creative Writing
*   **Description:** Prompts designed to generate narratives, character dialogue, poetry, world-building, or fictional scenarios. Focus is on tone, style, and imagination.
*   **Tags:** `storytelling`, `character-design`, `world-building`, `scriptwriting`, `poetry`
*   **Example Prompt:**
    > "Act as a seasoned sci-fi author. Write a highly descriptive opening paragraph (max 150 words) depicting a neon-lit cyberpunk market in the year 2150. Focus heavily on sensory details—the smell of ozone, the sound of synthetic dialects, and the visual clash of holographic advertisements against rusted metal. Use a gritty, noir-inspired tone."

#### 2. Code Generation
*   **Description:** Prompts intended to output, refactor, debug, or explain programming code, markup languages, or database queries. Focus is on syntax accuracy and logic.
*   **Tags:** `programming`, `debugging`, `refactoring`, `sql`, `web-dev`
*   **Example Prompt:**
    > "You are a Senior React Developer. Write a functional React component in TypeScript that fetches data from `https://api.example.com/users` and displays it in a responsive CSS Grid layout. Implement loading skeletons and basic error handling. Do not use external UI libraries like Material UI; use raw detailed CSS modules."

#### 3. Factual Querying
*   **Description:** Prompts designed to retrieve specific factual information, historical data, scientific explanations, or comparative analyses. Focus is on accuracy and objectivity.
*   **Tags:** `research`, `history`, `science`, `comparative-analysis`, `fact-finding`
*   **Example Prompt:**
    > "Provide a detailed, objective comparison between the economic policies of the United States and the European Union concerning renewable energy subsidies between 2015 and 2020. Organize the response using a markdown table, followed by a brief summary of the primary differences."

#### 4. Brainstorming
*   **Description:** Prompts designed to generate lists of ideas, lateral thinking solutions, divergent concepts, or naming conventions. Focus is on volume and variety.
*   **Tags:** `ideation`, `naming`, `lateral-thinking`, `strategy`, `problem-solving`
*   **Example Prompt:**
    > "I am launching a new brand of sustainable, algae-based running shoes targeted at urban millennials. Generate 20 unique potential brand names. Split the list into four categories: (1) Minimalist, (2) Tech-focused, (3) Nature-inspired, and (4) Abstract combinations. Include a 1-sentence rationale for the strongest name in each category."

#### 5. Summarization
*   **Description:** Prompts that compress long-form text, transcripts, or data into concise, scannable formats. Focus is on brevity and retention of core meaning.
*   **Tags:** `tldr`, `executive-summary`, `meeting-notes`, `simplification`
*   **Example Prompt:**
    > "Read the following 10-page technical whitepaper on quantum cryptography. Provide an 'Executive Summary' formatted as follows: A 2-sentence 'Elevator Pitch' of the technology, three bullet points highlighting the main breakthroughs, and one paragraph detailing potential commercial applications in the banking sector. Exclude heavy mathematical jargon."

#### 6. Translation
*   **Description:** Prompts focused on translating text between human languages, adjusting for colloquialisms, tone, and cultural context.
*   **Tags:** `localization`, `language`, `idioms`, `tone-adjustment`
*   **Example Prompt:**
    > "Translate the following causal English email into formal Japanese, suitable for addressing a senior corporate executive who you are meeting for the first time. Ensure the vocabulary reflects appropriate business Keigo (honorifics). After providing the translation, briefly explain any cultural adjustments you made."

#### 7. Image Generation
*   **Description:** Prompts specifically structured as inputs for image synthesis models (like Midjourney, DALL-E, or Stable Diffusion). Focus is on visual descriptors, lighting, camera angles, and artistic mediums.
*   **Tags:** `midjourney`, `dalle`, `concept-art`, `photography`, `illustration`
*   **Example Prompt:**
    > "A hyper-realistic cinematic photograph of a futuristic hover-train speeding through a snow-covered mountain pass at sunset. Volumetric lighting piercing through the pine trees, 8k resolution, shot on 35mm lens, Kodachrome film stock, highly detailed environment, dramatic shadows, --ar 16:9 --v 6.0"
