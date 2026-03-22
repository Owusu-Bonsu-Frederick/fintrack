import { useState } from "react";
import { useFinance } from "../context/FinanceContext";

const STEPS = [
  {
    subtitle: "Welcome",
    title: "Your money, fully in view",
    desc: "FinTrack gives you a complete picture of your finances income, spending, savings goals and budget performance, all in one place.",
    bg: "#0F1D35",
    illustration: (
      <svg viewBox="0 0 320 180" width="100%" height="180">
        <line
          x1="0"
          y1="40"
          x2="320"
          y2="40"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="80"
          x2="320"
          y2="80"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="120"
          x2="320"
          y2="120"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <line
          x1="80"
          y1="0"
          x2="80"
          y2="180"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <line
          x1="160"
          y1="0"
          x2="160"
          y2="180"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <line
          x1="240"
          y1="0"
          x2="240"
          y2="180"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <rect
          x="16"
          y="20"
          width="64"
          height="44"
          rx="8"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
        <rect
          x="24"
          y="28"
          width="28"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.2)"
        />
        <rect x="24" y="38" width="44" height="7" rx="2" fill="#F7F6F2" />
        <rect
          x="24"
          y="50"
          width="20"
          height="4"
          rx="2"
          fill="#22C55E"
          fillOpacity="0.8"
        />
        <rect
          x="88"
          y="20"
          width="64"
          height="44"
          rx="8"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
        <rect
          x="96"
          y="28"
          width="24"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.2)"
        />
        <rect x="96" y="38" width="40" height="7" rx="2" fill="#F7F6F2" />
        <rect
          x="96"
          y="50"
          width="18"
          height="4"
          rx="2"
          fill="#FF6B6B"
          fillOpacity="0.8"
        />
        <rect
          x="160"
          y="20"
          width="64"
          height="44"
          rx="8"
          fill="rgba(255,107,107,0.15)"
          stroke="rgba(255,107,107,0.3)"
          strokeWidth="1"
        />
        <rect
          x="168"
          y="28"
          width="26"
          height="4"
          rx="2"
          fill="rgba(255,107,107,0.5)"
        />
        <rect x="168" y="38" width="44" height="7" rx="2" fill="#F7F6F2" />
        <rect
          x="168"
          y="50"
          width="24"
          height="4"
          rx="2"
          fill="#22C55E"
          fillOpacity="0.8"
        />
        <rect
          x="232"
          y="20"
          width="72"
          height="44"
          rx="8"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
        <rect
          x="240"
          y="28"
          width="22"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.2)"
        />
        <rect x="240" y="38" width="32" height="7" rx="2" fill="#F7F6F2" />
        <rect
          x="240"
          y="50"
          width="18"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.3)"
        />
        <rect
          x="16"
          y="76"
          width="196"
          height="90"
          rx="10"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <rect
          x="30"
          y="128"
          width="12"
          height="24"
          rx="3"
          fill="rgba(255,255,255,0.25)"
        />
        <rect
          x="44"
          y="136"
          width="12"
          height="16"
          rx="3"
          fill="#FF6B6B"
          fillOpacity="0.7"
        />
        <rect
          x="64"
          y="118"
          width="12"
          height="34"
          rx="3"
          fill="rgba(255,255,255,0.25)"
        />
        <rect
          x="78"
          y="130"
          width="12"
          height="22"
          rx="3"
          fill="#FF6B6B"
          fillOpacity="0.7"
        />
        <rect
          x="98"
          y="108"
          width="12"
          height="44"
          rx="3"
          fill="rgba(255,255,255,0.25)"
        />
        <rect
          x="112"
          y="126"
          width="12"
          height="26"
          rx="3"
          fill="#FF6B6B"
          fillOpacity="0.7"
        />
        <rect
          x="132"
          y="96"
          width="12"
          height="56"
          rx="3"
          fill="rgba(255,255,255,0.4)"
        />
        <rect x="146" y="122" width="12" height="30" rx="3" fill="#FF6B6B" />
        <rect
          x="220"
          y="76"
          width="84"
          height="90"
          rx="10"
          fill="#0A1628"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <circle
          cx="262"
          cy="118"
          r="28"
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
        />
        <circle
          cx="262"
          cy="118"
          r="28"
          fill="none"
          stroke="#FF6B6B"
          strokeWidth="12"
          strokeDasharray="70 106"
          strokeDashoffset="0"
          transform="rotate(-90 262 118)"
        />
        <circle
          cx="262"
          cy="118"
          r="28"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="12"
          strokeDasharray="42 134"
          strokeDashoffset="-70"
          transform="rotate(-90 262 118)"
        />
        <circle
          cx="262"
          cy="118"
          r="28"
          fill="none"
          stroke="#22C55E"
          strokeWidth="12"
          strokeDasharray="26 150"
          strokeDashoffset="-112"
          transform="rotate(-90 262 118)"
        />
      </svg>
    ),
  },
  {
    subtitle: "Step 1 of 4",
    title: "Log every transaction",
    desc: 'Hit "+ Add transaction" to record income or expenses. Choose the type first whether Income or Expense and then pick a category. FinTrack handles all the maths automatically.',
    bg: "#F7F6F2",
    illustration: (
      <svg viewBox="0 0 320 180" width="100%" height="180">
        <rect x="180" y="12" width="124" height="30" rx="10" fill="#FF6B6B" />
        <line
          x1="192"
          y1="27"
          x2="204"
          y2="27"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="198"
          y1="21"
          x2="198"
          y2="33"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect
          x="210"
          y="21"
          width="80"
          height="5"
          rx="2.5"
          fill="rgba(255,255,255,0.7)"
        />
        <rect x="16" y="56" width="136" height="34" rx="10" fill="#FF6B6B" />
        <rect
          x="160"
          y="56"
          width="144"
          height="34"
          rx="10"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <text
          x="84"
          y="78"
          fontSize="13"
          fill="white"
          fontFamily="sans-serif"
          textAnchor="middle"
          fontWeight="500"
        >
          Expense
        </text>
        <text
          x="232"
          y="78"
          fontSize="13"
          fill="#6B7A8D"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Income
        </text>
        <rect x="16" y="104" width="58" height="22" rx="11" fill="#FF6B6B" />
        <text
          x="45"
          y="119"
          fontSize="11"
          fill="white"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Housing
        </text>
        <rect
          x="82"
          y="104"
          width="42"
          height="22"
          rx="11"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <text
          x="103"
          y="119"
          fontSize="11"
          fill="#6B7A8D"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Food
        </text>
        <rect
          x="132"
          y="104"
          width="64"
          height="22"
          rx="11"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <text
          x="164"
          y="119"
          fontSize="11"
          fill="#6B7A8D"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Transport
        </text>
        <rect
          x="204"
          y="104"
          width="54"
          height="22"
          rx="11"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <text
          x="231"
          y="119"
          fontSize="11"
          fill="#6B7A8D"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Utilities
        </text>
        <rect x="16" y="140" width="288" height="1" fill="#F2EDE5" />
        <circle cx="32" cy="163" r="9" fill="#F0FDF4" />
        <circle cx="32" cy="163" r="4" fill="#22C55E" />
        <rect
          x="48"
          y="158"
          width="80"
          height="5"
          rx="2.5"
          fill="#0F1D35"
          fillOpacity="0.4"
        />
        <rect x="48" y="168" width="50" height="4" rx="2" fill="#9AA5B4" />
        <rect x="240" y="158" width="64" height="5" rx="2.5" fill="#22C55E" />
        <rect x="248" y="168" width="48" height="4" rx="2" fill="#9AA5B4" />
      </svg>
    ),
  },
  {
    subtitle: "Step 2 of 4",
    title: "Set spending limits",
    desc: "Go to Budgets to set monthly limits per category. FinTrack tracks your spending in real time and warns you when you're getting close or go over.",
    bg: "#F7F6F2",
    illustration: (
      <svg viewBox="0 0 320 180" width="100%" height="180">
        <text
          x="16"
          y="24"
          fontSize="10"
          fill="#9AA5B4"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          HOUSING
        </text>
        <rect x="16" y="30" width="232" height="10" rx="5" fill="#F2EDE5" />
        <rect x="16" y="30" width="232" height="10" rx="5" fill="#FF6B6B" />
        <rect x="256" y="28" width="52" height="14" rx="5" fill="#F0FDF4" />
        <text
          x="282"
          y="39"
          fontSize="9"
          fill="#22C55E"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          On budget
        </text>
        <text
          x="16"
          y="62"
          fontSize="10"
          fill="#9AA5B4"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          FOOD
        </text>
        <rect x="16" y="68" width="232" height="10" rx="5" fill="#F2EDE5" />
        <rect x="16" y="68" width="148" height="10" rx="5" fill="#3B82F6" />
        <rect x="256" y="66" width="52" height="14" rx="5" fill="#F0FDF4" />
        <text
          x="282"
          y="77"
          fontSize="9"
          fill="#22C55E"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          On track
        </text>
        <text
          x="16"
          y="100"
          fontSize="10"
          fill="#9AA5B4"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          TRANSPORT
        </text>
        <rect x="16" y="106" width="232" height="10" rx="5" fill="#F2EDE5" />
        <rect x="16" y="106" width="196" height="10" rx="5" fill="#F59E0B" />
        <rect x="256" y="104" width="52" height="14" rx="5" fill="#FFFBEB" />
        <text
          x="282"
          y="115"
          fontSize="9"
          fill="#F59E0B"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Nearly full
        </text>
        <text
          x="16"
          y="138"
          fontSize="10"
          fill="#9AA5B4"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          UTILITIES
        </text>
        <rect x="16" y="144" width="232" height="10" rx="5" fill="#F2EDE5" />
        <rect x="16" y="144" width="76" height="10" rx="5" fill="#FBBF24" />
        <rect x="256" y="142" width="52" height="14" rx="5" fill="#F0FDF4" />
        <text
          x="282"
          y="153"
          fontSize="9"
          fill="#22C55E"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          On track
        </text>
        <rect
          x="16"
          y="164"
          width="34"
          height="14"
          rx="4"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <text
          x="33"
          y="175"
          fontSize="9"
          fill="#9AA5B4"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Edit
        </text>
      </svg>
    ),
  },
  {
    subtitle: "Step 3 of 4",
    title: "Build towards goals",
    desc: "Create savings goals (e.g., a new laptop, holiday fund, emergency savings) and add funds as you go. Each goal tracks its own progress independently.",
    bg: "#F7F6F2",
    illustration: (
      <svg viewBox="0 0 320 180" width="100%" height="180">
        <rect
          x="16"
          y="16"
          width="132"
          height="104"
          rx="12"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <rect x="28" y="28" width="26" height="26" rx="8" fill="#FFF0F0" />
        <circle cx="41" cy="41" r="8" fill="#FF6B6B" fillOpacity="0.3" />
        <circle cx="41" cy="41" r="4" fill="#FF6B6B" />
        <rect
          x="60"
          y="30"
          width="72"
          height="5"
          rx="2.5"
          fill="#0F1D35"
          fillOpacity="0.5"
        />
        <rect x="60" y="41" width="52" height="4" rx="2" fill="#9AA5B4" />
        <rect
          x="28"
          y="64"
          width="48"
          height="5"
          rx="2.5"
          fill="#0F1D35"
          fillOpacity="0.6"
        />
        <rect x="28" y="76" width="108" height="6" rx="3" fill="#F2EDE5" />
        <rect x="28" y="76" width="62" height="6" rx="3" fill="#FF6B6B" />
        <rect
          x="28"
          y="88"
          width="28"
          height="4"
          rx="2"
          fill="#FF6B6B"
          fillOpacity="0.7"
        />
        <rect
          x="88"
          y="88"
          width="44"
          height="18"
          rx="6"
          fill="white"
          stroke="#FF6B6B"
          strokeWidth="1"
        />
        <text
          x="110"
          y="101"
          fontSize="9"
          fill="#FF6B6B"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          + Add funds
        </text>
        <rect
          x="172"
          y="16"
          width="132"
          height="104"
          rx="12"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
        />
        <rect x="184" y="28" width="26" height="26" rx="8" fill="#EFF6FF" />
        <circle cx="197" cy="41" r="8" fill="#3B82F6" fillOpacity="0.3" />
        <circle cx="197" cy="41" r="4" fill="#3B82F6" />
        <rect
          x="216"
          y="30"
          width="62"
          height="5"
          rx="2.5"
          fill="#0F1D35"
          fillOpacity="0.5"
        />
        <rect x="216" y="41" width="44" height="4" rx="2" fill="#9AA5B4" />
        <rect
          x="184"
          y="64"
          width="44"
          height="5"
          rx="2.5"
          fill="#0F1D35"
          fillOpacity="0.6"
        />
        <rect x="184" y="76" width="108" height="6" rx="3" fill="#F2EDE5" />
        <rect x="184" y="76" width="76" height="6" rx="3" fill="#3B82F6" />
        <rect
          x="184"
          y="88"
          width="28"
          height="4"
          rx="2"
          fill="#3B82F6"
          fillOpacity="0.7"
        />
        <rect
          x="244"
          y="88"
          width="44"
          height="18"
          rx="6"
          fill="white"
          stroke="#3B82F6"
          strokeWidth="1"
        />
        <text
          x="266"
          y="101"
          fontSize="9"
          fill="#3B82F6"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          + Add funds
        </text>
        <rect
          x="16"
          y="132"
          width="288"
          height="42"
          rx="12"
          fill="white"
          stroke="#E8E3DB"
          strokeWidth="1"
          strokeDasharray="6 3"
        />
        <circle cx="160" cy="153" r="12" fill="#FFF0F0" />
        <line
          x1="154"
          y1="153"
          x2="166"
          y2="153"
          stroke="#FF6B6B"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="160"
          y1="147"
          x2="160"
          y2="159"
          stroke="#FF6B6B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    subtitle: "Step 4 of 4",
    title: "History that remembers for you",
    desc: "FinTrack automatically saves your budget performance each month. Look back at any past month to see exactly where you were over or under no manual action needed.",
    bg: "#0F1D35",
    illustration: (
      <svg viewBox="0 0 320 180" width="100%" height="180">
        <rect
          x="16"
          y="14"
          width="288"
          height="44"
          rx="10"
          fill="rgba(255,255,255,0.05)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        <rect
          x="28"
          y="24"
          width="56"
          height="6"
          rx="3"
          fill="#F7F6F2"
          fillOpacity="0.7"
        />
        <rect
          x="28"
          y="36"
          width="96"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.2)"
        />
        <rect
          x="228"
          y="22"
          width="64"
          height="18"
          rx="6"
          fill="rgba(34,197,94,0.15)"
        />
        <text
          x="260"
          y="35"
          fontSize="9"
          fill="#22C55E"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Under budget
        </text>
        <polyline
          points="298,28 304,34 310,28"
          fill="none"
          stroke="#3D5478"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="68"
          width="288"
          height="44"
          rx="10"
          fill="rgba(255,107,107,0.08)"
          stroke="rgba(255,107,107,0.2)"
          strokeWidth="1"
        />
        <rect
          x="28"
          y="78"
          width="48"
          height="6"
          rx="3"
          fill="#F7F6F2"
          fillOpacity="0.7"
        />
        <rect
          x="28"
          y="90"
          width="108"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.2)"
        />
        <rect
          x="222"
          y="76"
          width="72"
          height="18"
          rx="6"
          fill="rgba(255,107,107,0.15)"
        />
        <text
          x="258"
          y="89"
          fontSize="9"
          fill="#FF6B6B"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Over budget
        </text>
        <polyline
          points="298,82 304,88 310,82"
          fill="none"
          stroke="#3D5478"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="124"
          width="288"
          height="50"
          rx="10"
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        <circle cx="30" cy="142" r="4" fill="#FF6B6B" />
        <rect
          x="42"
          y="139"
          width="48"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.3)"
        />
        <rect
          x="160"
          y="139"
          width="76"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.15)"
        />
        <rect
          x="256"
          y="139"
          width="44"
          height="4"
          rx="2"
          fill="#22C55E"
          fillOpacity="0.6"
        />
        <rect
          x="26"
          y="150"
          width="168"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.08)"
        />
        <rect x="26" y="150" width="108" height="4" rx="2" fill="#FF6B6B" />
        <circle cx="30" cy="164" r="4" fill="#3B82F6" />
        <rect
          x="42"
          y="161"
          width="36"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.3)"
        />
        <rect
          x="160"
          y="161"
          width="76"
          height="4"
          rx="2"
          fill="rgba(255,255,255,0.15)"
        />
        <rect
          x="256"
          y="161"
          width="48"
          height="4"
          rx="2"
          fill="#22C55E"
          fillOpacity="0.6"
        />
      </svg>
    ),
  },
];

export default function OnboardingModal() {
  const { setOnboarded, userName } = useFinance();
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center
                    justify-center px-0 sm:px-4"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-sm
                      shadow-2xl overflow-hidden"
      >
        {/* Illustration */}
        <div
          className="w-full overflow-hidden"
          style={{ background: current.bg }}
        >
          {current.illustration}
        </div>

        {/* Body */}
        <div className="px-7 pt-5 pb-7">
          <p className="text-xs uppercase tracking-widest text-[#FF6B6B] mb-1">
            {current.subtitle}
          </p>
          <h2 className="text-xl font-serif font-semibold text-[#0F1D35] mb-2 leading-snug">
            {current.title}
            {step === 0 ? `, ${userName}` : ""}
          </h2>
          <p className="text-sm text-[#6B7A8D] leading-relaxed mb-6">
            {current.desc}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            {/* Progress dots */}
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === step ? "20px" : "6px",
                    background: i === step ? "#FF6B6B" : "#E8E3DB",
                  }}
                />
              ))}
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              {step > 0 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  className="px-4 py-2 text-sm text-[#6B7A8D] border border-[#E8E3DB]
                             rounded-lg hover:bg-[#F7F6F2] transition-colors"
                >
                  Back
                </button>
              )}
              <button
                onClick={() =>
                  isLast ? setOnboarded(true) : setStep((s) => s + 1)
                }
                className="px-5 py-2 text-sm font-medium text-white rounded-lg
                           transition-colors active:scale-[0.98]"
                style={{ background: isLast ? "#0F1D35" : "#FF6B6B" }}
              >
                {isLast ? "Get started" : "Next →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
