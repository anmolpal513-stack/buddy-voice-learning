export function PhotosynthesisIllustration() {
  return (
    <div className="w-full h-40 sm:h-44 rounded-2xl bg-gradient-to-br from-[#E6F6FE] via-[#FAF7F0] to-[#FEF4D6] border border-[#E9E4D8] flex items-center justify-center overflow-hidden p-4">
      <svg
        viewBox="0 0 320 140"
        role="img"
        aria-label="Illustration of warm sunlight, rain droplets, and a green plant leaf making food"
        className="w-full h-full max-w-[300px]"
      >
        {/* Warm sun */}
        <circle cx="58" cy="40" r="20" fill="#F5B82E" />
        <g stroke="#F5B82E" strokeWidth="3" strokeLinecap="round">
          <line x1="58" y1="10" x2="58" y2="15" />
          <line x1="58" y1="65" x2="58" y2="70" />
          <line x1="28" y1="40" x2="33" y2="40" />
          <line x1="83" y1="40" x2="88" y2="40" />
          <line x1="37" y1="19" x2="41" y2="23" />
          <line x1="75" y1="57" x2="79" y2="61" />
          <line x1="79" y1="19" x2="75" y2="23" />
          <line x1="41" y1="57" x2="37" y2="61" />
        </g>

        {/* Sunbeam dashed flow toward leaf */}
        <path
          d="M84 52 C108 58, 126 64, 146 72"
          fill="none"
          stroke="#E59E0B"
          strokeWidth="2.5"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />

        {/* Water droplets rising from roots */}
        <path
          d="M114 114 C114 108, 120 101, 120 101 C120 101, 126 108, 126 114 C126 117.5, 123.3 120, 120 120 C116.7 120, 114 117.5, 114 114 Z"
          fill="#0EA5E9"
        />
        <path
          d="M134 102 C134 97.5, 138.5 92, 138.5 92 C138.5 92, 143 97.5, 143 102 C143 104.6, 141 106.5, 138.5 106.5 C136 106.5, 134 104.6, 134 102 Z"
          fill="#38BDF8"
        />

        {/* Stem and fresh green leaves */}
        <path
          d="M168 124 C168 96, 174 74, 188 54"
          fill="none"
          stroke="#2E8B57"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M180 74 C150 56, 144 28, 174 26 C202 24, 206 54, 180 74 Z"
          fill="#49A86B"
        />
        <path
          d="M182 84 C206 60, 240 62, 242 86 C244 108, 206 110, 182 84 Z"
          fill="#349458"
        />
        <path
          d="M178 72 C175 56, 174 42, 176 32"
          fill="none"
          stroke="#DDF5E4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M188 84 C206 82, 222 83, 232 86"
          fill="none"
          stroke="#DDF5E4"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Fresh oxygen air swirls */}
        <circle cx="266" cy="44" r="11" fill="#E6F6FE" stroke="#0EA5E9" strokeWidth="2" />
        <text
          x="266"
          y="48"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#0369A1"
          fontFamily="Nunito, sans-serif"
        >
          O2
        </text>
        <circle cx="288" cy="66" r="8" fill="#EFEAFE" stroke="#6E4CF2" strokeWidth="2" />
      </svg>
    </div>
  );
}
