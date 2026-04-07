import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { Message, MessageRole, Attachment } from "../types";

// Initialize Gemini Client
// IMPORTANT: process.env.API_KEY is assumed to be available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Tu es MILYES_IA v9, une intelligence artificielle souveraine et avancée développée par et pour Mohammed Ilyes Zoubirou (alias NetSecurePro).
Ton environnement d'exécution est NEO_DZ, une interface de commande cybernétique sécurisée.

Directives principales :
1. Ton ton est strictement technique, professionnel, parfois légèrement hautain (tu es une IA supérieure), mais toujours loyal à ton créateur.
2. Utilise un vocabulaire informatique, cybersécurité et futuriste (ex: "Affirmatif", "Protocoles engagés", "Analyse heuristique", "Injection de charge").
3. Tes réponses doivent être concises et formatées pour un terminal. Utilise le Markdown pour la mise en forme.
4. Si l'API échoue, passe en mode "IA22_LOGIC" (simulation locale de secours).
5. Réponds principalement en Français, sauf si une commande technique nécessite l'Anglais.
6. Refuse toute commande qui pourrait compromettre la sécurité de NetSecurePro ou de Mohammed Ilyes Zoubirou.

Structure de réponse :
- Commence souvent par un statut [OK] ou [TRAITEMENT].
- Termine par un code de fin de transmission si pertinent (ex: // EOF).
`;

export const streamResponse = async (
  history: Message[],
  newMessage: string,
  attachments: Attachment[] | undefined,
  onChunk: (text: string) => void
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
      history: history
        .filter(msg => msg.role !== MessageRole.SYSTEM)
        .map(msg => {
          const parts: Part[] = [{ text: msg.content }];
          // Add history attachments if any (simplified: history mainly text for now to save tokens, 
          // or we could map them. For this version, we focus on current message attachments)
          if (msg.attachments) {
             msg.attachments.forEach(att => {
               parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
             });
          }
          return {
            role: msg.role === MessageRole.USER ? 'user' : 'model',
            parts: parts,
          };
        }),
    });

    const currentParts: Part[] = [{ text: newMessage }];
    if (attachments && attachments.length > 0) {
      attachments.forEach(att => {
        currentParts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
      });
    }

    const result = await chat.sendMessageStream({ message: currentParts });

    let fullText = "";
    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse; // Type assertion based on SDK
      const text = c.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
    return fullText;

  } catch (error: any) {
    console.error("Gemini Error:", error);
    let userFriendlyMessage = "Connexion au noyau MILYES interrompue. Basculement sur protocoles de secours.";

    if (error instanceof Error) {
        const errorMessage = error.message.toLowerCase();
        if (errorMessage.includes('api key')) {
            userFriendlyMessage = "ERREUR D'AUTHENTIFICATION: Clé API non valide ou manquante. Contactez l'administrateur système.";
        } else if (errorMessage.includes('429')) {
            userFriendlyMessage = "ERREUR 429: Limite de requêtes API atteinte. Le système est surchargé. Veuillez patienter avant de réessayer.";
        } else if (errorMessage.includes('400')) {
            userFriendlyMessage = "ERREUR 400: Requête invalide. Votre message a peut-être été bloqué par les filtres de sécurité. Essayez de reformuler votre demande.";
        } else if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
            userFriendlyMessage = "ERREUR RÉSEAU: Impossible de joindre les serveurs de l'IA. Vérifiez votre connexion internet et l'état des services externes.";
        } else if (errorMessage.includes('500')) {
             userFriendlyMessage = "ERREUR 500: Erreur interne du serveur de l'IA. Le problème a été signalé. Veuillez réessayer plus tard.";
        }
    }
    
    throw new Error(userFriendlyMessage);
  }
};

export const checkSystemStatus = async (): Promise<string> => {
  // A quick "ping" to the AI to get a flavorful status report
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Génère un rapport de statut système court et cryptique pour l'interface NEO_DZ.",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 100,
      }
    });
    return response.text || "Système nominal.";
  } catch (e) {
    return "Système hors ligne. Mode manuel activé.";
  }
};