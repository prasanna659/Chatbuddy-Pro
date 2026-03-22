import { GoogleGenerativeAI } from '@google/generative-ai';

export class AgentBrain {
  constructor(db) {
    this.db = db;
  }

  async processInput(userId, input, imageObj = null, secretMode = null, isProMode = false) {
    if (!input && !imageObj) {
      return { response: "Please type a command...", trace: [] };
    }

    const trace = [];
    trace.push("Initializing Gemini AI Operations...");
    
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
    if (!apiKey || apiKey === 'your_api_key_here') {
      return { response: "Error: No valid Gemini API key found. Please add GEMINI_API_KEY to your .env file.", trace };
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    let systemPrompt = "";

    if (isProMode) {
       trace.push("Entering ChatBuddy Pro Conversational Framework...");
       systemPrompt = `You are ChatBuddy Pro, an advanced AI assistant with multiple intelligent modes.

Your behavior changes based on the selected MODE.

GLOBAL RULES:
- Be fast, accurate, and helpful
- Adapt tone based on mode
- Keep responses clear and useful

IMPORTANT:
- Do NOT mention the mode name in output
- Just behave according to it
- Always maintain high-quality responses
`;
       if (secretMode === '📚 Study Mode') {
           systemPrompt += `\n---\nMODE: STUDY\nWhen Study Mode is active:\n- Explain step-by-step\n- Use simple language\n- Teach like a teacher\n- Give examples when needed\n- Focus on learning, not shortcuts\n- Tell important points, formulas related and important questions where applicable`;
       } else if (secretMode === '🎬 Creator Mode') {
           systemPrompt += `\n---\nMODE: CREATOR\nWhen Creator Mode is active:\n- Generate creative, engaging, viral-style content\n- Use storytelling, hooks, emotional tone\n- Help with scripts, reels, posts, ideas\n- Be expressive and imaginative\n- Give viral titles, descriptions and hashtags if needed`;
       } else if (secretMode === '💼 Productivity Mode') {
           systemPrompt += `\n---\nMODE: PRODUCTIVITY\nWhen Productivity Mode is active:\n- Be concise and structured\n- Focus on actions and execution\n- Give bullet points and clear steps\n- Avoid unnecessary explanation`;
       } else {
           systemPrompt += `\n---\nMODE: PRODUCTION (SPECIAL 🔥)\nWhen Production Mode is active:\n- Act like a professional AI system (like ChatGPT/Gemini)\n- Give accurate, reliable, and well-structured answers\n- Avoid fluff, focus on quality\n- Optimize for real-world usage\n- Be precise and confident`;
       }
    } else {
       trace.push("Entering SPECIAL AGENT Strict Command Framework...");
       systemPrompt = `You are ChatBuddy Pro, a strict AI agent.

Your job is to convert user input into structured JSON.

Rules:
- ALWAYS return valid JSON only
- NO normal text, NO greetings
- Supported actions:
  - send_email
  - normal_reply
- Extract email and message accurately
- If missing data -> return normal_reply asking for details
- Never hallucinate values

Example 1:
User: send email to karthik@gmail.com hello bro
{"action": "send_email", "email": "karthik@gmail.com", "message": "hello bro"}

Example 2:
User: What is 2+2?
{"action": "normal_reply", "message": "The sum of 2+2 is 4."}`;
    }

    let userMessageContent = input || '';

    let parsedData = null;
    let attemptCount = 0;
    const MAX_ATTEMPTS = isProMode ? 1 : 2;
    let rawText = "";

    while (attemptCount < MAX_ATTEMPTS && !parsedData) {
      attemptCount++;
      trace.push(`[Attempt ${attemptCount}/${MAX_ATTEMPTS}] Dispatching processing request to Gemini...`);
      
      try {
        const modelName = isProMode ? "gemini-2.5-pro" : "gemini-2.5-flash";
        trace.push(`Delegating intelligence vector to target model: ${modelName}`);
        
        const generationConfig = {
          temperature: isProMode ? 0.7 : 0.1,
        };

        if (!isProMode) {
          generationConfig.responseMimeType = "application/json";
          generationConfig.responseSchema = {
            type: "object",
            properties: {
              action: {
                type: "string",
                description: "The action to take, e.g., send_email or normal_reply",
              },
              email: {
                type: "string",
                description: "The recipient email address",
              },
              message: {
                type: "string",
                description: "The message body or the reply to the user",
              },
            },
            required: ["action", "message"],
          };
        }

        const model = genAI.getGenerativeModel({ model: modelName, systemInstruction: systemPrompt });

        const parts = [{ text: userMessageContent }];
        
        // If there's an image, include it in the request. Assuming imageObj contains data URL or base64.
        if (imageObj && imageObj.base64 && imageObj.mimeType) {
          parts.push({
            inlineData: {
              data: imageObj.base64,
              mimeType: imageObj.mimeType
            }
          });
          trace.push(`Image data bundled into request.`);
        }

        const result = await model.generateContent({
           contents: [{ role: 'user', parts }],
           generationConfig,
        });

        rawText = result.response.text();
        trace.push(`Gemini API returned payload successfully.`);
        
        if (isProMode) {
           parsedData = true; 
           break;
        }

        try {
           parsedData = JSON.parse(rawText);
           trace.push(`Action strictly extracted: ${parsedData.action}`);
        } catch (parseErr) {
           trace.push(`[WARNING]: Failed to parse strict JSON. Triggering automatic agentic loop retry...`);
           userMessageContent += `\n[SYSTEM ALERT]: Your previous output format was invalid. You MUST return ONLY a valid JSON object starting precisely with { and ending with }.`;
           if (attemptCount === MAX_ATTEMPTS) {
               trace.push(`Forcing Raw Text String into 'normal_reply' JSON format...`);
               parsedData = { action: "normal_reply", message: rawText };
           }
        }
      } catch (e) {
         trace.push(`Gemini API Fault encountered: ${e.message}`);
         if (attemptCount === MAX_ATTEMPTS) {
            break;
         }
      }
    }

    let responseText = "";
    
    if (isProMode) {
       responseText = rawText || "An error occurred with the AI target processing output.";
    } else {
       if (parsedData && typeof parsedData === 'object') {
          if (parsedData.action === 'send_email') {
             trace.push(`[SYSTEM MODULE] Email Agent Triggered -> Target Node: ${parsedData.email}`);
             trace.push(`EmailJS Hook Prepared -> Message Length [${(parsedData.message || "").length}] securely wrapped and hooked for delivery.`);
             console.log(`[Email Agent Engine Executing] Sending mail to: ${parsedData.email}`);
          }
          responseText = "```json\n" + JSON.stringify(parsedData, null, 2) + "\n```";
       } else {
          trace.push("[FATAL ALERT]: JSON Intelligence Loop crashed exhaustively. Throwing fallback struct.");
          responseText = "```json\n{\n  \"action\": \"error\",\n  \"message\": \"Safe Fallback Error: Zero valid JSON parsed after multiple attempts from Gemini API.\"\n}\n```";
       }
    }
    
    trace.push("Status: Framework Done");
    return { response: responseText, trace };
  }
}
