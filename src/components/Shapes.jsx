// Hand-built SVG drawings. Each shape's origin (0,0) is its bottom-center.

export const SPREAD_COLORS = { pb: '#d9963f', jelly: '#7a1f5c' };
const LID_COLORS = { pb: ['#d63b2f', '#8f2219'], jelly: ['#6b3fa0', '#3f2266'] };

const BREAD_PATH =
  'M -60 -14 L -60 -34 C -68 -46 -40 -54 -30 -45 C -18 -55 18 -55 30 -45 C 40 -54 68 -46 60 -34 L 60 -14 Z';

export function Bread({ label, top, bottom }) {
  return (
    <g>
      {bottom.map((kind, i) => (
        <rect
          key={kind}
          className="spread-layer"
          x={-57 + i * 6}
          y={-3 + i * 4}
          width={114 - i * 12}
          height={8}
          rx={4}
          fill={SPREAD_COLORS[kind]}
        />
      ))}
      <rect x={-60} y={-16} width={120} height={16} rx={5} fill="#74390f" />
      <path d={BREAD_PATH} fill="#8f4c16" stroke="#5e300b" strokeWidth={2} />
      <path d={BREAD_PATH} fill="#f6dfaa" transform="translate(0 -31) scale(0.86 0.7) translate(0 31)" />
      {top.map((kind, i) => (
        <path
          key={kind}
          className="spread-layer"
          d={BREAD_PATH}
          fill={SPREAD_COLORS[kind]}
          transform={`translate(0 -31) scale(${0.74 - i * 0.2} ${0.56 - i * 0.16}) translate(0 31)`}
        />
      ))}
      <text x={0} y={-3} textAnchor="middle" fontSize={13} fontWeight="bold" fill="#fff">
        {label}
      </text>
    </g>
  );
}

export function Jar({ kind, open }) {
  const color = SPREAD_COLORS[kind];
  return (
    <g>
      <rect x={-38} y={-104} width={76} height={104} rx={14} fill="url(#glass)" stroke="#6f8f9c" strokeWidth={3} />
      <rect x={-33} y={-86} width={66} height={81} rx={10} fill={color} />
      <rect x={-30} y={-112} width={60} height={10} rx={3} fill="#d6e8ee" stroke="#6f8f9c" strokeWidth={2} />
      {open && <ellipse cx={0} cy={-110} rx={26} ry={4} fill={color} />}
      <rect x={-38} y={-66} width={76} height={34} fill="#fffdf5" stroke="#6f8f9c" strokeWidth={1.5} />
      {kind === 'pb' ? (
        <>
          <text x={0} y={-52} textAnchor="middle" fontSize={11.5} fontWeight="bold" fill="#7a4313">PEANUT</text>
          <text x={0} y={-38} textAnchor="middle" fontSize={11.5} fontWeight="bold" fill="#7a4313">BUTTER</text>
        </>
      ) : (
        <text x={0} y={-43} textAnchor="middle" fontSize={15} fontWeight="bold" fill="#5a1645">JELLY</text>
      )}
      <rect x={-29} y={-98} width={6} height={86} rx={3} fill="#fff" opacity={0.55} />
    </g>
  );
}

export function Lid({ kind }) {
  const [fill, dark] = LID_COLORS[kind];
  return (
    <g>
      <rect x={-35} y={-18} width={70} height={18} rx={4} fill={fill} stroke={dark} strokeWidth={2} />
      {[-25, -15, -5, 5, 15, 25].map((x) => (
        <line key={x} x1={x} y1={-15} x2={x} y2={-3} stroke={dark} strokeWidth={2} />
      ))}
    </g>
  );
}

export function Knife({ coat }) {
  return (
    <g>
      <path
        d="M -78 -6 Q -80 -16 -64 -16 L 14 -16 L 14 -4 L -72 -4 Q -78 -4 -78 -6 Z"
        fill="url(#steel)"
        stroke="#5c6670"
        strokeWidth={2}
      />
      {coat && <ellipse cx={-40} cy={-17} rx={27} ry={6} fill={SPREAD_COLORS[coat]} />}
      <rect x={12} y={-18} width={9} height={16} rx={2} fill="#8a949c" />
      <rect x={19} y={-19} width={60} height={18} rx={7} fill="#3b2416" stroke="#1f120a" strokeWidth={2} />
      <circle cx={36} cy={-10} r={2.5} fill="#d8d8d8" />
      <circle cx={62} cy={-10} r={2.5} fill="#d8d8d8" />
    </g>
  );
}

export function Plate() {
  return (
    <g>
      <ellipse cx={0} cy={-7} rx={82} ry={10} fill="#c3c9d1" />
      <ellipse cx={0} cy={-12} rx={82} ry={14} fill="#ffffff" stroke="#8d97a3" strokeWidth={2} />
      <ellipse cx={0} cy={-12} rx={56} ry={8} fill="#eef1f5" stroke="#c4ccd6" strokeWidth={1.5} />
    </g>
  );
}

// Robot hand. Origin = just below the fingertips' center.
export function RobotHand({ holding }) {
  const fingerClass = holding ? 'finger closed' : 'finger';
  return (
    <g>
      <rect x={-14} y={-430} width={28} height={360} fill="url(#metal)" stroke="#3d4852" strokeWidth={2} />
      <circle cx={0} cy={-140} r={17} fill="#6c7a86" stroke="#3d4852" strokeWidth={2} />
      <rect x={-32} y={-84} width={64} height={24} rx={6} fill="#56636e" stroke="#3d4852" strokeWidth={2} />
      <g className={`${fingerClass} left`}>
        <rect x={-44} y={-30} width={17} height={44} rx={8} fill="url(#metal)" stroke="#3d4852" strokeWidth={2} />
      </g>
      <g className={`${fingerClass} right`}>
        <rect x={27} y={-30} width={17} height={44} rx={8} fill="url(#metal)" stroke="#3d4852" strokeWidth={2} />
      </g>
      <rect x={-46} y={-64} width={92} height={40} rx={12} fill="url(#metal)" stroke="#3d4852" strokeWidth={2} />
      <circle cx={0} cy={-44} r={7} fill={holding ? '#22c55e' : '#38bdf8'} />
    </g>
  );
}
