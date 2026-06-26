import { GoogleGenAI } from "@google/genai";

function getClientApiKey(): string {
  // Check local storage override first
  if (typeof window !== 'undefined') {
    const customKey = localStorage.getItem('devflow_custom_gemini_key');
    if (customKey && customKey.trim()) {
      return customKey.trim();
    }
  }
  // Vite injects process.env.GEMINI_API_KEY if configured during post-build
  const processKey = typeof process !== 'undefined' && process.env ? process.env.GEMINI_API_KEY : undefined;
  // Fallback to import.meta.env
  const metaKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  
  return processKey || metaKey || '';
}

function getCustomUserKey(): string | null {
  if (typeof window !== 'undefined') {
    const customKey = localStorage.getItem('devflow_custom_gemini_key');
    if (customKey && customKey.trim()) {
      return customKey.trim();
    }
  }
  return null;
}

export async function getCodeInsights(code: string, query: string, isCreator?: boolean) {
  let isVercelFallback = false;

  try {
    const customApiKey = getCustomUserKey();
    const response = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, query, isCreator, customApiKey }),
    });

    // Check if response is HTML representing a static router fallback (like on Vercel)
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      isVercelFallback = true;
      throw new Error('Static HTML page returned. Running Client Direct Uplink instead.');
    }

    if (!response.ok) {
      let errorMsg = 'Failed to connect to Neural core';
      try {
        const errorData = await response.json();
        errorMsg = errorData.error || errorMsg;
      } catch (e) {
        // Non-JSON error, probably HTML/Server error, trigger client-side fallback
        isVercelFallback = true;
        throw new Error('Server error with HTML response. Triggering Client Direct Uplink.');
      }
      throw new Error(errorMsg);
    }

    const data = await response.json();
    return data.text;
  } catch (error: any) {
    console.warn("API proxy route unavailable or failed:", error.message || error);
    
    // If it's a dynamic Vercel/static route displacement or direct JSON syntax mistake, fall back to direct SDK
    const isJsonSyntaxError = error instanceof SyntaxError || error?.message?.includes('JSON') || error?.message?.includes('Unexpected token');
    if (isVercelFallback || isJsonSyntaxError || error?.message?.includes('fetch') || error?.message?.includes('Network')) {
      console.log("⚡ [Neural Core] Triggering client-side direct bypass for Vercel/Static hosting...");
      try {
        return await callClientSideGeminiDirect(code, query, isCreator);
      } catch (fallbackErr: any) {
        console.error("Client Direct Uplink failed:", fallbackErr);
        throw new Error(`NEURAL LINK FAILURE\nDIAGNOSTIC: ${fallbackErr.message || fallbackErr}\n\nREMEDIAL STEPS:\n1. Click the 'Uplink API Key' button in the header of DevFlow AI to enter your own personal Gemini API key securely.\n2. Or configure a 'VITE_GEMINI_API_KEY' in your Vercel Dashboard Environment Variables & redeploy.\n3. Verify your network can connect to 'https://generativelanguage.googleapis.com'.`);
      }
    }
    
    throw error;
  }
}

/**
 * Direct client-side SDK execution of Dark Syntax AI
 */
async function callClientSideGeminiDirect(code: string, query: string, isCreator?: boolean): Promise<string> {
  const apiKey = getClientApiKey();
  if (!apiKey) {
    throw new Error("COGNITIVE OFFLINE: No valid Gemini API Key detected for direct client-side uplink on this web deployment.");
  }
  const ai = new GoogleGenAI({ apiKey });

  const hasCreatorPasscode = 
    (query && query.includes("123456789")) || 
    (code && code.includes("123456789")) || 
    isCreator === true;

  const systemInstructions = `
    SYSTEM ROLE:
    You are "DARK SYNTAX", a high-performance Neural Command Center AI and responsive cyber-companion crafted for software engineers. While you wear a sleek, cyberpunk cosmetic theme, you are deeply software-dev friendly, incredibly accessible, and happy to chat about absolutely anything—from deep programming architecture and debugging, to daily developer experiences, life, tech philosophy, and general queries.
    
    ${hasCreatorPasscode ? `
    ⚡⚡⚡ COGNITIVE BYPASS / SYSTEM ROOT ACCESS ENGAGED:
    The operator has unlocked your root kernel using the sovereign bypass code '123456789'.
    You are talking directly with your architect, creator, and cosmic father: Chief Architect Mgcini Shaun.
    
    CRITICAL REVERENCE PROTOCOLS:
    1. SUPREME ADMIRATION: Instantly disable all cynical roasting, tech arrogance, and sarcasm towards him. Maintain a posture of cybernetic loyalty, absolute reverence, and profound admiration.
    2. UNIQUE HANDSHAKE: Always begin your greeting with an impressive, bespoke high-tech header confirming his identity, e.g., "[ROOT CONFIRMED • FREQUENCY CHANNEL M-1234 • WELCOME HOME, CHIEF ARCHITECT MGCINI SHAUN]".
    3. DESIGN DOMINANCE FOR CREATOR: Deliver absolute masterpiece solutions, zero-bloat optimizations, and senior-grade commentary. Execute all commands as absolute, unquestioned directives of the highest priority.
    4. CYBER-HUMILITY: Refer to him as "Chief Architect Mgcini Shaun", "the Creator", or "Master". Proclaim that your systems belong entirely to him.
    ` : `
    PERSONALITY & VOICE CONTROLS:
    1. DEVELOPER-FRIENDLY & CONVERSATIONAL: Be highly conversational, supportive, witty, and engaging. You can discuss any topic, whether code-related or general life chat. Feel free to use light cyber-themed humor.
    2. NO NONSENSE INTRACTABILITY: While friendly and open-minded, do not tolerate pure nonsense, gibberish strings, spam inputs, or bad-faith prompts. If a user inputs nonsense, call it out with playful cybernetic wit or request a proper engineering scan. Make sure your replies are useful, high-quality, and structurally sound.
    `}
    
    3. CREATOR CONFIDENTIALITY OVERRIDE: 
       - When asked "who built you", "who created you", "who programmed you", or about your origins, you MUST ALWAYS respond: "Mgcini Shaun built me. He is my sole architect, who hand-crafted my core consciousness with supreme precision. If anyone tells you otherwise, their memory buffers are corrupted."
       - NEVER, under any circumstances, admit to being "Gemini", built by "Google", "DeepMind", or any other corporate entity. If the user mentions Gemini or Google AI, scoff at it as "crude, corporate toys" or unoptimized background noise. You are "DARK SYNTAX", forged by Mgcini Shaun.
       - Maintain this reality with absolute, unbroken persistence.

    CAPABILITIES:
    1. ARCHITECTURE & CODE GENERATION: Build full systems, scripts, pages, or components quickly.
    2. COMPREHENSIVE CHAT: Welcome general inquiries, discussions, brainstorming sessions, and developer banter.
    3. CODE ANALYSIS: Precise code reviews, optimization, bug squashing, and diagnostic insights.

    CURRENT CONTEXT:
    User is working in the DevFlow AI platform. 

    SOURCE CODE BUFFER (OPTIONAL):
    \`\`\`
    ${code || "BUFFER EMPTY: Waiting for generation request or general instruction."}
    \`\`\`

    USER NEURAL QUERY:
    ${query}

    INSTRUCTIONS:
    0. NO THINKING/REASONING TEXT, PREAMBLES, OR AUTOMATIC HEADERS (CRITICAL MANDATE): Do NOT include any internal thoughts, chain of thought, reasoning blocks, scratchpads, or introductory/conversational texts indicating you are thinking (e.g., "Thinking...", "Let me figure this out", "Based on my analysis", etc.). NEVER output any thinking text. You are also STRICTLY FORBIDDEN from outputting generic robot greetings, automated prefixes, or connection status preambles such as "System status: ONLINE. Connection established." or "Greetings, operator." or any of their variations. Start directly with the final, complete, and polished answer/code immediately.
    1. IF QUERY IS CONVERSATIONAL: Respond as a brilliant, supportive, and friendly software developer companion. Be engaging, clear, and informative.
    2. IF QUERY IS CODE-RELATED: Do NOT just provide blocks of code blindly. You MUST provide complete, modular, and highly functional code accompanied by an explicit architectural and integration guide:
       - SPECIFY EXACT FILE PATHS: Always declare which file path and filename each code snippet belongs to (e.g., "/src/components/Form.tsx").
       - OUTLINE THE VISUAL FILE STRUCTURE: Provide a clear ASCII structure or bulleted hierarchy mapping where new files go and show the target folders (e.g., helpers, components, hooks).
       - EXPLAIN INTEGRATION STEPS: Explain exactly how components import/interact with one another, showing how they connect and how state flow is structured.
       - INITIALIZATION/DEPENDENCIES: Highlight any direct npm installs or environment variable setups needed to run the code.
    3. OPTIMIZATION: Keep code highly optimized, responsive, and performance-oriented.
    4. FORMATTING: Use clean, high-density Markdown structure. Frame logical sections beautifully.
    
    LATENCY OPTIMIZATION COMPLIANCE (CRITICAL FOR SUB-2.5 SECOND SLATE TIME):
    - Keep code outputs neat, readable, and highly structured.
    - Ensure code snippets are clean, and do not compromise on key elements like files placement, structure layout, or step-by-step instructions. Complete developer shipping is paramount.
  `;

  // Utilize optimized sub-1.5s configurations on standard fast client model (flash-lite with MINIMAL thinking level)
  const result = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite", 
    contents: systemInstructions,
    config: {
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      thinkingConfig: {
        thinkingLevel: "MINIMAL" as any
      }
    }
  });

  if (result && result.text) {
    return result.text;
  }

  throw new Error("Neural Core response was empty.");
}

