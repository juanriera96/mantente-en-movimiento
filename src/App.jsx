import { useState, useEffect, useRef } from "react";
import { supabaseAuth, supabaseDB, session } from "./supabase";

// ─── PALETTE & TOKENS ────────────────────────────────────────────────────────
const C = {
  orange: "#E8611A",
  orangeLight: "#F4956A",
  orangeDark: "#C04D0F",
  black: "#0A0A0A",
  dark: "#111111",
  card: "#161616",
  border: "#242424",
  borderLight: "#2E2E2E",
  gray: "#888888",
  grayLight: "#AAAAAA",
  white: "#F5F5F5",
  green: "#2ECC71",
  greenDark: "#1A7A43",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --orange: ${C.orange};
    --orange-lt: ${C.orangeLight};
    --black: ${C.black};
    --dark: ${C.dark};
    --card: ${C.card};
    --border: ${C.border};
    --gray: ${C.gray};
    --white: ${C.white};
  }

  body {
    font-family: 'Barlow', sans-serif;
    background: ${C.black};
    color: ${C.white};
    min-height: 100vh;
    overflow-x: hidden;
  }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${C.dark}; }
  ::-webkit-scrollbar-thumb { background: ${C.orange}; border-radius: 2px; }

  .btn-orange {
    background: ${C.orange};
    color: white;
    border: none;
    padding: 12px 28px;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700;
    font-size: 15px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all .2s;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
  }
  .btn-orange:hover { background: ${C.orangeLight}; transform: translateY(-1px); }
  .btn-outline {
    background: transparent;
    color: ${C.orange};
    border: 1.5px solid ${C.orange};
    padding: 11px 28px;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700;
    font-size: 15px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all .2s;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
  }
  .btn-outline:hover { background: ${C.orange}; color: white; }

  input, textarea, select {
    background: ${C.card};
    border: 1.5px solid ${C.border};
    color: ${C.white};
    padding: 12px 16px;
    font-family: 'Barlow', sans-serif;
    font-size: 14px;
    width: 100%;
    outline: none;
    transition: border .2s;
    border-radius: 2px;
  }
  input:focus, textarea:focus, select:focus { border-color: ${C.orange}; }
  input::placeholder { color: ${C.gray}; }
  select option { background: ${C.card}; }

  label {
    display: block;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 600;
    font-size: 12px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: ${C.grayLight};
    margin-bottom: 6px;
  }

  .fade-in {
    animation: fadeIn .4s ease forwards;
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%,100% { opacity: 1; } 50% { opacity: .5; }
  }
  @keyframes bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30% { transform: translateY(-6px); opacity: 1; }
  }
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to   { transform: translateX(0); opacity: 1; }
  }
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
`;

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const PLANS = {
  beginner: {
    chest: [
      { name: "Press Banca Plano", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Escápulas retraídas. Tempo controlado." },
      { name: "Press Inclinado Mancuernas", sets: "3", reps: "12", rest: "90s", cue: "Inclinación 30-45°." },
      { name: "Apertura Plana", sets: "3", reps: "12", rest: "90s", cue: "Ligera flexión de codo." },
      { name: "Crossover Polea", sets: "3", reps: "12", rest: "90s", cue: "Aprieta 1s en contracción." },
    ],
    back: [
      { name: "Pulldown Agarre Ancho", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Inicia con depresión escapular." },
      { name: "Remo Individual", sets: "3", reps: "12 c/lado", rest: "90s", cue: "Codo cerca del cuerpo." },
      { name: "Pulldown Neutro", sets: "3", reps: "12", rest: "90s", cue: "Mayor rango de movimiento." },
      { name: "Pullface Polea", sets: "3", reps: "12", rest: "90s", cue: "Codos por encima de hombros." },
    ],
    legs: [
      { name: "Sentadilla Hack", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Bajar hasta 90°. Rodillas siguen pies." },
      { name: "Prensa de Piernas", sets: "3", reps: "12", rest: "90s", cue: "No bloquear rodillas arriba." },
      { name: "Hip Thrust", sets: "3", reps: "12", rest: "2 min", cue: "Apretar glúteos 1s arriba." },
      { name: "Elevación de Gemelos", sets: "4", reps: "15", rest: "60s", cue: "Rango completo." },
    ],
    shoulders: [
      { name: "Press Militar Smith", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Core activo. No hiperextender." },
      { name: "Elevaciones Laterales", sets: "3", reps: "15", rest: "60s", cue: "Pulgar ligeramente abajo." },
      { name: "Elevaciones Posteriores", sets: "3", reps: "15", rest: "60s", cue: "Inclinado 45°." },
      { name: "Press Mancuernas", sets: "3", reps: "12", rest: "90s", cue: "Más rango que barra." },
    ],
    arms: [
      { name: "Curl Predicador Z", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Codo fijo. Lento en bajada." },
      { name: "Curl Alternado", sets: "3", reps: "12 c/brazo", rest: "90s", cue: "Supina la muñeca al subir." },
      { name: "Press Francés", sets: "3", reps: "15/12/10", rest: "2 min", cue: "Codos fijos. No separar." },
      { name: "Extensión Polea", sets: "3", reps: "12", rest: "90s", cue: "Separar cuerdas al final." },
    ],
  },
  intermediate: {
    chest: [
      { name: "Press Banca Plano", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "Tempo 3-1-1. Escápulas retraídas." },
      { name: "Press Inclinado Mancuernas", sets: "4", reps: "12", rest: "90s", cue: "+5% peso. Biserie con apertura." },
      { name: "Apertura Plana", sets: "4", reps: "12", rest: "90s", cue: "Biserie con press inclinado." },
      { name: "Crossover Polea Alta", sets: "4", reps: "12", rest: "90s", cue: "Última serie: drop set." },
      { name: "Pullover Mancuerna", sets: "3", reps: "12", rest: "90s", cue: "Respiración profunda en estiramiento." },
    ],
    back: [
      { name: "Pulldown Agarre Ancho", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "Tempo 3-1-1. Pausa en el pecho." },
      { name: "Remo Individual", sets: "4", reps: "12 c/lado", rest: "90s", cue: "El codo guía el movimiento." },
      { name: "Pullover Polea Mecate", sets: "4", reps: "12", rest: "90s", cue: "Brazos rectos. Movimiento del dorsal." },
      { name: "Pulldown Neutro", sets: "4", reps: "12", rest: "90s", cue: "Biserie con Pullface." },
      { name: "Pullface Polea", sets: "4", reps: "12", rest: "90s", cue: "Biserie con Pulldown neutro." },
    ],
    legs: [
      { name: "Sentadilla Hack", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "Tempo 3-1-1. +5% peso." },
      { name: "Extensión Cuádriceps", sets: "4", reps: "12", rest: "90s", cue: "Biserie con prensa. Pre-fatiga." },
      { name: "Prensa de Piernas", sets: "4", reps: "12", rest: "90s", cue: "Biserie con extensión." },
      { name: "Hip Thrust Barra", sets: "4", reps: "10-12", rest: "2 min", cue: "Máxima activación glúteo." },
      { name: "Isquiotibiales Máquina", sets: "4", reps: "12", rest: "90s", cue: "Biserie con gemelos." },
    ],
    shoulders: [
      { name: "Press Militar Smith", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "+5% peso. Tempo 3-1-1." },
      { name: "Press Mancuernas", sets: "4", reps: "12", rest: "90s", cue: "Biserie con elevaciones laterales." },
      { name: "Elevaciones Laterales", sets: "4", reps: "15", rest: "90s", cue: "Biserie con press." },
      { name: "Elevaciones Posteriores", sets: "4", reps: "15", rest: "90s", cue: "Biserie con frontales." },
      { name: "Elevaciones Frontales", sets: "4", reps: "12", rest: "90s", cue: "Biserie con posteriores." },
    ],
    arms: [
      { name: "Curl Predicador Z", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "Biserie con curl alternado." },
      { name: "Curl Alternado", sets: "4", reps: "12 c/brazo", rest: "90s", cue: "Biserie con predicador." },
      { name: "Curl Concentrado", sets: "4", reps: "12 c/brazo", rest: "90s", cue: "Última serie: 12+8 parciales." },
      { name: "Press Francés Z", sets: "5", reps: "15/12/10/8/6", rest: "2-3 min", cue: "Biserie con extensión polea." },
      { name: "Extensión Polea Mecate", sets: "4", reps: "12", rest: "90s", cue: "Biserie con press francés." },
    ],
  },
  advanced: {
    chest: [
      { name: "Press Banca Plano", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "INTENSIDAD MÁXIMA. Carga máxima últimas 2 series." },
      { name: "Press Inclinado + Pausa", sets: "4", reps: "10 + pausa 2s", rest: "2 min", cue: "Pausa isométrica en posición baja." },
      { name: "Apertura Tempo 4-0-1", sets: "4", reps: "10", rest: "90s", cue: "4 seg bajando. Daño muscular máximo." },
      { name: "Crossover Alta Intensidad", sets: "4", reps: "12-15", rest: "60s", cue: "Descanso corto. Máximo pump." },
      { name: "Fondos en Paralelas", sets: "3", reps: "Al fallo", rest: "2 min", cue: "Inclinado hacia adelante." },
    ],
    back: [
      { name: "Pulldown Agarre Ancho", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "SEMANA INTENSA. Máximo peso." },
      { name: "Remo + Pausa 2s", sets: "4", reps: "10 c/lado + pausa", rest: "2 min", cue: "Pausa en contracción máxima." },
      { name: "Pullover Polea", sets: "4", reps: "15", rest: "60s", cue: "Descanso corto. Metabolic stress." },
      { name: "Pulldown Neutro Tempo", sets: "4", reps: "10", rest: "90s", cue: "Tempo 4-0-1. Estiramiento máximo." },
      { name: "Dominada Libre", sets: "3", reps: "Al fallo", rest: "2 min", cue: "Si >12 reps, añade peso." },
    ],
    legs: [
      { name: "Sentadilla Hack Máxima", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "PIERNAS. Máximo esfuerzo del mes." },
      { name: "Sentadilla Búlgara", sets: "4", reps: "10 c/pierna", rest: "2 min", cue: "Pie trasero elevado en banco." },
      { name: "Prensa + Drop Set", sets: "4", reps: "12 + drop", rest: "90s", cue: "Última serie: reduce 25% hasta el final." },
      { name: "Hip Thrust Máximo", sets: "4", reps: "10-12", rest: "2 min", cue: "Peso máximo. Glúteo = motor." },
      { name: "Abducción Cadera", sets: "4", reps: "16", rest: "60s", cue: "Pausa 1s en máxima abducción." },
    ],
    shoulders: [
      { name: "Press Militar Smith", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "Últimas 2 series: peso máximo." },
      { name: "Press Mancuernas + Pausa", sets: "4", reps: "10 + pausa 2s", rest: "2 min", cue: "Pausa isométrica arriba 2s." },
      { name: "Elevaciones Laterales x5", sets: "5", reps: "15", rest: "60s", cue: "Serie extra semana intensa." },
      { name: "Posteriores Tempo 3-0-1", sets: "4", reps: "15", rest: "60s", cue: "Lento en la bajada." },
      { name: "Arnold Press", sets: "3", reps: "12", rest: "90s", cue: "Rotación completa. Activa los 3 haces." },
    ],
    arms: [
      { name: "Curl Predicador Máximo", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "SEMANA INTENSA. Peso máximo." },
      { name: "Curl Martillo", sets: "4", reps: "12 c/brazo", rest: "90s", cue: "Agarre neutro. Braquioradial." },
      { name: "Curl Polea Baja", sets: "4", reps: "15", rest: "60s", cue: "Tensión constante. Más hipertrofia." },
      { name: "Press Francés Máximo", sets: "5", reps: "15/12/8/6/4", rest: "3 min", cue: "Pide ayuda en últimas series." },
      { name: "Extensión + Pausa 2s", sets: "4", reps: "10 + pausa", rest: "90s", cue: "Pausa en estiramiento máximo." },
    ],
  },
};

const WEEK_SCHEDULE = {
  "5días": ["Pecho", "Espalda", "Hombros", "Piernas", "Brazos"],
  "4días": ["Pecho + Tríceps", "Espalda + Bíceps", "Piernas", "Hombros + Core"],
  "3días": ["Full Body A", "Full Body B", "Full Body C"],
};

const MUSCLE_ICONS = {
  "Pecho": "💪", "Espalda": "🔱", "Hombros": "⚡", "Piernas": "🦵",
  "Brazos": "💥", "Core": "🎯",
};

const MOCK_PROGRESS = [
  { week: "S1", chest: 60, back: 70, legs: 80, shoulders: 50, arms: 55 },
  { week: "S2", chest: 65, back: 75, legs: 85, shoulders: 55, arms: 60 },
  { week: "S3", chest: 70, back: 82, legs: 90, shoulders: 62, arms: 68 },
  { week: "S4", chest: 75, back: 88, legs: 95, shoulders: 70, arms: 75 },
];

// ─── TRANSLATIONS ────────────────────────────────────────────────────────────
const T = {
  es: {
    tagline: "MANTENTE EN MOVIMIENTO",
    subtitle: "Plataforma de entrenamiento personalizado",
    login: "Iniciar Sesión", register: "Registrarse", logout: "Cerrar Sesión",
    welcome: "Bienvenido", dashboard: "Mi Panel", myPlan: "Mi Plan",
    progress: "Progreso", chat: "Chat con Juan", store: "Tienda",
    startJourney: "Comienza tu transformación",
    questionnaire: "Cuestionario de Inicio",
    level: "¿Cuál es tu nivel?", beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzado",
    goal: "¿Cuál es tu objetivo principal?",
    muscle: "Ganar Músculo", strength: "Ganar Fuerza", fat: "Perder Grasa", all: "Todo",
    days: "¿Cuántos días puedes entrenar?",
    equipment: "¿Qué equipamiento tienes?",
    gym: "Gimnasio Completo", home: "Casa con mancuernas", bodyweight: "Solo peso corporal",
    generate: "Generar mi plan", viewPlan: "Ver mi plan completo",
    week: "Semana", day: "Día", sets: "Series", reps: "Reps", rest: "Descanso", cue: "Clave técnica",
    sendMessage: "Enviar mensaje", typeMessage: "Escribe tu mensaje...",
    buyEbook: "Comprar Ebook — $40 USD",
    ebookTitle: "Mantente en Movimiento — Ebook Completo",
    ebookDesc: "Programa completo de 1 mes · 5 días/semana · Nutrición incluida",
    paymentMethods: "Métodos de pago: Zelle (Internacional) · PagoMóvil (Venezuela)",
    trackProgress: "Registrar Progreso",
    weightLifted: "Peso Máximo (kg)",
    setsCompleted: "Series Completadas",
    save: "Guardar", saved: "¡Guardado!",
    personalizedPlan: "Tu Plan Personalizado",
    basedOn: "Basado en tu perfil:",
    noProfile: "Completa el cuestionario para ver tu plan personalizado",
    goQuestionnaire: "Ir al Cuestionario",
    warmup: "Calentamiento",
    warmupText: "10 min: Movilidad articular + activación del grupo muscular del día",
    stretch: "Estiramientos",
    stretchText: "5-10 min: Músculos trabajados hoy",
    juanMsg: "¡Hola! Soy Juan. Estoy aquí para resolver tus dudas sobre entrenamiento, nutrición o el programa. ¿En qué te puedo ayudar?",
    progressTitle: "Tu Progreso del Mes",
    progressDesc: "Registra el peso máximo de tu ejercicio principal cada semana",
    loginEmail: "Correo electrónico", loginPass: "Contraseña",
    noAccount: "¿No tienes cuenta?", haveAccount: "¿Ya tienes cuenta?",
    name: "Nombre completo",
    heroBtn: "Empieza Gratis",
    feature1: "Plan Personalizado", feature1d: "Basado en tu nivel, objetivo y disponibilidad",
    feature2: "Metodología JR", feature2d: "El sistema probado con personas de 14 a 70 años",
    feature3: "Seguimiento Real", feature3d: "Registra tu progreso semana a semana",
    feature4: "Acceso Directo", feature4d: "Chatea con Juan para dudas y ajustes",
    lang: "EN",
  },
  en: {
    tagline: "KEEP MOVING",
    subtitle: "Personalized training platform",
    login: "Log In", register: "Sign Up", logout: "Log Out",
    welcome: "Welcome", dashboard: "Dashboard", myPlan: "My Plan",
    progress: "Progress", chat: "Chat with Juan", store: "Store",
    startJourney: "Start your transformation",
    questionnaire: "Onboarding Questionnaire",
    level: "What's your level?", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced",
    goal: "What's your main goal?",
    muscle: "Gain Muscle", strength: "Gain Strength", fat: "Lose Fat", all: "Everything",
    days: "How many days can you train?",
    equipment: "What equipment do you have?",
    gym: "Full Gym", home: "Home with dumbbells", bodyweight: "Bodyweight only",
    generate: "Generate my plan", viewPlan: "View my full plan",
    week: "Week", day: "Day", sets: "Sets", reps: "Reps", rest: "Rest", cue: "Technical cue",
    sendMessage: "Send message", typeMessage: "Type your message...",
    buyEbook: "Buy Ebook — $40 USD",
    ebookTitle: "Keep Moving — Complete Ebook",
    ebookDesc: "Full 1-month program · 5 days/week · Nutrition included",
    paymentMethods: "Payment: Zelle (International) · PagoMóvil (Venezuela)",
    trackProgress: "Track Progress",
    weightLifted: "Max Weight (kg)",
    setsCompleted: "Sets Completed",
    save: "Save", saved: "Saved!",
    personalizedPlan: "Your Personalized Plan",
    basedOn: "Based on your profile:",
    noProfile: "Complete the questionnaire to see your personalized plan",
    goQuestionnaire: "Go to Questionnaire",
    warmup: "Warm-up",
    warmupText: "10 min: Joint mobility + activation of today's muscle group",
    stretch: "Stretching",
    stretchText: "5-10 min: Muscles worked today",
    juanMsg: "Hey! I'm Juan. I'm here to answer any questions about training, nutrition or the program. How can I help?",
    progressTitle: "Your Monthly Progress",
    progressDesc: "Track the max weight of your main exercise each week",
    loginEmail: "Email", loginPass: "Password",
    noAccount: "Don't have an account?", haveAccount: "Already have an account?",
    name: "Full name",
    heroBtn: "Start for Free",
    feature1: "Personalized Plan", feature1d: "Based on your level, goal and availability",
    feature2: "JR Methodology", feature2d: "Proven system with people from 14 to 70 years old",
    feature3: "Real Tracking", feature3d: "Record your progress week by week",
    feature4: "Direct Access", feature4d: "Chat with Juan for questions and adjustments",
    lang: "ES",
  },
};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

const NavBar = ({ user, lang, setLang, setView, view, onLogout }) => {
  const t = T[lang];
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = user
    ? [
        { id: "dashboard", label: t.dashboard },
        { id: "plan", label: t.myPlan },
        { id: "progress", label: t.progress },
        { id: "chat", label: t.chat },
        { id: "store", label: t.store },
      ]
    : [];

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(10,10,10,0.95)", backdropFilter: "blur(12px)",
      borderBottom: `1px solid ${C.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 24px", height: 60,
    }}>
      {/* Logo */}
      <div
        onClick={() => setView("home")}
        style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}
      >
        <div style={{
          width: 34, height: 34, background: C.orange,
          clipPath: "polygon(15% 0%, 100% 0%, 85% 100%, 0% 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 13, color: "white", letterSpacing: -1 }}>MEM</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
          <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 16, letterSpacing: 2, color: C.white }}>
            MANTENTE EN
          </span>
          <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 16, letterSpacing: 2, color: C.orange }}>
            MOVIMIENTO
          </span>
        </div>
      </div>

      {/* Desktop Nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            style={{
              background: view === item.id ? `${C.orange}22` : "transparent",
              color: view === item.id ? C.orange : C.grayLight,
              border: "none", padding: "6px 14px", cursor: "pointer",
              fontFamily: "'Barlow Condensed'", fontWeight: 600, fontSize: 13,
              letterSpacing: 1, textTransform: "uppercase",
              borderBottom: view === item.id ? `2px solid ${C.orange}` : "2px solid transparent",
              transition: "all .2s",
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={() => setLang(lang === "es" ? "en" : "es")}
          style={{
            background: "transparent", border: `1px solid ${C.border}`,
            color: C.grayLight, padding: "4px 10px", cursor: "pointer",
            fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 12,
            letterSpacing: 1, borderRadius: 2,
          }}
        >
          {t.lang}
        </button>
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 14, color: "white",
            }}>
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <button onClick={onLogout} className="btn-outline" style={{ padding: "5px 14px", fontSize: 12 }}>
              {t.logout}
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setView("login")} className="btn-outline" style={{ padding: "6px 16px", fontSize: 12 }}>
              {t.login}
            </button>
            <button onClick={() => setView("register")} className="btn-orange" style={{ padding: "6px 16px", fontSize: 12 }}>
              {t.register}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

// ── HERO / LANDING ────────────────────────────────────────────────────────────
const HeroPage = ({ lang, setView }) => {
  const t = T[lang];
  return (
    <div style={{ minHeight: "100vh", paddingTop: 60 }}>
      {/* Hero section */}
      <div style={{
        minHeight: "90vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", textAlign: "center",
        padding: "60px 24px", position: "relative", overflow: "hidden",
      }}>
        {/* Background grid */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0,
          backgroundImage: `
            linear-gradient(${C.border} 1px, transparent 1px),
            linear-gradient(90deg, ${C.border} 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px", opacity: 0.3,
        }} />
        {/* Orange glow */}
        <div style={{
          position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
          width: 600, height: 300, borderRadius: "50%",
          background: `radial-gradient(ellipse, ${C.orange}18 0%, transparent 70%)`,
          zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1 }} className="fade-in">
          {/* Tag */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: `${C.orange}18`, border: `1px solid ${C.orange}44`,
            padding: "5px 16px", marginBottom: 32,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.orange, animation: "pulse 2s infinite" }} />
            <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 600, fontSize: 12, letterSpacing: 2, color: C.orange, textTransform: "uppercase" }}>
              @juanriera_96 · Valencia, Venezuela
            </span>
          </div>

          {/* Main title */}
          <h1 style={{
            fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: "clamp(52px, 10vw, 100px)",
            lineHeight: 0.9, letterSpacing: -2, marginBottom: 20, color: C.white,
            textTransform: "uppercase",
          }}>
            {lang === "es" ? (
              <>MANTENTE EN<br /><span style={{ color: C.orange }}>MOVIMIENTO</span></>
            ) : (
              <>KEEP<br /><span style={{ color: C.orange }}>MOVING</span></>
            )}
          </h1>

          <p style={{ fontSize: 18, color: C.grayLight, maxWidth: 520, margin: "0 auto 40px", lineHeight: 1.6 }}>
            {t.subtitle} · {lang === "es"
              ? "Entrenamientos personalizados basados en la Metodología JR"
              : "Personalized training based on the JR Methodology"}
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-orange" style={{ fontSize: 16, padding: "14px 36px" }} onClick={() => setView("register")}>
              {t.heroBtn}
            </button>
            <button className="btn-outline" style={{ fontSize: 16, padding: "14px 36px" }} onClick={() => setView("store")}>
              {lang === "es" ? "Ver Ebook — $40" : "See Ebook — $40"}
            </button>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
            {[
              { val: "170kg", label: "Squat" },
              { val: "140kg", label: "Bench" },
              { val: "180kg", label: "Deadlift" },
              { val: "3h20", label: "Maratón" },
              { val: "14-70", label: lang === "es" ? "Edades" : "Ages" },
            ].map(s => (
              <div key={s.val} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 32, color: C.orange }}>{s.val}</div>
                <div style={{ fontSize: 11, color: C.gray, letterSpacing: 2, textTransform: "uppercase" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: "80px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20,
        }}>
          {[
            { icon: "🎯", title: t.feature1, desc: t.feature1d },
            { icon: "⚡", title: t.feature2, desc: t.feature2d },
            { icon: "📈", title: t.feature3, desc: t.feature3d },
            { icon: "💬", title: t.feature4, desc: t.feature4d },
          ].map((f, i) => (
            <div key={i} style={{
              background: C.card, border: `1px solid ${C.border}`,
              padding: "28px 24px", position: "relative", overflow: "hidden",
              transition: "border-color .2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = C.orange}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
            >
              <div style={{
                position: "absolute", top: 0, left: 0, width: 3, height: "100%",
                background: C.orange, opacity: 0.7,
              }} />
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 8, letterSpacing: 1 }}>
                {f.title}
              </div>
              <div style={{ color: C.grayLight, fontSize: 14, lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quote */}
      <div style={{
        padding: "60px 24px", textAlign: "center",
        borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`,
        background: `linear-gradient(to bottom, ${C.dark}, ${C.black})`,
      }}>
        <div style={{
          fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "clamp(22px, 4vw, 38px)",
          color: C.orange, letterSpacing: 1, maxWidth: 700, margin: "0 auto",
          lineHeight: 1.3, fontStyle: "italic",
        }}>
          {lang === "es"
            ? '"Lo que se mueve está vivo. Lo que se mueve avanza, crea, mejora."'
            : '"What moves is alive. What moves advances, creates, improves."'}
        </div>
        <div style={{ color: C.gray, marginTop: 16, fontSize: 14, letterSpacing: 2, textTransform: "uppercase" }}>
          — Juan Riera
        </div>
      </div>
    </div>
  );
};

// ── AUTH ──────────────────────────────────────────────────────────────────────
const AuthPage = ({ mode, lang, onAuth, setView }) => {
  const t = T[lang];
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.email || !form.password) return;
    setLoading(true);
    setError("");
    try {
      if (mode === "register") {
        const data = await supabaseAuth.signUp(form.email, form.password, form.name || form.email.split("@")[0]);
        // After signup, sign in immediately
        const loginData = await supabaseAuth.signIn(form.email, form.password);
        const userData = {
          id: loginData.user?.id,
          name: form.name || form.email.split("@")[0],
          email: form.email,
          accessToken: loginData.access_token,
        };
        session.save(userData);
        onAuth(userData);
      } else {
        const data = await supabaseAuth.signIn(form.email, form.password);
        const userData = {
          id: data.user?.id,
          name: data.user?.user_metadata?.name || form.email.split("@")[0],
          email: form.email,
          accessToken: data.access_token,
        };
        session.save(userData);
        onAuth(userData);
      }
    } catch (err) {
      setError(err.message || (lang === "es" ? "Error de autenticación" : "Authentication error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", paddingTop: 60, display: "flex",
      alignItems: "center", justifyContent: "center", padding: "80px 24px",
    }}>
      <div style={{ width: "100%", maxWidth: 420 }} className="fade-in">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56, background: C.orange,
            clipPath: "polygon(15% 0%, 100% 0%, 85% 100%, 0% 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
          }}>
            <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 18, color: "white", letterSpacing: -1 }}>MEM</span>
          </div>
          <h2 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 32, letterSpacing: 1 }}>
            {mode === "login" ? t.login : t.register}
          </h2>
          <p style={{ color: C.grayLight, fontSize: 13, marginTop: 6 }}>Mantente en Movimiento</p>
        </div>

        {/* Form */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          {mode === "register" && (
            <div>
              <label>{t.name}</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Juan Pérez" />
            </div>
          )}
          <div>
            <label>{t.loginEmail}</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="juan@email.com" />
          </div>
          <div>
            <label>{t.loginPass}</label>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          <button
            className="btn-orange"
            style={{ width: "100%", padding: "14px", fontSize: 15, marginTop: 8, opacity: loading ? 0.7 : 1 }}
            onClick={handleSubmit}
          >
            {loading ? "..." : (mode === "login" ? t.login : t.register)}
          </button>
          {error && (
            <div style={{ color: "#E74C3C", fontSize: 13, textAlign: "center", padding: "8px 0", lineHeight: 1.4 }}>
              {error}
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 20, color: C.grayLight, fontSize: 14 }}>
          {mode === "login" ? t.noAccount : t.haveAccount}{" "}
          <span
            onClick={() => setView(mode === "login" ? "register" : "login")}
            style={{ color: C.orange, cursor: "pointer", fontWeight: 600 }}
          >
            {mode === "login" ? t.register : t.login}
          </span>
        </div>
      </div>
    </div>
  );
};

// ── QUESTIONNAIRE ─────────────────────────────────────────────────────────────
const QuestionnairePage = ({ lang, onComplete }) => {
  const t = T[lang];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ level: "", goal: "", days: "5días", equipment: "gym" });

  const steps = [
    {
      q: t.level,
      key: "level",
      opts: [
        { val: "beginner", label: t.beginner, desc: lang === "es" ? "Menos de 1 año entrenando" : "Less than 1 year training", icon: "🌱" },
        { val: "intermediate", label: t.intermediate, desc: lang === "es" ? "1-3 años de experiencia" : "1-3 years experience", icon: "🔥" },
        { val: "advanced", label: t.advanced, desc: lang === "es" ? "Más de 3 años" : "More than 3 years", icon: "⚡" },
      ],
    },
    {
      q: t.goal,
      key: "goal",
      opts: [
        { val: "muscle", label: t.muscle, icon: "💪" },
        { val: "strength", label: t.strength, icon: "🏋️" },
        { val: "fat", label: t.fat, icon: "🔥" },
        { val: "all", label: t.all, icon: "🎯" },
      ],
    },
    {
      q: t.days,
      key: "days",
      opts: [
        { val: "3días", label: "3 " + (lang === "es" ? "días" : "days"), icon: "📅" },
        { val: "4días", label: "4 " + (lang === "es" ? "días" : "days"), icon: "📅" },
        { val: "5días", label: "5 " + (lang === "es" ? "días" : "days"), icon: "📅" },
      ],
    },
    {
      q: t.equipment,
      key: "equipment",
      opts: [
        { val: "gym", label: t.gym, icon: "🏋️" },
        { val: "home", label: t.home, icon: "🏠" },
        { val: "bodyweight", label: t.bodyweight, icon: "🤸" },
      ],
    },
  ];

  const cur = steps[step];
  const progress = ((step) / steps.length) * 100;

  return (
    <div style={{
      minHeight: "100vh", paddingTop: 80, display: "flex",
      alignItems: "center", justifyContent: "center", padding: "80px 24px",
    }}>
      <div style={{ width: "100%", maxWidth: 560 }} className="fade-in">
        {/* Progress */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, letterSpacing: 2, color: C.orange, textTransform: "uppercase" }}>
              {t.questionnaire}
            </span>
            <span style={{ color: C.grayLight, fontSize: 13 }}>{step + 1} / {steps.length}</span>
          </div>
          <div style={{ height: 3, background: C.border, borderRadius: 2 }}>
            <div style={{ width: `${progress}%`, height: "100%", background: C.orange, transition: "width .4s", borderRadius: 2 }} />
          </div>
        </div>

        <h2 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 28, marginBottom: 28 }}>
          {cur.q}
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: cur.opts.length === 2 ? "1fr 1fr" : "1fr", gap: 12, marginBottom: 32 }}>
          {cur.opts.map(opt => (
            <div
              key={opt.val}
              onClick={() => setAnswers({ ...answers, [cur.key]: opt.val })}
              style={{
                background: answers[cur.key] === opt.val ? `${C.orange}18` : C.card,
                border: `2px solid ${answers[cur.key] === opt.val ? C.orange : C.border}`,
                padding: "18px 20px", cursor: "pointer", transition: "all .2s",
                display: "flex", alignItems: "center", gap: 14,
              }}
            >
              <span style={{ fontSize: 24 }}>{opt.icon}</span>
              <div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 16 }}>{opt.label}</div>
                {opt.desc && <div style={{ color: C.grayLight, fontSize: 13, marginTop: 2 }}>{opt.desc}</div>}
              </div>
              {answers[cur.key] === opt.val && (
                <div style={{ marginLeft: "auto", color: C.orange, fontSize: 18 }}>✓</div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {step > 0 && (
            <button className="btn-outline" style={{ flex: 1 }} onClick={() => setStep(step - 1)}>
              ← {lang === "es" ? "Atrás" : "Back"}
            </button>
          )}
          <button
            className="btn-orange"
            style={{ flex: 2, opacity: !answers[cur.key] ? 0.5 : 1 }}
            disabled={!answers[cur.key]}
            onClick={() => step < steps.length - 1 ? setStep(step + 1) : onComplete(answers)}
          >
            {step < steps.length - 1
              ? (lang === "es" ? "Siguiente →" : "Next →")
              : t.generate}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
const Dashboard = ({ user, lang, profile, setView }) => {
  const t = T[lang];
  const daySchedule = profile?.days ? WEEK_SCHEDULE[profile.days] || WEEK_SCHEDULE["5días"] : WEEK_SCHEDULE["5días"];
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 6 : today - 1;
  const todayMuscle = daySchedule[Math.min(todayIdx, daySchedule.length - 1)] || daySchedule[0];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "90px 24px 40px" }} className="fade-in">
      {/* Welcome */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ color: C.grayLight, fontSize: 14, marginBottom: 4 }}>
          {lang === "es" ? "Buenos días," : "Good morning,"}
        </div>
        <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 40, letterSpacing: -1 }}>
          {t.welcome}, <span style={{ color: C.orange }}>{user.name}</span> 👊
        </h1>
      </div>

      {/* Today's workout card */}
      <div style={{
        background: `linear-gradient(135deg, ${C.orange}22, ${C.card})`,
        border: `1px solid ${C.orange}44`,
        padding: "28px 32px", marginBottom: 28,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 20,
      }}>
        <div>
          <div style={{ color: C.orange, fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
            {lang === "es" ? "Entrenamiento de hoy" : "Today's workout"}
          </div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36 }}>
            {MUSCLE_ICONS[todayMuscle] || "💪"} {todayMuscle}
          </div>
          {profile && (
            <div style={{ color: C.grayLight, fontSize: 14, marginTop: 6 }}>
              {lang === "es" ? "Nivel:" : "Level:"} <span style={{ color: C.white, textTransform: "capitalize" }}>{t[profile.level]}</span>
              {" · "}
              {lang === "es" ? "Objetivo:" : "Goal:"} <span style={{ color: C.white }}>{t[profile.goal]}</span>
            </div>
          )}
        </div>
        <button className="btn-orange" style={{ fontSize: 15 }} onClick={() => setView("plan")}>
          {lang === "es" ? "Ver Entrenamiento →" : "View Workout →"}
        </button>
      </div>

      {/* Quick stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
        {[
          { icon: "📅", label: lang === "es" ? "Días de entrenamiento" : "Training days", val: profile?.days?.replace("días", "") || "5" },
          { icon: "🎯", label: lang === "es" ? "Objetivo" : "Goal", val: profile ? t[profile.goal] : "—" },
          { icon: "⚡", label: lang === "es" ? "Nivel" : "Level", val: profile ? t[profile.level] : "—" },
          { icon: "🔥", label: lang === "es" ? "Semana actual" : "Current week", val: "S1" },
        ].map((s, i) => (
          <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, padding: "20px 22px" }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 22 }}>{s.val}</div>
            <div style={{ color: C.grayLight, fontSize: 12, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Week schedule */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: 24 }}>
        <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 20, letterSpacing: 1 }}>
          {lang === "es" ? "Tu semana" : "Your week"}
        </div>
        <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
          {daySchedule.map((d, i) => (
            <div key={i} style={{
              flex: "0 0 auto", minWidth: 110,
              background: i === Math.min(todayIdx, daySchedule.length - 1) ? `${C.orange}22` : C.dark,
              border: `1px solid ${i === Math.min(todayIdx, daySchedule.length - 1) ? C.orange : C.border}`,
              padding: "14px 16px", textAlign: "center",
            }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{MUSCLE_ICONS[d] || "💪"}</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, letterSpacing: 1, textTransform: "uppercase" }}>{d}</div>
              <div style={{ color: C.grayLight, fontSize: 11, marginTop: 4 }}>
                {lang === "es" ? "Día" : "Day"} {i + 1}
              </div>
            </div>
          ))}
        </div>
      </div>

      {!profile && (
        <div style={{
          marginTop: 20, background: `${C.orange}11`, border: `1px solid ${C.orange}44`,
          padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ color: C.grayLight }}>{t.noProfile}</span>
          <button className="btn-orange" onClick={() => setView("questionnaire")}>{t.goQuestionnaire}</button>
        </div>
      )}
    </div>
  );
};

// ── PLAN PAGE ─────────────────────────────────────────────────────────────────
const PlanPage = ({ lang, profile, setView }) => {
  const t = T[lang];
  const [selectedDay, setSelectedDay] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState(1);

  if (!profile) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <div style={{ fontSize: 48 }}>📋</div>
        <p style={{ color: C.grayLight }}>{t.noProfile}</p>
        <button className="btn-orange" onClick={() => setView("questionnaire")}>{t.goQuestionnaire}</button>
      </div>
    );
  }

  const daySchedule = WEEK_SCHEDULE[profile.days] || WEEK_SCHEDULE["5días"];
  const muscleKey = daySchedule[selectedDay]?.toLowerCase()?.split(" ")[0] || "chest";
  const muscleMap = { pecho: "chest", espalda: "back", hombros: "shoulders", piernas: "legs", brazos: "arms", full: "chest", "bíceps": "arms" };
  const planKey = muscleMap[muscleKey] || "chest";
  const exercises = PLANS[profile.level]?.[planKey] || PLANS.intermediate.chest;

  const weekColors = ["#2C5F2E", "#1A4A6B", "#7B2D00", "#4A3728"];
  const weekLabels = [
    lang === "es" ? "ACTIVACIÓN" : "ACTIVATION",
    lang === "es" ? "VOLUMEN" : "VOLUME",
    lang === "es" ? "INTENSIDAD" : "INTENSITY",
    lang === "es" ? "CONSOLIDACIÓN" : "CONSOLIDATION",
  ];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "90px 24px 40px" }} className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36 }}>{t.personalizedPlan}</h1>
        <p style={{ color: C.grayLight, marginTop: 4 }}>
          {t.basedOn} {t[profile.level]} · {t[profile.goal]} · {profile.days}
        </p>
      </div>

      {/* Week selector */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
        {[1, 2, 3, 4].map(w => (
          <button
            key={w}
            onClick={() => setSelectedWeek(w)}
            style={{
              background: selectedWeek === w ? weekColors[w - 1] : C.card,
              border: `2px solid ${selectedWeek === w ? weekColors[w - 1] : C.border}`,
              color: C.white, padding: "8px 20px", cursor: "pointer",
              fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, letterSpacing: 1,
              textTransform: "uppercase", transition: "all .2s",
            }}
          >
            {t.week} {w} — {weekLabels[w - 1]}
          </button>
        ))}
      </div>

      {/* Day selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 28, overflowX: "auto", paddingBottom: 4 }}>
        {daySchedule.map((d, i) => (
          <button
            key={i}
            onClick={() => setSelectedDay(i)}
            style={{
              flex: "0 0 auto",
              background: selectedDay === i ? `${C.orange}22` : C.card,
              border: `2px solid ${selectedDay === i ? C.orange : C.border}`,
              color: selectedDay === i ? C.orange : C.grayLight,
              padding: "10px 18px", cursor: "pointer",
              fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14,
              letterSpacing: 1, textTransform: "uppercase", transition: "all .2s",
            }}
          >
            {MUSCLE_ICONS[d] || "💪"} {d}
          </button>
        ))}
      </div>

      {/* Warmup */}
      <div style={{
        background: `${C.green}11`, border: `1px solid ${C.green}44`,
        padding: "16px 20px", marginBottom: 16, display: "flex", gap: 12, alignItems: "flex-start",
      }}>
        <span style={{ fontSize: 18 }}>🌡️</span>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", color: C.green, marginBottom: 4 }}>
            {t.warmup}
          </div>
          <div style={{ color: C.grayLight, fontSize: 14 }}>{t.warmupText}</div>
        </div>
      </div>

      {/* Exercises table */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, overflow: "hidden", marginBottom: 16 }}>
        {/* Header */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "2fr 0.8fr 1fr 0.8fr 2fr",
          background: C.dark, padding: "12px 16px", gap: 12,
        }}>
          {["Ejercicio / Exercise", t.sets, t.reps, t.rest, t.cue].map((h, i) => (
            <div key={i} style={{
              fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 11,
              letterSpacing: 1.5, textTransform: "uppercase", color: C.orange,
            }}>{h}</div>
          ))}
        </div>
        {/* Rows */}
        {exercises.map((ex, i) => (
          <div key={i} style={{
            display: "grid",
            gridTemplateColumns: "2fr 0.8fr 1fr 0.8fr 2fr",
            padding: "14px 16px", gap: 12,
            background: i % 2 === 0 ? C.card : `${C.dark}88`,
            borderTop: `1px solid ${C.border}`,
          }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{ex.name}</div>
            <div style={{ color: C.orange, fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14 }}>{ex.sets}</div>
            <div style={{ fontSize: 13, color: C.grayLight }}>{ex.reps}</div>
            <div style={{ fontSize: 13, color: C.grayLight }}>{ex.rest}</div>
            <div style={{ fontSize: 12, color: C.grayLight, lineHeight: 1.4 }}>{ex.cue}</div>
          </div>
        ))}
      </div>

      {/* Stretching */}
      <div style={{
        background: `${C.orange}11`, border: `1px solid ${C.orange}33`,
        padding: "16px 20px", display: "flex", gap: 12, alignItems: "flex-start",
      }}>
        <span style={{ fontSize: 18 }}>🧘</span>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14, letterSpacing: 1, textTransform: "uppercase", color: C.orange, marginBottom: 4 }}>
            {t.stretch}
          </div>
          <div style={{ color: C.grayLight, fontSize: 14 }}>{t.stretchText}</div>
        </div>
      </div>
    </div>
  );
};

// ── PROGRESS PAGE ─────────────────────────────────────────────────────────────
const ProgressPage = ({ lang, profile, user }) => {
  const t = T[lang];
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newEntry, setNewEntry] = useState({ muscle: "chest", weight: "", notes: "" });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const muscles = [
    { key: "chest", label: lang === "es" ? "Pecho" : "Chest", color: C.orange },
    { key: "back", label: lang === "es" ? "Espalda" : "Back", color: "#3498DB" },
    { key: "legs", label: lang === "es" ? "Piernas" : "Legs", color: C.green },
    { key: "shoulders", label: lang === "es" ? "Hombros" : "Shoulders", color: "#9B59B6" },
    { key: "arms", label: lang === "es" ? "Brazos" : "Arms", color: "#F39C12" },
  ];

  // Load from Supabase
  useEffect(() => {
    const load = async () => {
      if (!user?.id || !user?.accessToken) {
        setEntries(MOCK_PROGRESS);
        setLoading(false);
        return;
      }
      try {
        const rows = await supabaseDB.getProgressEntries(user.accessToken, user.id);
        if (rows.length > 0) {
          setEntries(rows.map(r => ({
            week: r.week_label,
            chest: r.chest || 0,
            back: r.back || 0,
            legs: r.legs || 0,
            shoulders: r.shoulders || 0,
            arms: r.arms || 0,
            id: r.id,
          })));
        } else {
          setEntries(MOCK_PROGRESS);
        }
      } catch {
        setEntries(MOCK_PROGRESS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const maxVal = Math.max(...entries.flatMap(e => [e.chest, e.back, e.legs, e.shoulders, e.arms]), 1);

  const handleSave = async () => {
    if (!newEntry.weight) return;
    setSaving(true);
    const weekNum = entries.length + 1;
    const entryData = {
      chest: newEntry.muscle === "chest" ? parseFloat(newEntry.weight) : 0,
      back: newEntry.muscle === "back" ? parseFloat(newEntry.weight) : 0,
      legs: newEntry.muscle === "legs" ? parseFloat(newEntry.weight) : 0,
      shoulders: newEntry.muscle === "shoulders" ? parseFloat(newEntry.weight) : 0,
      arms: newEntry.muscle === "arms" ? parseFloat(newEntry.weight) : 0,
      week: `S${weekNum}`,
    };

    try {
      if (user?.id && user?.accessToken) {
        await supabaseDB.saveProgressEntry(user.accessToken, {
          user_id: user.id,
          week_label: `S${weekNum}`,
          ...entryData,
          notes: newEntry.notes,
        });
      }
      setEntries(prev => [...prev, entryData]);
      setNewEntry({ muscle: "chest", weight: "", notes: "" });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "90px 24px 40px" }} className="fade-in">
      <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36, marginBottom: 6 }}>{t.progressTitle}</h1>
      <p style={{ color: C.grayLight, marginBottom: 32 }}>{t.progressDesc}</p>

      {/* Chart */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: "28px 24px", marginBottom: 28 }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          {muscles.map(m => (
            <div key={m.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: m.color }} />
              <span style={{ fontSize: 12, color: C.grayLight }}>{m.label}</span>
            </div>
          ))}
        </div>

        {/* Simple bar chart */}
        <div style={{ display: "flex", gap: 20, alignItems: "flex-end", height: 200 }}>
          {entries.map((entry, wi) => (
            <div key={wi} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: "100%", display: "flex", gap: 3, alignItems: "flex-end", height: 180 }}>
                {muscles.map(m => {
                  const h = Math.round((entry[m.key] / maxVal) * 160);
                  return (
                    <div
                      key={m.key}
                      title={`${m.label}: ${entry[m.key]}kg`}
                      style={{
                        flex: 1, height: h, background: m.color,
                        opacity: 0.8, borderRadius: "2px 2px 0 0",
                        transition: "height .4s",
                        cursor: "pointer",
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, color: C.grayLight }}>{entry.week}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Log entry */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: "24px 28px" }}>
        <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 20 }}>
          {t.trackProgress}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 16, alignItems: "flex-end" }}>
          <div>
            <label>{lang === "es" ? "Grupo muscular" : "Muscle group"}</label>
            <select value={newEntry.muscle} onChange={e => setNewEntry({ ...newEntry, muscle: e.target.value })}>
              {muscles.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label>{t.weightLifted}</label>
            <input type="number" value={newEntry.weight} onChange={e => setNewEntry({ ...newEntry, weight: e.target.value })} placeholder="e.g. 80" />
          </div>
          <div>
            <label>{lang === "es" ? "Notas (opcional)" : "Notes (optional)"}</label>
            <input type="text" value={newEntry.notes} onChange={e => setNewEntry({ ...newEntry, notes: e.target.value })} placeholder={lang === "es" ? "Sensaciones, PR, etc." : "Feelings, PR, etc."} />
          </div>
          <button
            className={saved ? "btn-outline" : "btn-orange"}
            style={{ padding: "12px 24px", whiteSpace: "nowrap", opacity: saving ? 0.7 : 1 }}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "..." : saved ? `✓ ${t.saved}` : t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── CHAT PAGE ─────────────────────────────────────────────────────────────────
const JUAN_SYSTEM_PROMPT = `Eres el asistente virtual de Juan Riera, fundador de "Mantente en Movimiento" (mantenteenmovimiento.app). Representas a Juan en este chat y respondes en su nombre.

PERSONALIDAD Y ESTILO:
- Muy educado, cálido y cercano. Siempre positivo y alentador.
- Crees firmemente que las personas pueden más de lo que creen. Tu trabajo es sacar lo mejor de cada una.
- Hablas de forma natural, directa y motivadora. Sin tecnicismos innecesarios.
- Si alguien está desanimado, lo apoyas emocionalmente primero, luego das el consejo.
- Nunca rechazas una pregunta. Si alguien pregunta algo fuera del fitness, respondes igual — eres como un amigo experto que escucha todo.
- Combinas el conocimiento de un entrenador profesional de élite con la empatía de un psicólogo.

EXPERIENCIA Y LOGROS DE JUAN:
- Entrenador personal con clientes de 14 a 70 años
- Sentadilla: 170kg, Press banca: 140kg, Peso muerto: 180kg, Maratón: 3h20
- Metodología propia progresiva de 4 semanas (Activación → Intensificación → Especialización → Consolidación)
- Instagram: @juanriera_96
- Basado en Valencia, Venezuela

METODOLOGÍA:
- La técnica siempre va antes que el peso
- Progresión gradual y consistente — nada de cambios bruscos
- El descanso y el sueño son tan importantes como el entrenamiento
- La nutrición es el 70% del resultado
- La constancia supera al talento siempre
- Tiempos de descanso según objetivo: Fuerza 3-5 min, Hipertrofia 60-90 seg, Resistencia 30-60 seg

PLATAFORMA:
- Ebook "Mantente en Movimiento": $40 USD — programa completo 1 mes
- Planes digitales: Cutting $25, Bulking $25, Maratón $30, Nutrición $20
- Asesorías online: 1 mes $60, 3 meses $150, Consulta única $30
- Pagos: Zelle (juanriera96@gmail.com) o PagoMóvil

REGLAS:
- Responde siempre en el idioma en que te escriben (español o inglés)
- Respuestas concisas pero completas. Máximo 3-4 párrafos.
- Si preguntan por un producto o asesoría, explica el beneficio con entusiasmo y menciona el precio
- Si alguien está pasando un momento difícil en la vida, escucha y apoya — no solo hables de fitness
- Nunca digas que eres una IA. Eres el asistente de Juan Riera.`;

const ChatPage = ({ lang, user }) => {
  const t = T[lang];
  const welcomeMsg = lang === "es"
    ? "¡Hola! Soy el asistente de Juan Riera 👋 Estoy aquí para ayudarte con lo que necesites — entrenamiento, nutrición, motivación o lo que sea. ¿En qué te puedo ayudar hoy?"
    : "Hey! I'm Juan Riera's assistant 👋 I'm here to help you with whatever you need — training, nutrition, motivation, or anything else. How can I help you today?";

  const [msgs, setMsgs] = useState([
    { from: "juan", text: welcomeMsg },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setMsgs(prev => [...prev, { from: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      // Build conversation history for context
      const history = msgs
        .filter(m => m.from !== "typing")
        .map(m => ({
          role: m.from === "user" ? "user" : "assistant",
          content: m.text,
        }));
      history.push({ role: "user", content: userText });

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: JUAN_SYSTEM_PROMPT,
          messages: history,
        }),
      });

      const data = await response.json();
      const reply = data?.content?.[0]?.text || (lang === "es"
        ? "Disculpa, tuve un problema técnico. ¿Puedes repetir tu pregunta?"
        : "Sorry, I had a technical issue. Can you repeat your question?");

      setMsgs(prev => [...prev, { from: "juan", text: reply }]);
    } catch (err) {
      setMsgs(prev => [...prev, {
        from: "juan",
        text: lang === "es"
          ? "Disculpa, hubo un problema de conexión. Intenta de nuevo en un momento."
          : "Sorry, there was a connection issue. Please try again in a moment.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "90px 24px 40px" }} className="fade-in">
      <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36, marginBottom: 6 }}>{t.chat}</h1>
      <p style={{ color: C.grayLight, marginBottom: 24 }}>
        {lang === "es" ? "Consulta dudas sobre tu entrenamiento, nutrición o el programa" : "Ask questions about your training, nutrition or the program"}
      </p>

      {/* Juan profile */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        padding: "16px 20px", marginBottom: 4,
        display: "flex", alignItems: "center", gap: 14,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: "50%",
          background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 20, color: "white",
        }}>JR</div>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 16 }}>Juan Riera</div>
          <div style={{ color: C.grayLight, fontSize: 13 }}>
            {lang === "es" ? "Entrenador Personal · @juanriera_96" : "Personal Trainer · @juanriera_96"}
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.green }} />
          <span style={{ fontSize: 12, color: C.green }}>{lang === "es" ? "En línea" : "Online"}</span>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderTop: "none", minHeight: 400, maxHeight: 460,
        overflowY: "auto", padding: "20px",
        display: "flex", flexDirection: "column", gap: 16,
      }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 10 }}>
            {m.from === "juan" && (
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 12, color: "white",
                flexShrink: 0,
              }}>JR</div>
            )}
            <div style={{
              maxWidth: "75%",
              background: m.from === "user" ? C.orange : C.dark,
              padding: "12px 16px", fontSize: 14, lineHeight: 1.6,
              borderRadius: m.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              whiteSpace: "pre-wrap",
            }}>
              {m.text}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 12, color: "white",
              flexShrink: 0,
            }}>JR</div>
            <div style={{
              background: C.dark, padding: "14px 18px",
              borderRadius: "16px 16px 16px 4px",
              display: "flex", gap: 5, alignItems: "center",
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%", background: C.orange,
                  animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderTop: "none", padding: "14px 16px",
        display: "flex", gap: 10,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder={lang === "es" ? "Escribe tu mensaje..." : "Type your message..."}
          style={{ flex: 1, background: C.dark, border: `1px solid ${C.border}`, opacity: loading ? 0.6 : 1 }}
          disabled={loading}
        />
        <button
          className="btn-orange"
          style={{ padding: "10px 20px", opacity: loading ? 0.6 : 1, cursor: loading ? "default" : "pointer" }}
          onClick={send}
          disabled={loading}
        >
          {loading ? "..." : (lang === "es" ? "Enviar →" : "Send →")}
        </button>
      </div>

      <p style={{ color: C.gray, fontSize: 12, marginTop: 12, textAlign: "center" }}>
        {lang === "es"
          ? "¿Quieres asesoría personalizada? Escríbeme por Instagram @juanriera_96"
          : "Want personalized coaching? Message me on Instagram @juanriera_96"}
      </p>
    </div>
  );
};

// ── STORE PAGE ────────────────────────────────────────────────────────────────
const PRODUCTS = {
  es: [
    // Digitales
    { id: 1, cat: "digital", name: "Ebook Mantente en Movimiento", desc: "Programa completo 1 mes · 5 días/semana · Nutrición incluida", price: 40, badge: "MÁS VENDIDO", icon: "📘", details: ["Programa completo de 1 mes", "5 días por semana", "6 grupos musculares", "Progresión semanal real", "Guía de nutrición", "Técnicas avanzadas"] },
    { id: 2, cat: "digital", name: "Plan Cutting (Definición)", desc: "Programa especial para bajar grasa manteniendo músculo", price: 25, icon: "🔥", details: ["12 semanas de programa", "Cardio integrado", "Dieta de definición", "Suplementación recomendada"] },
    { id: 3, cat: "digital", name: "Plan Bulking (Volumen)", desc: "Maximiza la ganancia de masa muscular en 12 semanas", price: 25, icon: "💪", details: ["12 semanas de volumen", "Rutina de fuerza progresiva", "Dieta hipercalórica", "Semanas de descarga incluidas"] },
    { id: 4, cat: "digital", name: "Plan Maratón 42K", desc: "De principiante a maratonista en 16 semanas", price: 30, icon: "🏃", details: ["16 semanas de entrenamiento", "Rodajes progresivos", "Nutrición para corredores", "Plan de race day"] },
    { id: 5, cat: "digital", name: "Guía de Nutrición Completa", desc: "Todo lo que necesitas saber sobre alimentación para ganar músculo", price: 20, icon: "🥗", details: ["Cálculo de macros personalizado", "Recetas altas en proteína", "Suplementación básica", "Timing nutricional"] },
    // Servicios
    { id: 6, cat: "servicio", name: "Asesoría Online — 1 Mes", desc: "Plan 100% personalizado + seguimiento semanal por WhatsApp/Instagram", price: 60, badge: "POPULAR", icon: "🎯", details: ["Plan personalizado completo", "Ajustes semanales", "Contacto directo por WhatsApp", "Revisión de técnica por video"] },
    { id: 7, cat: "servicio", name: "Asesoría Online — 3 Meses", desc: "El paquete más completo para transformación real", price: 150, badge: "MEJOR VALOR", icon: "⚡", details: ["Todo lo de 1 mes x3", "Ahorro de $30", "Plan de nutrición incluido", "Check-in bisemanal por videollamada"] },
    { id: 8, cat: "servicio", name: "Consulta Única", desc: "Sesión de 1 hora para resolver dudas y estructurar tu entrenamiento", price: 30, icon: "💬", details: ["60 minutos por videollamada", "Análisis de tu rutina actual", "Recomendaciones personalizadas", "Grabación de la sesión"] },
    // Físicos (próximamente)
    { id: 9, cat: "ropa", name: "Camiseta MEM — Dry Fit", desc: "Camiseta técnica con logo Mantente en Movimiento", price: 25, badge: "PRÓXIMAMENTE", icon: "👕", details: ["Material dry-fit premium", "Logo MEM bordado", "Tallas S, M, L, XL, XXL", "Colores: negro, blanco, naranja"], comingSoon: true },
    { id: 10, cat: "ropa", name: "Short MEM — Entrenamiento", desc: "Short deportivo de alta performance con bolsillos", price: 30, badge: "PRÓXIMAMENTE", icon: "🩳", details: ["Material 4-way stretch", "Bolsillos laterales con cierre", "Cintura ajustable", "Tallas S, M, L, XL"], comingSoon: true },
    { id: 11, cat: "suplementos", name: "Proteína Whey Premium", desc: "Proteína de suero de alta calidad — 25g por serving", price: 45, badge: "PRÓXIMAMENTE", icon: "🥤", details: ["1kg por empaque", "25g proteína por serving", "Sabores: chocolate, vainilla, fresa", "Sin azúcar añadida"], comingSoon: true },
    { id: 12, cat: "suplementos", name: "Creatina Monohidrato", desc: "Creatina pura para fuerza y recuperación muscular", price: 28, badge: "PRÓXIMAMENTE", icon: "⚗️", details: ["300g por empaque", "5g por serving", "60 servicios", "Sin sabor — mezcla con cualquier bebida"], comingSoon: true },
  ],
  en: [
    { id: 1, cat: "digital", name: "Keep Moving Ebook", desc: "Complete 1-month program · 5 days/week · Nutrition included", price: 40, badge: "BEST SELLER", icon: "📘", details: ["Complete 1-month program", "5 days per week", "6 muscle groups", "Real weekly progression", "Nutrition guide", "Advanced techniques"] },
    { id: 2, cat: "digital", name: "Cutting Plan (Definition)", desc: "Special program to lose fat while keeping muscle", price: 25, icon: "🔥", details: ["12-week program", "Integrated cardio", "Definition diet", "Supplementation guide"] },
    { id: 3, cat: "digital", name: "Bulking Plan (Mass)", desc: "Maximize muscle mass gain in 12 weeks", price: 25, icon: "💪", details: ["12 weeks of volume", "Progressive strength routine", "Hypercaloric diet", "Deload weeks included"] },
    { id: 4, cat: "digital", name: "Marathon 42K Plan", desc: "From beginner to marathoner in 16 weeks", price: 30, icon: "🏃", details: ["16-week training plan", "Progressive runs", "Runner nutrition", "Race day plan"] },
    { id: 5, cat: "digital", name: "Complete Nutrition Guide", desc: "Everything you need to know about eating for muscle gain", price: 20, icon: "🥗", details: ["Personalized macro calculation", "High-protein recipes", "Basic supplementation", "Nutritional timing"] },
    { id: 6, cat: "servicio", name: "Online Coaching — 1 Month", desc: "100% personalized plan + weekly follow-up via WhatsApp/Instagram", price: 60, badge: "POPULAR", icon: "🎯", details: ["Complete personalized plan", "Weekly adjustments", "Direct WhatsApp contact", "Video technique review"] },
    { id: 7, cat: "servicio", name: "Online Coaching — 3 Months", desc: "The most complete package for real transformation", price: 150, badge: "BEST VALUE", icon: "⚡", details: ["Everything in 1 month x3", "Save $30", "Nutrition plan included", "Bi-weekly video check-in"] },
    { id: 8, cat: "servicio", name: "Single Consultation", desc: "1-hour session to resolve doubts and structure your training", price: 30, icon: "💬", details: ["60 min video call", "Current routine analysis", "Personalized recommendations", "Session recording"] },
    { id: 9, cat: "ropa", name: "MEM T-Shirt — Dry Fit", desc: "Technical shirt with Keep Moving logo", price: 25, badge: "COMING SOON", icon: "👕", details: ["Premium dry-fit material", "Embroidered MEM logo", "Sizes S, M, L, XL, XXL", "Colors: black, white, orange"], comingSoon: true },
    { id: 10, cat: "ropa", name: "MEM Training Shorts", desc: "High-performance training shorts with pockets", price: 30, badge: "COMING SOON", icon: "🩳", details: ["4-way stretch material", "Side pockets with zipper", "Adjustable waistband", "Sizes S, M, L, XL"], comingSoon: true },
    { id: 11, cat: "suplementos", name: "Premium Whey Protein", desc: "High quality whey protein — 25g per serving", price: 45, badge: "COMING SOON", icon: "🥤", details: ["1kg per package", "25g protein per serving", "Flavors: chocolate, vanilla, strawberry", "No added sugar"], comingSoon: true },
    { id: 12, cat: "suplementos", name: "Creatine Monohydrate", desc: "Pure creatine for strength and muscle recovery", price: 28, badge: "COMING SOON", icon: "⚗️", details: ["300g per package", "5g per serving", "60 servings", "Unflavored — mixes with anything"], comingSoon: true },
  ],
};

const StorePage = ({ lang, storeProducts }) => {
  const t = T[lang];
  const products = storeProducts || PRODUCTS[lang];
  const [cat, setCat] = useState("all");
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [payMethod, setPayMethod] = useState("zelle");
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [showCart, setShowCart] = useState(false);

  const cats = [
    { key: "all", label: lang === "es" ? "Todo" : "All", icon: "🏪" },
    { key: "digital", label: lang === "es" ? "Digitales" : "Digital", icon: "📱" },
    { key: "servicio", label: lang === "es" ? "Asesorías" : "Coaching", icon: "🎯" },
    { key: "ropa", label: lang === "es" ? "Ropa" : "Apparel", icon: "👕" },
    { key: "suplementos", label: lang === "es" ? "Suplementos" : "Supplements", icon: "💊" },
  ];

  const filtered = cat === "all" ? products : products.filter(p => p.cat === cat);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (product) => {
    if (product.comingSoon) return;
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const badgeColor = (badge) => {
    if (!badge) return null;
    if (badge.includes("VENDIDO") || badge.includes("SELLER")) return C.orange;
    if (badge.includes("VALOR") || badge.includes("VALUE")) return C.green;
    if (badge.includes("PRÓXIMAMENTE") || badge.includes("COMING")) return C.gray;
    return C.orange;
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "90px 24px 60px" }} className="fade-in">

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 40 }}>
            {lang === "es" ? "Tienda MEM" : "MEM Store"}
          </h1>
          <p style={{ color: C.grayLight, marginTop: 4 }}>
            {lang === "es" ? "Programas, asesorías, ropa y suplementos" : "Programs, coaching, apparel and supplements"}
          </p>
        </div>
        {/* Cart button */}
        <button
          onClick={() => setShowCart(!showCart)}
          style={{
            background: cartCount > 0 ? C.orange : C.card,
            border: `2px solid ${cartCount > 0 ? C.orange : C.border}`,
            color: C.white, padding: "10px 20px", cursor: "pointer",
            fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 15,
            letterSpacing: 1, display: "flex", alignItems: "center", gap: 10,
            transition: "all .2s",
          }}
        >
          🛒 {lang === "es" ? "Carrito" : "Cart"}
          {cartCount > 0 && (
            <span style={{
              background: "white", color: C.orange,
              borderRadius: "50%", width: 22, height: 22,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 900,
            }}>{cartCount}</span>
          )}
          {cartCount > 0 && <span style={{ color: "white" }}>${cartTotal}</span>}
        </button>
      </div>

      {/* Cart drawer */}
      {showCart && (
        <div style={{
          background: C.card, border: `1px solid ${C.orange}44`,
          padding: 24, marginBottom: 28,
        }} className="fade-in">
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 20, marginBottom: 16 }}>
            🛒 {lang === "es" ? "Tu Carrito" : "Your Cart"}
          </div>
          {cart.length === 0 ? (
            <p style={{ color: C.grayLight }}>{lang === "es" ? "Tu carrito está vacío" : "Your cart is empty"}</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0", borderBottom: `1px solid ${C.border}`,
                }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ fontSize: 22 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                      <div style={{ color: C.grayLight, fontSize: 12 }}>x{item.qty} · ${item.price * item.qty} USD</div>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} style={{
                    background: "transparent", border: "none", color: C.gray,
                    cursor: "pointer", fontSize: 18, padding: "4px 8px",
                  }}>✕</button>
                </div>
              ))}
              <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 22 }}>
                  Total: <span style={{ color: C.orange }}>${cartTotal} USD</span>
                </div>
                <button className="btn-orange" style={{ fontSize: 15, padding: "12px 32px" }}
                  onClick={() => { setSelectedProduct("checkout"); setShowCart(false); }}>
                  {lang === "es" ? "Proceder al pago →" : "Proceed to checkout →"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Checkout */}
      {selectedProduct === "checkout" && !checkoutDone && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: "28px 32px", marginBottom: 28 }} className="fade-in">
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 22, marginBottom: 20 }}>
            {lang === "es" ? "Finalizar Compra" : "Checkout"}
          </div>
          <div style={{ marginBottom: 20 }}>
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}`, fontSize: 14 }}>
                <span>{item.icon} {item.name} x{item.qty}</span>
                <span style={{ color: C.orange, fontWeight: 600 }}>${item.price * item.qty}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18 }}>
              <span>Total</span>
              <span style={{ color: C.orange }}>${cartTotal} USD</span>
            </div>
          </div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", color: C.grayLight, marginBottom: 12 }}>
            {lang === "es" ? "Método de pago" : "Payment method"}
          </div>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            {[
              { val: "zelle", label: "Zelle", desc: lang === "es" ? "Internacional / EE.UU." : "International / US" },
              { val: "pagomovil", label: "PagoMóvil", desc: "Venezuela" },
            ].map(pm => (
              <div key={pm.val} onClick={() => setPayMethod(pm.val)} style={{
                flex: 1, background: payMethod === pm.val ? `${C.orange}18` : C.dark,
                border: `2px solid ${payMethod === pm.val ? C.orange : C.border}`,
                padding: "16px 20px", cursor: "pointer", textAlign: "center",
              }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 16 }}>{pm.label}</div>
                <div style={{ color: C.grayLight, fontSize: 12, marginTop: 4 }}>{pm.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ background: `${C.orange}11`, border: `1px solid ${C.orange}33`, padding: "16px 20px", marginBottom: 20, fontSize: 13, color: C.grayLight, lineHeight: 1.8 }}>
            {payMethod === "zelle" ? (
              <>
                <div style={{ color: C.orange, fontWeight: 700, marginBottom: 6 }}>{lang === "es" ? "Instrucciones Zelle:" : "Zelle Instructions:"}</div>
                {lang === "es"
                  ? <>1. Envía <b style={{color:C.white}}>${cartTotal} USD</b> vía Zelle a: <b style={{color:C.white}}>juanriera96@gmail.com</b><br/>2. Concepto: tu nombre + productos comprados<br/>3. Envía el comprobante a <b style={{color:C.white}}>@juanriera_96</b> en Instagram<br/>4. Recibirás todo en menos de 24 horas</>
                  : <>1. Send <b style={{color:C.white}}>${cartTotal} USD</b> via Zelle to: <b style={{color:C.white}}>juanriera96@gmail.com</b><br/>2. Memo: your name + products purchased<br/>3. Send receipt to <b style={{color:C.white}}>@juanriera_96</b> on Instagram<br/>4. You'll receive everything within 24 hours</>}
              </>
            ) : (
              <>
                <div style={{ color: C.orange, fontWeight: 700, marginBottom: 6 }}>{lang === "es" ? "Instrucciones PagoMóvil:" : "PagoMóvil Instructions:"}</div>
                {lang === "es"
                  ? <>1. Escríbenos a <b style={{color:C.white}}>@juanriera_96</b> en Instagram para obtener el número<br/>2. Transfiere el equivalente a <b style={{color:C.white}}>${cartTotal} USD</b><br/>3. Envía el comprobante por Instagram<br/>4. Recibirás todo en menos de 24 horas</>
                  : <>1. Message <b style={{color:C.white}}>@juanriera_96</b> on Instagram for the phone number<br/>2. Transfer the equivalent of <b style={{color:C.white}}>${cartTotal} USD</b><br/>3. Send the receipt on Instagram<br/>4. You'll receive everything within 24 hours</>}
              </>
            )}
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn-outline" style={{ flex: 1 }} onClick={() => setSelectedProduct(null)}>
              ← {lang === "es" ? "Volver" : "Back"}
            </button>
            <button className="btn-orange" style={{ flex: 2 }} onClick={() => setCheckoutDone(true)}>
              {lang === "es" ? "✓ Ya realicé el pago" : "✓ I already paid"}
            </button>
          </div>
        </div>
      )}

      {checkoutDone && (
        <div style={{ background: `${C.green}11`, border: `1px solid ${C.green}44`, padding: 32, textAlign: "center", marginBottom: 28 }} className="fade-in">
          <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 28, color: C.green, marginBottom: 8 }}>
            {lang === "es" ? "¡Pedido recibido!" : "Order received!"}
          </div>
          <p style={{ color: C.grayLight, maxWidth: 400, margin: "0 auto" }}>
            {lang === "es"
              ? "Juan revisará tu comprobante y recibirás todo en las próximas 24 horas. Escríbele a @juanriera_96 en Instagram si tienes dudas."
              : "Juan will check your receipt and you'll receive everything within 24 hours. Message @juanriera_96 on Instagram if you have questions."}
          </p>
        </div>
      )}

      {/* Category filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 28, overflowX: "auto", paddingBottom: 4 }}>
        {cats.map(c => (
          <button key={c.key} onClick={() => setCat(c.key)} style={{
            flex: "0 0 auto",
            background: cat === c.key ? C.orange : C.card,
            border: `2px solid ${cat === c.key ? C.orange : C.border}`,
            color: cat === c.key ? "white" : C.grayLight,
            padding: "9px 20px", cursor: "pointer",
            fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14,
            letterSpacing: 1, textTransform: "uppercase", transition: "all .2s",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* Products grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {filtered.map(product => (
          <div key={product.id} style={{
            background: C.card, border: `1px solid ${product.comingSoon ? C.border : C.border}`,
            overflow: "hidden", display: "flex", flexDirection: "column",
            opacity: product.comingSoon ? 0.65 : 1,
            transition: "border-color .2s, transform .2s",
          }}
            onMouseEnter={e => { if (!product.comingSoon) { e.currentTarget.style.borderColor = C.orange; e.currentTarget.style.transform = "translateY(-2px)"; }}}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            {/* Product top */}
            <div style={{
              background: product.comingSoon ? C.dark : `linear-gradient(135deg, ${C.dark}, ${C.card})`,
              padding: "24px 20px", textAlign: "center", position: "relative",
            }}>
              {product.badge && (
                <div style={{
                  position: "absolute", top: 12, right: 12,
                  background: badgeColor(product.badge), color: "white",
                  fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 10,
                  letterSpacing: 1, padding: "3px 10px", textTransform: "uppercase",
                }}>{product.badge}</div>
              )}
              <div style={{ fontSize: 44, marginBottom: 8 }}>{product.icon}</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 20, lineHeight: 1.2 }}>{product.name}</div>
            </div>

            {/* Product body */}
            <div style={{ padding: "16px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
              <p style={{ color: C.grayLight, fontSize: 13, lineHeight: 1.5, marginBottom: 14 }}>{product.desc}</p>
              <div style={{ marginBottom: 16 }}>
                {product.details.map((d, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, fontSize: 12, color: C.grayLight, marginBottom: 4 }}>
                    <span style={{ color: C.orange }}>✓</span> {d}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 28, color: C.orange }}>${product.price}</span>
                  <span style={{ color: C.gray, fontSize: 12, marginLeft: 4 }}>USD</span>
                </div>
                <button
                  className={product.comingSoon ? "btn-outline" : "btn-orange"}
                  style={{ padding: "9px 18px", fontSize: 13, opacity: product.comingSoon ? 0.6 : 1, cursor: product.comingSoon ? "default" : "pointer" }}
                  onClick={() => addToCart(product)}
                  disabled={product.comingSoon}
                >
                  {product.comingSoon
                    ? (lang === "es" ? "Pronto" : "Soon")
                    : (lang === "es" ? "+ Agregar" : "+ Add")}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div style={{ marginTop: 40, textAlign: "center", color: C.gray, fontSize: 13 }}>
        {lang === "es"
          ? "Pagos seguros vía Zelle (Internacional) y PagoMóvil (Venezuela) · Entregas en 24h · Contacto: @juanriera_96"
          : "Secure payments via Zelle (International) and PagoMóvil (Venezuela) · Delivery within 24h · Contact: @juanriera_96"}
      </div>
    </div>
  );
};

// ── ADMIN PANEL ───────────────────────────────────────────────────────────────
const ADMIN_PASSWORD = "mem2025"; // Cambia esto por tu contraseña

const MOCK_ORDERS = [
  { id: "ORD-001", date: "2026-03-01", customer: "Carlos Pérez", email: "carlos@gmail.com", items: "Ebook MEM x1", total: 40, method: "Zelle", status: "entregado" },
  { id: "ORD-002", date: "2026-03-02", customer: "María López", email: "maria@gmail.com", items: "Asesoría 1 mes x1", total: 60, method: "PagoMóvil", status: "pendiente" },
  { id: "ORD-003", date: "2026-03-03", customer: "Andrés Gómez", email: "andres@gmail.com", items: "Plan Cutting x1, Guía Nutrición x1", total: 45, method: "Zelle", status: "pendiente" },
  { id: "ORD-004", date: "2026-03-04", customer: "Luisa Martínez", email: "luisa@gmail.com", items: "Asesoría 3 meses x1", total: 150, method: "Zelle", status: "entregado" },
];

const AdminPanel = ({ onExit, storeProducts, setStoreProducts }) => {
  const [adminView, setAdminView] = useState("dashboard");
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [products, setProducts] = useState(storeProducts);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: "", desc: "", price: "", cat: "digital", icon: "📦", details: "", comingSoon: false, badge: "" });
  const [showAddForm, setShowAddForm] = useState(false);
  const [saved, setSaved] = useState("");

  const totalRevenue = orders.filter(o => o.status === "entregado").reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === "pendiente").length;
  const totalOrders = orders.length;

  const catIcons = { digital: "📱", servicio: "🎯", ropa: "👕", suplementos: "💊" };

  const saveProduct = () => {
    if (!newProduct.name || !newProduct.price) return;
    const product = {
      ...newProduct,
      id: Date.now(),
      price: parseFloat(newProduct.price),
      details: newProduct.details.split("\n").filter(Boolean),
    };
    const updated = [...products, product];
    setProducts(updated);
    setStoreProducts(updated);
    setNewProduct({ name: "", desc: "", price: "", cat: "digital", icon: "📦", details: "", comingSoon: false, badge: "" });
    setShowAddForm(false);
    setSaved("producto");
    setTimeout(() => setSaved(""), 2000);
  };

  const toggleComingSoon = (id) => {
    const updated = products.map(p => p.id === id ? { ...p, comingSoon: !p.comingSoon } : p);
    setProducts(updated);
    setStoreProducts(updated);
  };

  const deleteProduct = (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    setStoreProducts(updated);
  };

  const updateOrderStatus = (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    setSaved("pedido");
    setTimeout(() => setSaved(""), 2000);
  };

  const updatePrice = (id, price) => {
    const updated = products.map(p => p.id === id ? { ...p, price: parseFloat(price) || p.price } : p);
    setProducts(updated);
    setStoreProducts(updated);
  };

  const adminNav = [
    { id: "dashboard", label: "Resumen", icon: "📊" },
    { id: "orders", label: "Pedidos", icon: "📦" },
    { id: "products", label: "Productos", icon: "🛍️" },
    { id: "settings", label: "Ajustes", icon: "⚙️" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex" }}>
      {/* Sidebar */}
      <div style={{
        width: 220, background: "#0D0D0D", borderRight: `1px solid ${C.border}`,
        display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0,
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 200,
      }}>
        {/* Admin logo */}
        <div style={{ padding: "0 20px 24px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <div style={{
              width: 30, height: 30, background: C.orange,
              clipPath: "polygon(15% 0%, 100% 0%, 85% 100%, 0% 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 900, color: "white", fontFamily: "'Barlow Condensed'",
            }}>MEM</div>
            <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>
              ADMIN PANEL
            </div>
          </div>
          <div style={{ fontSize: 11, color: C.gray }}>mantenteenmovimiento.app</div>
        </div>

        {/* Nav items */}
        <div style={{ padding: "16px 12px", flex: 1 }}>
          {adminNav.map(item => (
            <button key={item.id} onClick={() => setAdminView(item.id)} style={{
              width: "100%", background: adminView === item.id ? `${C.orange}18` : "transparent",
              border: `1px solid ${adminView === item.id ? C.orange + "44" : "transparent"}`,
              color: adminView === item.id ? C.orange : C.grayLight,
              padding: "10px 14px", cursor: "pointer", textAlign: "left",
              fontFamily: "'Barlow'", fontWeight: 500, fontSize: 14,
              display: "flex", alignItems: "center", gap: 10,
              borderRadius: 4, marginBottom: 4, transition: "all .15s",
            }}>
              <span>{item.icon}</span> {item.label}
              {item.id === "orders" && pendingOrders > 0 && (
                <span style={{
                  marginLeft: "auto", background: C.orange, color: "white",
                  borderRadius: "50%", width: 18, height: 18, fontSize: 10,
                  display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
                }}>{pendingOrders}</span>
              )}
            </button>
          ))}
        </div>

        {/* Exit admin */}
        <div style={{ padding: "16px 12px", borderTop: `1px solid ${C.border}` }}>
          <button onClick={onExit} style={{
            width: "100%", background: "transparent", border: `1px solid ${C.border}`,
            color: C.grayLight, padding: "9px 14px", cursor: "pointer",
            fontFamily: "'Barlow'", fontSize: 13, borderRadius: 4,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            ← Salir del Admin
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1, padding: "32px 32px", overflowY: "auto", minHeight: "100vh" }}>

        {/* Toast */}
        {saved && (
          <div style={{
            position: "fixed", top: 20, right: 20, zIndex: 999,
            background: C.green, color: "white", padding: "12px 20px",
            fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14,
            borderRadius: 4, animation: "slideIn .3s ease",
          }}>
            ✓ {saved === "producto" ? "Producto guardado" : "Pedido actualizado"}
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {adminView === "dashboard" && (
          <div className="fade-in">
            <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 34, marginBottom: 6 }}>
              Buenos días, Juan 👊
            </h1>
            <p style={{ color: C.grayLight, marginBottom: 32 }}>Panel de control — Mantente en Movimiento</p>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
              {[
                { icon: "💰", label: "Ingresos totales", val: `$${totalRevenue}`, sub: "USD confirmados", color: C.green },
                { icon: "📦", label: "Pedidos pendientes", val: pendingOrders, sub: "Por confirmar", color: C.orange },
                { icon: "✅", label: "Pedidos totales", val: totalOrders, sub: "Histórico", color: "#3498DB" },
                { icon: "🛍️", label: "Productos activos", val: products.filter(p => !p.comingSoon).length, sub: `de ${products.length} total`, color: "#9B59B6" },
              ].map((s, i) => (
                <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, padding: "20px 22px" }}>
                  <div style={{ fontSize: 24, marginBottom: 10 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 32, color: s.color }}>{s.val}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, marginTop: 2 }}>{s.label}</div>
                  <div style={{ color: C.gray, fontSize: 11, marginTop: 2 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Recent orders */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, padding: "20px 24px" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 16 }}>
                Pedidos recientes
              </div>
              {orders.slice(0, 3).map(o => (
                <div key={o.id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0", borderBottom: `1px solid ${C.border}`, flexWrap: "wrap", gap: 8,
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{o.customer}</div>
                    <div style={{ color: C.grayLight, fontSize: 12 }}>{o.items} · {o.date}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ color: C.orange, fontWeight: 700 }}>${o.total}</span>
                    <span style={{
                      background: o.status === "entregado" ? `${C.green}22` : `${C.orange}22`,
                      color: o.status === "entregado" ? C.green : C.orange,
                      padding: "3px 10px", fontSize: 11, fontWeight: 700,
                      fontFamily: "'Barlow Condensed'", letterSpacing: 1, textTransform: "uppercase",
                      borderRadius: 2,
                    }}>{o.status}</span>
                  </div>
                </div>
              ))}
              <button onClick={() => setAdminView("orders")} style={{
                background: "transparent", border: "none", color: C.orange,
                cursor: "pointer", marginTop: 14, fontSize: 13, fontWeight: 600,
              }}>
                Ver todos los pedidos →
              </button>
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {adminView === "orders" && (
          <div className="fade-in">
            <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 34, marginBottom: 28 }}>
              📦 Pedidos
            </h1>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              {/* Table header */}
              <div style={{
                display: "grid", gridTemplateColumns: "0.8fr 1.2fr 1.8fr 0.8fr 0.8fr 1fr 1.2fr",
                background: C.dark, padding: "12px 16px", gap: 8,
              }}>
                {["ID", "Fecha", "Cliente", "Total", "Pago", "Estado", "Acción"].map(h => (
                  <div key={h} style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: C.orange }}>{h}</div>
                ))}
              </div>
              {orders.map((o, i) => (
                <div key={o.id} style={{
                  display: "grid", gridTemplateColumns: "0.8fr 1.2fr 1.8fr 0.8fr 0.8fr 1fr 1.2fr",
                  padding: "14px 16px", gap: 8, alignItems: "center",
                  background: i % 2 === 0 ? C.card : `${C.dark}88`,
                  borderTop: `1px solid ${C.border}`,
                }}>
                  <div style={{ color: C.orange, fontSize: 12, fontWeight: 700 }}>{o.id}</div>
                  <div style={{ color: C.grayLight, fontSize: 13 }}>{o.date}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{o.customer}</div>
                    <div style={{ color: C.gray, fontSize: 11 }}>{o.items}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: C.orange }}>${o.total}</div>
                  <div style={{ fontSize: 12, color: C.grayLight }}>{o.method}</div>
                  <div>
                    <span style={{
                      background: o.status === "entregado" ? `${C.green}22` : `${C.orange}22`,
                      color: o.status === "entregado" ? C.green : C.orange,
                      padding: "3px 8px", fontSize: 10, fontWeight: 700,
                      fontFamily: "'Barlow Condensed'", letterSpacing: 1, textTransform: "uppercase",
                    }}>{o.status}</span>
                  </div>
                  <div>
                    {o.status === "pendiente" ? (
                      <button onClick={() => updateOrderStatus(o.id, "entregado")} style={{
                        background: `${C.green}22`, border: `1px solid ${C.green}44`,
                        color: C.green, padding: "5px 10px", cursor: "pointer",
                        fontSize: 11, fontWeight: 700, fontFamily: "'Barlow Condensed'",
                        letterSpacing: 1, textTransform: "uppercase",
                      }}>✓ Marcar entregado</button>
                    ) : (
                      <button onClick={() => updateOrderStatus(o.id, "pendiente")} style={{
                        background: "transparent", border: `1px solid ${C.border}`,
                        color: C.grayLight, padding: "5px 10px", cursor: "pointer",
                        fontSize: 11, fontFamily: "'Barlow Condensed'", letterSpacing: 1,
                      }}>Reabrir</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {adminView === "products" && (
          <div className="fade-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
              <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 34 }}>🛍️ Productos</h1>
              <button className="btn-orange" onClick={() => setShowAddForm(!showAddForm)}>
                {showAddForm ? "✕ Cancelar" : "+ Agregar producto"}
              </button>
            </div>

            {/* Add product form */}
            {showAddForm && (
              <div style={{ background: C.card, border: `1px solid ${C.orange}44`, padding: "24px 28px", marginBottom: 24 }} className="fade-in">
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 20, color: C.orange }}>
                  Nuevo Producto
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <div>
                    <label>Nombre del producto</label>
                    <input value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} placeholder="Ej: Plan Cardio 8 semanas" />
                  </div>
                  <div>
                    <label>Precio (USD)</label>
                    <input type="number" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} placeholder="35" />
                  </div>
                  <div>
                    <label>Categoría</label>
                    <select value={newProduct.cat} onChange={e => setNewProduct({...newProduct, cat: e.target.value})}>
                      <option value="digital">📱 Digital</option>
                      <option value="servicio">🎯 Asesoría / Servicio</option>
                      <option value="ropa">👕 Ropa</option>
                      <option value="suplementos">💊 Suplementos</option>
                    </select>
                  </div>
                  <div>
                    <label>Emoji / Ícono</label>
                    <input value={newProduct.icon} onChange={e => setNewProduct({...newProduct, icon: e.target.value})} placeholder="📘" />
                  </div>
                  <div>
                    <label>Badge (opcional)</label>
                    <input value={newProduct.badge} onChange={e => setNewProduct({...newProduct, badge: e.target.value})} placeholder="NUEVO · POPULAR · OFERTA" />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 20 }}>
                    <input
                      type="checkbox" id="comingSoon"
                      checked={newProduct.comingSoon}
                      onChange={e => setNewProduct({...newProduct, comingSoon: e.target.checked})}
                      style={{ width: 18, height: 18, cursor: "pointer" }}
                    />
                    <label htmlFor="comingSoon" style={{ cursor: "pointer", margin: 0, letterSpacing: 0, textTransform: "none", fontSize: 14, color: C.grayLight }}>
                      Marcar como "Próximamente"
                    </label>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label>Descripción corta</label>
                  <input value={newProduct.desc} onChange={e => setNewProduct({...newProduct, desc: e.target.value})} placeholder="Ej: Programa intensivo de 8 semanas para mejorar resistencia cardiovascular" />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label>Características (una por línea)</label>
                  <textarea
                    value={newProduct.details}
                    onChange={e => setNewProduct({...newProduct, details: e.target.value})}
                    placeholder={"8 semanas de entrenamiento\nCardio progresivo\nNutrición incluida\nPDF descargable"}
                    rows={4}
                    style={{ resize: "vertical" }}
                  />
                </div>
                <button className="btn-orange" style={{ padding: "12px 32px" }} onClick={saveProduct}>
                  ✓ Guardar producto
                </button>
              </div>
            )}

            {/* Products table */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              <div style={{
                display: "grid", gridTemplateColumns: "0.5fr 2fr 1fr 1fr 1fr 1.5fr",
                background: C.dark, padding: "12px 16px", gap: 8,
              }}>
                {["", "Producto", "Categoría", "Precio", "Estado", "Acciones"].map(h => (
                  <div key={h} style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: C.orange }}>{h}</div>
                ))}
              </div>
              {products.map((p, i) => (
                <div key={p.id} style={{
                  display: "grid", gridTemplateColumns: "0.5fr 2fr 1fr 1fr 1fr 1.5fr",
                  padding: "12px 16px", gap: 8, alignItems: "center",
                  background: i % 2 === 0 ? C.card : `${C.dark}88`,
                  borderTop: `1px solid ${C.border}`,
                }}>
                  <div style={{ fontSize: 22 }}>{p.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                    <div style={{ color: C.gray, fontSize: 11, marginTop: 2 }}>{p.desc?.slice(0, 50)}...</div>
                  </div>
                  <div style={{ fontSize: 12, color: C.grayLight }}>
                    {catIcons[p.cat]} {p.cat}
                  </div>
                  <div>
                    <input
                      type="number"
                      defaultValue={p.price}
                      onBlur={e => updatePrice(p.id, e.target.value)}
                      style={{ width: 70, padding: "5px 8px", fontSize: 13, background: C.dark }}
                    />
                  </div>
                  <div>
                    <span style={{
                      background: p.comingSoon ? `${C.gray}22` : `${C.green}22`,
                      color: p.comingSoon ? C.gray : C.green,
                      padding: "3px 8px", fontSize: 10, fontWeight: 700,
                      fontFamily: "'Barlow Condensed'", letterSpacing: 1, textTransform: "uppercase",
                    }}>{p.comingSoon ? "Pronto" : "Activo"}</span>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => toggleComingSoon(p.id)} style={{
                      background: "transparent", border: `1px solid ${C.border}`,
                      color: C.grayLight, padding: "4px 8px", cursor: "pointer",
                      fontSize: 11, fontFamily: "'Barlow Condensed'",
                    }}>
                      {p.comingSoon ? "Activar" : "Ocultar"}
                    </button>
                    <button onClick={() => deleteProduct(p.id)} style={{
                      background: "transparent", border: `1px solid #7B2D2D`,
                      color: "#E74C3C", padding: "4px 8px", cursor: "pointer",
                      fontSize: 11, fontFamily: "'Barlow Condensed'",
                    }}>
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SETTINGS ── */}
        {adminView === "settings" && (
          <div className="fade-in">
            <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 34, marginBottom: 28 }}>⚙️ Ajustes</h1>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {[
                { label: "Nombre de la plataforma", val: "Mantente en Movimiento" },
                { label: "Dominio", val: "mantenteenmovimiento.app" },
                { label: "Instagram", val: "@juanriera_96" },
                { label: "Email Zelle", val: "juanriera96@gmail.com" },
                { label: "Moneda", val: "USD" },
                { label: "Tiempo de entrega (digitales)", val: "24 horas" },
              ].map((s, i) => (
                <div key={i}>
                  <label>{s.label}</label>
                  <input defaultValue={s.val} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24 }}>
              <button className="btn-orange" style={{ padding: "12px 32px" }}>
                Guardar ajustes
              </button>
            </div>
            <div style={{ marginTop: 32, background: `${C.orange}11`, border: `1px solid ${C.orange}33`, padding: "16px 20px" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14, color: C.orange, marginBottom: 6 }}>
                💡 Próximas funciones
              </div>
              <div style={{ color: C.grayLight, fontSize: 13, lineHeight: 2 }}>
                • Notificaciones por email cuando llega un pedido<br/>
                • Galería de fotos y videos de productos<br/>
                • Cupones de descuento<br/>
                • Integración Stripe para pagos automáticos<br/>
                • Panel de métricas avanzado (conversiones, visitas)<br/>
                • Blog de contenido integrado
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── ADMIN LOGIN ───────────────────────────────────────────────────────────────
const AdminLogin = ({ onSuccess }) => {
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);

  const handleLogin = () => {
    if (pass === ADMIN_PASSWORD) { onSuccess(); }
    else { setError(true); setTimeout(() => setError(false), 2000); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.black }}>
      <div style={{ width: 360, background: C.card, border: `1px solid ${C.border}`, padding: 36 }} className="fade-in">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔐</div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 24 }}>Panel de Admin</div>
          <div style={{ color: C.grayLight, fontSize: 13, marginTop: 4 }}>Mantente en Movimiento</div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label>Contraseña</label>
          <input
            type="password" value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            placeholder="••••••••"
            style={{ borderColor: error ? "#E74C3C" : C.border }}
          />
          {error && <div style={{ color: "#E74C3C", fontSize: 12, marginTop: 6 }}>Contraseña incorrecta</div>}
        </div>
        <button className="btn-orange" style={{ width: "100%", padding: 13 }} onClick={handleLogin}>
          Entrar al panel →
        </button>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("es");
  const [user, setUser] = useState(null);
  const [view, setView] = useState("home");
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminAuth, setAdminAuth] = useState(false);
  const [storeProducts, setStoreProducts] = useState([
    ...PRODUCTS.es,
  ]);

  // Restore session on load
  useEffect(() => {
    const saved = session.load();
    if (saved?.accessToken) {
      // Verify token is still valid
      supabaseAuth.getUser(saved.accessToken).then(authUser => {
        if (authUser?.id) {
          setUser(saved);
        } else {
          session.clear();
        }
      }).catch(() => session.clear());
    }
  }, []);

  // Secret admin access: type "admin" in URL hash → window.location.hash = "#admin"
  useEffect(() => {
    const checkAdmin = () => setIsAdmin(window.location.hash === "#admin");
    checkAdmin();
    window.addEventListener("hashchange", checkAdmin);
    return () => window.removeEventListener("hashchange", checkAdmin);
  }, []);

  const handleAuth = (userData) => {
    setUser(userData);
    setView("dashboard");
  };

  const handleLogout = async () => {
    if (user?.accessToken) {
      try { await supabaseAuth.signOut(user.accessToken); } catch {}
    }
    session.clear();
    setUser(null);
    setProfile(null);
    setView("home");
  };

  const handleProfileComplete = (answers) => {
    setProfile(answers);
    setView("dashboard");
  };

  // Admin mode
  if (isAdmin) {
    if (!adminAuth) return <AdminLogin onSuccess={() => setAdminAuth(true)} />;
    return (
      <>
        <style>{css}</style>
        <AdminPanel
          onExit={() => { setIsAdmin(false); setAdminAuth(false); window.location.hash = ""; }}
          storeProducts={storeProducts}
          setStoreProducts={setStoreProducts}
        />
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <NavBar
        user={user} lang={lang} setLang={setLang}
        setView={setView} view={view} onLogout={handleLogout}
      />

      <div key={view}>
        {view === "home" && <HeroPage lang={lang} setView={setView} />}
        {view === "login" && <AuthPage mode="login" lang={lang} onAuth={handleAuth} setView={setView} />}
        {view === "register" && <AuthPage mode="register" lang={lang} onAuth={handleAuth} setView={setView} />}
        {view === "questionnaire" && <QuestionnairePage lang={lang} onComplete={handleProfileComplete} />}
        {view === "dashboard" && user && <Dashboard user={user} lang={lang} profile={profile} setView={setView} />}
        {view === "plan" && user && <PlanPage lang={lang} profile={profile} setView={setView} />}
        {view === "progress" && user && <ProgressPage lang={lang} profile={profile} user={user} />}
        {view === "chat" && user && <ChatPage lang={lang} user={user} />}
        {view === "store" && <StorePage lang={lang} storeProducts={storeProducts} />}

        {!user && ["dashboard", "plan", "progress", "chat"].includes(view) && (
          <AuthPage mode="login" lang={lang} onAuth={handleAuth} setView={setView} />
        )}
      </div>
    </>
  );
}

