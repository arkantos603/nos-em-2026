// Deslocamento em unidades do desenho. A dobra abre e fecha com a rolagem.
export function Card({open:t}:{open:number}){
 const h=232*t
 return <svg className="bilhete" viewBox="0 0 440 610" role="img" aria-label="Um coração de papel se abre. Quer namorar comigo? O bonequinho oferece uma aliança de prata e uma rosa.">
 <defs>
 <linearGradient id="silver" x2=".8" y2=".6"><stop stopColor="#343240"/><stop offset=".23" stopColor="white"/><stop offset=".43" stopColor="#9399a5"/><stop offset=".7" stopColor="#fff"/><stop offset="1" stopColor="#454351"/></linearGradient>
 <linearGradient id="fold" x2="0" y2="1"><stop stopColor="#d8c8c0"/><stop offset=".48" stopColor="#fffaf4"/><stop offset=".5" stopColor="#e2d6cd"/><stop offset=".55" stopColor="#fffdf7"/><stop offset="1" stopColor="#f4e8df"/></linearGradient>
 <linearGradient id="ruby" x2="1" y2=".8"><stop stopColor="#fc4246"/><stop offset="1" stopColor="#bd001f"/></linearGradient>
 <clipPath id="window"><rect x="68" y={300-h/2} width="304" height={h}/></clipPath>
 </defs>
 <g transform={'rotate('+(-22+t*13)+' 220 300)'}>
 <g clipPath="url(#window)">
 <path fill="url(#fold)" d="M68 183H372V417H68Z"/>
 <text x="220" y="238" textAnchor="middle" fill="#261e27" style={{font:'bold 34px var(--pen)'}}>Quer namorar comigo?</text>
 <g fill="none" stroke="#302934" strokeWidth="2.4" strokeLinecap="round">
 <path d="M135 418Q127 252 218 255C315 254 298 415 301 418M116 309Q134 339 165 351M275 352L321 316M202 299q16 14 32 -2"/>
 <path d="M203 276l1 7m27 -8 1 7" strokeWidth="6"/>
 <circle cx="109" cy="298" r="17" stroke="#62626f" strokeWidth="8"/><circle cx="109" cy="298" r="17" stroke="url(#silver)" strokeWidth="6"/>
 <path stroke="#357348" d="M325 338l-12 -51m6 28q-20 -3 -18 -15 15 3 18 15m0 0q2 -17 15 -18 -1 14 -15 18"/>
 <path fill="#e71644" stroke="#b61434" d="M311 294q-24 -3 -14 -18 -1 -10 10 -9 12 -13 17 2 13 14 -13 25Z"/>
 <path stroke="#ffafa4" d="M302 275q6 -7 15 0t-9 7q-8 -4 1 -6"/>
 </g></g>
 <path transform={'translate(0 '+(-h/2)+')'} fill="url(#ruby)" d="M34 300C-5 129 149 103 220 210C286 104 448 131 406 300Z"/>
 <path transform={'translate(0 '+h/2+')'} fill="url(#ruby)" d="M34 302H406Q394 365 220 485Q52 372 34 302"/>
 </g></svg>
}
