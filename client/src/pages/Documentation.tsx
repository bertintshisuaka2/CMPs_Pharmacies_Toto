import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Download, Languages } from "lucide-react";
import { useLocation } from "wouter";
import ReactMarkdown from "react-markdown";

type Language = "en" | "fr";

const translations = {
  en: {
    back: "Back",
    title: "Technical Documentation",
    subtitle: "Complete guide to building the CMPS system",
    download: "Download",
    loading: "Loading documentation...",
    switchTo: "Switch to French",
  },
  fr: {
    back: "Retour",
    title: "Documentation Technique",
    subtitle: "Guide complet de construction du système CMPS",
    download: "Télécharger",
    loading: "Chargement de la documentation...",
    switchTo: "Passer à l'anglais",
  },
};

export default function Documentation() {
  const [, setLocation] = useLocation();
  const [markdown, setMarkdown] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguage] = useState<Language>(() => {
    // Load language preference from localStorage
    const saved = localStorage.getItem("docLanguage");
    return (saved as Language) || "en";
  });

  useEffect(() => {
    // Fetch the documentation markdown file
    fetch("/DOCUMENTATION.md")
      .then((response) => response.text())
      .then((text) => {
        setMarkdown(text);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error loading documentation:", error);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    // Save language preference to localStorage
    localStorage.setItem("docLanguage", language);
  }, [language]);

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CMPS-Documentation.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "fr" : "en"));
  };

  const t = translations[language];

  // Translate markdown content for key sections
  const translateMarkdown = (text: string): string => {
    if (language === "en") return text;

    // French translations for key headers and sections
    return text
      .replace(/# CMPS Pharmacy Management System - Technical Documentation/g, 
        "# Système de Gestion Pharmaceutique CMPS - Documentation Technique")
      .replace(/## Table of Contents/g, "## Table des Matières")
      .replace(/## Introduction/g, "## Introduction")
      .replace(/## What is This System\?/g, "## Qu'est-ce que ce Système ?")
      .replace(/## Technologies Used/g, "## Technologies Utilisées")
      .replace(/## Step-by-Step Build Guide/g, "## Guide de Construction Étape par Étape")
      .replace(/## Database Structure/g, "## Structure de la Base de Données")
      .replace(/## Authentication System/g, "## Système d'Authentification")
      .replace(/## Core Features/g, "## Fonctionnalités Principales")
      .replace(/## Code Examples/g, "## Exemples de Code")
      .replace(/## How Everything Works Together/g, "## Comment Tout Fonctionne Ensemble")
      .replace(/## Project Timeline & Gantt Chart/g, "## Chronologie du Projet & Diagramme de Gantt")
      .replace(/## Project Task Breakdown & Cost Analysis/g, "## Répartition des Tâches & Analyse des Coûts")
      .replace(/### Understanding the Gantt Chart/g, "### Comprendre le Diagramme de Gantt")
      .replace(/### CMPS Project Gantt Chart/g, "### Diagramme de Gantt du Projet CMPS")
      .replace(/### Reading the Chart/g, "### Lecture du Diagramme")
      .replace(/### Task Dependencies Explained/g, "### Explication des Dépendances entre Tâches")
      .replace(/### Project Statistics Summary/g, "### Résumé des Statistiques du Projet")
      .replace(/### Why This Timeline Matters/g, "### Pourquoi ce Calendrier est Important")
      .replace(/### Critical Path Analysis/g, "### Analyse du Chemin Critique")
      .replace(/### Cost Assumptions/g, "### Hypothèses de Coût")
      .replace(/### Complete Task List/g, "### Liste Complète des Tâches")
      .replace(/### Summary & Total Cost/g, "### Résumé & Coût Total")
      .replace(/### Key Insights/g, "### Points Clés")
      .replace(/### Additional Considerations/g, "### Considérations Supplémentaires")
      .replace(/### Conclusion/g, "### Conclusion")
      .replace(/\*\*What we did:\*\*/g, "**Ce que nous avons fait :**")
      .replace(/\*\*Think of it like:\*\*/g, "**Pensez-y comme :**")
      .replace(/\*\*The Database Tables:\*\*/g, "**Les Tables de la Base de Données :**")
      .replace(/\*\*Code Example/g, "**Exemple de Code")
      .replace(/\*\*What it does:\*\*/g, "**Ce qu'il fait :**")
      .replace(/\*\*Features:\*\*/g, "**Fonctionnalités :**")
      .replace(/\*\*Report Types:\*\*/g, "**Types de Rapports :**")
      .replace(/\| Technology \| What It Does \| Why We Use It \|/g, 
        "| Technologie | Ce qu'elle Fait | Pourquoi Nous l'Utilisons |")
      .replace(/\| Task Category \| Specific Task \| Time Estimate/g, 
        "| Catégorie de Tâche | Tâche Spécifique | Estimation du Temps")
      .replace(/\| Category \| Total Hours \| Total Days \| Total Cost/g, 
        "| Catégorie | Heures Totales | Jours Totaux | Coût Total")
      .replace(/\| Metric \| Value \|/g, "| Métrique | Valeur |")
      .replace(/\*\*Total Duration\*\*/g, "**Durée Totale**")
      .replace(/\*\*Working Hours\*\*/g, "**Heures de Travail**")
      .replace(/\*\*Task Categories\*\*/g, "**Catégories de Tâches**")
      .replace(/\*\*Individual Tasks\*\*/g, "**Tâches Individuelles**")
      .replace(/\*\*Estimated Cost\*\*/g, "**Coût Estimé**")
      .replace(/\*\*Developer Rate\*\*/g, "**Taux du Développeur**")
      .replace(/\*\*Longest Phase\*\*/g, "**Phase la Plus Longue**")
      .replace(/\*\*Shortest Phase\*\*/g, "**Phase la Plus Courte**")
      .replace(/\*\*For Project Planning:\*\*/g, "**Pour la Planification du Projet :**")
      .replace(/\*\*For Budget Planning:\*\*/g, "**Pour la Planification Budgétaire :**")
      .replace(/\*\*For Understanding AI Value:\*\*/g, "**Pour Comprendre la Valeur de l'IA :**")
      .replace(/\*\*Time Investment:\*\*/g, "**Investissement en Temps :**")
      .replace(/\*\*Cost Analysis:\*\*/g, "**Analyse des Coûts :**")
      .replace(/\*\*Most Time-Intensive Features:\*\*/g, "**Fonctionnalités les Plus Chronophages :**")
      .replace(/\*\*AI Development Advantage:\*\*/g, "**Avantage du Développement avec IA :**")
      .replace(/This document explains how the CMPS Pharmacy Management System was built/g,
        "Ce document explique comment le Système de Gestion Pharmaceutique CMPS a été construit")
      .replace(/Think of this as a recipe book/g, 
        "Pensez-y comme un livre de recettes")
      .replace(/The CMPS Pharmacy Management System is like a \*\*digital notebook\*\* for pharmacies/g,
        "Le Système de Gestion Pharmaceutique CMPS est comme un **cahier numérique** pour les pharmacies")
      .replace(/Think of these technologies as the \*\*tools and materials\*\*/g,
        "Pensez à ces technologies comme les **outils et matériaux**")
      .replace(/We created 14 different "filing cabinets"/g,
        "Nous avons créé 14 \"classeurs\" différents")
      .replace(/\*\*End of Documentation\*\*/g, "**Fin de la Documentation**")
      .replace(/For technical support or questions, contact \*\*Bertin Tshisuaka\*\*, Software Engineer and Founder of Divalaser Software Solution at Bertintshisuaka25@gmail.com/g, 
        "Pour le support technique ou des questions, contactez **Bertin Tshisuaka**, Ingénieur Logiciel et Fondateur de Divalaser Software Solution à Bertintshisuaka25@gmail.com");
  };

  const translatedMarkdown = translateMarkdown(markdown);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/")}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                {t.back}
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-900 rounded-lg">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {t.title}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {t.subtitle}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Language Toggle Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                className="gap-2"
                title={t.switchTo}
              >
                <Languages className="h-4 w-4" />
                <span className="font-semibold">{language.toUpperCase()}</span>
              </Button>
              <Button
                onClick={handleDownload}
                className="bg-slate-900 hover:bg-slate-800 gap-2"
                size="sm"
              >
                <Download className="h-4 w-4" />
                {t.download}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto mb-4"></div>
                  <p className="text-slate-600">{t.loading}</p>
                </div>
              </div>
            ) : (
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({ children }: { children?: React.ReactNode }) => (
                      <h1 className="text-3xl font-bold text-slate-900 mb-4 pb-2 border-b-2 border-slate-200">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }: { children?: React.ReactNode }) => (
                      <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }: { children?: React.ReactNode }) => (
                      <h3 className="text-xl font-semibold text-slate-800 mt-6 mb-3">
                        {children}
                      </h3>
                    ),
                    p: ({ children }: { children?: React.ReactNode }) => (
                      <p className="text-slate-700 leading-relaxed mb-4">
                        {children}
                      </p>
                    ),
                    code: ({ inline, children, ...props }: any) =>
                      inline ? (
                        <code
                          className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-sm font-mono"
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <code
                          className="block bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm font-mono my-4"
                          {...props}
                        >
                          {children}
                        </code>
                      ),
                    table: ({ children }: { children?: React.ReactNode }) => (
                      <div className="overflow-x-auto my-6">
                        <table className="min-w-full divide-y divide-slate-200 border border-slate-200 rounded-lg">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }: { children?: React.ReactNode }) => (
                      <thead className="bg-slate-50">{children}</thead>
                    ),
                    th: ({ children }: { children?: React.ReactNode }) => (
                      <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">
                        {children}
                      </th>
                    ),
                    td: ({ children }: { children?: React.ReactNode }) => (
                      <td className="px-4 py-3 text-sm text-slate-700 border-t border-slate-200">
                        {children}
                      </td>
                    ),
                    ul: ({ children }: { children?: React.ReactNode }) => (
                      <ul className="list-disc list-inside space-y-2 my-4 text-slate-700">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }: { children?: React.ReactNode }) => (
                      <ol className="list-decimal list-inside space-y-2 my-4 text-slate-700">
                        {children}
                      </ol>
                    ),
                    blockquote: ({ children }: { children?: React.ReactNode }) => (
                      <blockquote className="border-l-4 border-slate-300 pl-4 py-2 my-4 italic text-slate-600 bg-slate-50 rounded-r">
                        {children}
                      </blockquote>
                    ),
                    hr: () => <hr className="my-8 border-slate-200" />,
                    img: ({ src, alt }: { src?: string; alt?: string }) => (
                      <img
                        src={src}
                        alt={alt}
                        className="max-w-full h-auto rounded-lg shadow-md my-6"
                      />
                    ),
                  }}
                >
                  {translatedMarkdown}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
