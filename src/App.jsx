import { useState, useEffect, useRef } from "react";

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

  const handleSubmit = () => {
    if (!form.email || !form.password) return;
    setLoading(true);
    setTimeout(() => {
      onAuth({ name: form.name || form.email.split("@")[0], email: form.email });
      setLoading(false);
    }, 800);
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
const ProgressPage = ({ lang, profile }) => {
  const t = T[lang];
  const [entries, setEntries] = useState(MOCK_PROGRESS);
  const [newEntry, setNewEntry] = useState({ muscle: "chest", weight: "", sets: "" });
  const [saved, setSaved] = useState(false);

  const maxVal = Math.max(...entries.flatMap(e => [e.chest, e.back, e.legs, e.shoulders, e.arms]));

  const muscles = [
    { key: "chest", label: lang === "es" ? "Pecho" : "Chest", color: C.orange },
    { key: "back", label: lang === "es" ? "Espalda" : "Back", color: "#3498DB" },
    { key: "legs", label: lang === "es" ? "Piernas" : "Legs", color: C.green },
    { key: "shoulders", label: lang === "es" ? "Hombros" : "Shoulders", color: "#9B59B6" },
    { key: "arms", label: lang === "es" ? "Brazos" : "Arms", color: "#F39C12" },
  ];

  const handleSave = () => {
    if (!newEntry.weight) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
            <label>{t.setsCompleted}</label>
            <input type="number" value={newEntry.sets} onChange={e => setNewEntry({ ...newEntry, sets: e.target.value })} placeholder="e.g. 5" />
          </div>
          <button
            className={saved ? "btn-outline" : "btn-orange"}
            style={{ padding: "12px 24px", whiteSpace: "nowrap" }}
            onClick={handleSave}
          >
            {saved ? `✓ ${t.saved}` : t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── CHAT PAGE ─────────────────────────────────────────────────────────────────
const ChatPage = ({ lang, user }) => {
  const t = T[lang];
  const [msgs, setMsgs] = useState([
    { from: "juan", text: t.juanMsg, time: "ahora" },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  const autoReplies = [
    lang === "es"
      ? "Buena pregunta. Para ese ejercicio, lo más importante es controlar la fase excéntrica (bajada lenta). Prueba 3 segundos bajando."
      : "Good question. For that exercise, the most important thing is controlling the eccentric phase (slow lowering). Try 3 seconds down.",
    lang === "es"
      ? "Si sientes que el peso está muy ligero en la semana 2, sube un 5-10%. La progresión es clave."
      : "If the weight feels too light in week 2, increase by 5-10%. Progression is key.",
    lang === "es"
      ? "Recuerda: el músculo crece mientras duermes, no mientras entrenas. Duerme 7-9 horas y come suficiente proteína."
      : "Remember: muscle grows while you sleep, not while you train. Sleep 7-9 hours and eat enough protein.",
    lang === "es"
      ? "Para ese objetivo te recomiendo mantener el déficit calórico moderado: solo 200-300 calorías menos al día. Así proteges el músculo."
      : "For that goal I recommend a moderate caloric deficit: just 200-300 calories less per day. That way you protect muscle.",
  ];

  const send = () => {
    if (!input.trim()) return;
    const userMsg = { from: "user", text: input, time: "ahora" };
    setMsgs(prev => [...prev, userMsg]);
    setInput("");
    setTimeout(() => {
      const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      setMsgs(prev => [...prev, { from: "juan", text: reply, time: "ahora" }]);
    }, 1000);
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
        borderTop: "none", minHeight: 380, maxHeight: 420,
        overflowY: "auto", padding: "20px 20px",
        display: "flex", flexDirection: "column", gap: 14,
      }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
            {m.from === "juan" && (
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 12, color: "white",
                flexShrink: 0, marginRight: 10, alignSelf: "flex-end",
              }}>JR</div>
            )}
            <div style={{
              maxWidth: "75%",
              background: m.from === "user" ? C.orange : C.dark,
              padding: "12px 16px", fontSize: 14, lineHeight: 1.5,
              borderRadius: m.from === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
              animation: "slideIn .3s ease",
            }}>
              {m.text}
            </div>
          </div>
        ))}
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
          placeholder={t.typeMessage}
          style={{ flex: 1, background: C.dark, border: `1px solid ${C.border}` }}
        />
        <button className="btn-orange" style={{ padding: "10px 20px" }} onClick={send}>
          {lang === "es" ? "Enviar" : "Send"} →
        </button>
      </div>

      <p style={{ color: C.gray, fontSize: 12, marginTop: 12, textAlign: "center" }}>
        {lang === "es"
          ? "Para asesoría más personalizada, escríbeme también por Instagram @juanriera_96"
          : "For more personalized coaching, also message me on Instagram @juanriera_96"}
      </p>
    </div>
  );
};

// ── STORE PAGE ────────────────────────────────────────────────────────────────
const StorePage = ({ lang }) => {
  const t = T[lang];
  const [purchased, setPurchased] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [payMethod, setPayMethod] = useState("zelle");

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "90px 24px 60px" }} className="fade-in">
      <h1 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36, marginBottom: 32 }}>{t.store}</h1>

      {/* Ebook card */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        overflow: "hidden",
      }}>
        {/* Top banner */}
        <div style={{
          background: `linear-gradient(135deg, ${C.orange}, ${C.orangeDark})`,
          padding: "32px 36px",
          display: "flex", justifyContent: "space-between", alignItems: "flex-start",
          flexWrap: "wrap", gap: 20,
        }}>
          <div>
            <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 36, color: "white", lineHeight: 1, marginBottom: 8 }}>
              MANTENTE EN MOVIMIENTO
            </div>
            <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 15 }}>{t.ebookDesc}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 900, fontSize: 52, color: "white", lineHeight: 1 }}>$40</div>
            <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 13 }}>USD</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "32px 36px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 28 }}>
            {[
              lang === "es" ? "✓ Programa completo de 1 mes" : "✓ Complete 1-month program",
              lang === "es" ? "✓ 5 días por semana" : "✓ 5 days per week",
              lang === "es" ? "✓ 6 grupos musculares" : "✓ 6 muscle groups",
              lang === "es" ? "✓ Progresión semanal real" : "✓ Real weekly progression",
              lang === "es" ? "✓ Guía de nutrición incluida" : "✓ Nutrition guide included",
              lang === "es" ? "✓ Técnicas avanzadas S3" : "✓ Advanced techniques week 3",
              lang === "es" ? "✓ Metodología JR probada" : "✓ Proven JR methodology",
              lang === "es" ? "✓ Para 14 a 70 años" : "✓ For ages 14 to 70",
            ].map((f, i) => (
              <div key={i} style={{ color: C.grayLight, fontSize: 14, display: "flex", gap: 8 }}>
                <span style={{ color: C.orange }}>✓</span>
                <span>{f.replace("✓ ", "")}</span>
              </div>
            ))}
          </div>

          {!purchased && !showPayment && (
            <button
              className="btn-orange"
              style={{ fontSize: 16, padding: "14px 40px", width: "100%" }}
              onClick={() => setShowPayment(true)}
            >
              {t.buyEbook}
            </button>
          )}

          {showPayment && !purchased && (
            <div style={{ background: C.dark, border: `1px solid ${C.border}`, padding: 24 }} className="fade-in">
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 18, marginBottom: 20 }}>
                {lang === "es" ? "Selecciona tu método de pago" : "Select payment method"}
              </div>
              <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                {[
                  { val: "zelle", label: "Zelle", desc: lang === "es" ? "Internacional / EE.UU." : "International / US" },
                  { val: "pagomovil", label: "PagoMóvil", desc: "Venezuela" },
                ].map(pm => (
                  <div
                    key={pm.val}
                    onClick={() => setPayMethod(pm.val)}
                    style={{
                      flex: 1, background: payMethod === pm.val ? `${C.orange}18` : C.card,
                      border: `2px solid ${payMethod === pm.val ? C.orange : C.border}`,
                      padding: "16px 20px", cursor: "pointer", textAlign: "center",
                    }}
                  >
                    <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 16 }}>{pm.label}</div>
                    <div style={{ color: C.grayLight, fontSize: 12, marginTop: 4 }}>{pm.desc}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: `${C.orange}11`, border: `1px solid ${C.orange}33`, padding: "16px 20px", marginBottom: 20 }}>
                {payMethod === "zelle" ? (
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14, color: C.orange, marginBottom: 8 }}>
                      {lang === "es" ? "Instrucciones Zelle:" : "Zelle Instructions:"}
                    </div>
                    <p style={{ color: C.grayLight, fontSize: 13, lineHeight: 1.6 }}>
                      {lang === "es"
                        ? "1. Envía $40 USD vía Zelle a: juanriera96@gmail.com\n2. En el concepto escribe tu nombre y 'EBOOK JR'\n3. Envía el comprobante a @juanriera_96 en Instagram\n4. Recibirás el PDF en menos de 24 horas"
                        : "1. Send $40 USD via Zelle to: juanriera96@gmail.com\n2. In the memo write your name and 'EBOOK JR'\n3. Send the receipt to @juanriera_96 on Instagram\n4. You'll receive the PDF within 24 hours"}
                    </p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: 14, color: C.orange, marginBottom: 8 }}>
                      {lang === "es" ? "Instrucciones PagoMóvil:" : "PagoMóvil Instructions:"}
                    </div>
                    <p style={{ color: C.grayLight, fontSize: 13, lineHeight: 1.6 }}>
                      {lang === "es"
                        ? "1. Transfiere el equivalente a $40 USD vía PagoMóvil\n2. Número de teléfono: se confirmará por DM en Instagram\n3. Escríbenos a @juanriera_96 para obtener el número\n4. Envía el comprobante y recibe el PDF en 24h"
                        : "1. Transfer the equivalent of $40 USD via PagoMóvil\n2. Phone number: will be confirmed via DM on Instagram\n3. Message us at @juanriera_96 to get the number\n4. Send the receipt and receive the PDF within 24h"}
                    </p>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn-outline" style={{ flex: 1 }} onClick={() => setShowPayment(false)}>
                  {lang === "es" ? "Cancelar" : "Cancel"}
                </button>
                <button className="btn-orange" style={{ flex: 2 }} onClick={() => setPurchased(true)}>
                  {lang === "es" ? "Ya realicé el pago →" : "I already paid →"}
                </button>
              </div>
            </div>
          )}

          {purchased && (
            <div style={{
              background: `${C.green}11`, border: `1px solid ${C.green}44`,
              padding: "24px", textAlign: "center",
            }} className="fade-in">
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: 22, color: C.green, marginBottom: 8 }}>
                {lang === "es" ? "¡Pago registrado!" : "Payment registered!"}
              </div>
              <p style={{ color: C.grayLight, fontSize: 14 }}>
                {lang === "es"
                  ? "Juan revisará tu comprobante y recibirás el PDF en las próximas 24 horas. Cualquier duda escríbele a @juanriera_96 en Instagram."
                  : "Juan will check your receipt and you'll receive the PDF within 24 hours. For any questions, message @juanriera_96 on Instagram."}
              </p>
            </div>
          )}
        </div>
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

  const handleAuth = (userData) => {
    setUser(userData);
    setView("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(null);
    setView("home");
  };

  const handleProfileComplete = (answers) => {
    setProfile(answers);
    setView("dashboard");
  };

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
        {view === "progress" && user && <ProgressPage lang={lang} profile={profile} />}
        {view === "chat" && user && <ChatPage lang={lang} user={user} />}
        {view === "store" && <StorePage lang={lang} />}

        {/* Redirect if trying to access protected views without login */}
        {!user && ["dashboard", "plan", "progress", "chat"].includes(view) && (
          <AuthPage mode="login" lang={lang} onAuth={handleAuth} setView={setView} />
        )}
      </div>
    </>
  );
}
