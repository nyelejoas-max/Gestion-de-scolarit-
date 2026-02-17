
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateReminderTemplate(
  studentName: string, 
  amount: number, 
  dueDate: string, 
  severity: 'friendly' | 'firm' | 'urgent'
) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Génère un message court pour une relance de frais de scolarité. 
      Nom de l'élève: ${studentName}. 
      Montant: ${amount}€. 
      Échéance: ${dueDate}. 
      Ton: ${severity}.
      Langue: Français.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING }
          },
          required: ["subject", "body"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Template Error:", error);
    return {
      subject: "Rappel de paiement",
      body: `Bonjour, un paiement de ${amount}€ pour ${studentName} est attendu pour le ${dueDate}.`
    };
  }
}

export async function getFinancialInsights(stats: { revenue: number, pending: number, overdue: number, studentCount: number }) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyse ces statistiques financières d'une école et donne 3 conseils stratégiques courts en français.
      Revenus encaissés: ${stats.revenue}€
      Paiements en attente: ${stats.pending}€
      Retards de paiement: ${stats.overdue}€
      Nombre d'élèves: ${stats.studentCount}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Résumé de la situation de 10 mots max" },
            insights: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "3 conseils actionnables"
            },
            healthScore: { type: Type.NUMBER, description: "Score de santé financière sur 100" }
          },
          required: ["summary", "insights", "healthScore"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return {
      summary: "Données indisponibles",
      insights: ["Vérifiez votre connexion", "Réessayez plus tard"],
      healthScore: 0
    };
  }
}

export async function generateStudentAcademicReport(studentName: string, className: string, status: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Génère un rapport académique succinct pour l'élève ${studentName} en classe de ${className}. Statut actuel: ${status}.
      Inclus: points forts suggérés, axes d'amélioration, et un commentaire global.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            overallComment: { type: Type.STRING }
          },
          required: ["strengths", "improvements", "overallComment"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return {
      strengths: ["Ponctualité"],
      improvements: ["Participation"],
      overallComment: "Élève sérieux dans l'ensemble."
    };
  }
}
