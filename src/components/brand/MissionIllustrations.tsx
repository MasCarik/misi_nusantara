import type { SVGProps } from "react";

type IllustrationProps = SVGProps<SVGSVGElement>;

/** Rich, locally rendered activity art for the four mission cards. */
export function ExplorerIllustration(props: IllustrationProps) {
  return (
    <svg viewBox="0 0 180 190" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="explorer-hat" x1="52" y1="32" x2="135" y2="66" gradientUnits="userSpaceOnUse"><stop stopColor="#FFE7A0"/><stop offset="1" stopColor="#C78635"/></linearGradient>
        <linearGradient id="explorer-coat" x1="61" y1="106" x2="121" y2="176" gradientUnits="userSpaceOnUse"><stop stopColor="#F6B94C"/><stop offset="1" stopColor="#B85D25"/></linearGradient>
        <linearGradient id="explorer-skin" x1="72" y1="62" x2="117" y2="117" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD9A0"/><stop offset="1" stopColor="#E99A69"/></linearGradient>
        <filter id="explorer-shadow" x="24" y="20" width="145" height="170" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="100" cy="177" rx="48" ry="8" fill="#081C38" fillOpacity=".35" filter="url(#explorer-shadow)"/>
      <path d="M112 114 139 127 151 166 129 170 111 143" fill="#6B4129" stroke="#F8D590" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M63 111 89 101 119 111 133 160 117 176H66L51 157 63 111Z" fill="url(#explorer-coat)" stroke="#633D27" strokeWidth="4" strokeLinejoin="round"/>
      <path d="m83 108 13 14 13-14-6 39H89l-6-39Z" fill="#EAF7E2"/>
      <path d="m95 122-5 14 7 7 8-8-5-13" fill="#11A486" stroke="#F4E3AF" strokeWidth="2"/>
      <path d="M58 119 45 144l12 9 16-21M119 120l14 22-12 8-15-17" fill="#E99A69" stroke="#633D27" strokeWidth="4" strokeLinejoin="round"/>
      <path d="m72 165-4 19h20l5-18M108 165l5 19h20l-9-22" fill="#244254" stroke="#F3D598" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M72 68c0-20 11-32 27-32s29 13 29 34v25c0 19-14 32-29 32S72 114 72 95V68Z" fill="url(#explorer-skin)" stroke="#603C2D" strokeWidth="4"/>
      <path d="M71 77c-5-19 4-39 27-42 19-2 33 11 32 31l-9-9-9 5-15-4-12 9-14-1Z" fill="#142F3B" stroke="#092331" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M65 64c12-23 39-30 63-14 8 5 13 12 15 21-23 2-52-2-78-7Z" fill="url(#explorer-hat)" stroke="#6C4727" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M73 61c18 5 42 7 64 5l1 9c-25 3-48 0-68-6l3-8Z" fill="#249B80" stroke="#F4D18A" strokeWidth="3"/>
      <path d="M86 82h2m22 0h2" stroke="#253B3B" strokeWidth="5" strokeLinecap="round"/><path d="M91 99c5 5 11 5 16 0" stroke="#9D4F3B" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="45" cy="101" r="19" fill="#EFC64B" stroke="#FFF0B0" strokeWidth="4"/><circle cx="45" cy="101" r="12" fill="#174E55" stroke="#965C2F" strokeWidth="2"/><path d="m45 89 3 10 8 2-8 3-3 9-3-9-8-3 8-2 3-10Z" fill="#E8F77C"/>
      <path d="M126 85h15v25h-15z" fill="#FFF5DF" stroke="#754A32" strokeWidth="3"/><path d="M126 85h15v10h-15z" fill="#E94F49"/>
    </svg>
  );
}

export function WayangOwlIllustration(props: IllustrationProps) {
  return (
    <svg viewBox="0 0 180 190" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="owl-body" x1="45" y1="49" x2="130" y2="163" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD56D"/><stop offset="1" stopColor="#D66E2D"/></linearGradient>
        <linearGradient id="owl-wing" x1="38" y1="92" x2="77" y2="137" gradientUnits="userSpaceOnUse"><stop stopColor="#F6A84B"/><stop offset="1" stopColor="#9B3E36"/></linearGradient>
        <filter id="owl-shadow" x="22" y="24" width="145" height="165"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="94" cy="176" rx="48" ry="8" fill="#073B36" fillOpacity=".38" filter="url(#owl-shadow)"/>
      <path d="m51 71-13-26 31 13m53 13 15-26-32 13" fill="#A84436" stroke="#FFE298" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M50 75c0-24 16-40 43-40s44 17 44 43v42c0 29-18 48-44 48s-43-19-43-48V75Z" fill="url(#owl-body)" stroke="#553B2F" strokeWidth="4"/>
      <path d="M52 94c-21-7-27 7-18 27 7 15 22 19 34 12M135 94c21-7 27 7 18 27-7 15-22 19-34 12" fill="url(#owl-wing)" stroke="#553B2F" strokeWidth="4"/>
      <path d="M72 54c-11 1-19 11-19 23s9 22 21 22 20-10 20-22S84 54 72 54Zm38 0c-12 0-21 11-21 23s9 22 21 22 20-10 20-22-8-23-20-23Z" fill="#F7F3DB" stroke="#553B2F" strokeWidth="4"/>
      <circle cx="74" cy="76" r="8" fill="#21A88C"/><circle cx="109" cy="76" r="8" fill="#21A88C"/><circle cx="76" cy="76" r="3" fill="#102B35"/><circle cx="107" cy="76" r="3" fill="#102B35"/>
      <path d="m90 83 11 12-11 8-11-8 11-12Z" fill="#F07A31" stroke="#713D2C" strokeWidth="3"/>
      <path d="M69 110c11-9 31-9 43 0 13 10 17 25 17 37H53c0-12 4-27 16-37Z" fill="#F8E7BB" stroke="#8B4A31" strokeWidth="3"/>
      <path d="M79 145h22l-11 11-11-11Z" fill="#F1A638"/><path d="M84 162l-8 18m28-18 8 18" stroke="#553B2F" strokeWidth="5" strokeLinecap="round"/>
      <path d="m31 64 6-10 6 10 10 6-10 5-6 11-6-11-10-5 10-6Z" fill="#DDF77D" stroke="#F7F6D5" strokeWidth="2"/>
      <path d="M126 120c-10-9-23-9-33-3" stroke="#B35C35" strokeWidth="4" strokeLinecap="round"/>
      <path d="M74 117v22m8-25v28m8-28v29m8-28v27m8-24v21" stroke="#C07C46" strokeWidth="2" strokeLinecap="round" opacity=".75"/>
      <path d="M58 44c13-12 46-18 66 0" stroke="#FFE89A" strokeWidth="5" strokeLinecap="round"/>
    </svg>
  );
}

export function AcademyScrollIllustration(props: IllustrationProps) {
  return (
    <svg viewBox="0 0 180 190" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="scroll-paper" x1="40" y1="53" x2="135" y2="151" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF6C8"/><stop offset="1" stopColor="#E7A94B"/></linearGradient>
        <linearGradient id="scroll-blue" x1="55" y1="41" x2="132" y2="162" gradientUnits="userSpaceOnUse"><stop stopColor="#48C4CF"/><stop offset="1" stopColor="#2367A1"/></linearGradient>
        <filter id="scroll-shadow" x="22" y="25" width="145" height="165"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="94" cy="176" rx="50" ry="8" fill="#0C2236" fillOpacity=".4" filter="url(#scroll-shadow)"/>
      <path d="M43 47c-12 0-18 7-18 17s6 17 18 17h93V47H43Z" fill="#D68B36" stroke="#F8DEA0" strokeWidth="4"/><path d="M136 47c12 0 18 7 18 17s-6 17-18 17" fill="#F3C354" stroke="#8E562C" strokeWidth="3"/>
      <path d="M42 67h91v89H42c-11 0-16-7-16-16s5-16 16-16h78V99H42c-11 0-16-7-16-16s5-16 16-16Z" fill="url(#scroll-paper)" stroke="#74462C" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M120 67h15v89h-15c-9 0-15-7-15-16s6-16 15-16V99c-9 0-15-7-15-16s6-16 15-16Z" fill="#F4CC70" stroke="#A86A35" strokeWidth="3"/>
      <path d="M50 88h47m-47 13h40m-40 13h47" stroke="#386C70" strokeWidth="4" strokeLinecap="round"/><path d="M49 128h22" stroke="#386C70" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="91" cy="130" r="25" fill="#1A6474" stroke="#F8DEA0" strokeWidth="4"/><circle cx="91" cy="130" r="17" fill="url(#scroll-blue)" stroke="#A8F1DD" strokeWidth="2"/>
      <path d="m91 115 4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Z" fill="#F2DB6B"/><circle cx="91" cy="130" r="4" fill="#FFF6C8"/>
      <path d="m48 43 6-12 6 12 12 6-12 6-6 12-6-12-12-6 12-6Z" fill="#E4F77F" stroke="#FCF4C5" strokeWidth="2"/>
      <path d="M113 36h30v10h-30z" fill="#D34D4A" stroke="#F5D489" strokeWidth="3"/><path d="M119 46v12l9-5 9 5V46" fill="#D34D4A" stroke="#F5D489" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M51 149c14 5 31 5 49 0" stroke="#B98038" strokeWidth="3" strokeLinecap="round" opacity=".75"/>
    </svg>
  );
}

export function DayakShieldIllustration(props: IllustrationProps) {
  return (
    <svg viewBox="0 0 180 190" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="duel-shield" x1="46" y1="30" x2="138" y2="158" gradientUnits="userSpaceOnUse"><stop stopColor="#F1C44F"/><stop offset=".52" stopColor="#DB563C"/><stop offset="1" stopColor="#7A2E70"/></linearGradient>
        <linearGradient id="duel-blade" x1="40" y1="46" x2="142" y2="143" gradientUnits="userSpaceOnUse"><stop stopColor="#F6FFFF"/><stop offset=".55" stopColor="#8BD9DF"/><stop offset="1" stopColor="#337995"/></linearGradient>
        <filter id="duel-shadow" x="20" y="24" width="150" height="165"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <ellipse cx="95" cy="177" rx="48" ry="8" fill="#261834" fillOpacity=".42" filter="url(#duel-shadow)"/>
      <path d="m41 54 50-22 50 22-4 62c-3 27-22 45-46 57-25-12-44-30-47-57l-3-62Z" fill="url(#duel-shield)" stroke="#FFE6A0" strokeWidth="5" strokeLinejoin="round"/>
      <path d="m53 62 38-17 38 17-3 51c-3 20-16 34-35 44-19-10-32-24-35-44l-3-51Z" fill="#173F4B" stroke="#E7C66D" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m91 52 9 27 25 9-25 9-9 28-9-28-25-9 25-9 9-27Z" fill="#F3BA45" stroke="#FFF1B2" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m91 73 5 13 13 5-13 5-5 14-5-14-13-5 13-5 5-13Z" fill="#E94D45" stroke="#F9D98A" strokeWidth="2"/>
      <path d="m61 118 16-14 14 12-14 13-16-11Zm60 0-16-14-14 12 14 13 16-11Z" fill="#35B49B" stroke="#F8D477" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M46 42 135 139" stroke="#3C2A34" strokeWidth="13" strokeLinecap="round"/><path d="M46 42 135 139" stroke="url(#duel-blade)" strokeWidth="7" strokeLinecap="round"/><path d="m39 34 17 4-8 15-13-11 4-8Z" fill="#DB5B3F" stroke="#FFD985" strokeWidth="3"/><path d="m126 132 19 5-11 13-14-7 6-11Z" fill="#DA543D" stroke="#FFD985" strokeWidth="3"/>
      <path d="m133 39 6-12 6 12 12 6-12 6-6 12-6-12-12-6 12-6Z" fill="#E8FA7D" stroke="#FFF6CC" strokeWidth="2"/>
      <path d="M90 134v18m-20-5h40" stroke="#F5DB8C" strokeWidth="4" strokeLinecap="round"/>
    </svg>
  );
}
