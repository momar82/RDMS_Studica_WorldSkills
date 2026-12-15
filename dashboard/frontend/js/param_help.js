/* RDMS Studica Standard Wheel Catalog & Clickable Visual Parameter Help Diagrams (100% Offline SVG) */
window.RDMSParamHelp = (() => {
  // Verified official Studica Robotics standard wheel catalog
  const STUDICA_WHEELS = {
    studica_100mm_traction: {
      name: "Studica 100mm Drive / Traction Wheel (WorldSkills Standard)",
      sku: "Standard Kit",
      diameter_mm: 100.0,
      width_mm: 30.0,
      recommended_drives: "2WD Diff, 4WD Diff",
      notes: "Default WorldSkills AMR drive wheel. On Maverick 60:1 motor: dist_per_tick = 0.0006830601 m.",
    },
    studica_100mm_omni: {
      name: "Studica 100mm Omni Wheel (SKU 76272)",
      sku: "76272",
      diameter_mm: 100.0,
      width_mm: 33.0,
      recommended_drives: "3WD Omni (Kiwi), 2WD Support",
      notes: "360° passive lateral rollers for holonomic 3-wheel omnidirectional drive.",
    },
    studica_100mm_mecanum: {
      name: "Studica 100mm Slim Mecanum Wheel Set (SKU 76246)",
      sku: "76246",
      diameter_mm: 100.0,
      width_mm: 38.0,
      recommended_drives: "4WD Mecanum (X-Pattern)",
      notes: "Includes 2 Left + 2 Right 45° bearing-roller wheels. Mount rollers in top-view X-pattern.",
    },
    studica_75mm_drive: {
      name: "Studica 75mm Drive Wheel (SKU 76271)",
      sku: "76271",
      diameter_mm: 75.0,
      width_mm: 12.5,
      recommended_drives: "Compact 2WD / 4WD Diff",
      notes: "60A TPU traction tire, 1/2\" hex hub, compact ground clearance.",
    },
    studica_125mm_allterrain: {
      name: "Studica 125mm All-Terrain Wheel (SKU 76249)",
      sku: "76249",
      diameter_mm: 125.0,
      width_mm: 48.0,
      recommended_drives: "2WD / 4WD Diff (High Clearance)",
      notes: "Foam-core rubber all-terrain tire for higher speed and obstacle clearance.",
    },
    studica_38mm_omni: {
      name: "Studica 38mm Omni Wheel (SKU 76259)",
      sku: "76259",
      diameter_mm: 38.0,
      width_mm: 16.0,
      recommended_drives: "Odometry / Caster Support",
      notes: "Compact omni wheel commonly used for free-spinning odometry pods or balance casters.",
    },
    custom: {
      name: "Custom Wheel (Enter Manual Dimensions)",
      sku: "Custom",
      diameter_mm: null,
      width_mm: null,
      recommended_drives: "Any",
      notes: "Type your own outer wheel diameter and width below.",
    },
  };

  function svgWrap(inner) {
    return `<svg viewBox="0 0 520 245" width="100%" style="background:#0a1220;border:1px solid #2a3a52;border-radius:10px;display:block;">
      <defs>
        <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
        </marker>
        <marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f97316"/>
        </marker>
        <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#22c55e"/>
        </marker>
      </defs>
      ${inner}
    </svg>`;
  }

  const HELP_DOCS = {
    drive_type: {
      title: "Robot Drive Configuration (Kinematics)",
      summary: "Selects the mathematical wheel-velocity kinematics used by rdms_drive_bridge, odometry (/odom), and Nav2.",
      measure: "Match the physical wheel layout mounted on your Studica chassis: 2WD Diff (2 drive wheels + caster), 4WD Diff (4 traction wheels), 4WD Mecanum (4 angled-roller wheels in X-pattern), or 3WD Omni (3 omni wheels spaced 120° apart).",
      impact: "Controls how /cmd_vel (vx, vy, wz) maps to Titan ports M0–M3 and whether sideways strafing (vy) is enabled.",
      svg: svgWrap(`
        <g font-family="monospace" font-size="11" fill="#cbd5e1" text-anchor="middle">
          <rect x="20" y="34" width="105" height="150" rx="10" fill="#132238" stroke="#38bdf8" stroke-width="2"/>
          <rect x="10" y="88" width="12" height="42" rx="3" fill="#22c55e"/><rect x="123" y="88" width="12" height="42" rx="3" fill="#22c55e"/>
          <text x="72" y="114" fill="#fff" font-weight="bold">2WD Diff</text><text x="72" y="206">M0 (L) / M1 (R)</text>

          <rect x="150" y="34" width="105" height="150" rx="10" fill="#132238" stroke="#38bdf8" stroke-width="2"/>
          <rect x="140" y="48" width="12" height="36" rx="3" fill="#22c55e"/><rect x="253" y="48" width="12" height="36" rx="3" fill="#22c55e"/>
          <rect x="140" y="134" width="12" height="36" rx="3" fill="#22c55e"/><rect x="253" y="134" width="12" height="36" rx="3" fill="#22c55e"/>
          <text x="202" y="114" fill="#fff" font-weight="bold">4WD Diff</text><text x="202" y="206">M0–M3 Skid</text>

          <rect x="280" y="34" width="105" height="150" rx="10" fill="#132238" stroke="#f59e0b" stroke-width="2"/>
          <rect x="270" y="48" width="12" height="36" rx="3" fill="#f59e0b"/><rect x="383" y="48" width="12" height="36" rx="3" fill="#f59e0b"/>
          <rect x="270" y="134" width="12" height="36" rx="3" fill="#f59e0b"/><rect x="383" y="134" width="12" height="36" rx="3" fill="#f59e0b"/>
          <line x1="270" y1="48" x2="282" y2="84" stroke="#0a1220" stroke-width="2"/><line x1="395" y1="48" x2="383" y2="84" stroke="#0a1220" stroke-width="2"/>
          <line x1="282" y1="134" x2="270" y2="170" stroke="#0a1220" stroke-width="2"/><line x1="383" y1="134" x2="395" y2="170" stroke="#0a1220" stroke-width="2"/>
          <text x="332" y="114" fill="#fff" font-weight="bold">Mecanum</text><text x="332" y="206">Holonomic (X)</text>

          <circle cx="458" cy="110" r="52" fill="#132238" stroke="#a855f7" stroke-width="2"/>
          <rect x="444" y="48" width="28" height="11" rx="3" fill="#a855f7"/>
          <rect x="404" y="136" width="28" height="11" rx="3" fill="#a855f7" transform="rotate(-60 418 141)"/>
          <rect x="484" y="136" width="28" height="11" rx="3" fill="#a855f7" transform="rotate(60 498 141)"/>
          <text x="458" y="114" fill="#fff" font-weight="bold">3WD Omni</text><text x="458" y="206">120° Kiwi</text>
        </g>`),
    },
    wheel_preset: {
      title: "Studica Standard Wheel Selector",
      summary: "Automatically fills verified Studica Robotics outer wheel diameter, tread width, and Maverick 60:1 encoder dist_per_tick.",
      measure: "Check the wheel installed on your robot (100mm Standard Drive, 100mm Omni SKU 76272, 100mm Mecanum SKU 76246, 75mm Drive SKU 76271, 125mm All-Terrain SKU 76249, or 38mm Omni SKU 76259).",
      impact: "Prevents manual measurement mistakes and automatically recalculates accurate encoder distance per tick.",
      svg: svgWrap(`
        <g font-family="monospace" font-size="11" fill="#e2e8f0" text-anchor="middle">
          <circle cx="72" cy="135" r="24" fill="#1e293b" stroke="#94a3b8" stroke-width="4"/><text x="72" y="196">38 mm</text><text x="72" y="212" fill="#94a3b8">SKU 76259</text>
          <circle cx="165" cy="120" r="39" fill="#1e293b" stroke="#38bdf8" stroke-width="6"/><text x="165" y="196">75 mm</text><text x="165" y="212" fill="#94a3b8">SKU 76271</text>
          <circle cx="285" cy="108" r="52" fill="#1e293b" stroke="#22c55e" stroke-width="8"/><circle cx="285" cy="108" r="18" fill="#0f172a" stroke="#22c55e" stroke-width="2"/>
          <text x="285" y="112" fill="#86efac" font-weight="bold">100 mm</text><text x="285" y="196" fill="#4ade80" font-weight="bold">Standard / Omni / Mec</text><text x="285" y="212" fill="#94a3b8">SKUs 76272 / 76246</text>
          <circle cx="425" cy="96" r="64" fill="#1e293b" stroke="#f59e0b" stroke-width="9"/><circle cx="425" cy="96" r="22" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
          <text x="425" y="100" fill="#fde68a" font-weight="bold">125 mm</text><text x="425" y="196">All-Terrain</text><text x="425" y="212" fill="#94a3b8">SKU 76249</text>
        </g>`),
    },
    wheel_diameter: {
      title: "Wheel Outer Diameter (D)",
      summary: "Total outside-to-outside diameter of the rubber tire/roller assembly.",
      measure: "Measure straight across the center axle from the outer rubber edge on one side to the outer rubber edge on the opposite side (standard Studica drive/omni/mecanum wheels = 100 mm).",
      impact: "Directly determines linear travel per rotation (Circumference = π × D) and base_footprint ground offset (-D/2).",
      svg: svgWrap(`
        <line x1="60" y1="205" x2="460" y2="205" stroke="#475569" stroke-width="2" stroke-dasharray="6,4"/>
        <circle cx="230" cy="120" r="82" fill="#1e293b" stroke="#38bdf8" stroke-width="14"/>
        <circle cx="230" cy="120" r="24" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
        <line x1="230" y1="31" x2="360" y2="31" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="230" y1="209" x2="360" y2="209" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="345" y1="36" x2="345" y2="204" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="360" y="116" fill="#fb923c" font-family="monospace" font-size="15" font-weight="bold">D = Diameter</text>
        <text x="360" y="138" fill="#cbd5e1" font-family="monospace" font-size="12">(e.g. 100 mm)</text>
        <text x="72" y="226" fill="#94a3b8" font-family="monospace" font-size="11">Floor / Ground Plane (base_footprint = -D/2)</text>`),
    },
    wheel_width: {
      title: "Wheel Tread Width",
      summary: "Thickness of a single wheel tread from its inner face to its outer face.",
      measure: "Measure across the flat tread width of the wheel (100mm Studica drive = 30mm, Omni = 33mm, Mecanum = 38mm, 75mm = 12.5mm, 125mm = 48mm).",
      impact: "Used for accurate 2D/3D chassis footprint rendering and verifying clearance inside frame channels.",
      svg: svgWrap(`
        <rect x="195" y="45" width="130" height="145" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="4"/>
        <line x1="220" y1="45" x2="220" y2="190" stroke="#334155" stroke-width="2"/>
        <line x1="260" y1="45" x2="260" y2="190" stroke="#334155" stroke-width="2"/>
        <line x1="300" y1="45" x2="300" y2="190" stroke="#334155" stroke-width="2"/>
        <line x1="195" y1="205" x2="195" y2="228" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="325" y1="205" x2="325" y2="228" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="200" y1="218" x2="320" y2="218" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="260" y="30" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="13">Front / Top View of Single Wheel</text>
        <text x="342" y="223" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">Wheel Width (mm)</text>`),
    },
    track_width: {
      title: "Track Width (Center-to-Center Left ↔ Right)",
      summary: "Exact lateral distance between the CENTER of the left wheel tread and the CENTER of the right wheel tread.",
      measure: "Measure from the middle of the Left tire to the middle of the Right tire — NOT outer-edge to outer-edge! (Default Studica 2WD = 235 mm).",
      impact: "CRITICAL for rotation accuracy! If Track Width is wrong, 90° turns and SLAM map alignment will drift.",
      svg: svgWrap(`
        <rect x="160" y="48" width="200" height="145" rx="14" fill="#132238" stroke="#475569" stroke-width="2"/>
        <rect x="128" y="88" width="32" height="70" rx="5" fill="#1e3a5f" stroke="#22c55e" stroke-width="3"/>
        <rect x="360" y="88" width="32" height="70" rx="5" fill="#1e3a5f" stroke="#22c55e" stroke-width="3"/>
        <line x1="144" y1="76" x2="144" y2="214" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="376" y1="76" x2="376" y2="214" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="150" y1="206" x2="370" y2="206" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="260" y="28" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">▲ FRONT (+X) — TOP VIEW</text>
        <text x="260" y="126" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="12">Robot Chassis</text>
        <text x="260" y="232" text-anchor="middle" fill="#fb923c" font-family="monospace" font-size="14" font-weight="bold">TRACK WIDTH (Wheel Center ↔ Wheel Center)</text>`),
    },
    wheelbase: {
      title: "Wheelbase (Front Axle ↔ Rear Axle)",
      summary: "Longitudinal distance between the center of the front wheel axle and the center of the rear wheel axle.",
      measure: "Used for 4WD Differential and 4WD Mecanum robots. Measure from the center shaft of the Front wheels to the center shaft of the Rear wheels.",
      impact: "Determines angular turning radius for 4WD Mecanum kinematics k = (Track + Wheelbase)/2.",
      svg: svgWrap(`
        <rect x="170" y="34" width="180" height="176" rx="14" fill="#132238" stroke="#475569" stroke-width="2"/>
        <rect x="142" y="50" width="26" height="44" rx="4" fill="#1e3a5f" stroke="#22c55e" stroke-width="2"/>
        <rect x="352" y="50" width="26" height="44" rx="4" fill="#1e3a5f" stroke="#22c55e" stroke-width="2"/>
        <rect x="142" y="150" width="26" height="44" rx="4" fill="#1e3a5f" stroke="#22c55e" stroke-width="2"/>
        <rect x="352" y="150" width="26" height="44" rx="4" fill="#1e3a5f" stroke="#22c55e" stroke-width="2"/>
        <line x1="155" y1="72" x2="430" y2="72" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="155" y1="172" x2="430" y2="172" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="418" y1="77" x2="418" y2="167" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="434" y="118" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">WHEELBASE</text>
        <text x="434" y="136" fill="#cbd5e1" font-family="monospace" font-size="11">Front ↔ Rear</text>
        <text x="260" y="22" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">▲ FRONT (+X)</text>`),
    },
    omni_radius: {
      title: "3WD Omni Center-to-Wheel Radius (R)",
      summary: "Radial distance from the geometric center of the 3-wheel triangular robot to the contact center of each omni wheel.",
      measure: "Measure straight from the exact center point of your triangular chassis to the middle of any of the 3 omni wheels (all 3 should be equidistant).",
      impact: "Controls rotation speed (wz) scaling in 3WD Kiwi kinematics.",
      svg: svgWrap(`
        <circle cx="260" cy="126" r="76" fill="#132238" stroke="#a855f7" stroke-width="2" stroke-dasharray="5,4"/>
        <circle cx="260" cy="126" r="5" fill="#38bdf8"/>
        <rect x="242" y="42" width="36" height="14" rx="4" fill="#a855f7"/>
        <rect x="180" y="156" width="36" height="14" rx="4" fill="#a855f7" transform="rotate(-60 198 163)"/>
        <rect x="304" y="156" width="36" height="14" rx="4" fill="#a855f7" transform="rotate(60 322 163)"/>
        <line x1="260" y1="126" x2="260" y2="54" stroke="#f97316" stroke-width="3" marker-end="url(#arr-r)"/>
        <text x="272" y="96" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">R (Center → Wheel)</text>
        <text x="260" y="226" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="12">3 Wheels Spaced 120° Apart (60°, 180°, 300°)</text>`),
    },
    chassis_length: {
      title: "Chassis Overall Length (X — Front to Back)",
      summary: "Total physical length of the robot from the frontmost bumper/camera edge to the rearmost frame edge.",
      measure: "Measure along the robot's forward (+X) axis including any bumpers or overhanging brackets.",
      impact: "Used by Nav2 costmaps (footprint polygon) so autonomous path planning keeps a safe margin around the robot.",
      svg: svgWrap(`
        <rect x="130" y="64" width="260" height="118" rx="14" fill="#132238" stroke="#38bdf8" stroke-width="3"/>
        <text x="260" y="128" text-anchor="middle" fill="#fff" font-family="monospace" font-size="13" font-weight="bold">TOP VIEW — ROBOT CHASSIS</text>
        <text x="352" y="102" fill="#22c55e" font-family="monospace" font-size="11" font-weight="bold">FRONT (+X) ▶</text>
        <line x1="130" y1="186" x2="130" y2="216" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="390" y1="186" x2="390" y2="216" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="136" y1="206" x2="384" y2="206" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="260" y="230" text-anchor="middle" fill="#fb923c" font-family="monospace" font-size="14" font-weight="bold">CHASSIS LENGTH (Front ↔ Rear)</text>`),
    },
    chassis_width: {
      title: "Chassis Overall Width (Y — Left to Right)",
      summary: "Total physical width of the robot including wheels and side brackets.",
      measure: "Measure across the widest part of the robot from left outer edge to right outer edge (+Y to -Y).",
      impact: "Used by Nav2 obstacle inflation and robot.urdf so the robot never clips walls or doorways.",
      svg: svgWrap(`
        <rect x="145" y="54" width="210" height="136" rx="14" fill="#132238" stroke="#38bdf8" stroke-width="3"/>
        <text x="250" y="126" text-anchor="middle" fill="#fff" font-family="monospace" font-size="13" font-weight="bold">TOP VIEW</text>
        <line x1="360" y1="54" x2="416" y2="54" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="360" y1="190" x2="416" y2="190" stroke="#f97316" stroke-dasharray="3,3"/>
        <line x1="402" y1="60" x2="402" y2="184" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="420" y="118" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">CHASSIS</text>
        <text x="420" y="136" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">WIDTH</text>
        <text x="250" y="220" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="11">Include wheels &amp; side plates so Nav2 avoids clipping walls</text>`),
    },
    chassis_height: {
      title: "Chassis Overall Height (Z — Floor to Top)",
      summary: "Total vertical height from the floor up to the top of the tallest component (e.g. LiDAR dome or tower).",
      measure: "Place the robot on a flat floor and measure straight up vertically to the highest point.",
      impact: "Sets the robot bounding box in robot.urdf and 3D visualization.",
      svg: svgWrap(`
        <line x1="60" y1="205" x2="460" y2="205" stroke="#64748b" stroke-width="2"/>
        <rect x="150" y="96" width="190" height="74" rx="10" fill="#132238" stroke="#38bdf8" stroke-width="3"/>
        <rect x="218" y="64" width="54" height="32" rx="6" fill="#0ea5e9"/>
        <circle cx="195" cy="178" r="26" fill="#1e293b" stroke="#22c55e" stroke-width="5"/>
        <circle cx="295" cy="178" r="26" fill="#1e293b" stroke="#22c55e" stroke-width="5"/>
        <line x1="274" y1="64" x2="405" y2="64" stroke="#f97316" stroke-dasharray="4,4"/>
        <line x1="390" y1="70" x2="390" y2="199" stroke="#f97316" stroke-width="3" marker-start="url(#arr-r)" marker-end="url(#arr-r)"/>
        <text x="406" y="136" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">HEIGHT (Z)</text>
        <text x="72" y="226" fill="#94a3b8" font-family="monospace" font-size="11">Side View — Floor to top of LiDAR / tallest mount</text>`),
    },
    gear_ratio: {
      title: "Motor Gearbox Ratio (:1)",
      summary: "Number of internal motor shaft revolutions per 1 full wheel output revolution.",
      measure: "Check your Studica motor label: Studica Maverick 12V standard robot drive motor is 60:1 (NeveRest / Maverick variants may be 40:1 or 20:1).",
      impact: "Informational reference for drivetrain torque/speed calculations and encoder tick verification.",
      svg: svgWrap(`
        <circle cx="160" cy="122" r="28" fill="#1e293b" stroke="#38bdf8" stroke-width="4"/>
        <circle cx="290" cy="122" r="64" fill="#1e293b" stroke="#22c55e" stroke-width="5"/>
        <text x="160" y="126" text-anchor="middle" fill="#fff" font-family="monospace" font-size="12" font-weight="bold">Motor</text>
        <text x="290" y="126" text-anchor="middle" fill="#86efac" font-family="monospace" font-size="13" font-weight="bold">Wheel Shaft</text>
        <text x="260" y="218" text-anchor="middle" fill="#fb923c" font-family="monospace" font-size="13" font-weight="bold">60 motor turns = 1 wheel turn (Studica Maverick 60:1)</text>`),
    },
    dist_per_tick: {
      title: "Encoder Distance Per Tick (m/tick)",
      summary: "Linear meters traveled by the wheel for every single quadrature encoder pulse sent to Titan.",
      measure: "Formula: dist_per_tick = (π × Wheel_Diameter_m) / Ticks_Per_Wheel_Rev. Automatically recalculated when you pick a Studica Standard Wheel! (100mm wheel on Maverick 60:1 = 0.0006830601 m).",
      impact: "Directly scales /titan0/m_*/encoder and /odom distance. Verify by driving 1.00 m and checking encoder readout.",
      svg: svgWrap(`
        <circle cx="110" cy="112" r="46" fill="#1e293b" stroke="#38bdf8" stroke-width="6"/>
        <line x1="110" y1="158" x2="415" y2="158" stroke="#22c55e" stroke-width="4" marker-end="url(#arr-g)"/>
        <text x="262" y="144" text-anchor="middle" fill="#4ade80" font-family="monospace" font-size="13" font-weight="bold">1 Full Revolution = π × D (0.314 m for 100mm wheel)</text>
        <rect x="65" y="180" width="390" height="44" rx="8" fill="#132238" stroke="#f97316" stroke-width="2"/>
        <text x="260" y="207" text-anchor="middle" fill="#fde68a" font-family="monospace" font-size="13" font-weight="bold">dist_per_tick = (π × D) / 460 ≈ 0.000683 m/tick</text>`),
    },
    chain_length: {
      title: "Chain / Belt / Rack Length",
      summary: "Optional mechanical documentation for robots using chain, timing belt, or rack-and-pinion transmissions.",
      measure: "Enter 0 for direct-drive wheels mounted straight onto Maverick shafts; otherwise measure total loop/rack length.",
      impact: "Stored in mechanical.yaml for build documentation and spare-parts tracking.",
      svg: svgWrap(`
        <circle cx="155" cy="118" r="36" fill="#1e293b" stroke="#38bdf8" stroke-width="4"/>
        <circle cx="365" cy="118" r="36" fill="#1e293b" stroke="#22c55e" stroke-width="4"/>
        <line x1="155" y1="82" x2="365" y2="82" stroke="#f97316" stroke-width="4" stroke-dasharray="8,5"/>
        <line x1="155" y1="154" x2="365" y2="154" stroke="#f97316" stroke-width="4" stroke-dasharray="8,5"/>
        <text x="260" y="206" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="12">Optional — Set to 0 for direct-drive shafts</text>`),
    },
    motor_port_dir: {
      title: "Titan Port Assignment (M0–M3) & Rotation Direction (CW / CCW)",
      summary: "Maps each physical wheel side to its Titan Quad motor port and sets whether forward motion rotates Clockwise (CW) or Counter-Clockwise (CCW).",
      measure: "Run a quick bench test (wheels off ground!) with 'Test Forward (+)'. If a wheel spins backward, switch its Direction to 'CCW Forward (Inverted)' and click 'Save, Apply to Robot & Restart Core'.",
      impact: "Ensures left & right wheels both push forward on positive +vx commands (opposite-mounted motors naturally need one side inverted!).",
      svg: svgWrap(`
        <rect x="195" y="42" width="130" height="156" rx="10" fill="#132238" stroke="#475569" stroke-width="2"/>
        <text x="260" y="114" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="13" font-weight="bold">TITAN CAN 42</text>
        <text x="260" y="136" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="11">M0 / M1 / M2 / M3</text>
        <rect x="148" y="84" width="38" height="72" rx="6" fill="#1e3a5f" stroke="#22c55e" stroke-width="3"/>
        <rect x="334" y="84" width="38" height="72" rx="6" fill="#1e3a5f" stroke="#f59e0b" stroke-width="3"/>
        <line x1="110" y1="150" x2="110" y2="85" stroke="#22c55e" stroke-width="4" marker-end="url(#arr-g)"/>
        <line x1="410" y1="150" x2="410" y2="85" stroke="#f59e0b" stroke-width="4" marker-end="url(#arr-r)"/>
        <text x="72" y="122" fill="#4ade80" font-family="monospace" font-size="12" font-weight="bold">M0 Left</text>
        <text x="72" y="138" fill="#cbd5e1" font-family="monospace" font-size="10">CW Fwd</text>
        <text x="422" y="122" fill="#fbbf24" font-family="monospace" font-size="12" font-weight="bold">M1 Right</text>
        <text x="422" y="138" fill="#cbd5e1" font-family="monospace" font-size="10">CCW Inv</text>
        <text x="260" y="224" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="11">Both wheels must push the robot FORWARD (+X) on positive speed</text>`),
    },
    sensor_xyz: {
      title: "Sensor Position X, Y, Z Relative to base_link (REP-103)",
      summary: "3D offset (in meters) from the robot's kinematic center (base_link) to the physical center of the LiDAR, Camera, or IMU.",
      measure: "+X = Forward toward front bumper, +Y = Left side of robot, +Z = Vertically Up from axle height.",
      impact: "Published as /tf_static by rdms_tf_publisher so SLAM maps, Nav2 obstacles, and RViz2 align accurately.",
      svg: svgWrap(`
        <rect x="150" y="112" width="160" height="78" rx="10" fill="#132238" stroke="#475569" stroke-width="2"/>
        <circle cx="230" cy="150" r="6" fill="#fff"/>
        <line x1="230" y1="150" x2="355" y2="150" stroke="#ef4444" stroke-width="3" marker-end="url(#arr-r)"/>
        <line x1="230" y1="150" x2="230" y2="48" stroke="#38bdf8" stroke-width="3" marker-end="url(#arr-c)"/>
        <line x1="230" y1="150" x2="155" y2="105" stroke="#22c55e" stroke-width="3" marker-end="url(#arr-g)"/>
        <circle cx="290" cy="84" r="14" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2"/>
        <line x1="230" y1="150" x2="290" y2="84" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="364" y="154" fill="#fca5a5" font-family="monospace" font-size="13" font-weight="bold">+X Forward</text>
        <text x="240" y="46" fill="#7dd3fc" font-family="monospace" font-size="13" font-weight="bold">+Z Up</text>
        <text x="86" y="102" fill="#86efac" font-family="monospace" font-size="13" font-weight="bold">+Y Left</text>
        <text x="312" y="88" fill="#fde68a" font-family="monospace" font-size="12" font-weight="bold">Sensor (X, Y, Z)</text>`),
    },
    sensor_rpy: {
      title: "Sensor Orientation Roll, Pitch, Yaw (Degrees)",
      summary: "Mounting rotation angles around the X (Roll), Y (Pitch), and Z (Yaw) axes using the right-hand rule.",
      measure: "Roll = tilt sideways, Pitch = tilt up/down (e.g. camera angled down = positive pitch), Yaw = rotation left/right (e.g. LiDAR mounted backwards = 180°).",
      impact: "Ensures LiDAR scans and 3D depth points project in the exact direction the sensor is physically facing.",
      svg: svgWrap(`
        <g font-family="monospace" font-size="12" text-anchor="middle">
          <circle cx="105" cy="118" r="46" fill="#132238" stroke="#ef4444" stroke-width="3" stroke-dasharray="10,5"/>
          <text x="105" y="122" fill="#fca5a5" font-weight="bold">ROLL</text><text x="105" y="188" fill="#cbd5e1">Around +X (Tilt Side)</text>
          <circle cx="260" cy="118" r="46" fill="#132238" stroke="#22c55e" stroke-width="3" stroke-dasharray="10,5"/>
          <text x="260" y="122" fill="#86efac" font-weight="bold">PITCH</text><text x="260" y="188" fill="#cbd5e1">Around +Y (Tilt Up/Down)</text>
          <circle cx="415" cy="118" r="46" fill="#132238" stroke="#38bdf8" stroke-width="3" stroke-dasharray="10,5"/>
          <text x="415" y="122" fill="#7dd3fc" font-weight="bold">YAW</text><text x="415" y="188" fill="#cbd5e1">Around +Z (Spin L/R)</text>
        </g>`),
    },
  };

  function openHelpModal(key) {
    const doc = HELP_DOCS[key];
    const dlg = document.getElementById("param-help-dialog");
    if (!doc || !dlg) return;
    document.getElementById("param-help-title").textContent = doc.title;
    document.getElementById("param-help-svg").innerHTML = doc.svg;
    document.getElementById("param-help-body").innerHTML = `
      <p style="margin:0 0 8px 0;"><strong>What it is:</strong> ${doc.summary}</p>
      <p style="margin:0 0 8px 0;"><strong>How to measure / set:</strong> ${doc.measure}</p>
      <p style="margin:0;"><strong>Why it matters:</strong> ${doc.impact}</p>`;
    dlg.showModal();
  }

  return { STUDICA_WHEELS, HELP_DOCS, openHelpModal };
})();
